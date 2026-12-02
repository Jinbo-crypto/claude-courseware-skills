# -*- coding: utf-8 -*-
"""课件工具包 · 把已经生成的单文件课件（包括老师在浏览器里改过、保存过的）拆回课件目录。

用法：
  python unpack.py <课件.html> <课件目录> [--force]

拆出来的：
  deck.json    课题（取自 <title>）和输出文件名（取自原文件名）
  slides.html  全部页面 —— 老师改过的字、插入的图片视频、调过的页序、隐藏的页都在里面
  style.css    本课专用样式
  art.js       本课脚本（插画 / 本课按钮 / 动画），没有就不生成
工具包本身（base.css、runtime.js）不拆：重新生成时总是用最新的工具包。

典型用途 —— 工具包更新后，给已经交付的课件换上新工具栏，老师的修改全部保留：
  python unpack.py 旧课件.html 目录
  python build.py 目录 -o 新课件.html
"""
import argparse, html as htmllib, io, json, os, re, sys

M_STYLE = u'/*! deck:style.css */'
M_ART, M_ART_END = u'/*! deck:art.js */', u'/*! end:art.js */'


def rd(path):
    with io.open(path, encoding='utf-8') as f:
        return f.read()


def wr(path, text):
    with io.open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def fail(msg):
    sys.stderr.write(u'错误：%s\n' % msg)
    sys.exit(1)


def unpack(src, deck_dir, force=False):
    doc = rd(src)
    not_kit = u'这个文件不是用课件工具包生成的，没法自动拆开'

    m = re.search(r'<style id="deck-css">(.*?)</style>', doc, re.S)
    if not m:
        fail(u'找不到 <style id="deck-css">：' + not_kit)
    k = m.group(1).find(M_STYLE)
    if k < 0:
        fail(u'样式里没有本课样式的标记：' + not_kit)
    style = m.group(1)[k + len(M_STYLE):].strip()

    m = re.search(r'<script id="deck-js">(.*?)</script>', doc, re.S)
    if not m:
        fail(u'找不到 <script id="deck-js">：' + not_kit)
    js = m.group(1)
    a = js.find(M_ART)
    b = js.find(M_ART_END, a + 1) if a >= 0 else -1
    art = js[a + len(M_ART):b].strip() if a >= 0 and b > a else u''

    a, b = doc.find(u'<div id="deck">'), doc.find(u'<script id="deck-js">')
    if a < 0 or b < a:
        fail(u'找不到页面区 <div id="deck">：' + not_kit)
    body, n = re.subn(r'\s*</div>\s*</div>\s*</div>\s*$', u'', doc[a + len(u'<div id="deck">'):b])
    if n != 1:
        fail(u'页面区的结构和预期不同（#deck / #stage / #app），没有拆开')
    slides = body.strip()
    count = len(re.findall(r'<section\b[^>]*\bclass="[^"]*\bslide\b', slides))
    if not count:
        fail(u'页面区里没有 <section class="slide">')

    t = re.search(r'<title>(.*?)</title>', doc, re.S)
    title = htmllib.unescape(t.group(1)).strip() if t else u''
    th = re.search(r'<html\b[^>]*\bdata-theme="([^"]+)"', doc, re.I)
    theme = th.group(1).strip().lower() if th and th.group(1).strip().lower() in ('light', 'dark') else 'light'
    meta = {'title': title or os.path.splitext(os.path.basename(src))[0], 'out': os.path.basename(src)}
    if theme == 'dark':
        meta['theme'] = 'dark'

    deck_dir = os.path.abspath(deck_dir)
    if os.path.isdir(deck_dir) and os.listdir(deck_dir) and not force:
        fail(u'目录 %s 不是空的；确定要覆盖就加 --force' % deck_dir)
    os.makedirs(deck_dir, exist_ok=True)
    wr(os.path.join(deck_dir, 'deck.json'), json.dumps(meta, ensure_ascii=False, indent=2) + u'\n')
    wr(os.path.join(deck_dir, 'slides.html'), slides + u'\n')
    wr(os.path.join(deck_dir, 'style.css'), style + u'\n')
    art_path = os.path.join(deck_dir, 'art.js')
    if art:
        wr(art_path, art + u'\n')
    elif os.path.exists(art_path):
        os.remove(art_path)
    hidden = len(re.findall(r'<section\b[^>]*\bdata-skip\b', slides))
    print(u'已拆到 %s：%d 页%s，本课样式 %d KB%s' % (
        deck_dir, count, u'（其中 %d 页隐藏）' % hidden if hidden else u'',
        len(style.encode('utf-8')) // 1024, u'，本课脚本 %d KB' % (len(art.encode('utf-8')) // 1024) if art else u'，没有本课脚本'))
    return deck_dir


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass
    ap = argparse.ArgumentParser(description=u'把单文件课件拆回课件目录')
    ap.add_argument('html')
    ap.add_argument('deck_dir')
    ap.add_argument('--force', action='store_true', help=u'目录不空也覆盖')
    a = ap.parse_args()
    unpack(a.html, a.deck_dir, a.force)
