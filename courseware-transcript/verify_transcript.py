#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Quality checker for generated Teaching Transcript .docx files.
Checks:
1. File opens cleanly with python-docx
2. Total character count vs lesson count / slide count
3. Slide number coverage (1..N) in 【课件第...页】 cards
4. Teacher / Student dialogue counts
5. Table count (>=2: prep quick-ref table + summary/board table)
6. No lazy placeholders ("略", "待补充", "TODO", "此处省略", "互帮")
"""

import os
import re
import sys
import json
import docx


LAZY_PATTERNS = [
    r"\bTODO\b",
    r"待补充",
    r"待完善",
    r"此处省略",
    r"（略）",
    r"\(略\)",
    r"余下略",
    r"以此类推，略",
    r"同上略",
    r"互帮",  # 交接文档规范：一律写“小组合作”或“合作”
]


def parse_covered_slides(text, total_slides):
    covered = set()
    # Match 【课件第X页】 or 【课件第X—Y页】 or 【课件第X-Y页】 or 【课件第X、Y页】
    for m in re.finditer(r"【课件第([0-9一二三四五六七八九十—\-–~～、,，和及\s]+)页", text):
        expr = m.group(1)
        # Ranges like 1—4 or 24-25 or 24~26
        for rm in re.finditer(r"(\d+)\s*[—\-–~～至到]+\s*(\d+)", expr):
            a, b = int(rm.group(1)), int(rm.group(2))
            if a <= b:
                for x in range(a, min(b, total_slides) + 1):
                    covered.add(x)
        # Individual numbers
        for nm in re.finditer(r"\d+", expr):
            v = int(nm.group(0))
            if 1 <= v <= total_slides:
                covered.add(v)
    return covered


def check_docx(docx_path, total_slides, periods_label):
    errors = []
    warnings = []

    if not os.path.exists(docx_path):
        return {"ok": False, "errors": [f"文件不存在: {docx_path}"], "warnings": []}

    try:
        doc = docx.Document(docx_path)
    except Exception as e:
        return {"ok": False, "errors": [f"无法打开docx: {e}"], "warnings": []}

    para_texts = [p.text for p in doc.paragraphs if p.text.strip()]
    table_texts = [c.text for t in doc.tables for row in t.rows for c in row.cells if c.text.strip()]
    full_text = "\n".join(para_texts)
    total_chars = sum(len(t) for t in para_texts) + sum(len(t) for t in table_texts)

    # Dialogue counts
    teacher_turns = sum(1 for t in para_texts if re.match(r"^师(?:\s*[（(][^）)]+[）)])?[：:]", t))
    student_turns = sum(1 for t in para_texts if re.match(r"^(?:生[0-9一二三四五六七八九十齐男女甲乙丙丁全众代表小组]*|全班|众生|小组代表|第[0-9一二三四五六七八九十]+组)", t))
    slide_cards = sum(1 for t in para_texts if t.startswith("【课件第"))
    board_cards = sum(1 for t in para_texts if t.startswith("【板书"))

    # Expected minimum chars based on periods & slides
    if "三课时" in periods_label:
        min_chars = max(21000, total_slides * 280)
    elif "两课时" in periods_label:
        min_chars = max(14500, total_slides * 280)
    else:
        min_chars = max(7200, total_slides * 260)
    # Soft adjustment for compact decks (e.g. 18-23 slides)
    if total_slides <= 24 and "两课时" in periods_label:
        min_chars = 12000
    elif total_slides <= 20 and "一课时" in periods_label:
        min_chars = 6800

    if total_chars < min_chars:
        errors.append(f"总字数偏少：{total_chars}字（建议不低于{min_chars}字，共{total_slides}页/{periods_label}）")

    if len(doc.tables) < 2:
        errors.append(f"表格数量不足：{len(doc.tables)}个（至少需2个：课前交互速查表 + 总结/对比板书表）")

    if teacher_turns < max(12, total_slides // 2):
        errors.append(f"教师发言轮次偏少：{teacher_turns}次")
    if student_turns < max(10, total_slides // 2):
        errors.append(f"学生发言轮次偏少：{student_turns}次")

    # Slide coverage
    covered = parse_covered_slides(full_text, total_slides)
    missing = sorted(set(range(1, total_slides + 1)) - covered)
    if missing:
        if len(missing) <= 2 and len(covered) >= total_slides - 2:
            warnings.append(f"少数页码未出现在【课件第X页】标签中：{missing}")
        else:
            errors.append(f"漏掉课件页码（共漏{len(missing)}页/{total_slides}页）：{missing[:20]}")

    # Check lazy patterns
    for pat in LAZY_PATTERNS:
        hits = re.findall(pat, full_text)
        if hits:
            errors.append(f"检测到禁用/偷懒表述 {pat!r}（{len(hits)}处）")

    # Check header & footer exist
    sec = doc.sections[0]
    hdr_txt = "".join(p.text for p in sec.header.paragraphs).strip()
    ftr_txt = "".join(p.text for p in sec.footer.paragraphs).strip()
    if not hdr_txt:
        errors.append("缺少页眉")
    if not ftr_txt:
        errors.append("缺少页脚")

    return {
        "ok": len(errors) == 0,
        "docx_path": docx_path,
        "total_chars": total_chars,
        "paragraphs": len(para_texts),
        "tables": len(doc.tables),
        "teacher_turns": teacher_turns,
        "student_turns": student_turns,
        "slide_cards": slide_cards,
        "board_cards": board_cards,
        "covered_slides": len(covered),
        "total_slides": total_slides,
        "missing_slides": missing,
        "errors": errors,
        "warnings": warnings,
    }


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python verify_transcript.py <docx_path> <total_slides> <periods_label>")
        sys.exit(1)
    res = check_docx(sys.argv[1], int(sys.argv[2]), sys.argv[3])
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 2)
