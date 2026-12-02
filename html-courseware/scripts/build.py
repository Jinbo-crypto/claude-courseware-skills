# -*- coding: utf-8 -*-
"""课件工具包 · 把一个课件目录生成为单文件 HTML 课件（边栏、编辑、页面管理等全部来自工具包）。

用法：
  python build.py <课件目录> [-o 输出.html] [--test]

<课件目录> 里放：
  deck.json    {"title": "课题", "out": "输出文件名.html", "theme": "light"}   out、theme 可省略；theme 默认 light（优先浅色，仅课文与浅色画风极度不契合时写 dark）
  slides.html  全部 <section class="slide" ...> 页面（必需）
  style.css    本课专用样式（可选，接在工具包 base.css 之后）
  art.js       本课脚本（可选，可定义 DEFS / ART / ACT / HOOK，见 references/authoring.md）

--test  生成测试版（带 window.__t 钩子），只给 check.mjs 自检用，不要交给老师。
生成的文件不引用任何外部文件，微信传过去直接双击就能用。
"""
import argparse, io, json, os, re, shutil, subprocess, sys, tempfile

KIT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'kit')


def rd(path):
    with io.open(path, encoding='utf-8-sig') as f:
        return f.read()


def rd_opt(path):
    return rd(path) if os.path.exists(path) else ''


def fail(msg):
    sys.stderr.write(u'错误：%s\n' % msg)
    sys.exit(1)


def build(deck_dir, out=None, test=False, quiet=False):
    deck_dir = os.path.abspath(deck_dir)
    meta_path = os.path.join(deck_dir, 'deck.json')
    meta = json.loads(rd(meta_path)) if os.path.exists(meta_path) else {}
    title = (meta.get('title') or os.path.basename(deck_dir)).strip()
    theme = (meta.get('theme') or 'light').strip().lower()
    if theme not in ('light', 'dark'):
        fail(u'deck.json 的 theme 只能是 light 或 dark，当前是：%s' % theme)
    if out is None:
        out = os.path.join(deck_dir, meta.get('out') or (title + u'课件.html'))
    out = os.path.abspath(out)

    slides_path = os.path.join(deck_dir, 'slides.html')
    if not os.path.exists(slides_path):
        fail(u'找不到 %s' % slides_path)
    slides = rd(slides_path).strip()
    css = (u'/*! kit:base.css */\n' + rd(os.path.join(KIT, 'base.css')).strip() +
           u'\n/*! deck:style.css */\n' + rd_opt(os.path.join(deck_dir, 'style.css')).strip())
    art = rd_opt(os.path.join(deck_dir, 'art.js')).strip()
    runtime = rd(os.path.join(KIT, 'runtime.js')).strip()
    if test:
        runtime += u'\n' + rd(os.path.join(KIT, 'testhook.js')).strip()

    # ---------- 检查（出错就停，警告照常生成） ----------
    warns = []
    secs = re.findall(r'<section\b[^>]*>', slides)
    slide_secs = [s for s in secs if re.search(r'class="[^"]*\bslide\b', s)]
    if not slide_secs:
        fail(u'slides.html 里没有 <section class="slide">')
    for i, s in enumerate(slide_secs, 1):
        t = re.search(r'data-title="([^"]*)"', s)
        if not t:
            warns.append(u'第 %d 页没有 data-title（页面管理里会显示空标题）' % i)
        elif u'学习目标' in t.group(1) or u'教学目标' in t.group(1):
            fail(u'第 %d 页「%s」：课件不放学习目标页' % (i, t.group(1)))
        if 'data-lesson=' not in s:
            warns.append(u'第 %d 页没有 data-lesson（默认按第一课时配色）' % i)
    if u'学习目标' in slides and not test:
        warns.append(u'slides.html 里出现了“学习目标”字样，确认不是目标页')
    if '</script' in (art + runtime).lower():
        fail(u'脚本里出现了 </script，会截断页面')
    if '</style' in css.lower():
        fail(u'样式里出现了 </style，会截断页面')
    for pat, what in ((r'<script\b', u'slides.html 里不能写 <script>，交互请用工具包的 data-act'),
                      (r'<style\b', u'slides.html 里不能写 <style>，样式放 style.css')):
        if re.search(pat, slides, re.I):
            fail(what)
    ext = re.findall(r'''(?:src|href)\s*=\s*["'](?:https?:)?//[^"']+|url\(\s*["']?(?:https?:)?//[^)]+|@import''', slides + css, re.I)
    if ext:
        warns.append(u'引用了外部资源（离线或微信传送后会失效）：%s' % ', '.join(sorted(set(ext))[:5]))
    if re.search(r'''\bsrc\s*=\s*["'](?!data:|#)[^"']+''', slides):
        warns.append(u'slides.html 引用了本地文件路径；图片请转成 data: 地址或上课时用“编辑 → 图片”插入')

    # 本课脚本单独包一层：里面的函数名不会和工具包重名冲突，只把 DEFS / ART / ACT / HOOK 交给工具包
    deck_js = u''
    if art:
        deck_js = (u'var KJ_DECK=(function(){\n/*! deck:art.js */\n' + art + u'\n/*! end:art.js */\n'
                   u"return {DEFS:typeof DEFS==='string'?DEFS:'',ART:typeof ART==='object'?ART:null,"
                   u"ACT:typeof ACT==='object'?ACT:null,HOOK:typeof HOOK==='object'?HOOK:null};\n})();\n"
                   u'var DEFS=KJ_DECK.DEFS,ART=KJ_DECK.ART,ACT=KJ_DECK.ACT,HOOK=KJ_DECK.HOOK;\n')
    js = u"(function(){\n'use strict';\n" + deck_js + u'/*! kit:runtime.js */\n' + runtime + u'\n})();'
    node = shutil.which('node')
    if node:
        fd, tmp = tempfile.mkstemp(suffix='.js')
        os.close(fd)
        try:
            with io.open(tmp, 'w', encoding='utf-8', newline='\n') as f:
                f.write(js)
            p = subprocess.run([node, '--check', tmp], capture_output=True)
            if p.returncode != 0:
                fail(u'脚本语法错误：\n' + p.stderr.decode('utf-8', 'replace'))
        finally:
            os.remove(tmp)
    else:
        warns.append(u'没有找到 node，跳过脚本语法检查')

    esc_title = title.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    doc = (u'<!doctype html>\n<html lang="zh-CN" data-theme="' + theme + u'">\n<head>\n<meta charset="utf-8">\n'
           u'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
           u'<title>' + esc_title + u'</title>\n<style id="deck-css">\n' + css + u'\n</style>\n</head>\n<body>\n'
           u'<div id="app">\n<div id="stage">\n<div id="deck">\n' + slides + u'\n</div>\n</div>\n</div>\n'
           u'<script id="deck-js">' + js + u'\n</script>\n</body>\n</html>\n')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with io.open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write(doc)
    if not quiet:
        for w in warns:
            print(u'警告：' + w)
        th_note = u'，深色模式' if theme == 'dark' else u''
        print(u'已生成 %s（%d KB，%d 页%s%s）' % (out, len(doc.encode('utf-8')) // 1024, len(slide_secs), th_note, u'，测试版' if test else u''))
    return out, warns


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass
    ap = argparse.ArgumentParser(description=u'生成单文件 HTML 课件')
    ap.add_argument('deck_dir')
    ap.add_argument('-o', '--out')
    ap.add_argument('--test', action='store_true', help=u'生成带测试钩子的版本（自检用）')
    a = ap.parse_args()
    build(a.deck_dir, a.out, a.test)
