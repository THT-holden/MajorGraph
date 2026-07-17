# -*- coding: utf-8 -*-
"""Install generated architecture media into product paths + update showcase/manifest."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = Path(r"C:\Users\A\.cursor\projects\d-Startup-project715\assets")
OUT = ROOT / "product" / "assets" / "expert-images"
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
MANIFEST = OUT / "manifest.json"

# expert index in architecture major
INSTALL = [
    # (index, name_slug_for_file, portrait_candidates, work_candidates)
    (0, "密斯_凡德罗", ["architecture-0-mies-portrait-v2.jpg", "architecture-0-mies-portrait.png"],
     ["architecture-mies-work1.jpg", "architecture-mies-work0.jpg"]),  # pavilion, national gallery
    (1, "勒_柯布西耶", ["architecture-1-勒_柯布西耶-portrait.jpg", "architecture-1-corbusier-portrait.png"],
     ["architecture-勒_柯布西耶-work0.jpg", "architecture-勒_柯布西耶-work1.jpg"]),
    (2, "梁思成", ["architecture-2-liang-portrait-v2.jpg", "architecture-2-liang-portrait.png"],
     ["architecture-liang-work0.jpg"]),
    (3, "贝聿铭", ["architecture-3-pei-portrait-v2.jpg", "architecture-3-pei-portrait.png"],
     ["architecture-pei-work0.jpg", "architecture-pei-work1.jpg"]),
    (4, "文丘里", ["architecture-4-venturi-portrait-v2.jpg", "architecture-4-venturi-portrait.png"],
     ["architecture-venturi-work0.jpg"]),
    (5, "弗兰姆普敦", ["architecture-5-frampton-portrait-v2.jpg"],
     ["architecture-frampton-work0.jpg"]),
    (6, "扬_盖尔", ["architecture-6-gehl-portrait-v2.jpg"],
     ["architecture-gehl-work0.jpg"]),
    (7, "安藤忠雄", ["architecture-7-ando-portrait-v2.jpg", "architecture-7-ando-portrait.png"],
     ["architecture-ando-work0.jpg", "architecture-ando-work1.jpg"]),
    (8, "扎哈_哈迪德", ["architecture-8-hadid-portrait-v2.jpg", "architecture-8-hadid-portrait.png"],
     ["architecture-hadid-work0.jpg", "architecture-hadid-work1.jpg"]),
]

WORK_NAMES = {
    "密斯_凡德罗": [("巴塞罗那德国馆", "钢与玻璃、自由平面——现代主义地标"), ("柏林新国家美术馆", "国际风格与公共展厅")],
    "勒_柯布西耶": [("萨伏伊别墅", "五原则集中体现：底层架空、屋顶花园、自由平面"), ("朗香教堂", "雕塑化体量与光")],
    "梁思成": [("天坛祈年殿", "中国古建筑测绘与保护的象征现场")],
    "贝聿铭": [("香山饭店", "现代形式与中国园林对话"), ("卢浮宫金字塔", "历史环境中的现代地标")],
    "文丘里": [("文丘里母亲住宅", "后现代复杂性的经典住宅")],
    "弗兰姆普敦": [("建构细节现场", "材料、构造与地方性")],
    "扬_盖尔": [("哥本哈根步行街", "人本尺度的公共生活")],
    "安藤忠雄": [("光之教堂", "混凝土与光的极简圣所"), ("住吉的长屋", "狭长基地上的生活院落")],
    "扎哈_哈迪德": [("盖达尔·阿利耶夫中心", "流线形体量"), ("广州大剧院", "双砾石造型的公共文化建筑")],
}


def find(name: str) -> Path | None:
    p = ASSETS / name
    if p.exists():
        return p
    # fuzzy
    for c in ASSETS.glob(name.replace(".jpg", "*")):
        return c
    for c in ASSETS.rglob(name):
        return c
    return None


def save_jpeg(src: Path, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() in {".jpg", ".jpeg"} and src.stat().st_size > 200_000:
        shutil.copy2(src, dest)
        return
    img = Image.open(src).convert("RGB")
    img.save(dest, "JPEG", quality=92)


def main():
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    arch = next(m for m in data["majors"] if m["id"] == "architecture")
    try:
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception:
        manifest = {}
    manifest.setdefault("architecture", {})

    for idx, slug, portraits, works in INSTALL:
        expert = arch["experts"][idx]
        # portrait
        src = None
        for cand in portraits:
            src = find(cand)
            if src:
                break
        if not src:
            print("MISSING portrait", slug, portraits)
            continue
        dest = OUT / f"architecture-{idx}-{slug}-portrait.jpg"
        save_jpeg(src, dest)
        rel = "/product/assets/expert-images/" + dest.name
        expert["portrait"] = rel
        manifest["architecture"][expert["name"]] = rel
        print("OK portrait", dest.name, dest.stat().st_size)

        # works
        work_meta = WORK_NAMES.get(slug, [])
        work_list = []
        for i, cand in enumerate(works[:2]):
            wsrc = find(cand)
            if not wsrc:
                print("MISSING work", cand)
                continue
            wdest = OUT / f"architecture-{slug}-work{i}.jpg"
            save_jpeg(wsrc, wdest)
            meta = work_meta[i] if i < len(work_meta) else (expert.get("work") or "代表作", "")
            work_list.append({"name": meta[0], "image": "/product/assets/expert-images/" + wdest.name, "note": meta[1]})
            print("OK work", wdest.name, wdest.stat().st_size)
        if work_list:
            expert["works"] = work_list
            expert["image"] = work_list[0]["image"]

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("architecture media installed")


if __name__ == "__main__":
    main()
