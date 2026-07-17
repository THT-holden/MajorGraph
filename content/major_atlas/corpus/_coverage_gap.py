# -*- coding: utf-8 -*-
import json
from pathlib import Path
from collections import defaultdict

root = Path(r"D:\桌面\Startup_project715")
ec = json.loads((root / "content/major_atlas/expert_corpus.json").read_text(encoding="utf-8"))
show = json.loads((root / "content/major_atlas/showcase.json").read_text(encoding="utf-8"))
meta = json.loads((root / "content/major_atlas/corpus/sources.json").read_text(encoding="utf-8"))

pd_experts = defaultdict(list)
for s in meta.get("sources") or []:
    pd_experts[s["expert"]].append(s.get("book") or s.get("file"))

rows = []
for m in show["majors"]:
    for e in m["experts"]:
        key = f"{m['id']}:{e['name']}"
        entry = ec["experts"].get(key) or {}
        chunks = entry.get("chunks") or []
        kinds = defaultdict(int)
        lit_titles = []
        pd_works = set()
        for c in chunks:
            k = c.get("kind") or "?"
            kinds[k] += 1
            if k == "literature":
                t = c.get("workTitle") or ""
                if t and t not in lit_titles:
                    lit_titles.append(t)
            if k == "public_domain" and c.get("workTitle"):
                pd_works.add(c["workTitle"])
        n_pd_chunks = kinds.get("public_domain", 0)
        n_pd_books = len(pd_experts.get(e["name"]) or []) or len(pd_works)
        if n_pd_chunks >= 20:
            status = "ok_pd"
        elif n_pd_chunks > 0:
            status = "thin_pd"
        else:
            status = "curated_only"
        rows.append(
            {
                "major": m["id"],
                "majorName": m["name"],
                "name": e["name"],
                "book": e.get("book") or "",
                "n_lit": len(lit_titles) or entry.get("literatureCount") or 0,
                "n_pd_books": n_pd_books,
                "n_pd_chunks": n_pd_chunks,
                "status": status,
                "pd_books": pd_experts.get(e["name"]) or sorted(pd_works),
            }
        )

curated = [r for r in rows if r["status"] == "curated_only"]
thin = [r for r in rows if r["status"] == "thin_pd"]
ok = [r for r in rows if r["status"] == "ok_pd"]

lines = [
    f"# 名著全文覆盖",
    f"- 有较充实公版/OA全文: {len(ok)} 人",
    f"- 有少量全文但偏薄: {len(thin)} 人",
    f"- 仍主要靠中文策展（缺合法全书）: {len(curated)} 人",
    "",
    "## 仍缺合法全书（名著不够）",
    "",
]
by_m = defaultdict(list)
for r in curated:
    by_m[r["majorName"]].append(r)
for maj, items in by_m.items():
    lines.append(f"### {maj}")
    for r in items:
        lines.append(
            f"- {r['name']} — 展示主书《{r['book']}》；策展包 {r['n_lit']} 部，全文切块 0"
        )
    lines.append("")

if thin:
    lines.append("## 有全文但偏薄")
    for r in thin:
        lines.append(
            f"- {r['name']} — pd_books={r['n_pd_books']}, chunks={r['n_pd_chunks']}: "
            + "; ".join(r["pd_books"][:3])
        )

lines.append("")
lines.append("## 已有较充实全文")
for r in sorted(ok, key=lambda x: (x["major"], x["name"])):
    books = "; ".join(r["pd_books"][:4]) if r["pd_books"] else f"chunks={r['n_pd_chunks']}"
    lines.append(f"- {r['name']} ({r['n_pd_books']}部): {books}")

out = root / "content/major_atlas/corpus/_coverage_gap.md"
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
print("ok", len(ok), "thin", len(thin), "curated_only", len(curated))
print("wrote", out)
