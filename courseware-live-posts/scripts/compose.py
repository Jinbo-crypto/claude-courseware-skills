#!/usr/bin/env python3
"""compose.py - 把录好的课件帧合成竖版 3:4 实况（1440×1920）：第 1 张封面 + 14 张“上下双页同播”。

用法：python -X utf8 compose.py <工作目录> <输出目录> --plan plan.json [--only 1,2,9] [--no-live]

plan.json：
{
  "name": "《出师表》三课时",            // 页脚用
  "start": 1601,                         // 实况编号段
  "cover": {
    "slide": 1,                          // 封面页页号，原样放在中间，不改设计
    "kicker": "九年级语文 · 三课时 HTML 课件",
    "hook": ["出师一表真名世", "千载谁堪伯仲间"],  // 上方大字（一行一项）：课文原句或名家名句
    "cite": "陆游《书愤》",                // 大字出处
    "thumbs": [[2, "读通一段，点亮一颗星"], ...],  // 下方小图：页号、一行说明（最多 3 个，别重复封面已有的字）
    "foot": "动画 · 计时器 · 小组合作 · 课堂检测"  // 只用课件字体里有的字，脚本会提示缺字
  },
  "pairs": [ {"a": 3, "b": 4, "tag": "第一课时 · 导入", "head": "同一个人，写给两个孩子"}, ... ]
}

做法：Edge 渲染一张“画框”PNG（背景+文字，字体取自课件本身），在放课件的位置挖透明窗；
ffmpeg 把两段帧序列铺到底层、画框盖在上面，两段同时开始，短的一段停在最后一帧等长的。
"""
import argparse
import base64
import io
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from courseware_live import file_url, find_edge  # noqa: E402
from overview import slide_only  # noqa: E402

W, H = 1440, 1920           # 竖版 3:4
SW, SH = 1376, 774          # 课件窗口（16:9）
MX = (W - SW) // 2
DUO_Y = (238, 1040)         # 双页：上下两窗的顶边
COVER_Y = 520               # 封面：课件窗顶边
R = 18                      # 窗口圆角


