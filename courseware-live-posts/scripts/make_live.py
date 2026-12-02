#!/usr/bin/env python3
"""make_live.py - 把视频转成苹果「实况照片」，Windows / Mac / Linux 通用。

不需要 macOS，也不需要 exiftool / MP4Box；只依赖 Python 3.8+ 和 ffmpeg（要在 PATH 里）。

输出（-o 指定的目录下）：
  实况照片.zip      所有实况打成一个包。发到 iPhone，在「文件」App 里点一下解压，
                    再点开每个 IMG_xxxx.pvt 文件夹存入相册（已在真机验证可成实况）
  pvt/IMG_xxxx.pvt/ 苹果的实况照片包：JPG + MOV + metadata.plist
  pairs/            散的 JPG + MOV（有 Mac 的话可以直接拖进「照片」App）

每对实况做了三件事：
  1. 视频重新编码成 H.264 的 .mov，写入 com.apple.quicktime.content.identifier（一个 UUID）
  2. 给 .mov 追加 still-image-time 定时元数据轨（标出封面帧，字节结构与真实 iPhone 文件一致）
  3. 截出封面帧存成 JPG，在 Exif 的 Apple MakerNote 第 0x11 项写入同一个 UUID

用法：
  python make_live.py 视频1.mp4 视频2.mp4 -o 输出目录
  python make_live.py 某个文件夹 -o 输出目录
  python make_live.py --check IMG_0001.pvt             # 检查一个包（或 --check 某.MOV 某.JPG）
"""
import argparse
import json
import os
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile
from pathlib import Path

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".mkv", ".avi", ".webm", ".gif"}
MEBX_TIMESCALE = 600
STILL_KEY = b"com.apple.quicktime.still-image-time"
TRANSFORM_KEY = b"com.apple.quicktime.live-photo-still-image-transform"


# ----------------------------------------------------------------- MP4 box helpers
def box(btype, *parts):
    body = b"".join(parts)
    return struct.pack(">I", 8 + len(body)) + btype + body


def iter_boxes(buf, start=0, end=None):
    """yield (type, box_start, box_size, header_len)"""
    end = len(buf) if end is None else end
    off = start
    while off + 8 <= end:
        size, btype = struct.unpack(">I4s", buf[off:off + 8])
        hdr = 8
        if size == 1:
            size = struct.unpack(">Q", buf[off + 8:off + 16])[0]
            hdr = 16
        elif size == 0:
            size = end - off
        if size < hdr:
            raise ValueError("损坏的 box @%d" % off)
        yield btype, off, size, hdr
        off += size


def find_child(buf, start, end, btype):
    for t, o, s, h in iter_boxes(buf, start, end):
        if t == btype:
            return o, s, h
    return None


# ----------------------------------------------------------------- still-image-time 轨
def mebx_sample_entry():
    """mebx 样本描述：声明本轨样本里有哪些键（局部键 id 1、2）"""
    items = b""
    for local_id, (key, dtype) in enumerate(((STILL_KEY, 0x41), (TRANSFORM_KEY, 0x53)), 1):
        keyd = box(b"keyd", b"mdta", key)
        dtyp = box(b"dtyp", struct.pack(">II", 0, dtype))  # 0x41=int8, 0x53=3x3 float64 矩阵
        items += box(struct.pack(">I", local_id), keyd, dtyp)
    return box(b"mebx", b"\0" * 6, struct.pack(">H", 1), box(b"keys", items))


def mebx_sample():
    """唯一的一个样本：still-image-time = -1（int8），封面变换 = 单位矩阵"""
    s = struct.pack(">IIb", 9, 1, -1)
    s += struct.pack(">II", 80, 2) + struct.pack(">9d", 1, 0, 0, 0, 1, 0, 0, 0, 1)
    return s


def build_meta(content_id):
    """moov 直属的 meta：hdlr(mdta) + keys + ilst，和 iPhone 实况视频的写法一致"""
    key = b"com.apple.quicktime.content.identifier"
    hdlr = box(b"hdlr", struct.pack(">II", 0, 0), b"mdta", b"\0" * 14)
    keys = box(b"keys", struct.pack(">II", 0, 1), box(b"mdta", key))
    data = box(b"data", struct.pack(">II", 1, 0), content_id.encode("ascii"))
    ilst = box(b"ilst", box(struct.pack(">I", 1), data))
    return box(b"meta", hdlr, keys, ilst)


