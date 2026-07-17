#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 ingest/pdfs/ 提取 PDF 全文到 sources/{figure}/（需 pymupdf）。"""
import argparse
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def extract_pdf(pdf_path: str, out_md: str) -> int:
    try:
        import fitz  # pymupdf
    except ImportError:
        print("请安装: pip install pymupdf")
        return 0
    doc = fitz.open(pdf_path)
    parts = [f"# 自动提取: {os.path.basename(pdf_path)}\n"]
    for i, page in enumerate(doc):
        parts.append(f"\n## 第 {i+1} 页\n\n")
        parts.append(page.get_text())
    os.makedirs(os.path.dirname(out_md), exist_ok=True)
    with open(out_md, "w", encoding="utf-8") as f:
        f.write("".join(parts))
    return len(doc)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--major", default="architecture")
    ap.add_argument("--figure", default="")
    args = ap.parse_args()
    pdf_dir = os.path.join(ROOT, "content", "majors", args.major, "ingest", "pdfs")
    if not os.path.isdir(pdf_dir):
        print(f"无目录: {pdf_dir}")
        return 0
    n = 0
    for fn in os.listdir(pdf_dir):
        if not fn.lower().endswith(".pdf"):
            continue
        base = os.path.splitext(fn)[0]
        if args.figure and not base.lower().startswith(args.figure.lower()):
            continue
        out = os.path.join(ROOT, "content", "majors", args.major, "sources", base, "00_pdf_extract.md")
        pages = extract_pdf(os.path.join(pdf_dir, fn), out)
        print(f"extracted {fn} -> {out} ({pages} pages)")
        n += 1
    print(f"done {n} pdfs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