# ------------------------------------------------------------------ 颜色与字体
def ring_color(img):
    """取画面四周一圈的中位色当纸色，保证和课件本页同色。"""
    im = img.convert("RGB").resize((192, 108))
    px = [im.getpixel((x, y)) for x in range(192) for y in (2, 105)] + \
         [im.getpixel((x, y)) for y in range(108) for x in (2, 189)]
    return tuple(sorted(p[i] for p in px)[len(px) // 2] for i in range(3))


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(c):
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255


def last_frame(work, k):
    fs = sorted((work / ("f%02d" % k)).glob("f*.jpg"))
    if not fs:
        sys.exit("没有第 %d 页的帧，先运行 record" % k)
    return fs


def paper_of(work, ks):
    cs = [ring_color(Image.open(last_frame(work, k)[-1])) for k in ks]
    return max(cs, key=lum)                    # 两页取较亮的纸色，暗页不把背景带脏


def deck_font(work):
    """把课件内嵌字体抽成 css，返回 (css, 字体里有的字集合)。"""
    s = (work / "src.html").read_text(encoding="utf8")
    faces = re.findall(r"@font-face\s*\{[^}]*\}", s)
    if not faces:
        return "", "serif", None
    name = re.search(r'font-family:\s*"?([^";]+)', faces[0]).group(1)
    cmap = None
    try:
        from fontTools.ttLib import TTFont
        b = re.search(r"base64,([A-Za-z0-9+/=]+)", faces[0]).group(1)
        cmap = set(TTFont(io.BytesIO(base64.b64decode(b))).getBestCmap())
    except Exception as e:                     # 没装 brotli 之类时只是不校验
        print("（字体校验跳过：%s）" % e)
    return "\n".join(faces), '"%s","KaiTi","STKaiti",serif' % name, cmap


def check_glyphs(text, cmap, where):
    if cmap is None:
        return
    miss = sorted({c for c in text if ord(c) not in cmap and not c.isspace()})
    if miss:
        print("⚠ %s：课件字体没有这些字，会回退成楷体：%s" % (where, "".join(miss)))


# ------------------------------------------------------------------ 画框
def grain(size, base, amount=3):
    """纸纹：低对比噪点 + 轻微暗角。"""
    w, h = size
    noise = Image.effect_noise((w // 2, h // 2), 26).resize((w, h)).filter(ImageFilter.GaussianBlur(.8))
    out = Image.new("RGB", size, base)
    px = Image.merge("RGB", [noise.point(lambda v, c=c: max(0, min(255, c + (v - 128) * amount / 26))) for c in base])
    out.paste(px)
    return out


def shoot(html_path, png):
    edge = find_edge()
    subprocess.run([edge, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--window-size=%d,%d" % (W, H), "--force-device-scale-factor=1",
                    "--virtual-time-budget=4000", "--user-data-dir=" + str(html_path.parent / "prof"),
                    "--screenshot=" + str(png), file_url(html_path)],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    im = Image.open(png).convert("RGB")
    if im.size != (W, H):
        sys.exit("画框截图尺寸不对：%s" % (im.size,))
    return im


def punch(im, windows):
    """在画框上挖圆角透明窗（4 倍抗锯齿）。"""
    S = 4
    m = Image.new("L", (W * S, H * S), 255)
    d = ImageDraw.Draw(m)
    for (x, y) in windows:
        d.rounded_rectangle([x * S, y * S, (x + SW) * S - 1, (y + SH) * S - 1], R * S, fill=0)
    out = im.convert("RGBA")
    out.putalpha(m.resize((W, H), Image.LANCZOS))
    return out


PAGE = """<!doctype html><meta charset=utf-8><style>{font}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{position:relative;font-family:{ff};color:{ink};background:url("{bg}") 0 0/100% 100%}}
.b{{-webkit-text-stroke:.014em currentColor}}
.win{{position:absolute;left:{MX}px;width:{SW}px;height:{SH}px;border-radius:{R}px;box-shadow:0 10px 34px {shadow},0 0 0 2px {line}}}
.tag{{position:absolute;left:{MX}px;top:44px;font-size:42px;letter-spacing:.08em;color:{acc}}}
.head{{position:absolute;left:{MX}px;right:{MX}px;top:104px;font-size:82px;line-height:1.2;white-space:nowrap}}
.foot{{position:absolute;left:{MX}px;right:{MX}px;bottom:30px;display:flex;justify-content:space-between;font-size:40px;color:{sub}}}
.kick{{position:absolute;left:0;right:0;top:78px;text-align:center;font-size:48px;letter-spacing:.12em;color:{acc}}}
.hook{{position:absolute;left:0;right:0;top:150px;text-align:center;font-size:124px;line-height:1.2;letter-spacing:.03em}}
.cite{{position:absolute;left:0;right:0;top:450px;text-align:center;font-size:40px;letter-spacing:.06em;color:{sub}}}
.th{{position:absolute;top:{TY}px;width:440px}}
.th img{{display:block;width:440px;height:248px;border-radius:10px;box-shadow:0 6px 20px {shadow},0 0 0 2px {line}}}
.th span{{display:block;margin-top:18px;text-align:center;font-size:40px;white-space:nowrap}}
.cf{{position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:42px;letter-spacing:.04em;color:{sub}}}
</style>{body}"""


def style_vars(paper, acc):
    dark = lum(paper) < .5
    ink = "#f4ecd9" if dark else "#2a221a"
    sub = "rgba(244,236,217,.72)" if dark else "rgba(42,34,26,.68)"
    return dict(ink=ink, sub=sub, acc=acc, line="rgba(255,255,255,.14)" if dark else "rgba(90,66,30,.22)",
                shadow="rgba(0,0,0,.5)" if dark else "rgba(70,50,20,.24)")


def render_frame(tmp, name, body, bg_png, paper, acc, font, ff, windows):
    v = style_vars(paper, acc)
    html = PAGE.format(font=font, W=W, H=H, MX=MX, SW=SW, SH=SH, R=R, TY=COVER_Y + SH + 40, ff=ff,
                       bg=file_url(bg_png), body=body, **v)
    p = tmp / (name + ".html")
    p.write_text(html, encoding="utf8")
    im = shoot(p, tmp / (name + "_o.png"))
    out = tmp / (name + ".png")
    punch(im, windows).save(out)
    return out


def duo_frame(work, tmp, i, total, it, plan, font, ff, cmap):
    paper = hex_rgb(it["paper"]) if it.get("paper") else paper_of(work, [it["a"], it["b"]])   # plan 里可写 "paper":"#rrggbb" 指定底色
    bg = tmp / ("bg%02d.png" % i)
    grain((W, H), paper).save(bg)
    acc = it.get("acc") or plan.get("acc", {}).get(str(it.get("lesson", "")), "#a92a16")
    check_glyphs(it["tag"] + it["head"] + plan["name"], cmap, "第 %d 张" % i)
    body = ('<div class="tag">{tag}</div><div class="head b">{head}</div>'
            '<div class="win" style="top:{a}px"></div><div class="win" style="top:{b}px"></div>'
            '<div class="foot"><span>{name}</span><span>{i:02d} / {n:02d}</span></div>').format(
        tag=it["tag"], head=it["head"], a=DUO_Y[0], b=DUO_Y[1], name=plan["name"], i=i, n=total)
    return render_frame(tmp, "frame%02d" % i, body, bg, paper, acc, font, ff, [(MX, y) for y in DUO_Y])


def cover_bg(work, tmp, k, paper):
    """底图：藏掉文字的封面放大铺满，再蒙一层同色纸，天文图隐在四周。"""
    plate = tmp / "plate.png"
    env = dict(os.environ, EDGE=find_edge(), PLATE=str(plate), DSF="2")
    subprocess.run(["node", str(HERE / "rec.mjs"), file_url(work / "deck_anim.html"), str(k), str(tmp / "plate_x")],
                   env=env, cwd=str(work), timeout=300, check=True)
    im = Image.open(plate).convert("RGB")
    s = H / im.height
    im = im.resize((round(im.width * s), H), Image.LANCZOS)
    x = max(0, im.width - W - round(im.width * .02))       # 天文图在封面右侧
    im = im.crop((x, 0, x + W, H))
    veil = grain((W, H), paper)
    out = tmp / "cover_bg.png"
    Image.blend(im, veil, .42).save(out)
    return out


def cover_frame(work, tmp, total, c, plan, font, ff, cmap):
    k = c["slide"]
    paper = hex_rgb(c["paper"]) if c.get("paper") else paper_of(work, [k])
    bg = cover_bg(work, tmp, k, paper)
    th, xs = "", [MX + j * (440 + 28) for j in range(3)]
    text = c["kicker"] + "".join(c["hook"]) + c.get("cite", "") + c.get("foot", "")
    for j, (p, t1) in enumerate(c.get("thumbs", [])[:3]):
        src = Image.open(work / "all" / ("p%02d.png" % p)).convert("RGB")
        f = tmp / ("th%d.png" % j)
        slide_only(src).resize((880, 495), Image.LANCZOS).save(f)
        th += '<div class="th" style="left:%dpx"><img src="%s"><span>%s</span></div>' % (xs[j], file_url(f), t1)
        text += t1
    check_glyphs(text, cmap, "封面")
    body = ('<div class="kick">{k}</div><div class="hook b">{h}</div><div class="cite">{ct}</div><div class="win" style="top:{y}px"></div>{th}'
            '<div class="cf">{f}</div>').format(k=c["kicker"], h="<br>".join(c["hook"]), ct=c.get("cite", ""), y=COVER_Y, th=th, f=c.get("foot", ""))
    acc = c.get("acc", "#7c5a10")
    return render_frame(tmp, "frame01", body, bg, paper, acc, font, ff, [(MX, COVER_Y)])


# ------------------------------------------------------------------ 视频
def encode(work, frame_png, wins, out):
    """wins=[(页号, 窗口y), ...]：同时开始，短的停在最后一帧。"""
    n = max(len(last_frame(work, k)) for k, _ in wins)
    dur = n / 30
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for k, _ in wins:
        cmd += ["-framerate", "30", "-i", str(work / ("f%02d" % k) / "f%04d.jpg")]
    cmd += ["-loop", "1", "-framerate", "30", "-i", str(frame_png)]
    fc = ["color=c=black:s=%dx%d:r=30:d=%.3f[b0]" % (W, H, dur)]
    for i, (k, y) in enumerate(wins):
        pad = (n - len(last_frame(work, k))) / 30
        fc.append("[%d:v]scale=%d:%d:flags=lanczos,format=yuv420p,tpad=stop_mode=clone:stop_duration=%.3f[s%d]" % (i, SW, SH, pad + .1, i))
        fc.append("[b%d][s%d]overlay=%d:%d:eof_action=repeat[b%d]" % (i, i, MX, y, i + 1))
    fc.append("[b%d][%d:v]overlay=0:0:shortest=1,format=yuv420p[v]" % (len(wins), len(wins)))
    cmd += ["-filter_complex", ";".join(fc), "-map", "[v]", "-t", "%.3f" % dur, "-c:v", "libx264", "-preset", "slow",
            "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    return dur


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("work"); ap.add_argument("out"); ap.add_argument("--plan", required=True)
    ap.add_argument("--only", default="", help="只重做这几张，如 1,2,9")
    ap.add_argument("--no-live", action="store_true", help="只出 MP4 和画框，不打实况包")
    a = ap.parse_args()
    work, out = Path(a.work), Path(a.out)
    plan = json.loads(Path(a.plan).read_text(encoding="utf8"))
    tmp = work / "compose"; tmp.mkdir(exist_ok=True)
    mp4s = out / "MP4视频"; mp4s.mkdir(parents=True, exist_ok=True)
    font, ff, cmap = deck_font(work)
    pairs = plan["pairs"]
    total = 1 + len(pairs)
    only = {int(x) for x in a.only.split(",") if x.strip()}
    if not only or 1 in only:
        f = cover_frame(work, tmp, total, plan["cover"], plan, font, ff, cmap)
        d = encode(work, f, [(plan["cover"]["slide"], COVER_Y)], mp4s / "01-封面.mp4")
        print("01 封面 %.1fs" % d)
    for i, it in enumerate(pairs, 2):
        if only and i not in only:
            continue
        f = duo_frame(work, tmp, i, total, it, plan, font, ff, cmap)
        d = encode(work, f, [(it["a"], DUO_Y[0]), (it["b"], DUO_Y[1])],
                   mp4s / ("%02d-%d+%d.mp4" % (i, it["a"], it["b"])))
        print("%02d P%d + P%d %.1fs" % (i, it["a"], it["b"], d))
    if a.no_live:
        return
    live = out / "实况输出"
    if live.exists():
        shutil.rmtree(live)
    r = subprocess.run([sys.executable, "-X", "utf8", str(HERE / "make_live.py"), str(mp4s), "-o", str(live),
                        "--start", str(plan.get("start", 1))])
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