def pascal(s):
    return bytes([len(s)]) + s


def build_still_trak(track_id, still_time, movie_ts, sample_offset, ctime, mtime):
    seg_empty = int(round(still_time * movie_ts))          # 前面空出 still_time 秒
    seg_one = max(1, int(round(movie_ts / MEBX_TIMESCALE)))  # 样本本身只占 1/600 秒
    tkhd = box(
        b"tkhd",
        struct.pack(">IIIIII", 0x0F, ctime, mtime, track_id, 0, seg_empty + seg_one),
        b"\0" * 8, struct.pack(">HHHH", 0, 0, 0, 0),
        struct.pack(">9I", 0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000),
        struct.pack(">II", 0, 0))
    elst = box(b"elst", struct.pack(">II", 0, 2),
               struct.pack(">IiI", seg_empty, -1, 0x10000),
               struct.pack(">IiI", seg_one, 0, 0x10000))
    mdhd = box(b"mdhd", struct.pack(">IIIIIHH", 0, ctime, mtime, MEBX_TIMESCALE, 1, 0x55C4, 0))
    hdlr_meta = box(b"hdlr", struct.pack(">I", 0), b"mhlr", b"meta", b"appl",
                    struct.pack(">II", 1, 0), pascal(b"Core Media Metadata"))
    gmhd = box(b"gmhd", box(b"gmin", struct.pack(">IHHHHHH", 0, 0x40, 0x8000, 0x8000, 0x8000, 0, 0)))
    hdlr_data = box(b"hdlr", struct.pack(">I", 0), b"dhlr", b"alis", b"appl",
                    struct.pack(">II", 0, 0), pascal(b"Core Media Data Handler"))
    dinf = box(b"dinf", box(b"dref", struct.pack(">II", 0, 1), box(b"alis", struct.pack(">I", 1))))
    sample = mebx_sample()
    stbl = box(
        b"stbl",
        box(b"stsd", struct.pack(">II", 0, 1), mebx_sample_entry()),
        box(b"stts", struct.pack(">IIII", 0, 1, 1, 1)),
        box(b"stsc", struct.pack(">IIIII", 0, 1, 1, 1, 1)),
        box(b"stsz", struct.pack(">III", 0, len(sample), 1)),
        box(b"stco", struct.pack(">III", 0, 1, sample_offset)))
    minf = box(b"minf", gmhd, hdlr_data, dinf, stbl)
    return box(b"trak", tkhd, box(b"edts", elst), box(b"mdia", mdhd, hdlr_meta, minf))


def add_still_track(src_mov, dst_mov, still_time, content_id):
    """给 ffmpeg 产出的 mov（moov 在 mdat 之后）追加 still-image-time 轨"""
    buf = Path(src_mov).read_bytes()
    tops = list(iter_boxes(buf))
    moov = next((b for b in tops if b[0] == b"moov"), None)
    if moov is None:
        raise RuntimeError("找不到 moov")
    mdat_idx = max(i for i, b in enumerate(tops) if b[0] == b"mdat")
    if tops.index(moov) < mdat_idx:
        raise RuntimeError("moov 在 mdat 前面（faststart），本工具要求 moov 在后")
    moov_start, moov_size, moov_hdr = moov[1], moov[2], moov[3]
    inner_start, inner_end = moov_start + moov_hdr, moov_start + moov_size

    mvhd_o, mvhd_s, mvhd_h = find_child(buf, inner_start, inner_end, b"mvhd")
    ver = buf[mvhd_o + mvhd_h]
    if ver == 1:
        ctime, mtime, movie_ts = struct.unpack(">QQI", buf[mvhd_o + mvhd_h + 4:mvhd_o + mvhd_h + 24])
        nid_off = mvhd_o + mvhd_h + 112
    else:
        ctime, mtime, movie_ts = struct.unpack(">III", buf[mvhd_o + mvhd_h + 4:mvhd_o + mvhd_h + 16])
        nid_off = mvhd_o + mvhd_h + 96
    ctime, mtime = min(ctime, 0xFFFFFFFF), min(mtime, 0xFFFFFFFF)
    track_id = struct.unpack(">I", buf[nid_off:nid_off + 4])[0]

    pre_moov = buf[:moov_start]
    sample = mebx_sample()
    prev = tops[tops.index(moov) - 1]
    if prev[0] == b"mdat" and prev[3] == 8:
        # 把样本直接接到最后一个 mdat 末尾（和 iPhone 文件一样只有一个 mdat），并改写它的大小
        sample_offset = len(pre_moov)
        pre_moov = (pre_moov[:prev[1]] + struct.pack(">I", prev[2] + len(sample))
                    + pre_moov[prev[1] + 4:] + sample)
        new_mdat = b""
    else:
        new_mdat = box(b"mdat", sample)
        sample_offset = len(pre_moov) + 8
    trak = build_still_trak(track_id, still_time, movie_ts, sample_offset, ctime, mtime)

    # 重组 moov：改 next_track_ID，把新轨放在最后一条 trak 后面
    parts, last_trak_end = [], None
    for t, o, s, h in iter_boxes(buf, inner_start, inner_end):
        chunk = bytearray(buf[o:o + s])
        if t == b"mvhd":
            chunk[nid_off - o:nid_off - o + 4] = struct.pack(">I", track_id + 1)
        if t in (b"udta", b"meta"):                          # 丢掉 ffmpeg 写在 udta 里的那份
            continue
        parts.append((t, bytes(chunk)))
    idx = max((i for i, (t, _) in enumerate(parts) if t == b"trak"), default=len(parts) - 1)
    parts.insert(idx + 1, (b"trak", trak))
    parts.append((b"meta", build_meta(content_id)))
    new_moov = box(b"moov", *[c for _, c in parts])
    Path(dst_mov).write_bytes(pre_moov + new_mdat + new_moov + buf[moov_start + moov_size:])
    return track_id


