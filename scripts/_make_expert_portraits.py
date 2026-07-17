# -*- coding: utf-8 -*-
"""Generate local expert portraits (always present) + try CN hosts for real photos.

Wikimedia is often unreachable from this environment; we still write remote fallbacks
into showcase for browsers that can load them, and keep local JPG so UI never blanks.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = ROOT / "product" / "assets" / "expert-images"
MANIFEST = OUT / "manifest.json"
FIG_DIR = ROOT / "content" / "majors" / "architecture" / "figures"

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0"}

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

# Hand-picked CN / open hosts that sometimes work when Wikimedia does not
CN_TRY = {
    "梁思成": [
        "https://www.tsinghua.edu.cn/__local/1/62/8B/6E6E6E6E.jpg",  # may 404; probe pages later
    ],
}


def slug(s: str) -> str:
    return re.sub(r"[\\/:*?\"<>|·\s]+", "_", s).strip("_")[:60]


def font(size: int):
    for p in [
        r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
        r"C:\Windows\Fonts\arial.ttf",
    ]:
        try:
            return ImageFont.truetype(p, size)
        except Exception:
            continue
    return ImageFont.load_default()


def hex_to_rgb(h: str):
    h = (h or "#888888").lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def make_portrait(path: Path, name: str, role: str, color: str):
    w, h = 960, 1200
    base = hex_to_rgb(color)
    img = Image.new("RGB", (w, h), (12, 16, 22))
    draw = ImageDraw.Draw(img)
    # atmospheric bands
    for i in range(h):
        t = i / h
        r = int(18 + base[0] * 0.35 * (1 - t) + 20 * t)
        g = int(22 + base[1] * 0.28 * (1 - t) + 18 * t)
        b = int(28 + base[2] * 0.22 * (1 - t) + 24 * t)
        draw.line([(0, i), (w, i)], fill=(min(255, r), min(255, g), min(255, b)))
    # vignette circle
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse([140, 120, 820, 800], fill=(*base, 55))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(img)
    # initials disc
    initials = name.replace("·", "").replace(" ", "")[:1] or "?"
    od = ImageDraw.Draw(img)
    od.ellipse([300, 260, 660, 620], fill=(20, 24, 30), outline=base, width=6)
    f1 = font(120)
    bbox = draw.textbbox((0, 0), initials, font=f1)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((w - tw) / 2, 360), initials, fill=(245, 236, 214), font=f1)
    f2 = font(54)
    f3 = font(28)
    bbox = draw.textbbox((0, 0), name, font=f2)
    tw = bbox[2] - bbox[0]
    draw.text(((w - tw) / 2, 780), name, fill=(250, 245, 235), font=f2)
    role = (role or "")[:28]
    bbox = draw.textbbox((0, 0), role, font=f3)
    tw = bbox[2] - bbox[0]
    draw.text(((w - tw) / 2, 860), role, fill=(200, 210, 216), font=f3)
    draw.text((40, 1120), "MajorGraph · local portrait", fill=(120, 130, 140), font=font(20))
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "JPEG", quality=88)


def try_download(url: str, dest: Path) -> bool:
    if not url:
        return False
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=25) as r:
            data = r.read()
        if len(data) < 2000:
            return False
        # reject html
        if data[:200].lstrip().lower().startswith((b"<!doctype", b"<html")):
            return False
        dest.write_bytes(data)
        print("  downloaded", dest.name, len(data))
        return True
    except Exception as e:
        print("  skip", type(e).__name__, url[:70])
        return False


def scrape_first_img(page_url: str) -> str | None:
    try:
        req = urllib.request.Request(page_url, headers=UA)
        html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
    except Exception:
        return None
    imgs = re.findall(r"(https?://[^\"'\\s>]+\.(?:jpg|jpeg|png|webp))", html, re.I)
    for u in imgs:
        if any(x in u.lower() for x in ("logo", "icon", "avatar", "sprite", "1x1")):
            continue
        return u
    return None


def arch_works(name: str, major_id: str, expert: dict):
    fid = ARCH_FIG.get(name)
    works_out = []
    if fid:
        path = FIG_DIR / f"{fid}.json"
        if path.exists():
            fig = json.loads(path.read_text(encoding="utf-8"))
            for i, w in enumerate((fig.get("works") or [])[:2]):
                url = w.get("imageUrl") or ""
                dest = OUT / f"{major_id}-{slug(name)}-work{i}.jpg"
                ok = try_download(url, dest)
                if not ok:
                    # keep remote URL for browsers that can reach Wikimedia
                    remote = url
                    works_out.append(
                        {
                            "name": w.get("name"),
                            "image": remote,
                            "note": w.get("modelNote") or "",
                            "local": False,
                        }
                    )
                else:
                    rel = "/product/assets/expert-images/" + dest.name
                    works_out.append(
                        {
                            "name": w.get("name"),
                            "image": rel,
                            "note": w.get("modelNote") or "",
                            "local": True,
                        }
                    )
    if works_out:
        expert["works"] = works_out
        expert["image"] = works_out[0]["image"]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    manifest = {}
    for m in data["majors"]:
        mid = m["id"]
        color = m.get("color") or "#d8aa5b"
        manifest[mid] = {}
        for i, e in enumerate(m["experts"]):
            name = e["name"]
            dest = OUT / f"{mid}-{i}-{slug(name)}-portrait.jpg"
            # Prefer real download if CN_TRY has entries
            got_real = False
            for url in CN_TRY.get(name, []):
                if try_download(url, dest):
                    got_real = True
                    break
            if not got_real:
                make_portrait(dest, name, e.get("role") or "", color)
                print("  portrait card", dest.name)
            rel = "/product/assets/expert-images/" + dest.name
            e["portrait"] = rel
            manifest[mid][name] = rel
            if mid == "architecture":
                arch_works(name, mid, e)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("done: all portraits present")


if __name__ == "__main__":
    main()
