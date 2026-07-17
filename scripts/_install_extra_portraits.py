# -*- coding: utf-8 -*-
"""Install already-generated portraits from Cursor assets into product paths."""
from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\A\.cursor\projects\d-Startup-project715\assets")
OUT = ROOT / "product" / "assets" / "expert-images"
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
MANIFEST = OUT / "manifest.json"

# major_id -> list of asset filename candidates per expert index
MAP = {
    "architecture": {
        # already handled by _install_arch_media; skip unless missing
    },
    "computer_science": {
        0: ["cs-0-turing-portrait.png"],
    },
    "clinical_medicine": {
        0: ["clinical-0-hippocrates-portrait.png"],
        1: ["clinical-1-galen-portrait.png"],
        2: ["clinical-2-vesalius-portrait.png"],
        3: ["clinical-3-pasteur-portrait.png"],
        4: ["clinical-4-lister-portrait.png"],
        5: ["clinical-5-osler-portrait.png"],
        6: ["clinical-6-nightingale-portrait.png"],
        7: ["clinical-7-tu-portrait.png"],
        8: ["clinical-8-cochrane-portrait.png"],
    },
    "design": {
        0: ["design-0-william-morris-portrait.png"],
        1: ["design-1-gropius-portrait.png"],
        2: ["design-2-rams-portrait.png"],
        3: ["design-3-rand-portrait.png"],
        4: ["design-4-hara-portrait.png"],
        5: ["design-5-fukasawa-portrait.png"],
        6: ["design-6-norman-portrait.png"],
        7: ["design-7-kare-portrait.png"],
        8: ["design-8-papanek-portrait.png"],
    },
    "education": {
        0: ["education-0b-confucius-portrait.png", "education-0-confucius-portrait.png"],
        2: ["education-2-rousseau-portrait.png"],
        3: ["education-3-dewey-portrait.png"],
    },
    "law": {
        1: ["law-1-aristotle-portrait.png"],
    },
    "psychology": {
        2: ["psych-2-freud-portrait.png"],
    },
}


def slug(s: str) -> str:
    return re.sub(r"[\\/:*?\"<>|·\s]+", "_", s).strip("_")[:60]


def find(name: str) -> Path | None:
    p = ASSETS / name
    return p if p.exists() else None


def save_jpeg(src: Path, dest: Path):
    img = Image.open(src).convert("RGB")
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "JPEG", quality=92)


def main():
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    try:
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception:
        manifest = {}

    n = 0
    for m in data["majors"]:
        mid = m["id"]
        mmap = MAP.get(mid) or {}
        manifest.setdefault(mid, {})
        for i, e in enumerate(m["experts"]):
            cands = mmap.get(i)
            if not cands:
                continue
            src = None
            for c in cands:
                src = find(c)
                if src:
                    break
            if not src:
                print("miss", mid, i, e["name"])
                continue
            dest = OUT / f"{mid}-{i}-{slug(e['name'])}-portrait.jpg"
            # skip if already large
            if dest.exists() and dest.stat().st_size > 500_000:
                print("keep", dest.name)
                rel = "/product/assets/expert-images/" + dest.name
                e["portrait"] = rel
                manifest[mid][e["name"]] = rel
                continue
            save_jpeg(src, dest)
            rel = "/product/assets/expert-images/" + dest.name
            e["portrait"] = rel
            manifest[mid][e["name"]] = rel
            n += 1
            print("OK", dest.name, dest.stat().st_size)

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("installed", n)


if __name__ == "__main__":
    main()