# ----------------------------------------------------------------- JPG + MakerNote
def apple_makernote(content_id):
    cid = content_id.encode("ascii") + b"\0"
    head = b"Apple iOS\0" + b"\0\x01" + b"MM"             # 14 字节，IFD 紧随其后
    data_off = len(head) + 2 + 12 + 4                      # 偏移相对 MakerNote 起点
    return head + struct.pack(">H", 1) + struct.pack(">HHII", 0x0011, 2, len(cid), data_off) \
        + struct.pack(">I", 0) + cid


def exif_app1(content_id, dt_text):
    mn = apple_makernote(content_id)
    dt = dt_text.encode("ascii") + b"\0"
    ifd0_len = 2 + 2 * 12 + 4
    exif_off = 8 + ifd0_len
    exif_len = 2 + 4 * 12 + 4
    dt_off = exif_off + exif_len
    mn_off = dt_off + len(dt)
    ifd0 = struct.pack(">H", 2)
    ifd0 += struct.pack(">HHIHH", 0x0112, 3, 1, 1, 0)                  # Orientation = 1
    ifd0 += struct.pack(">HHII", 0x8769, 4, 1, exif_off) + struct.pack(">I", 0)
    exif = struct.pack(">H", 4)
    exif += struct.pack(">HHI", 0x9000, 7, 4) + b"0232"                # ExifVersion
    exif += struct.pack(">HHII", 0x9003, 2, len(dt), dt_off)           # DateTimeOriginal
    exif += struct.pack(">HHII", 0x927C, 7, len(mn), mn_off)           # MakerNote
    exif += struct.pack(">HHIHH", 0xA001, 3, 1, 1, 0) + struct.pack(">I", 0)  # ColorSpace = sRGB
    tiff = b"MM\x00\x2a" + struct.pack(">I", 8) + ifd0 + exif + dt + mn
    payload = b"Exif\0\0" + tiff
    return b"\xff\xe1" + struct.pack(">H", len(payload) + 2) + payload


def splice_exif(jpg_bytes, app1):
    assert jpg_bytes[:2] == b"\xff\xd8"
    out, off = [jpg_bytes[:2], app1], 2
    while off + 4 <= len(jpg_bytes) and jpg_bytes[off] == 0xFF:
        marker = jpg_bytes[off + 1]
        if marker == 0xDA:                                   # 扫描数据开始，后面原样复制
            break
        seglen = struct.unpack(">H", jpg_bytes[off + 2:off + 4])[0]
        if marker not in (0xE0, 0xE1):                       # 丢掉 ffmpeg 自带的 JFIF / 旧 Exif
            out.append(jpg_bytes[off:off + 2 + seglen])
        off += 2 + seglen
    out.append(jpg_bytes[off:])
    return b"".join(out)


