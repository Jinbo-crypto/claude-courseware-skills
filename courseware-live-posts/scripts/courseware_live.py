#!/usr/bin/env python3
"""courseware_live.py - HTML 课件 -> 文案素材 + 实况照片包。三个子命令：

  prep   课件.html [--work 目录]
         复制课件到短路径、提取文字(text.txt)、注入虚拟时钟、给每一页截图并拼成带页号的缩略图 sheetN.jpg
  record 工作目录 --slides 1,2,13 [--hash-prefix p]
         逐帧录制指定页的动画，每页一个文件夹 fNN/ (30fps 的 JPG 序列)
  build  工作目录 输出目录 --pick "1:封面,2:导入,13:雪地捕鸟" [--start 201]
         把帧序列编成 MP4，再调用 make_live.py 生成 .pvt 实况包和 实况照片.zip

依赖：Python 3.8+（Pillow）、Node 22+、ffmpeg/ffprobe（PATH 里）、Microsoft Edge。
注意：Windows 上运行请用 `python -X utf8`，所有路径用 Windows 形式（C:\\...）。
"""
import argparse
import hashlib
import html
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
EDGE_CANDIDATES = [
    os.environ.get("EDGE", ""),
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]


def find_edge():
    for p in EDGE_CANDIDATES:
        if p and Path(p).exists():
            return p
    w = shutil.which("msedge") or shutil.which("chrome") or shutil.which("google-chrome")
    if w:
        return w
    sys.exit("找不到 Edge / Chrome，请设置环境变量 EDGE 指向浏览器可执行文件。")


def default_work(src):
    h = hashlib.md5(str(Path(src).resolve()).encode("utf8")).hexdigest()[:6]
    return Path(tempfile.gettempdir()) / ("cw_" + h)       # 路径要短，长路径在 Windows 上会出怪问题


def file_url(p):
    return "file:///" + str(Path(p).resolve()).replace("\\", "/")


def detect_hash_prefix(js):
    return "p" if re.search(r"#p\(\\d|\^#p", js) else ""


def prep(a):
    src = Path(a.html)
    work = Path(a.work) if a.work else default_work(src)
    work.mkdir(parents=True, exist_ok=True)
    (work / "all").mkdir(exist_ok=True)
    s = src.read_text(encoding="utf8")
    if a.dark or a.light:  # 指定深色/浅色录制：改 <html> 的 data-theme（课件里没存过主题时按它显示）
        theme = "dark" if a.dark else "light"
        s = re.sub(r'<html\b[^>]*>', lambda m: re.sub(r'\s*data-theme="[^"]*"', '', m.group(0))[:-1] + ' data-theme="%s">' % theme, s, count=1)
        (work / "src.html").write_text(s, encoding="utf8")
    else:
        shutil.copy(src, work / "src.html")

    n = len(re.findall(r'<section[^>]*class="[^"]*\bslide\b', s))
    js = "".join(re.findall(r"<script[^>]*>(.*?)</script>", s, flags=re.S))
    prefix = detect_hash_prefix(js)
    t = re.sub(r"<style.*?</style>|<script.*?</script>|<svg.*?</svg>", "", s, flags=re.S)
    t = re.sub(r"<section", "\n=====SECTION<section", t)
    t = re.sub(r"<[^>]+>", " ", t)
    t = html.unescape(re.sub(r"[ \t]+", " ", t))
    t = re.sub(r"\n\s*\n+", "\n", t)
    (work / "text.txt").write_text(t, encoding="utf8")

    make_deck_anim(work, s)

    edge = find_edge()
    base = file_url(work / "src.html")
    for k in range(1, n + 1):
        cmd = [edge, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1600,900",
               "--virtual-time-budget=5000", "--user-data-dir=" + str(work / "prof"),
               "--screenshot=" + str(work / "all" / ("p%02d.png" % k)),
               "%s?reveal&noui#%s%d" % (base, prefix, k)]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    make_sheets(work, n)
    print("工作目录:", work)
    print("页数: %d   页号前缀: %r   文字: %s" % (n, prefix, work / "text.txt"))
    print("缩略图: " + ", ".join(str(p) for p in sorted(work.glob("sheet*.jpg"))))
    if n == 0:
        print("警告：没识别到页（<section class=\"slide\">），请检查课件结构。")


def make_deck_anim(work, s=None):
    """把 head.html / tail.html 注入课件，得到录制用的 deck_anim.html（record 每次都重做，改了 tail.html 立即生效）。"""
    if s is None:
        s = (work / "src.html").read_text(encoding="utf8")
    head = (HERE / "head.html").read_text(encoding="utf8")
    tail = (HERE / "tail.html").read_text(encoding="utf8")
    i = s.find("<head>")
    j = s.rfind("</body>")
    if i < 0 or j < 0:
        sys.exit("课件里找不到 <head> 或 </body>，没法注入。")
    (work / "deck_anim.html").write_text(s[:i + 6] + head + s[i + 6:j] + tail + s[j:], encoding="utf8")


