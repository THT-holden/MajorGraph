# -*- coding: utf-8 -*-
"""下载 agent-reach 检索到的公版/OA 全文到 corpus/raw。"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

RAW = Path(__file__).with_name("raw")
UA = {"User-Agent": "MajorGraphCorpusBot/1.0 (educational; local RAG)"}
OUT_META = Path(__file__).with_name("oa_fetch_log.json")

# (filename, majorId, expert, book, license, urls...)
ITEMS = [
    (
        "holmes-commonlaw-2449.txt",
        "law",
        "霍姆斯",
        "The Common Law",
        "Gutenberg #2449 public domain",
        [
            "https://www.gutenberg.org/files/2449/2449-0.txt",
            "https://www.gutenberg.org/cache/epub/2449/pg2449.txt",
        ],
    ),
    (
        "hammurabi-17150.txt",
        "law",
        "汉谟拉比",
        "The Oldest Code of Laws (Hammurabi, Johns tr.)",
        "Gutenberg #17150 public domain",
        [
            "https://www.gutenberg.org/files/17150/17150-0.txt",
            "https://www.gutenberg.org/files/17150/17150.txt",
            "https://www.gutenberg.org/cache/epub/17150/pg17150.txt",
        ],
    ),
    (
        "shannon-1948.pdf",
        "computer_science",
        "香农",
        "A Mathematical Theory of Communication",
        "Bell System Technical Journal 1948; widely circulated OA PDF",
        [
            "https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf",
            "https://www.princeton.edu/~wbialek/rome/refs/shannon_48.pdf",
            "https://mast.queensu.ca/~math474/shannon1948.pdf",
        ],
    ),
    (
        "turing-1950.pdf",
        "computer_science",
        "艾伦·图灵",
        "Computing Machinery and Intelligence",
        "Mind 1950; course/OA PDF mirrors (verify local jurisdiction)",
        [
            "https://courses.cs.umbc.edu/471/papers/turing.pdf",
            "https://www.cs.princeton.edu/courses/archive/fall21/cos109/turingpaper.pdf",
            "https://courses.csail.mit.edu/6.803/pdf/turing.pdf",
        ],
    ),
    (
        "engelbart-1962.html",
        "computer_science",
        "恩格尔巴特",
        "Augmenting Human Intellect: A Conceptual Framework",
        "Doug Engelbart Institute open publication",
        [
            "https://www.dougengelbart.org/pubs/augment-3906-Framework.html",
            "https://dougengelbart.org/pubs/augment-3906.html",
        ],
    ),
    (
        "brundtland-ocf.pdf",
        "environment",
        "格罗·布伦特兰",
        "Our Common Future",
        "UN WCED report; public UN document",
        [
            "http://www.un-documents.net/our-common-future.pdf",
            "https://sustainabledevelopment.un.org/content/documents/5987our-common-future.pdf",
        ],
    ),
    (
        "keynes-general-theory.html",
        "economics",
        "凯恩斯",
        "The General Theory of Employment, Interest and Money",
        "Project Gutenberg Australia (PD in AU; check local use)",
        [
            "https://gutenberg.net.au/ebooks03/0300071h.html",
            "https://gutenberg.net.au/ebooks03/0300071.txt",
        ],
    ),
    (
        "marshall-principles.html",
        "economics",
        "马歇尔",
        "Principles of Economics",
        "Econlib / Online Library of Liberty HTML (PD)",
        [
            "https://www.econlib.org/library/Marshall/marP.html",
            "https://oll.libertyfund.org/titles/marshall-principles-of-economics-8th-ed",
        ],
    ),
    (
        "lister-antiseptic.html",
        "clinical_medicine",
        "李斯特",
        "On the Antiseptic Principle in the Practice of Surgery",
        "1867 paper; Wikisource/classic mirror",
        [
            "https://en.wikisource.org/wiki/On_the_Antiseptic_Principle_of_the_Practice_of_Surgery",
            "https://en.wikisource.org/wiki/On_the_Antiseptic_Principle_in_the_Practice_of_Surgery",
        ],
    ),
]


def fetch(urls: list[str], dest: Path) -> tuple[bool, str]:
    if dest.exists() and dest.stat().st_size > 3000:
        return True, "exists"
    for url in urls:
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            if len(data) < 2000:
                continue
            dest.write_bytes(data)
            return True, url
        except Exception as e:
            print("fail", url, type(e).__name__, e)
    return False, ""


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    log = {"downloaded": [], "need_user": [], "failed": []}
    for fname, mid, expert, book, license_, urls in ITEMS:
        dest = RAW / fname
        ok, via = fetch(urls, dest)
        row = {"file": fname, "majorId": mid, "expert": expert, "book": book, "license": license_, "urls": urls, "via": via, "bytes": dest.stat().st_size if dest.exists() else 0}
        if ok:
            log["downloaded"].append(row)
            print("OK", expert, fname, via, row["bytes"])
        else:
            log["need_user"].append(row)
            print("NEED_USER", expert, urls[0])
    OUT_META.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("done", len(log["downloaded"]), "need", len(log["need_user"]))


if __name__ == "__main__":
    main()
