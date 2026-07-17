# -*- coding: utf-8 -*-
"""按 sources 统计每位专家真实全文部数（去重书名）。"""
import json
import re
from pathlib import Path
from collections import defaultdict

root = Path(r"D:\桌面\Startup_project715")
show = json.loads((root / "content/major_atlas/showcase.json").read_text(encoding="utf-8"))
meta = json.loads((root / "content/major_atlas/corpus/sources.json").read_text(encoding="utf-8"))

by = defaultdict(list)
for s in meta.get("sources") or []:
    book = (s.get("book") or "").strip()
    # normalize near-duplicates of Marshall Principles
    keyb = re.sub(r"\s+", " ", book.lower())
    if "principles of economics" in keyb:
        keyb = "principles of economics"
    if "hammurabi" in keyb or "oldest code" in keyb:
        keyb = "hammurabi code"
    by[s["expert"]].append((keyb, book, s.get("file")))

# unique by keyb
uniq = {}
for expert, items in by.items():
    seen = {}
    for keyb, book, f in items:
        if keyb not in seen:
            seen[keyb] = book
    uniq[expert] = list(seen.values())

ge3, bt1_2, zero = [], [], []
for m in show["majors"]:
    for e in m["experts"]:
        books = uniq.get(e["name"]) or []
        row = {"major": m["name"], "name": e["name"], "n": len(books), "books": books, "showcase": e.get("book")}
        if len(books) >= 3:
            ge3.append(row)
        elif len(books) >= 1:
            bt1_2.append(row)
        else:
            zero.append(row)

lines = [
    "# 每人真实全文覆盖（目标 ≥3 部）",
    f"- 已达 ≥3 部: {len(ge3)} 人",
    f"- 有 1–2 部: {len(bt1_2)} 人",
    f"- 仍为 0 部（现代版权/未找到合法全文）: {len(zero)} 人",
    "",
    "## 已达 3 部及以上",
]
for r in sorted(ge3, key=lambda x: (-x["n"], x["name"])):
    lines.append(f"- {r['name']}（{r['n']}）: " + "；".join(r["books"]))

lines += ["", "## 有全文但未满 3 部（可继续补公版）"]
for r in sorted(bt1_2, key=lambda x: (x["n"], x["name"])):
    lines.append(f"- {r['name']}（{r['n']}）: " + "；".join(r["books"]))

lines += ["", "## 0 部合法全书（无法用盗版凑满 3 部）"]
by_m = defaultdict(list)
for r in zero:
    by_m[r["major"]].append(r)
for maj, items in by_m.items():
    lines.append(f"### {maj}")
    for r in items:
        lines.append(f"- {r['name']}（展示主书《{r['showcase']}》）")

out = root / "content/major_atlas/corpus/FULLTEXT_3_STATUS.md"
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
print("ge3", len(ge3), "1-2", len(bt1_2), "zero", len(zero))
print("wrote", out)
