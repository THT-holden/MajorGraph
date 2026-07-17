# -*- coding: utf-8 -*-
from pathlib import Path
import json
import re
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\A\.cursor\projects\d-Startup-project715\assets")
OUT = ROOT / "product" / "assets" / "expert-images"
SHOW = ROOT / "content" / "major_atlas" / "showcase.json"


def slug(s: str) -> str:
    return re.sub(r"[\\/:*?\"<>|·\s]+", "_", s).strip("_")[:60]


def main():
    d = json.loads(SHOW.read_text(encoding="utf-8"))
    mf = json.loads((OUT / "manifest.json").read_text(encoding="utf-8"))
    cs = next(m for m in d["majors"] if m["id"] == "computer_science")
    mf.setdefault("computer_science", {})
    files = [
        "cs-0-turing-portrait-v2.jpg",
        "cs-1-von-neumann-portrait.jpg",
        "cs-2-shannon-portrait.jpg",
        "cs-3-dijkstra-portrait.jpg",
        "cs-4-engelbart-portrait.jpg",
        "cs-5-berners-lee-portrait.jpg",
        "cs-6-torvalds-portrait.jpg",
        "cs-7-feifei-li-portrait.jpg",
        "cs-8-hinton-portrait.jpg",
    ]
    for i, name in enumerate(files):
        src = ASSETS / name
        if not src.exists():
            print("miss", name)
            continue
        e = cs["experts"][i]
        dest = OUT / f"computer_science-{i}-{slug(e['name'])}-portrait.jpg"
        Image.open(src).convert("RGB").save(dest, "JPEG", quality=92)
        rel = "/product/assets/expert-images/" + dest.name
        e["portrait"] = rel
        mf["computer_science"][e["name"]] = rel
        print("OK", dest.name, dest.stat().st_size)
    (OUT / "manifest.json").write_text(json.dumps(mf, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOW.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