def make_sheets(work, n):
    from PIL import Image, ImageDraw, ImageFont
    try:
        font = ImageFont.load_default(size=30)
    except TypeError:
        font = ImageFont.load_default()
    files = sorted((work / "all").glob("p*.png"))
    for sheet, k in enumerate(range(0, len(files), 12)):
        im = Image.new("RGB", (4 * 640, 3 * 360), "white")
        for j, f in enumerate(files[k:k + 12]):
            tile = Image.open(f).convert("RGB").resize((636, 358))
            d = ImageDraw.Draw(tile)
            d.rectangle([0, 0, 64, 40], fill=(200, 30, 30))
            d.text((8, 4), str(k + j + 1), fill="white", font=font)
            im.paste(tile, ((j % 4) * 640, (j // 4) * 360))
        im.save(work / ("sheet%d.jpg" % sheet), quality=82)


def record(a):
    work = Path(a.work)
    env = dict(os.environ, EDGE=find_edge(), HASH_PREFIX=a.hash_prefix)
    slides = [int(x) for x in a.slides.split(",") if x.strip()]
    make_deck_anim(work)

    def one(k):
        out = work / ("f%02d" % k)
        if out.exists():
            shutil.rmtree(out)
        r = subprocess.run(["node", str(HERE / "rec.mjs"), file_url(work / "deck_anim.html"), str(k), str(out)],
                           env=env, cwd=str(work), timeout=900)
        if not r.returncode:
            fixed = repair_frames(out)
            if fixed:
                print("第 %d 页：修掉坏帧 %s" % (k, fixed))
        return k, r.returncode

    with ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:    # 每页独立浏览器，可并行
        bad = [k for k, rc in ex.map(one, slides) if rc]
    if bad:
        sys.exit("这些页录制失败：%s" % bad)


def repair_frames(folder):
    """修坏帧：浏览器截图偶尔把画面截成拼贴（只坏 1–2 帧，前后都正常），用前一帧替换。返回修掉的帧号。"""
    from PIL import Image, ImageChops, ImageStat

    fs = sorted(Path(folder).glob("f*.jpg"))

    def thumb(f):
        im = Image.open(f)
        im.draft("L", (240, 135))               # JPEG 直接低分辨率解码，快很多
        return im.convert("L").resize((240, 135))

    t = [thumb(f) for f in fs]

    def diff(i, j):
        return ImageStat.Stat(ImageChops.difference(t[i], t[j])).mean[0]

    bad, T = set(), 1.5
    for i in range(1, len(t) - 1):              # 跳走又跳回：坏 1 帧
        a, b = diff(i - 1, i), diff(i, i + 1)
        if a > T and b > T and diff(i - 1, i + 1) < .6 * min(a, b):
            bad.add(i)
    for i in range(1, len(t) - 2):              # 连坏 2 帧
        a, b = diff(i - 1, i), diff(i + 1, i + 2)
        if a > T and b > T and diff(i, i + 1) < .6 * min(a, b) and diff(i - 1, i + 2) < .6 * min(a, b):
            bad.update((i, i + 1))
    n = len(t) - 1                              # 最后一帧是实况封面，单独查
    if n >= 2 and diff(n - 1, n) > T and diff(n - 2, n - 1) < .6 * diff(n - 1, n):
        bad.add(n)
    for i in sorted(bad):
        k = i - 1
        while k in bad:
            k -= 1
        shutil.copyfile(fs[k], fs[i])
    return sorted(bad)


def fix(a):
    work = Path(a.work)
    dirs = [work / ("f%02d" % int(k)) for k in a.slides.split(",") if k.strip()] if a.slides else sorted(work.glob("f[0-9][0-9]"))
    for d in dirs:
        r = repair_frames(d)
        if r:
            print("%s：修掉坏帧 %s" % (d.name, r))


def build(a):
    work, out = Path(a.work), Path(a.out)
    mp4s = out / "MP4视频"
    mp4s.mkdir(parents=True, exist_ok=True)
    picks = [p.split(":", 1) for p in a.pick.split(",") if p.strip()]
    for i, (k, label) in enumerate(picks, 1):
        frames = work / ("f%02d" % int(k))
        if not frames.exists():
            sys.exit("没有第 %s 页的帧，先运行 record" % k)
        dst = mp4s / ("%02d-%s.mp4" % (i, label))   # 补零：超过 9 张时 1、10、11 不会排乱
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", str(frames / "f%04d.jpg"),
                        "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], check=True)
        print("MP4:", dst.name)
    r = subprocess.run([sys.executable, "-X", "utf8", str(HERE / "make_live.py"), str(mp4s),
                        "-o", str(out / "实况输出"), "--start", str(a.start)])
    sys.exit(r.returncode)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prep"); p.add_argument("html"); p.add_argument("--work")
    p.add_argument("--dark", action="store_true", help="用课件的深色版截图和录制")
    p.add_argument("--light", action="store_true", help="用课件的浅色版截图和录制（课件默认是深色时用）")
    p = sub.add_parser("record"); p.add_argument("work"); p.add_argument("--slides", required=True)
    p.add_argument("--hash-prefix", default=""); p.add_argument("--jobs", type=int, default=4, help="同时录几页")
    p = sub.add_parser("fix"); p.add_argument("work"); p.add_argument("--slides", default="", help="默认查全部已录的页")
    p = sub.add_parser("build"); p.add_argument("work"); p.add_argument("out")
    p.add_argument("--pick", required=True); p.add_argument("--start", type=int, default=201)
    a = ap.parse_args()
    {"prep": prep, "record": record, "fix": fix, "build": build}[a.cmd](a)


if __name__ == "__main__":
    main()