# ----------------------------------------------------------------- 检查（独立实现的读取）
def read_jpg_content_id(path):
    b = Path(path).read_bytes()
    off = 2
    while off + 4 <= len(b) and b[off] == 0xFF:
        marker, seglen = b[off + 1], struct.unpack(">H", b[off + 2:off + 4])[0]
        if marker == 0xE1 and b[off + 4:off + 10] == b"Exif\0\0":
            tiff = b[off + 10:off + 2 + seglen]
            e = ">" if tiff[:2] == b"MM" else "<"
            u16 = lambda x: struct.unpack(e + "H", tiff[x:x + 2])[0]
            u32 = lambda x: struct.unpack(e + "I", tiff[x:x + 4])[0]

            def entries(ifd):
                for i in range(u16(ifd)):
                    p = ifd + 2 + i * 12
                    yield u16(p), u16(p + 2), u32(p + 4), p + 8

            for tag, typ, cnt, vp in entries(u32(4)):
                if tag == 0x8769:
                    for tag2, typ2, cnt2, vp2 in entries(u32(vp)):
                        if tag2 == 0x927C:
                            mn = tiff[u32(vp2):u32(vp2) + cnt2]
                            if mn[:10] != b"Apple iOS\0":
                                return None
                            me = ">" if mn[12:14] == b"MM" else "<"
                            n = struct.unpack(me + "H", mn[14:16])[0]
                            for i in range(n):
                                q = 16 + i * 12
                                t, ty, c, v = struct.unpack(me + "HHII", mn[q:q + 12])
                                if t == 0x11:
                                    return mn[v:v + c].rstrip(b"\0").decode()
            return None
        off += 2 + seglen
    return None


def read_mov_info(path):
    b = Path(path).read_bytes()
    info = {"tracks": [], "content_id": None, "still_time": None, "still_sample_ok": False}
    moov = next(x for x in iter_boxes(b) if x[0] == b"moov")
    ms, me = moov[1] + moov[3], moov[1] + moov[2]
    mvhd_o, _, mvhd_h = find_child(b, ms, me, b"mvhd")
    movie_ts = struct.unpack(">I", b[mvhd_o + mvhd_h + (20 if b[mvhd_o + mvhd_h] else 12):][:4])[0]
    for t, o, s, h in iter_boxes(b, ms, me):
        if t == b"trak":
            mdia = find_child(b, o + h, o + s, b"mdia")
            minf = find_child(b, mdia[0] + mdia[2], mdia[0] + mdia[1], b"minf")
            stbl = find_child(b, minf[0] + minf[2], minf[0] + minf[1], b"stbl")
            stsd = find_child(b, stbl[0] + stbl[2], stbl[0] + stbl[1], b"stsd")
            fmt = b[stsd[0] + stsd[2] + 12:stsd[0] + stsd[2] + 16]
            entry = {"format": fmt.decode("latin1"), "keys": []}
            if fmt == b"mebx":
                blob = b[stsd[0]:stsd[0] + stsd[1]]
                for key in (STILL_KEY, TRANSFORM_KEY, b"com.apple.quicktime.live-photo-info"):
                    if key in blob:
                        entry["keys"].append(key.decode())
                if STILL_KEY in blob:
                    edts = find_child(b, o + h, o + s, b"edts")
                    elst = find_child(b, edts[0] + edts[2], edts[0] + edts[1], b"elst")
                    first = struct.unpack(">I", b[elst[0] + elst[2] + 8:elst[0] + elst[2] + 12])[0]
                    mt = struct.unpack(">i", b[elst[0] + elst[2] + 12:elst[0] + elst[2] + 16])[0]
                    info["still_time"] = first / movie_ts if mt == -1 else 0.0
                    co = find_child(b, stbl[0] + stbl[2], stbl[0] + stbl[1], b"stco")
                    sz = find_child(b, stbl[0] + stbl[2], stbl[0] + stbl[1], b"stsz")
                    off = struct.unpack(">I", b[co[0] + co[2] + 8:co[0] + co[2] + 12])[0]
                    size = struct.unpack(">I", b[sz[0] + sz[2] + 4:sz[0] + sz[2] + 8])[0]
                    info["still_sample_ok"] = b[off:off + 9] == mebx_sample()[:9] and size > 0
            info["tracks"].append(entry)
        elif t == b"meta":
            blob = b[o:o + s]
            k = blob.find(b"com.apple.quicktime.content.identifier")
            d = blob.find(b"data", k + 40)
            if k >= 0 and d >= 0:
                info["content_id"] = blob[d + 12:d + 12 + 36].decode("ascii", "replace")
    return info


