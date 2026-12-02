#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Standardized Word (.docx) renderer for Teaching Transcripts (教学逐字稿),
faithfully matching the layout, typography, colors, callouts, tables, and headers/footers
of 《猫》两课时教学逐字稿.docx.
"""

import os
import re
import sys
import docx
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

# Color Palette (exact match to 《猫》两课时教学逐字稿.docx)
C_RED = "8B261D"       # 主标题、课时标题、环节标题、师字、红表头
C_BLUE = "2C4C66"      # 眉标、小标题、课件卡边/标、生字、蓝表头
C_AMBER = "9C5A1A"     # 板书卡边/标
C_INK = "242424"       # 正文主黑
C_STU = "363636"       # 学生正文深灰
C_MUTED = "6E6A64"     # 页眉页脚灰
C_BORDER = "D8CFC2"    # 暖灰细线
BG_WARM = "FAF6F0"     # 摘要/课时横幅底纹
BG_BLUE = "F2F6F9"     # 课件提示卡底纹
BG_AMBER = "FDF8EE"    # 板书提示卡底纹
BG_ROW_ALT = "FBF9F6"  # 表格交替行底纹
BG_WHITE = "FFFFFF"

RGB_RED = RGBColor(0x8B, 0x26, 0x1D)
RGB_BLUE = RGBColor(0x2C, 0x4C, 0x66)
RGB_AMBER = RGBColor(0x9C, 0x5A, 0x1A)
RGB_INK = RGBColor(0x24, 0x24, 0x24)
RGB_STU = RGBColor(0x36, 0x36, 0x36)
RGB_MUTED = RGBColor(0x6E, 0x6A, 0x64)
RGB_WHITE = RGBColor(0xFF, 0xFF, 0xFF)

FONT_SANS = "微软雅黑"
FONT_KAI = "楷体"
TOTAL_TABLE_DXA = 9029  # A4 21.0cm - 2*2.54cm = 15.92cm ≈ 9029 dxa


def set_run_font(run, font_name=FONT_SANS, size_pt=11.0, bold=False, italic=False, color_rgb=RGB_INK):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    if color_rgb is not None:
        run.font.color.rgb = color_rgb
    rPr = run._r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.insert(0, rFonts)
    rFonts.set(qn("w:ascii"), font_name)
    rFonts.set(qn("w:hAnsi"), font_name)
    rFonts.set(qn("w:eastAsia"), font_name)
    rFonts.set(qn("w:cs"), font_name)


def set_p_shading(p, fill_hex):
    pPr = p._p.get_or_add_pPr()
    shd = pPr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        pPr.append(shd)
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex)


def set_p_borders(p, **borders):
    """borders: dict of side -> (val, sz, space, color)"""
    pPr = p._p.get_or_add_pPr()
    pBdr = pPr.find(qn("w:pBdr"))
    if pBdr is None:
        pBdr = OxmlElement("w:pBdr")
        pPr.append(pBdr)
    for side, spec in borders.items():
        val, sz, space, color = spec
        el = pBdr.find(qn(f"w:{side}"))
        if el is None:
            el = OxmlElement(f"w:{side}")
            pBdr.append(el)
        el.set(qn("w:val"), val)
        el.set(qn("w:sz"), str(sz))
        el.set(qn("w:space"), str(space))
        el.set(qn("w:color"), color)


def set_p_outline(p, level):
    pPr = p._p.get_or_add_pPr()
    ol = pPr.find(qn("w:outlineLvl"))
    if ol is None:
        ol = OxmlElement("w:outlineLvl")
        pPr.append(ol)
    ol.set(qn("w:val"), str(level))


def set_p_keep_next(p):
    pPr = p._p.get_or_add_pPr()
    if pPr.find(qn("w:keepNext")) is None:
        pPr.append(OxmlElement("w:keepNext"))


def add_inline_formatted(p, text, base_font=FONT_SANS, size_pt=11.0, base_color=RGB_INK, bold_color=None):
    """Support **bold** inline spans cleanly inside text."""
    parts = re.split(r"(\*\*[^*]+\*\*)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**") and len(part) > 4:
            r = p.add_run(part[2:-2])
            set_run_font(r, base_font, size_pt, bold=True, color_rgb=(bold_color or base_color))
        else:
            r = p.add_run(part)
            set_run_font(r, base_font, size_pt, bold=False, color_rgb=base_color)


def add_field_run(p, instr_text, font_name=FONT_SANS, size_pt=9.5, color_rgb=RGB_MUTED):
    for ftype, txt in [("begin", None), (None, instr_text), ("separate", None), ("text", "1"), ("end", None)]:
        r = p.add_run()
        set_run_font(r, font_name, size_pt, bold=False, color_rgb=color_rgb)
        if ftype in ("begin", "separate", "end"):
            fld = OxmlElement("w:fldChar")
            fld.set(qn("w:fldCharType"), ftype)
            r._r.append(fld)
        elif ftype is None:
            ins = OxmlElement("w:instrText")
            ins.set(qn("xml:space"), "preserve")
            ins.text = txt
            r._r.append(ins)
        else:
            t = OxmlElement("w:t")
            t.text = txt
            r._r.append(t)


def configure_document(doc, header_text, footer_prefix):
    # Enable automatic field update on open in Word
    settings = doc.settings.element
    if settings.find(qn("w:updateFields")) is None:
        uf = OxmlElement("w:updateFields")
        uf.set(qn("w:val"), "true")
        settings.append(uf)

    # Set default Normal style font
    normal = doc.styles["Normal"]
    normal.font.name = FONT_SANS
    normal.font.size = Pt(11.0)
    normal.font.color.rgb = RGB_INK
    rPr = normal.element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.insert(0, rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
        rFonts.set(qn(attr), FONT_SANS)

    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    sec.top_margin = Cm(2.54)
    sec.bottom_margin = Cm(2.54)
    sec.left_margin = Cm(2.54)
    sec.right_margin = Cm(2.54)

    # Header
    hdr = sec.header
    hp = hdr.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hp.paragraph_format.space_before = Pt(0)
    hp.paragraph_format.space_after = Pt(4)
    set_p_borders(hp, bottom=("single", 4, 3, C_BORDER))
    hr = hp.add_run(header_text)
    set_run_font(hr, FONT_SANS, 9.5, bold=False, color_rgb=RGB_MUTED)

    # Footer
    ftr = sec.footer
    fp = ftr.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fp.paragraph_format.space_before = Pt(4)
    fp.paragraph_format.space_after = Pt(0)
    set_p_borders(fp, top=("single", 4, 3, C_BORDER))
    r1 = fp.add_run(f"{footer_prefix}　·　第 ")
    set_run_font(r1, FONT_SANS, 9.5, bold=False, color_rgb=RGB_MUTED)
    add_field_run(fp, " PAGE ", FONT_SANS, 9.5, RGB_MUTED)
    r2 = fp.add_run(" 页 / 共 ")
    set_run_font(r2, FONT_SANS, 9.5, bold=False, color_rgb=RGB_MUTED)
    add_field_run(fp, " NUMPAGES ", FONT_SANS, 9.5, RGB_MUTED)
    r3 = fp.add_run(" 页")
    set_run_font(r3, FONT_SANS, 9.5, bold=False, color_rgb=RGB_MUTED)


def add_title_block(doc, meta):
    # Eyebrow
    if meta.get("eyebrow"):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(meta["eyebrow"])
        set_run_font(r, FONT_SANS, 10.5, bold=True, color_rgb=RGB_BLUE)

    # Main Title
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(meta.get("title", "教学逐字稿"))
    set_run_font(r, FONT_SANS, 22.0, bold=True, color_rgb=RGB_RED)

    # Summary Box
    periods_info = meta.get("periods_info", "")
    core_line = meta.get("core_line", "")
    if periods_info or core_line:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(10)
        p.paragraph_format.line_spacing = 1.25
        p.paragraph_format.left_indent = Cm(0.2)
        set_p_shading(p, BG_WARM)
        set_p_borders(
            p,
            top=("single", 12, 6, C_RED),
            bottom=("single", 6, 6, C_RED),
        )
        if periods_info:
            r_k = p.add_run("课时配置：")
            set_run_font(r_k, FONT_SANS, 10.5, bold=True, color_rgb=RGB_RED)
            r_v = p.add_run(periods_info)
            set_run_font(r_v, FONT_SANS, 10.5, bold=False, color_rgb=RGB_INK)
            if core_line:
                r_v.add_break()
        if core_line:
            r_k2 = p.add_run("核心主线：")
            set_run_font(r_k2, FONT_SANS, 10.5, bold=True, color_rgb=RGB_RED)
            r_v2 = p.add_run(core_line)
            set_run_font(r_v2, FONT_KAI, 10.5, bold=False, color_rgb=RGB_INK)


def add_sub_heading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(9)
    p.paragraph_format.space_after = Pt(4)
    set_p_keep_next(p)
    r = p.add_run(text)
    set_run_font(r, FONT_SANS, 11.5, bold=True, color_rgb=RGB_BLUE)


def add_lesson_banner(doc, title_text, subtitle_text, page_break=False):
    if page_break:
        pb = doc.add_paragraph()
        pb.paragraph_format.space_before = Pt(0)
        pb.paragraph_format.space_after = Pt(0)
        pb.add_run().add_break(docx.enum.text.WD_BREAK.PAGE)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2 if page_break else 12)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.25
    set_p_keep_next(p)
    set_p_outline(p, 0)
    set_p_shading(p, BG_WARM)
    set_p_borders(
        p,
        left=("single", 24, 7, C_RED),
        bottom=("single", 6, 7, C_BORDER),
    )
    r1 = p.add_run(title_text)
    set_run_font(r1, FONT_SANS, 16.0, bold=True, color_rgb=RGB_RED)
    if subtitle_text:
        r1.add_break()
        r2 = p.add_run(subtitle_text)
        set_run_font(r2, FONT_KAI, 11.0, bold=False, color_rgb=RGB_BLUE)


def add_stage_heading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(13)
    p.paragraph_format.space_after = Pt(5)
    set_p_keep_next(p)
    set_p_outline(p, 1)
    set_p_borders(p, bottom=("single", 6, 3, C_RED))
    r = p.add_run(text)
    set_run_font(r, FONT_SANS, 13.5, bold=True, color_rgb=RGB_RED)


def add_slide_card(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.2
    set_p_keep_next(p)
    set_p_shading(p, BG_BLUE)
    set_p_borders(p, left=("single", 16, 6, C_BLUE))

    m = re.match(r"^(【[^】]+】)\s*(.*)$", text)
    if m:
        r1 = p.add_run(m.group(1))
        set_run_font(r1, FONT_SANS, 10.5, bold=True, color_rgb=RGB_BLUE)
        if m.group(2):
            add_inline_formatted(p, m.group(2), FONT_KAI, 10.5, RGB_INK, RGB_BLUE)
    else:
        add_inline_formatted(p, text, FONT_KAI, 10.5, RGB_INK, RGB_BLUE)


def add_board_card(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.2
    set_p_shading(p, BG_AMBER)
    set_p_borders(p, left=("single", 16, 6, C_AMBER))

    m = re.match(r"^(【[^】]+】)\s*(.*)$", text)
    if m:
        r1 = p.add_run(m.group(1))
        set_run_font(r1, FONT_SANS, 10.5, bold=True, color_rgb=RGB_AMBER)
        if m.group(2):
            add_inline_formatted(p, m.group(2), FONT_KAI, 10.5, RGB_INK, RGB_AMBER)
    else:
        r1 = p.add_run("【板书提示】")
        set_run_font(r1, FONT_SANS, 10.5, bold=True, color_rgb=RGB_AMBER)
        add_inline_formatted(p, text, FONT_KAI, 10.5, RGB_INK, RGB_AMBER)


def add_teacher_line(doc, label, content):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.28
    r1 = p.add_run(label)
    set_run_font(r1, FONT_SANS, 11.0, bold=True, color_rgb=RGB_RED)
    add_inline_formatted(p, content, FONT_SANS, 11.0, RGB_INK, RGB_RED)


def add_student_line(doc, label, content):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4.5)
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.left_indent = Cm(0.56)
    r1 = p.add_run(label)
    set_run_font(r1, FONT_SANS, 11.0, bold=True, color_rgb=RGB_BLUE)
    add_inline_formatted(p, content, FONT_SANS, 11.0, RGB_STU, RGB_BLUE)


def add_body_paragraph(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.25
    add_inline_formatted(p, text, FONT_SANS, 11.0, RGB_INK, RGB_RED)


def set_cell_props(cell, width_dxa, fill_hex, pad_tb=90, pad_lr=115):
    tcPr = cell._tc.get_or_add_tcPr()
    for tag in ("w:tcW", "w:shd", "w:tcMar", "w:vAlign"):
        old = tcPr.find(qn(tag))
        if old is not None:
            tcPr.remove(old)
    tcW = OxmlElement("w:tcW")
    tcW.set(qn("w:type"), "dxa")
    tcW.set(qn("w:w"), str(int(width_dxa)))
    tcPr.append(tcW)

    vAlign = OxmlElement("w:vAlign")
    vAlign.set(qn("w:val"), "center")
    tcPr.append(vAlign)

    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex)
    tcPr.append(shd)

    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", pad_tb), ("bottom", pad_tb), ("left", pad_lr), ("right", pad_lr)]:
        m = OxmlElement(f"w:{side}")
        m.set(qn("w:w"), str(val))
        m.set(qn("w:type"), "dxa")
        tcMar.append(m)
    tcPr.append(tcMar)


def compute_col_widths(rows, total_dxa=TOTAL_TABLE_DXA):
    ncols = len(rows[0])
    if ncols == 1:
        return [total_dxa]
    # Measure representative text lengths per column (weighted average of max and avg)
    weights = []
    for c in range(ncols):
        lens = [max(4, len(r[c])) for r in rows]
        # Give header a slight floor, cap outliers gently with sqrt scaling
        avg_l = sum(lens) / len(lens)
        max_l = max(lens)
        w = (0.65 * avg_l + 0.35 * max_l) ** 0.72
        weights.append(max(w, 2.2))
    # Cap first column so it doesn't shrink too small or grow too wide
    tot_w = sum(weights)
    raw = [int(total_dxa * w / tot_w) for w in weights]
    min_col = max(1050, total_dxa // (ncols * 2))
    adjusted = [max(min_col, x) for x in raw]
    # Re-normalize to exact total_dxa
    s = sum(adjusted)
    widths = [int(total_dxa * x / s) for x in adjusted]
    widths[-1] += total_dxa - sum(widths)
    return widths


def add_styled_table(doc, rows, theme="red"):
    if not rows or not rows[0]:
        return
    ncols = len(rows[0])
    # Normalize row lengths
    norm_rows = []
    for r in rows:
        if len(r) < ncols:
            r = r + [""] * (ncols - len(r))
        elif len(r) > ncols:
            r = r[:ncols]
        norm_rows.append(r)

    header_fill = C_BLUE if theme == "blue" else C_RED
    border_accent = C_BLUE if theme == "blue" else C_RED

    tbl = doc.add_table(rows=len(norm_rows), cols=ncols)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False

    tblPr = tbl._tbl.tblPr
    # Fixed layout
    tblLayout = tblPr.find(qn("w:tblLayout"))
    if tblLayout is None:
        tblLayout = OxmlElement("w:tblLayout")
        tblPr.append(tblLayout)
    tblLayout.set(qn("w:type"), "fixed")

    # Borders matching 《猫》
    old_bdr = tblPr.find(qn("w:tblBorders"))
    if old_bdr is not None:
        tblPr.remove(old_bdr)
    tblBorders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'  <w:top w:val="single" w:sz="8" w:space="0" w:color="{border_accent}"/>'
        f'  <w:bottom w:val="single" w:sz="8" w:space="0" w:color="{border_accent}"/>'
        f'  <w:insideH w:val="single" w:sz="4" w:space="0" w:color="{C_BORDER}"/>'
        f'  <w:insideV w:val="single" w:sz="4" w:space="0" w:color="{C_BORDER}"/>'
        f'  <w:left w:val="none"/>'
        f'  <w:right w:val="none"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(tblBorders)

    col_widths = compute_col_widths(norm_rows)

    # Set tblGrid
    tblGrid = tbl._tbl.tblGrid
    if tblGrid is not None:
        for child in list(tblGrid):
            tblGrid.remove(child)
        for w in col_widths:
            gc = OxmlElement("w:gridCol")
            gc.set(qn("w:w"), str(w))
            tblGrid.append(gc)

    for r_idx, r_data in enumerate(norm_rows):
        row = tbl.rows[r_idx]
        trPr = row._tr.get_or_add_trPr()
        trPr.append(OxmlElement("w:cantSplit"))
        if r_idx == 0:
            trPr.append(OxmlElement("w:tblHeader"))

        for c_idx, cell_text in enumerate(r_data):
            cell = row.cells[c_idx]
            if r_idx == 0:
                set_cell_props(cell, col_widths[c_idx], header_fill, pad_tb=100, pad_lr=115)
            else:
                bg = BG_WHITE if (r_idx % 2 == 1) else BG_ROW_ALT
                set_cell_props(cell, col_widths[c_idx], bg, pad_tb=90, pad_lr=115)

            # Handle multi-line cells via <br> or //
            lines = [ln.strip() for ln in re.split(r"<br\s*/?>", cell_text)]
            p0 = cell.paragraphs[0]
            p0.paragraph_format.space_before = Pt(1)
            p0.paragraph_format.space_after = Pt(1)
            p0.paragraph_format.line_spacing = 1.15
            if r_idx == 0 or c_idx == 0:
                p0.alignment = WD_ALIGN_PARAGRAPH.CENTER if (r_idx == 0 or len(cell_text) <= 8) else WD_ALIGN_PARAGRAPH.LEFT
            for l_i, ln in enumerate(lines):
                p = p0 if l_i == 0 else cell.add_paragraph()
                if l_i > 0:
                    p.paragraph_format.space_before = Pt(1)
                    p.paragraph_format.space_after = Pt(1)
                    p.paragraph_format.line_spacing = 1.15
                    p.alignment = p0.alignment
                if r_idx == 0:
                    r = p.add_run(re.sub(r"\*\*([^*]+)\*\*", r"\1", ln))
                    set_run_font(r, FONT_SANS, 10.5, bold=True, color_rgb=RGB_WHITE)
                elif c_idx == 0:
                    r = p.add_run(re.sub(r"\*\*([^*]+)\*\*", r"\1", ln))
                    set_run_font(r, FONT_SANS, 10.0, bold=True, color_rgb=RGB_RED)
                else:
                    add_inline_formatted(p, ln, FONT_SANS, 10.0, RGB_INK, RGB_RED)

    # Small spacer after table
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)


def parse_markdown_table(lines, start_idx):
    rows = []
    i = start_idx
    while i < len(lines):
        s = lines[i].strip()
        if not s.startswith("|"):
            break
        # Strip leading/trailing pipes
        raw_cells = [c.strip() for c in s.strip("|").split("|")]
        # Check if separator row (---)
        if all(re.match(r"^:?-{2,}:?$", c) for c in raw_cells if c):
            i += 1
            continue
        rows.append(raw_cells)
        i += 1
    return rows, i


def render_transcript_md(md_path, docx_path):
    with open(md_path, "r", encoding="utf-8") as f:
        raw = f.read()

    # Normalize line endings
    raw = raw.replace("\r\n", "\n").replace("\r", "\n")

    # Parse YAML-like frontmatter
    meta = {}
    body = raw
    fm_m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, re.S)
    if fm_m:
        for line in fm_m.group(1).split("\n"):
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip().strip('"').strip("'")
        body = fm_m.group(2)

    doc = docx.Document()
    header_text = meta.get("header") or meta.get("title") or "初中语文教学逐字稿"
    footer_prefix = meta.get("footer_prefix") or meta.get("title") or "教学逐字稿"
    configure_document(doc, header_text, footer_prefix)
    add_title_block(doc, meta)

    lines = body.split("\n")
    i = 0
    lesson_count = 0
    pending_table_theme = "red"

    # Speaker detection patterns
    re_teacher = re.compile(
        r"^(?:\*\*)?(师(?:\s*[（(][^）)\n]{1,18}[）)])?\s*[：:])(?:\*\*)?\s*(.*)$"
    )
    re_student = re.compile(
        r"^(?:\*\*)?((?:生[0-9一二三四五六七八九十齐男女甲乙丙丁全众众生代表小组]*|全班|众生|男齐|女齐|小组代表[0-9一二三四五六]*|第[0-9一二三四五六七八九十]+组(?:代表)?)(?:\s*[（(][^）)\n]{1,20}[）)])?\s*[：:])(?:\*\*)?\s*(.*)$"
    )

    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
            continue

        # Table theme hint
        if line in ("[表格:蓝]", "[表格：蓝]", "[TABLE:BLUE]"):
            pending_table_theme = "blue"
            i += 1
            continue
        if line in ("[表格:红]", "[表格：红]", "[TABLE:RED]"):
            pending_table_theme = "red"
            i += 1
            continue

        # Horizontal rule ignored
        if re.match(r"^[-*_]{3,}$", line):
            i += 1
            continue

        # Markdown Table
        if line.startswith("|"):
            rows, next_i = parse_markdown_table(lines, i)
            if rows:
                add_styled_table(doc, rows, theme=pending_table_theme)
            pending_table_theme = "red"
            i = next_i
            continue

        # H1: Lesson Banner (first lesson no page break, subsequent lessons page break)
        if line.startswith("# ") and not line.startswith("## "):
            lesson_count += 1
            title_text = line[2:].strip()
            subtitle_text = ""
            # Peek next non-empty line for blockquote subtitle
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines) and lines[j].strip().startswith(">"):
                subtitle_text = lines[j].strip().lstrip(">").strip()
                i = j + 1
            else:
                i += 1
            add_lesson_banner(doc, title_text, subtitle_text, page_break=(lesson_count > 1))
            continue

        # H2: Stage Heading
        if line.startswith("## ") and not line.startswith("### "):
            add_stage_heading(doc, line[3:].strip())
            i += 1
            continue

        # H3: Sub Heading (e.g., 课前准备与两课时课件交互速查表)
        if line.startswith("### "):
            add_sub_heading(doc, line[4:].strip())
            i += 1
            continue

        # Slide Card
        if line.startswith("[课件]") or line.startswith("【课件"):
            txt = re.sub(r"^\[课件\]\s*", "", line)
            add_slide_card(doc, txt)
            i += 1
            continue

        # Board Card
        if line.startswith("[板书]") or line.startswith("【板书"):
            txt = re.sub(r"^\[板书\]\s*", "", line)
            add_board_card(doc, txt)
            i += 1
            continue

        # Teacher dialogue
        mt = re_teacher.match(line)
        if mt:
            lbl = mt.group(1).replace(":", "：").strip()
            cnt = mt.group(2).strip()
            add_teacher_line(doc, lbl, cnt)
            i += 1
            continue

        # Student dialogue
        ms = re_student.match(line)
        if ms:
            lbl = ms.group(1).replace(":", "：").strip()
            cnt = ms.group(2).strip()
            add_student_line(doc, lbl, cnt)
            i += 1
            continue

        # Blockquote standalone -> subtle callout or body
        if line.startswith(">"):
            add_body_paragraph(doc, line.lstrip(">").strip())
            i += 1
            continue

        # Fallback normal paragraph
        add_body_paragraph(doc, line)
        i += 1

    os.makedirs(os.path.dirname(os.path.abspath(docx_path)), exist_ok=True)
    doc.save(docx_path)

    # Return verification stats
    total_chars = sum(len(p.text) for p in doc.paragraphs) + sum(
        len(c.text) for t in doc.tables for row in t.rows for c in row.cells
    )
    return {
        "docx_path": docx_path,
        "paragraphs": len(doc.paragraphs),
        "tables": len(doc.tables),
        "total_chars": total_chars,
        "size_bytes": os.path.getsize(docx_path),
    }


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python docx_builder.py <input.md> <output.docx>")
        sys.exit(1)
    stats = render_transcript_md(sys.argv[1], sys.argv[2])
    print("OK:", stats)
