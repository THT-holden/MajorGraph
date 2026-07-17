# -*- coding: utf-8 -*-
"""下载 USER_DOWNLOAD_LINKS 中剩余公版全文到 corpus/raw。"""
from __future__ import annotations

import html as H
import re
import time
import urllib.request
from pathlib import Path

RAW = Path(r"D:\桌面\Startup_project715\content\major_atlas\corpus\raw")
UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}


def fetch(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def html_to_text(data: bytes) -> str:
    t = data.decode("utf-8", errors="ignore")
    t = re.sub(r"(?is)<script.*?>.*?</script>", " ", t)
    t = re.sub(r"(?is)<style.*?>.*?</style>", " ", t)
    t = re.sub(r"(?s)<[^>]+>", " ", t)
    t = H.unescape(t)
    t = re.sub(r"[ \t]+\n", "\n", t)
    t = re.sub(r"\n{3,}", "\n\n", t)
    t = re.sub(r"[ \t]{2,}", " ", t)
    return t.strip()


def save_text(name: str, text: str, min_len: int = 2000) -> bool:
    if len(text) < min_len:
        print("too short", name, len(text))
        return False
    (RAW / name).write_text(text, encoding="utf-8")
    print("saved", name, len(text))
    return True


def download_keynes() -> None:
    base = "https://www.marxists.org/reference/subject/economics/keynes/general-theory/"
    # chapters ch01..ch24 + pref
    parts = []
    urls = [base]  # index has less body; get chapters
    for i in range(1, 25):
        urls.append(f"{base}ch{i:02d}.htm")
    # also try without zero pad
    for i in range(1, 25):
        urls.append(f"{base}ch{i}.htm")
    seen = set()
    for url in urls:
        if url in seen:
            continue
        seen.add(url)
        try:
            data = fetch(url)
            text = html_to_text(data)
            if len(text) > 800 and "Chapter" in text or "GENERAL THEORY" in text.upper() or "Keynes" in text:
                parts.append(f"\n\n===== SOURCE: {url} =====\n\n{text}")
                print("keynes ok", url, len(text))
            time.sleep(0.3)
        except Exception as e:
            print("keynes fail", url, type(e).__name__)
    if parts:
        save_text("keynes-general-theory.txt", "\n".join(parts), min_len=5000)


def download_one(urls: list[str], name: str, min_len: int = 3000) -> None:
    dest = RAW / name
    if dest.exists() and dest.stat().st_size > min_len:
        print("exists", name, dest.stat().st_size)
        return
    for url in urls:
        try:
            data = fetch(url)
            if name.endswith(".pdf") or data[:4] == b"%PDF":
                if len(data) > min_len:
                    dest.write_bytes(data)
                    print("saved bin", name, len(data), url)
                    return
            text = html_to_text(data) if b"<html" in data[:500].lower() or b"<!doctype" in data[:500].lower() else data.decode("utf-8", errors="ignore")
            # archive djvu.txt is plain
            if url.endswith("_djvu.txt") or url.endswith(".txt"):
                text = data.decode("utf-8", errors="ignore")
            if save_text(name, text, min_len=min_len):
                print(" via", url)
                return
        except Exception as e:
            print("fail", name, url, type(e).__name__, e)
            time.sleep(0.5)
    print("NEED_USER", name)


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    download_keynes()
    download_one(
        [
            "https://en.wikisource.org/wiki/On_the_Antiseptic_Principle_of_the_Practice_of_Surgery",
            "https://en.wikipedia.org/wiki/Special:Export/On_the_Antiseptic_Principle_of_the_Practice_of_Surgery",
        ],
        "lister-antiseptic.txt",
        1500,
    )
    download_one(
        [
            "https://archive.org/stream/cu31924031053709/cu31924031053709_djvu.txt",
            "https://archive.org/download/cu31924031053709/cu31924031053709_djvu.txt",
        ],
        "comenius-great-didactic.txt",
        20000,
    )
    download_one(
        [
            "https://archive.org/stream/psychologyfromst00watsuoft/psychologyfromst00watsuoft_djvu.txt",
            "https://archive.org/download/psychologyfromst00watsuoft/psychologyfromst00watsuoft_djvu.txt",
        ],
        "watson-behaviorist.txt",
        20000,
    )
    download_one(
        [
            "https://archive.org/stream/principlesphysi01wundgoog/principlesphysi01wundgoog_djvu.txt",
            "https://archive.org/download/principlesphysi01wundgoog/principlesphysi01wundgoog_djvu.txt",
            "https://archive.org/stream/principlesofphys01wund/principlesofphys01wund_djvu.txt",
        ],
        "wundt-physio-psych.txt",
        10000,
    )
    download_one(
        [
            "https://archive.org/stream/principlespracti1892osle/principlespracti1892osle_djvu.txt",
            "https://archive.org/download/principlespracti1892osle/principlespracti1892osle_djvu.txt",
        ],
        "osler-medicine-1892.txt",
        20000,
    )
    # Marshall: pull several book chapters from econlib
    marsh_parts = []
    # known pattern Bk.I Ch etc - fetch TOC page links via regex from index
    try:
        idx = fetch("https://www.econlib.org/library/Marshall/marP.html").decode("utf-8", errors="ignore")
        links = re.findall(r'href="(https://www\.econlib\.org/library/Marshall/marP[^"]+)"', idx)
        links += re.findall(r'href="(/library/Marshall/marP[^"]+)"', idx)
        full = []
        for L in links:
            if L.startswith("/"):
                L = "https://www.econlib.org" + L
            if L not in full:
                full.append(L)
        print("marshall links", len(full))
        for L in full[:80]:
            try:
                t = html_to_text(fetch(L))
                if len(t) > 500:
                    marsh_parts.append(t)
                time.sleep(0.2)
            except Exception as e:
                print("marsh fail", L, type(e).__name__)
    except Exception as e:
        print("marshall index fail", e)
    # FRASER fulltext page may be heavy; also try liberty fund
    if not marsh_parts:
        try:
            t = html_to_text(fetch("https://oll.libertyfund.org/titles/marshall-principles-of-economics-8th-ed"))
            marsh_parts.append(t)
        except Exception as e:
            print("oll fail", e)
    if marsh_parts:
        save_text("marshall-principles-full.txt", "\n\n".join(marsh_parts), min_len=5000)


if __name__ == "__main__":
    main()
