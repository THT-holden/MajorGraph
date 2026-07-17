# -*- coding: utf-8 -*-
"""Create local architecture work cards so代表作 never blank when Wikimedia is blocked."""
import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = ROOT / "product" / "assets" / "expert-images"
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

# Extra works for experts without figure JSON
EXTRA = {
    "扎哈·哈迪德": [
        {"name": "Heydar Aliyev Center", "note": "流线形体量的当代地标"},
        {"name": "广州大剧院", "note": "双砾石造型的公共文化建筑"},
    ],
}


def font(size):
    for p in [r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"]:
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            pass
    return ImageFont.load_default()


def slug(s):
    return re.sub(r"[\\/:*?\"<>|·\s]+", "_", s).strip("_")[:50]


def card(path, title, note, color):
    w, h = 960, 640
    base = tuple(int((color or "#d8aa5b").lstrip("#")[i : i + 2], 16) for i in (0, 2, 4))
    img = Image.new("RGB", (w, h), (14, 18, 24))
    draw = ImageDraw.Draw(img)
    for i in range(h):
        t = i / h
        draw.line(
            [(0, i), (w, i)],
            fill=(
                int(16 + base[0] * 0.25 * (1 - t)),
                int(20 + base[1] * 0.2 * (1 - t)),
                int(26 + base[2] * 0.18 * (1 - t)),
            ),
        )
    # building silhouette blocks
    draw.rectangle([80, 220, 220, 520], fill=(*base, ), outline=(240, 230, 200))
    draw.rectangle([240, 160, 420, 520], fill=(30, 40, 48), outline=base, width=3)
    draw.rectangle([440, 280, 560, 520], fill=(*[min(255, c + 40) for c in base],))
    draw.polygon([(600, 520), (720, 180), (840, 520)], outline=(240, 230, 200))
    draw.rectangle([0, 520, w, h], fill=(10, 12, 16))
    draw.text((40, 40), title[:22], fill=(250, 245, 235), font=font(42))
    draw.text((40, 100), (note or "")[:36], fill=(180, 190, 198), font=font(24))
    draw.text((40, 560), "MajorGraph · work card", fill=(110, 120, 130), font=font(18))
    img.save(path, "JPEG", quality=88)


def main():
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    arch = next(m for m in data["majors"] if m["id"] == "architecture")
    color = arch.get("color") or "#d8aa5b"
    for e in arch["experts"]:
        name = e["name"]
        items = []
        fid = ARCH_FIG.get(name)
        if fid and (FIG_DIR / f"{fid}.json").exists():
            fig = json.loads((FIG_DIR / f"{fid}.json").read_text(encoding="utf-8"))
            for w in (fig.get("works") or [])[:2]:
                items.append({"name": w.get("name") or e.get("work"), "note": w.get("modelNote") or ""})
        elif name in EXTRA:
            items = list(EXTRA[name])
        elif e.get("work"):
            items = [{"name": e["work"], "note": e.get("why", "")[:40]}]
        works = []
        for i, w in enumerate(items[:2]):
            dest = OUT / f"architecture-{slug(name)}-work{i}.jpg"
            card(dest, w["name"], w.get("note") or "", color)
            rel = "/product/assets/expert-images/" + dest.name
            works.append({"name": w["name"], "image": rel, "note": w.get("note") or ""})
            print("work", dest.name)
        if works:
            e["works"] = works
            e["image"] = works[0]["image"]
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("architecture works local cards ready")


if __name__ == "__main__":
    main()