def check_pair(mov, jpg):
    ok = True
    info = read_mov_info(mov)
    jid = read_jpg_content_id(jpg)
    rows = [
        ("MOV 有视频轨", any(t["format"] in ("avc1", "hvc1", "hev1") for t in info["tracks"])),
        ("MOV 有 still-image-time 轨", STILL_KEY.decode() in sum((t["keys"] for t in info["tracks"]), [])),
        ("still-image-time 样本正确", info["still_sample_ok"]),
        ("MOV 里有 content.identifier", bool(info["content_id"])),
        ("JPG 里有 MakerNote 标识", bool(jid)),
        ("两边标识一致", bool(jid) and jid == info["content_id"]),
    ]
    for name, good in rows:
        ok &= bool(good)
        print("  [%s] %s" % ("通过" if good else "失败", name))
    if info["still_time"] is not None:
        print("  封面帧时间 %.3f 秒，标识 %s" % (info["still_time"], info["content_id"]))
    return ok


# ----------------------------------------------------------------- ffmpeg
def which_or_die(name):
    p = shutil.which(name)
    if not p:
        sys.exit("找不到 %s，请先安装 ffmpeg 并加入 PATH。" % name)
    return p


def probe(path):
    out = subprocess.run(
        [which_or_die("ffprobe"), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    num, den = (v.get("avg_frame_rate") or v["r_frame_rate"]).split("/")
    fps = float(num) / float(den) if float(den) else 30.0
    dur = float(j["format"].get("duration") or v.get("duration") or 0)
    has_audio = any(s["codec_type"] == "audio" for s in j["streams"])
    return int(v["width"]), int(v["height"]), fps, dur, has_audio


def even(n):
    return max(2, int(n) // 2 * 2)


def convert_one(src, out_dir, name, still, fps, max_side, crf, quiet=False):
    ffmpeg = which_or_die("ffmpeg")
    w, h, src_fps, dur, has_audio = probe(src)
    if dur <= 0:
        raise RuntimeError("读不到视频时长")
    fps = fps or min(round(src_fps) or 30, 60)
    k = min(1.0, max_side / max(w, h))
    tw, th = even(w * k), even(h * k)
    cid = str(uuid.uuid4()).upper()
    mov_out, jpg_out = out_dir / (name + ".MOV"), out_dir / (name + ".JPG")

    if still == "last":
        still_t = max(0.0, dur - 3.0 / fps)
    elif still == "first":
        still_t = 0.0
    elif still == "mid":
        still_t = dur / 2
    else:
        still_t = min(max(0.0, float(still)), max(0.0, dur - 1.0 / fps))

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        stage1, frame = tmp / "s1.mov", tmp / "frame.jpg"
        cmd = [ffmpeg, "-y", "-v", "error", "-i", str(src),
               "-vf", "scale=%d:%d:flags=lanczos,format=yuv420p" % (tw, th), "-r", "%g" % fps,
               "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-profile:v", "high",
               "-tag:v", "avc1", "-video_track_timescale", str(MEBX_TIMESCALE)]
        cmd += ["-c:a", "aac", "-b:a", "128k"] if has_audio else ["-an"]
        cmd += ["-map_metadata", "-1", "-f", "mov", str(stage1)]
        subprocess.run(cmd, check=True)
        add_still_track(stage1, mov_out, still_t, cid)
        subprocess.run([ffmpeg, "-y", "-v", "error", "-ss", "%.3f" % still_t, "-i", str(mov_out),
                        "-frames:v", "1", "-q:v", "2", str(frame)], check=True)
        jpg = splice_exif(frame.read_bytes(), exif_app1(cid, time.strftime("%Y:%m:%d %H:%M:%S")))
        jpg_out.write_bytes(jpg)
    if not quiet:
        print("%s -> %s / %s  (%dx%d, %.1fs, 封面帧 %.2fs)" % (Path(src).name, jpg_out.name, mov_out.name,
                                                             tw, th, dur, still_t))
    return mov_out, jpg_out


# ----------------------------------------------------------------- .pvt 实况照片包
PVT_PLIST = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>PFVideoComplementMetadataVersionKey</key>
	<string>1</string>
</dict>
</plist>
"""


def make_pvt(mov, jpg, pvt_root):
    """IMG_xxxx.pvt/ ：文件夹，里面是 JPG、MOV 和 metadata.plist（结构照 makelive 的 .pvt 包）"""
    pkg = Path(pvt_root) / (Path(jpg).stem + ".pvt")
    pkg.mkdir(parents=True, exist_ok=True)
    shutil.copy(jpg, pkg / Path(jpg).name)
    shutil.copy(mov, pkg / Path(mov).name)
    with open(pkg / "metadata.plist", "w", encoding="utf-8", newline="\n") as f:
        f.write(PVT_PLIST)
    return pkg


def zip_packages(pkgs, zip_path):
    """把若干 .pvt 文件夹打进一个 zip（不压缩，iPhone「文件」App 点一下就能解压）"""
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_STORED) as z:
        for pkg in pkgs:
            for f in sorted(Path(pkg).iterdir()):
                z.write(f, "%s/%s" % (Path(pkg).name, f.name))
    return Path(zip_path)


# ----------------------------------------------------------------- CLI
def collect(paths):
    files = []
    for p in map(Path, paths):
        if p.is_dir():
            files += sorted(f for f in p.iterdir() if f.suffix.lower() in VIDEO_EXT)
        elif p.is_file():
            files.append(p)
        else:
            print("跳过（不存在）:", p)
    return files


def main():
    ap = argparse.ArgumentParser(description="视频转苹果实况照片（JPG+MOV）")
    ap.add_argument("inputs", nargs="*", help="视频文件或文件夹")
    ap.add_argument("-o", "--out", default="live_out", help="输出目录（默认 live_out）")
    ap.add_argument("--still", default="last", help="封面帧：last(默认)/first/mid/秒数")
    ap.add_argument("--fps", type=float, default=0, help="输出帧率，默认跟随原视频（最高 60）")
    ap.add_argument("--max-side", type=int, default=1920, help="长边上限，默认 1920")
    ap.add_argument("--crf", type=int, default=18, help="画质，越小越清晰，默认 18")
    ap.add_argument("--prefix", default="IMG_", help="文件名前缀，默认 IMG_")
    ap.add_argument("--start", type=int, default=1, help="起始编号，默认 1")
    ap.add_argument("--no-zip", action="store_true", help="不打 zip（默认会把所有 .pvt 包打成「实况照片.zip」）")
    ap.add_argument("--check", action="store_true",
                    help="检查模式：参数给 .MOV 和 .JPG 各一个，或一个 .pvt 文件夹")
    a = ap.parse_args()

    if a.check:
        if len(a.inputs) == 1 and Path(a.inputs[0]).is_dir():
            d = Path(a.inputs[0])
            jpgs, movs = sorted(d.glob("*.JPG")) + sorted(d.glob("*.jpg")), sorted(d.glob("*.MOV")) + sorted(d.glob("*.mov"))
            if not jpgs or not movs:
                sys.exit("%s 里没有找到 JPG 和 MOV" % d)
            sys.exit(0 if check_pair(movs[0], jpgs[0]) else 1)
        if len(a.inputs) != 2:
            sys.exit("--check 需要两个参数（MOV 和 JPG），或一个 .pvt 文件夹")
        mov, jpg = sorted(a.inputs, key=lambda p: Path(p).suffix.lower() != ".mov")
        sys.exit(0 if check_pair(mov, jpg) else 1)

    files = collect(a.inputs)
    if not files:
        ap.error("没有找到视频文件")
    out = Path(a.out)
    pairs_dir, pvt_dir = out / "pairs", out / "pvt"
    pairs_dir.mkdir(parents=True, exist_ok=True)
    bad, pkgs = 0, []
    for i, f in enumerate(files, a.start):
        try:
            mov, jpg = convert_one(f, pairs_dir, "%s%04d" % (a.prefix, i), a.still, a.fps, a.max_side, a.crf)
            if check_pair(mov, jpg):
                pkgs.append(make_pvt(mov, jpg, pvt_dir))
            else:
                bad += 1
        except Exception as e:  # noqa: BLE001
            bad += 1
            print("失败 %s: %s" % (f, e))
    if pkgs and not a.no_zip:
        z = zip_packages(pkgs, out / "实况照片.zip")
        print("已打包 %d 个实况: %s" % (len(pkgs), z))
    print("完成：%d 个成功，%d 个失败。输出目录 %s" % (len(files) - bad, bad, out.resolve()))
    if pkgs:
        print("传到 iPhone：把 实况照片.zip 发到手机，在「文件」App 里点一下解压，再点开每个 .pvt 文件夹存入相册。")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
