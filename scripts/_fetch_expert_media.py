# -*- coding: utf-8 -*-
"""Download expert portraits (+ architecture work photos) into product/assets/expert-images.

Uses zh/en Wikipedia REST summary thumbnails (no API key). Skips failures.
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHOWCASE = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = ROOT / "product" / "assets" / "expert-images"
MANIFEST = OUT / "manifest.json"
FIG_DIR = ROOT / "content" / "majors" / "architecture" / "figures"

UA = {"User-Agent": "MajorGraphBot/1.0 (educational; local cache)"}

# Chinese name -> Wikipedia title candidates (zh then en)
WIKI_TITLES = {
    "密斯·凡德罗": ["路德维希·密斯·凡德罗", "Ludwig Mies van der Rohe"],
    "勒·柯布西耶": ["勒·柯布西耶", "Le Corbusier"],
    "梁思成": ["梁思成"],
    "贝聿铭": ["贝聿铭", "I. M. Pei"],
    "文丘里": ["罗伯特·文丘里", "Robert Venturi"],
    "弗兰姆普敦": ["肯尼思·弗兰姆普敦", "Kenneth Frampton"],
    "扬·盖尔": ["扬·盖尔", "Jan Gehl"],
    "安藤忠雄": ["安藤忠雄", "Tadao Ando"],
    "扎哈·哈迪德": ["扎哈·哈迪德", "Zaha Hadid"],
    "艾伦·图灵": ["艾伦·图灵", "Alan Turing"],
    "冯·诺依曼": ["约翰·冯·诺伊曼", "John von Neumann"],
    "香农": ["克劳德·香农", "Claude Shannon"],
    "迪杰斯特拉": ["艾兹赫尔·戴克斯特拉", "Edsger W. Dijkstra"],
    "恩格尔巴特": ["道格拉斯·恩格尔巴特", "Douglas Engelbart"],
    "蒂姆·伯纳斯-李": ["蒂姆·伯纳斯-李", "Tim Berners-Lee"],
    "林纳斯·托瓦兹": ["林纳斯·托瓦兹", "Linus Torvalds"],
    "李飞飞": ["李飞飞", "Fei-Fei Li"],
    "杰弗里·辛顿": ["杰弗里·辛顿", "Geoffrey Hinton"],
    "亚当·斯密": ["亚当·斯密", "Adam Smith"],
    "李嘉图": ["大卫·李嘉图", "David Ricardo"],
    "马克思": ["卡尔·马克思", "Karl Marx"],
    "马歇尔": ["阿尔弗雷德·马歇尔", "Alfred Marshall"],
    "凯恩斯": ["约翰·梅纳德·凯恩斯", "John Maynard Keynes"],
    "哈耶克": ["弗里德里希·哈耶克", "Friedrich Hayek"],
    "萨缪尔森": ["保罗·萨缪尔森", "Paul Samuelson"],
    "阿马蒂亚·森": ["阿马蒂亚·库马尔·森", "Amartya Sen"],
    "埃莉诺·奥斯特罗姆": ["埃莉诺·奥斯特罗姆", "Elinor Ostrom"],
    "希波克拉底": ["希波克拉底", "Hippocrates"],
    "盖伦": ["盖伦", "Galen"],
    "维萨里": ["安德雷亚斯·维萨里", "Andreas Vesalius"],
    "巴斯德": ["路易·巴斯德", "Louis Pasteur"],
    "李斯特": ["约瑟夫·李斯特", "Joseph Lister"],
    "奥斯勒": ["威廉·奥斯勒", "William Osler"],
    "南丁格尔": ["弗洛伦斯·南丁格尔", "Florence Nightingale"],
    "屠呦呦": ["屠呦呦"],
    "科克伦": ["阿奇·科克伦", "Archie Cochrane"],
    "汉谟拉比": ["汉谟拉比", "Hammurabi"],
    "亚里士多德": ["亚里士多德", "Aristotle"],
    "孟德斯鸠": ["孟德斯鸠", "Montesquieu"],
    "贝卡里亚": ["切萨雷·贝卡里亚", "Cesare Beccaria"],
    "边沁": ["杰里米·边沁", "Jeremy Bentham"],
    "霍姆斯": ["奥利弗·温德尔·霍姆斯", "Oliver Wendell Holmes Jr."],
    "凯尔森": ["汉斯·凯尔森", "Hans Kelsen"],
    "哈特": ["赫伯特·哈特", "H. L. A. Hart"],
    "罗尔斯": ["约翰·罗尔斯", "John Rawls"],
    "孔子": ["孔子", "Confucius"],
    "夸美纽斯": ["扬·阿摩斯·夸美纽斯", "John Amos Comenius"],
    "卢梭": ["让-雅克·卢梭", "Jean-Jacques Rousseau"],
    "杜威": ["约翰·杜威", "John Dewey"],
    "蒙台梭利": ["玛丽亚·蒙台梭利", "Maria Montessori"],
    "皮亚杰": ["让·皮亚杰", "Jean Piaget"],
    "维果茨基": ["列夫·维果茨基", "Lev Vygotsky"],
    "布鲁纳": ["杰罗姆·布鲁纳", "Jerome Bruner"],
    "陶行知": ["陶行知"],
    "冯特": ["威廉·冯特", "Wilhelm Wundt"],
    "威廉·詹姆斯": ["威廉·詹姆斯", "William James"],
    "弗洛伊德": ["西格蒙德·弗洛伊德", "Sigmund Freud"],
    "华生": ["约翰·华生", "John B. Watson"],
    "斯金纳": ["伯尔赫斯·弗雷德里克·斯金纳", "B. F. Skinner"],
    "马斯洛": ["亚伯拉罕·马斯洛", "Abraham Maslow"],
    "卡尼曼": ["丹尼尔·卡尼曼", "Daniel Kahneman"],
    "班杜拉": ["阿尔伯特·班杜拉", "Albert Bandura"],
    "威廉·莫里斯": ["威廉·莫里斯", "William Morris"],
    "包豪斯 / 格罗皮乌斯": ["沃尔特·格罗皮乌斯", "Walter Gropius"],
    "迪特·拉姆斯": ["迪特·拉姆斯", "Dieter Rams"],
    "保罗·兰德": ["保罗·兰德", "Paul Rand"],
    "原研哉": ["原研哉"],
    "深泽直人": ["深泽直人"],
    "唐纳德·诺曼": ["唐纳德·诺曼", "Don Norman"],
    "苏珊·凯尔": ["苏珊·凯尔", "Susan Kare"],
    "维克多·帕帕奈克": ["维克多·帕帕奈克", "Victor Papanek"],
    "蕾切尔·卡森": ["蕾切尔·卡森", "Rachel Carson"],
    "麦克哈格": ["伊恩·麦克哈格", "Ian McHarg"],
    "洛夫洛克": ["詹姆斯·洛夫洛克", "James Lovelock"],
    "格罗·布伦特兰": ["格罗·哈莱姆·布伦特兰", "Gro Harlem Brundtland"],
    "约翰·霍尔德伦": ["约翰·霍尔德伦", "John Holdren"],
    "王如松": ["王如松"],
    "曲格平": ["曲格平"],
    "马军": ["马军 (环保人士)", "马军"],
}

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
    s = re.sub(r"[\\/:*?\"<>|·\s]+", "_", s)
    return s.strip("_")[:60]


def get(url: str, timeout: int = 40) -> bytes | None:
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except Exception as e:
        print("  fail", type(e).__name__, url[:90])
        return None


def wiki_thumb(title: str, lang: str) -> str | None:
    enc = urllib.parse.quote(title.replace(" ", "_"))
    url = f"https://{lang}.wikipedia.org/api/rest_v1/page/summary/{enc}"
    raw = get(url, timeout=25)
    if not raw:
        return None
    try:
        data = json.loads(raw.decode("utf-8", errors="ignore"))
    except json.JSONDecodeError:
        return None
    thumb = (data.get("thumbnail") or {}).get("source") or (data.get("originalimage") or {}).get("source")
    return thumb


def download_portrait(name: str, dest: Path) -> bool:
    if dest.exists() and dest.stat().st_size > 2000:
        print("  exists", dest.name)
        return True
    titles = WIKI_TITLES.get(name) or [name]
    for t in titles:
        for lang in ("zh", "en"):
            # heuristic: latin titles prefer en
            if lang == "zh" and re.search(r"[A-Za-z]", t) and not re.search(r"[\u4e00-\u9fff]", t):
                continue
            if lang == "en" and re.search(r"[\u4e00-\u9fff]", t) and not re.search(r"[A-Za-z]", t):
                continue
            thumb = wiki_thumb(t, lang)
            if not thumb:
                continue
            # bump size
            thumb = re.sub(r"/\d+px-", "/640px-", thumb)
            blob = get(thumb)
            if blob and len(blob) > 1500:
                dest.write_bytes(blob)
                print("  OK portrait", dest.name, len(blob), lang, t)
                return True
            time.sleep(0.2)
        time.sleep(0.15)
    print("  NEED portrait", name)
    return False


def download_arch_works(name: str, major_id: str, work_manifest: dict) -> None:
    fid = ARCH_FIG.get(name)
    if not fid:
        return
    path = FIG_DIR / f"{fid}.json"
    if not path.exists():
        return
    fig = json.loads(path.read_text(encoding="utf-8"))
    works = fig.get("works") or []
    saved = []
    for i, w in enumerate(works[:2]):
        url = w.get("imageUrl") or ""
        if not url:
            continue
        ext = ".jpg"
        if ".png" in url.lower():
            ext = ".png"
        elif ".webp" in url.lower():
            ext = ".webp"
        dest = OUT / f"{major_id}-{slug(name)}-work{i}{ext}"
        if not (dest.exists() and dest.stat().st_size > 2000):
            blob = get(url.replace("/640px-", "/800px-"))
            if not blob or len(blob) < 1500:
                print("  NEED work", name, w.get("name"))
                continue
            dest.write_bytes(blob)
            print("  OK work", dest.name, len(blob))
        rel = "/product/assets/expert-images/" + dest.name
        saved.append({"name": w.get("name"), "image": rel, "note": w.get("modelNote") or ""})
        time.sleep(0.2)
    if saved:
        work_manifest.setdefault(major_id, {})[name] = saved


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    try:
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception:
        manifest = {}
    work_manifest: dict = {}
    ok = 0
    miss = 0
    for m in data["majors"]:
        mid = m["id"]
        manifest.setdefault(mid, {})
        for i, e in enumerate(m["experts"]):
            name = e["name"]
            dest = OUT / f"{mid}-{i}-{slug(name)}-portrait.jpg"
            print(name)
            if download_portrait(name, dest):
                rel = "/product/assets/expert-images/" + dest.name
                manifest[mid][name] = rel
                e["portrait"] = rel
                ok += 1
            else:
                miss += 1
            if mid == "architecture":
                # primary work photo into e.image
                download_arch_works(name, mid, work_manifest)
                works = (work_manifest.get(mid) or {}).get(name) or []
                if works:
                    e["image"] = works[0]["image"]
                    e["works"] = works
            time.sleep(0.25)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "works-manifest.json").write_text(
        json.dumps(work_manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    SHOWCASE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"done portraits ok={ok} miss={miss}")


if __name__ == "__main__":
    main()
