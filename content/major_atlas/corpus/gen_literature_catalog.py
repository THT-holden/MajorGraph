# -*- coding: utf-8 -*-
"""生成每位专家 2–4 部文献策展包 → literature_catalog.json（≤500 行约束：本文件只编排，正文在 packs_data）。"""
from __future__ import annotations

import json
from pathlib import Path

from packs_data import COMPANIONS

ROOT = Path(__file__).resolve().parents[3]
SHOW = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = Path(__file__).with_name("literature_catalog.json")


def excerpts_from_ideas(ideas: list[str]) -> list[dict]:
    return [{"title": f"要点{i+1}", "text": t} for i, t in enumerate(ideas) if t.strip()]


def primary_work(e: dict) -> dict:
    book = (e.get("book") or f"{e['name']}代表文献").strip()
    ideas = [
        f"围绕「{book}」，{e['name']}的核心线索是：{e.get('why','').strip()}",
        f"与其代表工作「{e.get('work','')}」相关：把它当作进入该专业问题的具体入口，而不是只记人名。",
        f"常被提起的说法：「{e.get('quote','')}」。对话中应结合问题展开，而不是只重复这一句。",
    ]
    return {
        "title": book,
        "license": "curated_overview",
        "note": "教学策展概述，非原书逐字；现代版权著作不提供盗版全文",
        "excerpts": excerpts_from_ideas(ideas),
    }


def main() -> None:
    show = json.loads(SHOW.read_text(encoding="utf-8"))
    experts = []
    for m in show["majors"]:
        for e in m["experts"]:
            experts.append({"majorId": m["id"], "name": e["name"], "book": e.get("book", ""), "work": e.get("work", ""), "why": e.get("why", ""), "quote": e.get("quote", "")})
    catalog: dict = {"version": 1, "policy": "每人2-4部；公版可挂 gutenberg；其余 curated_overview", "experts": {}}
    missing = []
    for e in experts:
        key = f"{e['majorId']}:{e['name']}"
        works = [primary_work(e)]
        extra = COMPANIONS.get(key) or COMPANIONS.get(f"{e['majorId']}|{e['name']}")
        if not extra:
            missing.append(key)
            # 保底：用 work / why 再扩一部，保证至少 2 部
            works.append(
                {
                    "title": f"{e['name']}·专业问题入口",
                    "license": "curated_overview",
                    "note": "由展示字段扩写的第二部学习包",
                    "excerpts": excerpts_from_ideas(
                        [
                            f"{e['name']}帮助学生理解：{e.get('why','')}",
                            f"可从其工作「{e.get('work','')}」追问：对象是什么、证据是什么、边界在哪里。",
                            "提问时尽量具体：主张、方法、争议、对今天的启发各问一句。",
                        ]
                    ),
                }
            )
        else:
            for title, ideas in extra:
                works.append(
                    {
                        "title": title,
                        "license": "curated_overview",
                        "note": "教学策展概述，非原书逐字",
                        "excerpts": excerpts_from_ideas(list(ideas)),
                    }
                )
        # 截断到最多 4 部
        works = works[:4]
        if len(works) < 2:
            raise SystemExit(f"too few works: {key}")
        catalog["experts"][key] = {
            "majorId": e["majorId"],
            "name": e["name"],
            "literatureCount": len(works),
            "works": works,
        }

    OUT.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    counts = [v["literatureCount"] for v in catalog["experts"].values()]
    print("experts", len(catalog["experts"]), "works min/max", min(counts), max(counts), "missing companions", len(missing))
    if missing:
        print("missing:", ", ".join(missing[:20]), ("..." if len(missing) > 20 else ""))


if __name__ == "__main__":
    main()
