# -*- coding: utf-8 -*-
"""Wire existing local portraits + architecture work remote URLs into showcase/manifest."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = ROOT / "product" / "assets" / "expert-images"
MANIFEST = OUT / "manifest.json"
FIG_DIR = ROOT / "content" / "majors" / "architecture" / "figures"

ARCH_FIG = {
    "密斯·凡德罗": "mies",
    "勒·柯布西耶": "corbusier",
    "梁思成": "liang",
    "贝聿铭": "pei",
    "文丘里": "venturi",
    "弗兰姆普敦": "frampton",
    "扬·盖尔": "gehl",
    "安藤忠雄": "ando",
}


def slug(s: str) -> str:
    return re.sub(r"[\\/:*?\"<>|·\s]+", "_", s).strip("_")[:60]


def main():
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    try:
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception:
        manifest = {}

    fixed = 0
    for m in data["majors"]:
        mid = m["id"]
        manifest.setdefault(mid, {})
        for i, e in enumerate(m["experts"]):
            name = e["name"]
            dest = OUT / f"{mid}-{i}-{slug(name)}-portrait.jpg"
            if not dest.exists():
                # fuzzy find
                cands = list(OUT.glob(f"{mid}-{i}-*-portrait.jpg"))
                dest = cands[0] if cands else dest
            if dest.exists():
                rel = "/product/assets/expert-images/" + dest.name
                e["portrait"] = rel
                manifest[mid][name] = rel
                fixed += 1
            if mid == "architecture":
                fid = ARCH_FIG.get(name)
                if fid and (FIG_DIR / f"{fid}.json").exists():
                    fig = json.loads((FIG_DIR / f"{fid}.json").read_text(encoding="utf-8"))
                    works = []
                    for w in (fig.get("works") or [])[:2]:
                        if w.get("imageUrl"):
                            works.append({
                                "name": w.get("name"),
                                "image": w["imageUrl"],
                                "note": w.get("modelNote") or "",
                            })
                    if works:
                        e["works"] = works
                        e["image"] = works[0]["image"]

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wired", fixed, "portraits")


if __name__ == "__main__":
    main()
