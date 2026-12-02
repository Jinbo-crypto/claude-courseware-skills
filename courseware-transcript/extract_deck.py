#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
单文件离线 HTML 课件结构化提取工具（供编写配套《教学逐字稿》使用）。

用法：
  python -X utf8 extract_deck.py "<课件.html>" -o "<输出.md>"

功能：
  1. 自动剥离 HTML 内嵌 base64 图片/字体/视频数据，保留完整 DOM 与教学文本；
  2. 逐页（1..N）输出页码、课时属性、短标题、页眉、分步动画（data-step）、点击显隐（.rv/.mark）、
     计时器、自定义交互按钮（data-act）、SVG 图内标签（data-label）及教师备注（aside.notes）；
  3. 自动提取课件底部本课专属脚本（ART / ACT / HOOK）交互摘要；
  4. 若课件同目录存在配套《教学设计.docx》，自动提取至输出文件同目录的 design_doc.txt 供参考。
"""

import argparse
import os
import re
from html.parser import HTMLParser

try:
    import docx
except ImportError:
    docx = None

VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img",
    "input", "link", "meta", "param", "source", "track", "wbr",
}


class Node:
    __slots__ = ("tag", "attrs", "children", "text")

    def __init__(self, tag=None, attrs=None, text=None):
        self.tag = tag
        self.attrs = attrs or {}
        self.children = []
        self.text = text

    def get_text(self, sep=""):
        if self.tag is None:
            return self.text or ""
        parts = [c.get_text(sep) for c in self.children]
        parts = [p for p in parts if p]
        return sep.join(parts)

    def find_all(self, tags=None):
        res = []
        for c in self.children:
            if c.tag is not None:
                if tags is None or c.tag in tags:
                    res.append(c)
                res.extend(c.find_all(tags))
        return res


class MiniDOM(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        n = Node(t, {k.lower(): (v if v is not None else "") for k, v in attrs})
        self.stack[-1].children.append(n)
        if t not in VOID_TAGS:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        t = tag.lower()
        n = Node(t, {k.lower(): (v if v is not None else "") for k, v in attrs})
        self.stack[-1].children.append(n)

    def handle_endtag(self, tag):
        t = tag.lower()
        for idx in range(len(self.stack) - 1, 0, -1):
            if self.stack[idx].tag == t:
                del self.stack[idx:]
                break

    def handle_data(self, data):
        if data:
            self.stack[-1].children.append(Node(None, None, data))


def clean_ws(s):
    return re.sub(r"[ \t\r\f\v]+", " ", s).strip()


def render_node(node):
    if node.tag is None:
        return clean_ws(node.text or "")
    name = node.tag
    if name in ("script", "style", "canvas", "defs", "audio"):
        return ""
    if name == "video":
        return "[内嵌视频]"
    if name == "svg":
        texts = [clean_ws(t.get_text()) for t in node.find_all({"text", "tspan"}) if clean_ws(t.get_text())]
        labels = [g.attrs.get("data-label") for g in node.find_all() if g.attrs.get("data-label")]
        parts = []
        if labels:
            parts.append("插画部件:" + "/".join(dict.fromkeys(labels)))
        if texts:
            parts.append("图内文字:" + " | ".join(dict.fromkeys(texts[:20])))
        return ("[" + "; ".join(parts) + "]") if parts else ""
    if name == "br":
        return "\n"
    if name == "ruby":
        base_parts, rt_parts = [], []
        for c in node.children:
            if c.tag == "rt":
                rt_parts.append(clean_ws(c.get_text()))
            elif c.tag != "rp":
                base_parts.append(render_node(c))
        b = "".join(base_parts)
        r = "".join(rt_parts)
        return f"{b}({r})" if r else b
    if name == "table":
        rows_md = []
        for tr in node.find_all({"tr"}):
            cells = []
            for cell in [c for c in tr.children if c.tag in ("th", "td")]:
                ct = clean_ws(render_children(cell)).replace("\n", " / ")
                c_step = cell.attrs.get("data-step")
                c_act = cell.attrs.get("data-act")
                pre = ""
                if c_step:
                    pre += f"[步{c_step}]"
                if c_act:
                    pre += f"[点:{c_act}]"
                cells.append(pre + ct)
            if any(cells):
                rows_md.append(" | ".join(cells))
        return "\n  [表格]\n  " + "\n  ".join(rows_md) + "\n"

    attrs = node.attrs
    classes = attrs.get("class", "").split()
    prefix_tags = []
    if attrs.get("data-step"):
        prefix_tags.append(f"步{attrs['data-step']}")
    if attrs.get("data-label"):
        prefix_tags.append(f"标:{attrs['data-label']}")
    if attrs.get("data-act"):
        k = attrs.get("data-k")
        prefix_tags.append(f"交互:{attrs['data-act']}" + (f"({k})" if k else ""))
    if attrs.get("data-sec"):
        prefix_tags.append(f"计时:{attrs['data-sec']}秒")
    if attrs.get("data-art"):
        prefix_tags.append(f"插画:{attrs['data-art']}")
    if "rv" in classes:
        prefix_tags.append("点显答案")
    if "mark" in classes:
        prefix_tags.append("重点标")
    if "fast" in classes:
        prefix_tags.append("知者加速")
    if "opt" in classes:
        prefix_tags.append("选用")
    if attrs.get("data-g"):
        prefix_tags.append(f"词组{attrs['data-g']}")

    inner = render_children(node)
    if not inner and not prefix_tags:
        return ""
    tag_str = ("【" + ",".join(prefix_tags) + "】") if prefix_tags else ""

    block_tags = (
        "div", "p", "h1", "h2", "h3", "h4", "li", "header",
        "footer", "article", "blockquote", "figure", "figcaption", "dt", "dd",
    )
    if name in block_tags:
        return f"\n{tag_str}{inner}"
    elif name == "button":
        return f" [{tag_str}按钮:{inner}] "
    else:
        return f"{tag_str}{inner}"


def render_children(node):
    parts = []
    for c in node.children:
        r = render_node(c)
        if r:
            parts.append(r)
    text = "".join(parts)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def extract_script_summary(raw_nob64):
    scripts = re.findall(r"<script[^>]*>(.*?)</script>", raw_nob64, re.S | re.I)
    custom_snippets = []
    for sc in scripts:
        if any(tok in sc for tok in ("var ART", "var ACT", "var HOOK", "const ART", "const ACT", "const HOOK", "resetCounts")):
            art_keys = re.findall(r'["\']?([A-Za-z0-9_-]+)["\']?\s*:\s*function\s*\([^)]*\)', sc)
            labels = re.findall(r'data-label=["\']([^"\']+)["\']', sc)
            m_act = re.search(r"(?:var|const|let)\s+ACT\s*=\s*\{(.*?)\n\};", sc, re.S)
            m_hook = re.search(r"(?:var|const|let)\s+HOOK\s*=\s*\{(.*?)\n\};", sc, re.S)
            info = []
            if art_keys:
                info.append("函数/插画组件键名: " + ", ".join(dict.fromkeys(art_keys)))
            if labels:
                info.append("动态插画步骤标签(data-label): " + " / ".join(dict.fromkeys(labels)))
            if m_act:
                act_code = re.sub(r'd="[^"]{80,}"', 'd="..."', m_act.group(1))
                info.append("ACT交互逻辑:\n" + act_code[:2500])
            if m_hook:
                hook_code = re.sub(r'd="[^"]{80,}"', 'd="..."', m_hook.group(1))
                info.append("HOOK页面联动逻辑:\n" + hook_code[:2500])
            if info:
                custom_snippets.append("\n".join(info))
    return "\n\n".join(custom_snippets)


def extract_docx_text(fp):
    if docx is None:
        return ""
    d = docx.Document(fp)
    lines = []
    p_i, t_i = 0, 0
    for child in d.element.body:
        tag = child.tag.split("}")[-1]
        if tag == "p":
            t = d.paragraphs[p_i].text.strip()
            p_i += 1
            if t:
                lines.append(t)
        elif tag == "tbl":
            tbl = d.tables[t_i]
            t_i += 1
            lines.append("[表格]")
            for row in tbl.rows:
                lines.append(" | ".join(c.text.strip().replace("\n", " / ") for c in row.cells))
    return "\n".join(lines)


def extract_html_deck(html_path, out_md_path):
    html_path = os.path.abspath(html_path)
    lesson_dir = os.path.dirname(html_path)
    html_name = os.path.basename(html_path)
    folder_name = os.path.basename(lesson_dir)

    with open(html_path, "r", encoding="utf-8", errors="ignore") as f:
        raw = f.read()

    raw_nob64 = re.sub(r"data:[a-zA-Z0-9/+.-]+;base64,[A-Za-z0-9+/=]+", "BASE64_DATA", raw)
    dom_html = re.sub(r"<style[^>]*>.*?</style>", "", raw_nob64, flags=re.S | re.I)
    dom_html = re.sub(r"<script[^>]*>.*?</script>", "", dom_html, flags=re.S | re.I)

    parser = MiniDOM()
    parser.feed(dom_html)

    t_nodes = parser.root.find_all({"title"})
    doc_title = clean_ws(t_nodes[0].get_text()) if t_nodes else folder_name
    slides = [s for s in parser.root.find_all({"section"}) if "slide" in s.attrs.get("class", "").split()]

    md_lines = [
        f"# 课件结构化提取：{folder_name}",
        f"- 所在目录：{lesson_dir}",
        f"- 课件文件名：{html_name}",
        f"- 网页标题：{doc_title}",
        f"- 总页数：{len(slides)} 页",
        "",
    ]

    for s_idx, slide in enumerate(slides, 1):
        lesson_attr = slide.attrs.get("data-lesson", "")
        stitle = slide.attrs.get("data-title", "")
        sclasses = slide.attrs.get("class", "")
        skip = " [SKIP]" if "data-skip" in slide.attrs else ""
        linked = " [LINKED联动]" if "data-linked" in slide.attrs else ""

        hd_txts, note_txts, body_nodes = [], [], []
        for c in slide.children:
            if c.tag == "header":
                t = clean_ws(c.get_text(" | "))
                if t:
                    hd_txts.append(t)
            elif c.tag == "aside" and "notes" in c.attrs.get("class", "").split():
                t = re.sub(r"\n{2,}", "\n", c.get_text("\n")).strip()
                if t:
                    note_txts.append(t)
            else:
                body_nodes.append(c)

        for n in slide.find_all({"aside"}):
            if "notes" in n.attrs.get("class", "").split():
                t = re.sub(r"\n{2,}", "\n", n.get_text("\n")).strip()
                if t and t not in note_txts:
                    note_txts.append(t)
                n.children = []

        body_parts = [render_node(c) for c in body_nodes]
        body_txt = re.sub(r"\n{2,}", "\n", "".join(p for p in body_parts if p)).strip()

        md_lines.append(f"## 第{s_idx}页 | lesson={lesson_attr} | title={stitle} | class={sclasses}{skip}{linked}")
        if hd_txts:
            md_lines.append("**页眉**：" + " / ".join(hd_txts))
        if body_txt:
            md_lines.append("**页面内容与步骤**：")
            md_lines.append(body_txt)
        if note_txts:
            md_lines.append("**教师备注（aside.notes）**：")
            md_lines.append("\n".join(note_txts))
        md_lines.append("")

    script_sum = extract_script_summary(raw_nob64)
    if script_sum:
        md_lines.append("## 课件专属交互与动画脚本摘要（ART/ACT/HOOK）")
        md_lines.append(script_sum)

    os.makedirs(os.path.dirname(os.path.abspath(out_md_path)), exist_ok=True)
    with open(out_md_path, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines))

    # Optional: extract companion teaching design docx if present in the same folder
    design_out = None
    if docx is not None and os.path.isdir(lesson_dir):
        cands = [
            fn for fn in os.listdir(lesson_dir)
            if fn.lower().endswith(".docx") and "逐字稿" not in fn and not fn.startswith("~$")
        ]
        if cands:
            dtxt = extract_docx_text(os.path.join(lesson_dir, cands[0]))
            if dtxt:
                design_out = os.path.join(os.path.dirname(os.path.abspath(out_md_path)), "design_doc.txt")
                with open(design_out, "w", encoding="utf-8") as f:
                    f.write(dtxt)

    return len(slides), out_md_path, design_out


def main():
    ap = argparse.ArgumentParser(description="提取单文件 HTML 课件的全部页面、步骤、交互与备注")
    ap.add_argument("html", help="输入的 HTML 课件路径")
    ap.add_argument("-o", "--out", required=True, help="输出的 Markdown 提取稿路径（如 slides_summary.md）")
    args = ap.parse_args()

    cnt, out_md, design_txt = extract_html_deck(args.html, args.out)
    print(f"提取完成: 共 {cnt} 页 -> {out_md}")
    if design_txt:
        print(f"附带提取同目录教学设计 -> {design_txt}")


if __name__ == "__main__":
    main()
