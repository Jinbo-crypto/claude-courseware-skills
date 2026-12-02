"""课件总览图：把 prep 截好的每页缩略图排成“页面面板”样式的 1–2 张大图，并放进实况压缩包。

用法：python -X utf8 overview.py <课件.html> <工作目录> <实况照片.zip>
  读 <工作目录>/all/pNN.png（prep 生成）和课件里每页的 data-title，
  生成 <工作目录>/课件总览1.jpg（、课件总览2.jpg），再追加进 zip 根目录。
"""
import re
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

COLS, PER = 4, 24                     # 每张 4 列，最多 24 页（6 行）
CW, TH, LH, GAP = 500, 281, 78, 36    # 卡片宽、缩略图高、标题栏高、间距
BG, CARD, LINE = (233, 226, 214), (253, 249, 240), (226, 216, 198)
DOT, INK, NUM = (60, 122, 74), (40, 36, 32), (70, 70, 70)


def font(size):
    for f in ("msyh.ttc", "msyhbd.ttc", "simhei.ttf"):
        p = Path(r"C:\Windows\Fonts") / f
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def rounded(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = Image.new("RGBA", im.size)
    out.paste(im, (0, 0), m)
    return out


def slide_only(im):
    """prep 截图带右侧工具栏（约 84px）：切掉工具栏，再按 16:9 取左上角的舞台区域。"""
    w = im.width - round(84 * im.width / 1600)
    h = min(im.height, round(w * 9 / 16))
    w = min(w, round(h * 16 / 9))
    return im.crop((0, 0, w, h))


def main(html, work, zpath):
    s = Path(html).read_text(encoding="utf8")
    titles = [m.group(1) for m in re.finditer(r'<section[^>]*class="[^"]*\bslide\b[^>]*?data-title="([^"]*)"', s)]
    shots = sorted(Path(work, "all").glob("p*.png"))
    if not titles or len(titles) != len(shots):
        titles = (titles + [""] * len(shots))[:len(shots)]
    f_num, f_tit = font(34), font(34)
    outs = []
    for k, start in enumerate(range(0, len(shots), PER), 1):
        batch = shots[start:start + PER]
        rows = (len(batch) + COLS - 1) // COLS
        W = COLS * CW + (COLS + 1) * GAP
        H = rows * (TH + LH + 24) + (rows + 1) * GAP
        sheet = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(sheet)
        for j, p in enumerate(batch):
            n = start + j + 1
            x = GAP + (j % COLS) * (CW + GAP)
            y = GAP + (j // COLS) * (TH + LH + 24 + GAP)
            d.rounded_rectangle([x, y, x + CW, y + TH + LH + 24], 22, fill=CARD, outline=LINE, width=3)
            th = slide_only(Image.open(p).convert("RGB")).resize((CW - 24, TH - 12), Image.LANCZOS)
            sheet.paste(rounded(th, 14), (x + 12, y + 12), rounded(th, 14))
            cy = y + TH + 12 + LH // 2
            d.ellipse([x + 22, cy - 9, x + 40, cy + 9], fill=DOT)
            d.text((x + 56, cy), str(n), font=f_num, fill=NUM, anchor="lm")
            t = titles[start + j]
            while t and d.textlength(t, font=f_tit) > CW - 150:
                t = t[:-1]
            if t != titles[start + j]:
                t += "…"
            d.text((x + 120, cy), t, font=f_tit, fill=INK, anchor="lm")
        out = Path(work, "课件总览%d.jpg" % k)
        sheet.save(out, quality=88)
        outs.append(out)
    # 重写 zip：保留实况包，去掉旧的总览图，再放入新的
    zpath = Path(zpath)
    tmp = zpath.with_suffix(".tmp")
    with zipfile.ZipFile(zpath) as src, zipfile.ZipFile(tmp, "w", zipfile.ZIP_STORED) as dst:
        for info in src.infolist():
            if not info.filename.startswith("课件总览"):
                dst.writestr(info, src.read(info))
        for o in outs:
            dst.write(o, o.name)
    tmp.replace(zpath)
    for o in outs:
        print("总览图:", o)
    print("已加入:", zpath)


if __name__ == "__main__":
    main(*sys.argv[1:4])
