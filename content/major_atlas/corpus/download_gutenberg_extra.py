# -*- coding: utf-8 -*-
"""下载额外公版 Gutenberg 文本（每人尽量补到多部；失败可跳过）。"""
from __future__ import annotations

import urllib.request
from pathlib import Path

RAW = Path(__file__).with_name("raw")
# (filename, gutenberg_id, majorId, expert, book)
ITEMS = [
    ("smith-moral-19733.txt", 19733, "economics", "亚当·斯密", "The Theory of Moral Sentiments"),
    ("marx-capital-61.txt", 61, "economics", "马克思", "Capital Volume I"),
    ("aristotle-ethics-8438.txt", 8438, "law", "亚里士多德", "The Nicomachean Ethics"),
    ("aristotle-poetics-1974.txt", 1974, "law", "亚里士多德", "Poetics"),
    ("dewey-howwethink-37423.txt", 37423, "education", "杜威", "How We Think"),
    ("rousseau-contract-46333.txt", 46333, "education", "卢梭", "The Social Contract"),
    ("james-varieties-30107.txt", 30107, "psychology", "威廉·詹姆斯", "The Varieties of Religious Experience"),
    ("morris-hopes-443.txt", 443, "design", "威廉·莫里斯", "Hopes and Fears for Art"),
    ("nightingale-12439.txt", 12439, "clinical_medicine", "南丁格尔", "Notes on Nursing"),
    ("beccaria-26371.txt", 26371, "law", "贝卡里亚", "Crimes and Punishments"),
    ("bentham-55440.txt", 55440, "law", "边沁", "An Introduction to the Principles of Morals and Legislation"),
    ("galen-13040.txt", 13040, "clinical_medicine", "盖伦", "On the Natural Faculties"),
    ("freud-15489.txt", 15489, "psychology", "弗洛伊德", "Interpretation of Dreams"),
]

UA = {"User-Agent": "MajorGraphCorpusBot/1.0 (educational; local RAG)"}


def fetch(gid: int, dest: Path) -> bool:
    urls = [
        f"https://www.gutenberg.org/files/{gid}/{gid}-0.txt",
        f"https://www.gutenberg.org/files/{gid}/{gid}.txt",
        f"https://www.gutenberg.org/cache/epub/{gid}/pg{gid}.txt",
    ]
    for url in urls:
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            if len(data) < 5000:
                continue
            dest.write_bytes(data)
            print("ok", dest.name, len(data), url)
            return True
        except Exception as e:
            print("fail", url, type(e).__name__)
    return False


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    meta = []
    for fname, gid, mid, expert, book in ITEMS:
        if not gid:
            continue
        dest = RAW / fname
        if dest.exists() and dest.stat().st_size > 5000:
            print("exists", fname)
            ok = True
        else:
            ok = fetch(gid, dest)
        if ok:
            meta.append({"file": fname, "gutenberg": gid, "majorId": mid, "expert": expert, "book": book})
    (Path(__file__).with_name("gutenberg_extra.json")).write_text(
        __import__("json").dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("saved", len(meta))


if __name__ == "__main__":
    main()
