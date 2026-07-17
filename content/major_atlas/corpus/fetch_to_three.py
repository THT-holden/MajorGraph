# -*- coding: utf-8 -*-
"""批量下载公版/OA，尽量把可补专家推到 3 部真实全文。"""
from __future__ import annotations

import json
import time
import urllib.request
from pathlib import Path

RAW = Path(__file__).with_name("raw")
LOG = Path(__file__).with_name("bing_batch_log.json")
UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36"
}

# filename, majorId, expert, book, license, urls
DOWNLOADS = [
    ("rousseau-inequality-11136.txt", "education", "卢梭", "Discourse on Inequality", "Gutenberg #11136",
     ["https://www.gutenberg.org/files/11136/11136-0.txt", "https://www.gutenberg.org/files/11136/11136.txt", "https://www.gutenberg.org/cache/epub/11136/pg11136.txt"]),
    ("rousseau-confessions-391.txt", "education", "卢梭", "The Confessions", "Gutenberg #391",
     ["https://www.gutenberg.org/files/391/391-0.txt", "https://www.gutenberg.org/files/391/391.txt", "https://www.gutenberg.org/cache/epub/391/pg391.txt"]),
    ("montesquieu-persian-2448.txt", "law", "孟德斯鸠", "Persian Letters", "Gutenberg #2448",
     ["https://www.gutenberg.org/files/2448/2448-0.txt", "https://www.gutenberg.org/files/2448/2448.txt", "https://www.gutenberg.org/cache/epub/2448/pg2448.txt"]),
    ("dewey-school-society-29222.txt", "education", "杜威", "The School and Society", "Gutenberg #29222",
     ["https://www.gutenberg.org/files/29222/29222-0.txt", "https://www.gutenberg.org/files/29222/29222.txt", "https://www.gutenberg.org/cache/epub/29222/pg29222.txt"]),
    ("james-talks-teachers-16287.txt", "psychology", "威廉·詹姆斯", "Talks to Teachers on Psychology", "Gutenberg #16287",
     ["https://www.gutenberg.org/files/16287/16287-0.txt", "https://www.gutenberg.org/files/16287/16287.txt", "https://www.gutenberg.org/cache/epub/16287/pg16287.txt"]),
    ("morris-signs-3481.txt", "design", "威廉·莫里斯", "Signs of Change", "Gutenberg #3481",
     ["https://www.gutenberg.org/files/3481/3481-0.txt", "https://www.gutenberg.org/files/3481/3481.txt", "https://www.gutenberg.org/cache/epub/3481/pg3481.txt"]),
    ("marx-manifesto-1232.txt", "economics", "马克思", "Manifesto of the Communist Party", "Gutenberg #1232",
     ["https://www.gutenberg.org/files/1232/1232-0.txt", "https://www.gutenberg.org/files/1232/1232.txt", "https://www.gutenberg.org/cache/epub/1232/pg1232.txt"]),
    ("marx-wagelabour-11327.txt", "economics", "马克思", "Wage-Labour and Capital", "Gutenberg #11327",
     ["https://www.gutenberg.org/files/11327/11327-0.txt", "https://www.gutenberg.org/files/11327/11327.txt", "https://www.gutenberg.org/cache/epub/11327/pg11327.txt"]),
    ("aristotle-rhetoric-19745.txt", "law", "亚里士多德", "Rhetoric", "Gutenberg #19745",
     ["https://www.gutenberg.org/files/19745/19745-0.txt", "https://www.gutenberg.org/files/19745/19745.txt", "https://www.gutenberg.org/cache/epub/19745/pg19745.txt"]),
    ("bentham-fragment-46311.txt", "law", "边沁", "A Fragment on Government", "Gutenberg #46311",
     ["https://www.gutenberg.org/files/46311/46311-0.txt", "https://www.gutenberg.org/files/46311/46311.txt", "https://www.gutenberg.org/cache/epub/46311/pg46311.txt"]),
    ("comenius-orbis-28299.txt", "education", "夸美纽斯", "The Orbis Pictus", "Gutenberg #28299",
     ["https://www.gutenberg.org/files/28299/28299-0.txt", "https://www.gutenberg.org/files/28299/28299.txt", "https://www.gutenberg.org/cache/epub/28299/pg28299.txt"]),
    ("montessori-handbook-38839.txt", "education", "蒙台梭利", "Dr. Montessori's Own Handbook", "Gutenberg #38839",
     ["https://www.gutenberg.org/files/38839/38839-0.txt", "https://www.gutenberg.org/files/38839/38839.txt", "https://www.gutenberg.org/cache/epub/38839/pg38839.txt"]),
    ("freud-psychopathology-14969.txt", "psychology", "弗洛伊德", "Psychopathology of Everyday Life", "Gutenberg #14969",
     ["https://www.gutenberg.org/files/14969/14969-0.txt", "https://www.gutenberg.org/files/14969/14969.txt", "https://www.gutenberg.org/cache/epub/14969/pg14969.txt"]),
    ("freud-three-contrib-48219.txt", "psychology", "弗洛伊德", "Three Contributions to the Theory of Sex", "Gutenberg #48219",
     ["https://www.gutenberg.org/files/48219/48219-0.txt", "https://www.gutenberg.org/files/48219/48219.txt", "https://www.gutenberg.org/cache/epub/48219/pg48219.txt"]),
    ("turing-computable-1936.pdf", "computer_science", "艾伦·图灵", "On Computable Numbers (1936)", "OA PDF mirrors",
     ["https://www.cs.virginia.edu/~robins/Turing_Paper_1936.pdf", "https://www.cs.princeton.edu/courses/archive/fall20/cos521/resources/turing.pdf"]),
    ("shannon-secrecy-1949.pdf", "computer_science", "香农", "Communication Theory of Secrecy Systems", "OA PDF mirrors",
     ["https://people.math.harvard.edu/~ctm/home/text/others/shannon/secrecy.pdf",
      "http://www.cs.cornell.edu/home/kozen/Papers/shannon.pdf"]),
    ("nightingale-hospitals.txt", "clinical_medicine", "南丁格尔", "Notes on Hospitals", "Internet Archive OCR",
     ["https://archive.org/download/notesonhospitals00nighuoft/notesonhospitals00nighuoft_djvu.txt",
      "https://archive.org/stream/notesonhospitals00nighuoft/notesonhospitals00nighuoft_djvu.txt"]),
    ("wundt-outlines.txt", "psychology", "冯特", "Outlines of Psychology", "Internet Archive OCR",
     ["https://archive.org/download/outlinesofpsycho00wunduoft/outlinesofpsycho00wunduoft_djvu.txt",
      "https://archive.org/stream/outlinesofpsycho00wunduoft/outlinesofpsycho00wunduoft_djvu.txt"]),
    ("watson-behaviorism-1925.txt", "psychology", "华生", "Behaviorism", "Internet Archive OCR",
     ["https://archive.org/download/behaviorism00wats/behaviorism00wats_djvu.txt",
      "https://archive.org/stream/behaviorism00wats/behaviorism00wats_djvu.txt"]),
    ("osler-aequanimitas.txt", "clinical_medicine", "奥斯勒", "Aequanimitas", "Internet Archive OCR",
     ["https://archive.org/download/aequanimitaswith00osleuoft/aequanimitaswith00osleuoft_djvu.txt",
      "https://archive.org/stream/aequanimitaswith00osleuoft/aequanimitaswith00osleuoft_djvu.txt"]),
    ("keynes-tract-money.txt", "economics", "凯恩斯", "A Tract on Monetary Reform", "Internet Archive OCR",
     ["https://archive.org/download/tractonmonetaryr00keynuoft/tractonmonetaryr00keynuoft_djvu.txt",
      "https://archive.org/stream/tractonmonetaryr00keynuoft/tractonmonetaryr00keynuoft_djvu.txt"]),
    ("marshall-industry-trade.txt", "economics", "马歇尔", "Industry and Trade", "Internet Archive OCR",
     ["https://archive.org/download/industryandtrade00marsuoft/industryandtrade00marsuoft_djvu.txt",
      "https://archive.org/stream/industryandtrade00marsuoft/industryandtrade00marsuoft_djvu.txt"]),
    ("pasteur-fermentation.txt", "clinical_medicine", "巴斯德", "Studies on Fermentation", "Internet Archive OCR",
     ["https://archive.org/download/studiesonferment00past/studiesonferment00past_djvu.txt",
      "https://archive.org/stream/studiesonferment00past/studiesonferment00past_djvu.txt"]),
    ("holmes-legal-papers.txt", "law", "霍姆斯", "Collected Legal Papers", "Internet Archive OCR",
     ["https://archive.org/download/collectedlegalfa00holm/collectedlegalfa00holm_djvu.txt",
      "https://archive.org/stream/collectedlegalfa00holm/collectedlegalfa00holm_djvu.txt"]),
    ("confucius-shu-king.txt", "education", "孔子", "The Shu King (Legge Chinese Classics)", "Gutenberg",
     ["https://www.gutenberg.org/files/24130/24130-0.txt", "https://www.gutenberg.org/files/24130/24130.txt", "https://www.gutenberg.org/cache/epub/24130/pg24130.txt"]),
    ("hammurabi-avalon.html", "law", "汉谟拉比", "Code of Hammurabi (King / Avalon)", "Yale Avalon Project",
     ["https://avalon.law.yale.edu/ancient/hamframe.asp", "https://avalon.law.yale.edu/ancient/hamcode.asp"]),
    ("ricardo-essay-bullion.txt", "economics", "李嘉图", "The High Price of Bullion", "IA/Gutenberg",
     ["https://archive.org/download/highpriceofbull00ricauoft/highpriceofbull00ricauoft_djvu.txt",
      "https://archive.org/stream/highpriceofbull00ricauoft/highpriceofbull00ricauoft_djvu.txt"]),
    ("beccaria-essay-extra.txt", "law", "贝卡里亚", "An Essay on Crimes and Punishments (alt ed.)", "IA",
     ["https://archive.org/download/essayoncrimespun00beccuoft/essayoncrimespun00beccuoft_djvu.txt",
      "https://archive.org/stream/essayoncrimespun00beccuoft/essayoncrimespun00beccuoft_djvu.txt"]),
    ("galen-natural-faculties-alt.txt", "clinical_medicine", "盖伦", "On the Natural Faculties (alt)", [],),
    ("smith-essays.txt", "economics", "亚当·斯密", "Essays on Philosophical Subjects", "Gutenberg/IA",
     ["https://www.gutenberg.org/files/13034/13034-0.txt", "https://www.gutenberg.org/cache/epub/13034/pg13034.txt",
      "https://archive.org/download/essaysonphilosop00smituoft/essaysonphilosop00smituoft_djvu.txt"]),
    ("vitruvius-not-expert", "architecture", "维特鲁威", "skip", "", []),  # not in showcase
]


