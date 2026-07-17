#!/usr/bin/env python3
"""从 manifest 构建 sources_index.json（可检索摘要块）与 index.json。"""
from __future__ import annotations

import json
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SKILLS = os.path.dirname(os.path.abspath(__file__))

SLUGS = {
    "architecture-corbusier": "architecture:勒·柯布西耶",
    "architecture-liang-sicheng": "architecture:梁思成",
    "architecture-venturi": "architecture:文丘里",
}


def _slug_dir(slug: str) -> str:
    return os.path.join(SKILLS, slug)


def load_manifest(slug: str) -> dict:
    p = os.path.join(_slug_dir(slug), "manifest.json")
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def chunk_text(src: dict) -> str:
    parts = [
        src.get("title", ""),
        src.get("author", ""),
        src.get("use", ""),
        src.get("summary", ""),
        src.get("copyright_note", ""),
    ]
    return " ".join(p for p in parts if p).strip()


def build():
    index = {"version": 1, "experts": {}}
    all_chunks: dict[str, list] = {}

    for slug, expert_id in SLUGS.items():
        m = load_manifest(slug)
        skill_path = f"content/major_atlas/skills/{slug}/SKILL.md"
        index["experts"][expert_id] = {
            "name": m["name"],
            "major": m["major"],
            "slug": slug,
            "skill_path": skill_path,
            "manifest_path": f"content/major_atlas/skills/{slug}/manifest.json",
            "source_count": len(m.get("sources", [])),
        }
        chunks = []
        for src in m.get("sources", []):
            text = chunk_text(src)
            if not text:
                continue
            chunks.append(
                {
                    "source_id": src["source_id"],
                    "title": src.get("title", ""),
                    "text": text,
                    "source": src.get("url", ""),
                    "url": src.get("url", ""),
                    "author": src.get("author", ""),
                    "type": src.get("type", ""),
                    "license": src.get("license", ""),
                    "kind": "public_source",
                }
            )
        all_chunks[expert_id] = chunks

    with open(os.path.join(SKILLS, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=2)

    payload = {"version": 1, "experts": all_chunks}
    with open(os.path.join(SKILLS, "sources_index.json"), "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    total = sum(len(v) for v in all_chunks.values())
    print(f"index.json + sources_index.json written ({total} source chunks)")


if __name__ == "__main__":
    build()