def fetch(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def pdf_to_txt(pdf_path: Path, txt_path: Path, max_pages: int = 80) -> bool:
    try:
        from pypdf import PdfReader
        r = PdfReader(str(pdf_path))
        parts = []
        for p in r.pages[:max_pages]:
            t = p.extract_text() or ""
            if t.strip():
                parts.append(t)
        body = "\n\n".join(parts)
        if len(body) < 2000:
            return False
        txt_path.write_text(body, encoding="utf-8", errors="ignore")
        return True
    except Exception as e:
        print("pdf extract fail", e)
        return False


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    ok, fail = [], []
    for fname, mid, expert, book, license_, urls in DOWNLOADS:
        if not urls:
            continue
        dest = RAW / fname
        if dest.exists() and dest.stat().st_size > 5000:
            print("exists", fname, dest.stat().st_size)
            ok.append({"file": fname, "expert": expert, "book": book, "via": "exists", "bytes": dest.stat().st_size, "majorId": mid, "license": license_})
            if fname.endswith(".pdf"):
                txt = dest.with_suffix(".txt")
                if (not txt.exists()) or txt.stat().st_size < 2000:
                    pdf_to_txt(dest, txt)
            continue
        got = False
        for url in urls:
            try:
                data = fetch(url)
                if len(data) < 3000:
                    print("short", url, len(data))
                    continue
                dest.write_bytes(data)
                print("OK", expert, fname, len(data), url[:70])
                ok.append({"file": fname, "expert": expert, "book": book, "via": url, "bytes": len(data), "majorId": mid, "license": license_})
                got = True
                if fname.endswith(".pdf"):
                    pdf_to_txt(dest, dest.with_suffix(".txt"))
                break
            except Exception as e:
                print("fail", url[:60], type(e).__name__)
            time.sleep(0.2)
        if not got:
            fail.append({"file": fname, "expert": expert, "book": book, "urls": urls, "majorId": mid})
            print("NEED", expert, book)
        time.sleep(0.3)
    LOG.write_text(json.dumps({"ok": ok, "fail": fail}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("done ok", len(ok), "fail", len(fail))


if __name__ == "__main__":
    main()
