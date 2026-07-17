# -*- coding: utf-8 -*-
"""把公版 raw 文本切块，并合并中文策展语料，写入 expert_corpus.json。"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(r"D:/桌面/Startup_project715")
RAW = ROOT / "content" / "major_atlas" / "corpus" / "raw"
SHOW = ROOT / "content" / "major_atlas" / "showcase.json"
OUT = ROOT / "content" / "major_atlas" / "expert_corpus.json"
META = ROOT / "content" / "major_atlas" / "corpus" / "sources.json"

# filename -> (majorId, expertName, bookTitle, license)
MAP = {
    "hippocrates-72583.txt": ("clinical_medicine", "希波克拉底", "The Genuine Works of Hippocrates (Adams tr.)", "Gutenberg #72583 public domain"),
    "morris-3261.txt": ("design", "威廉·莫里斯", "News from Nowhere", "Gutenberg #3261 public domain"),
    "smith-3300.txt": ("economics", "亚当·斯密", "The Wealth of Nations", "Gutenberg #3300 public domain"),
    "dewey-852.txt": ("education", "杜威", "Democracy and Education", "Gutenberg #852 public domain"),
    "aristotle-politics-6762.txt": ("law", "亚里士多德", "Politics", "Gutenberg #6762 public domain"),
    "confucius-analects-4094.txt": ("education", "孔子", "The Analects (Legge)", "Gutenberg #4094 public domain"),
    "rousseau-emile-5427.txt": ("education", "卢梭", "Emile", "Gutenberg #5427 public domain"),
    "montesquieu-laws-27573.txt": ("law", "孟德斯鸠", "The Spirit of Laws", "Gutenberg #27573 public domain"),
    "james-psych-57628.txt": ("psychology", "威廉·詹姆斯", "The Principles of Psychology", "Gutenberg #57628 public domain"),
    "ricardo-33310.txt": ("economics", "李嘉图", "Principles of Political Economy and Taxation", "Gutenberg #33310 public domain"),
    "smith-moral-19733.txt": ("economics", "亚当·斯密", "The Theory of Moral Sentiments", "Gutenberg #19733 public domain"),
    "marx-capital-61.txt": ("economics", "马克思", "Capital Volume I", "Gutenberg #61 public domain"),
    "aristotle-ethics-8438.txt": ("law", "亚里士多德", "The Nicomachean Ethics", "Gutenberg #8438 public domain"),
    "aristotle-poetics-1974.txt": ("law", "亚里士多德", "Poetics", "Gutenberg #1974 public domain"),
    "dewey-howwethink-37423.txt": ("education", "杜威", "How We Think", "Gutenberg #37423 public domain"),
    "rousseau-contract-46333.txt": ("education", "卢梭", "The Social Contract", "Gutenberg #46333 public domain"),
    "james-varieties-30107.txt": ("psychology", "威廉·詹姆斯", "The Varieties of Religious Experience", "Gutenberg #30107 public domain"),
    "morris-hopes-443.txt": ("design", "威廉·莫里斯", "Hopes and Fears for Art", "Gutenberg #443 public domain"),
    "nightingale-12439.txt": ("clinical_medicine", "南丁格尔", "Notes on Nursing", "Gutenberg #12439 public domain"),
    "beccaria-26371.txt": ("law", "贝卡里亚", "Crimes and Punishments", "Gutenberg #26371 public domain"),
    "bentham-55440.txt": ("law", "边沁", "Principles of Morals and Legislation", "Gutenberg #55440 public domain"),
    "galen-13040.txt": ("clinical_medicine", "盖伦", "On the Natural Faculties", "Gutenberg #13040 public domain"),
    "freud-15489.txt": ("psychology", "弗洛伊德", "Interpretation of Dreams", "Gutenberg #15489 public domain"),
    "holmes-commonlaw-2449.txt": ("law", "霍姆斯", "The Common Law", "Gutenberg #2449 public domain"),
    "hammurabi-17150.txt": ("law", "汉谟拉比", "Oldest Code of Laws (Hammurabi)", "Gutenberg #17150 public domain"),
    "shannon-1948.txt": ("computer_science", "香农", "A Mathematical Theory of Communication", "Bell System Technical Journal 1948 OA PDF extract"),
    "turing-1950.txt": ("computer_science", "艾伦·图灵", "Computing Machinery and Intelligence", "Mind 1950 OA PDF extract"),
    "engelbart-1962.txt": ("computer_science", "恩格尔巴特", "Augmenting Human Intellect", "Doug Engelbart Institute open HTML"),
    "brundtland-ocf.txt": ("environment", "格罗·布伦特兰", "Our Common Future", "UN WCED public report PDF extract"),
    "montessori-method-39863.txt": ("education", "蒙台梭利", "The Montessori Method", "Gutenberg #39863 public domain"),
    "marshall-principles.txt": ("economics", "马歇尔", "Principles of Economics (partial HTML)", "Econlib PD HTML strip — prefer full IA download"),
    "keynes-general-theory.txt": ("economics", "凯恩斯", "The General Theory of Employment, Interest and Money", "marxists.org transcription; check local copyright"),
    "lister-antiseptic.txt": ("clinical_medicine", "李斯特", "On the Antiseptic Principle of the Practice of Surgery", "Wikisource public domain"),
    "comenius-great-didactic.txt": ("education", "夸美纽斯", "The Great Didactic (Keatinge tr.)", "Internet Archive OCR public domain"),
    "watson-behaviorist.txt": ("psychology", "华生", "Psychology from the Standpoint of a Behaviorist", "Internet Archive OCR; verify edition PD"),
    "wundt-physio-psych.txt": ("psychology", "冯特", "Principles of Physiological Psychology", "Internet Archive OCR public domain"),
    "osler-medicine-1892.txt": ("clinical_medicine", "奥斯勒", "The Principles and Practice of Medicine (1892)", "Internet Archive OCR public domain"),
    "marshall-principles-full.txt": ("economics", "马歇尔", "Principles of Economics (Econlib chapters)", "Econlib public domain HTML chapters"),
    "rousseau-inequality-11136.txt": ("education", "卢梭", "Discourse on Inequality", "Gutenberg #11136 public domain"),
    "rousseau-confessions-391.txt": ("education", "卢梭", "The Confessions", "Gutenberg #391 public domain"),
    "montesquieu-persian-2448.txt": ("law", "孟德斯鸠", "Persian Letters", "Gutenberg #2448 public domain"),
    "dewey-school-society-29222.txt": ("education", "杜威", "The School and Society", "Gutenberg #29222 public domain"),
    "james-talks-teachers-16287.txt": ("psychology", "威廉·詹姆斯", "Talks to Teachers on Psychology", "Gutenberg #16287 public domain"),
    "morris-signs-3481.txt": ("design", "威廉·莫里斯", "Signs of Change", "Gutenberg #3481 public domain"),
    "marx-manifesto-1232.txt": ("economics", "马克思", "Manifesto of the Communist Party", "Gutenberg #1232 public domain"),
    "marx-wagelabour-11327.txt": ("economics", "马克思", "Wage-Labour and Capital", "Gutenberg #11327 public domain"),
    "aristotle-rhetoric-19745.txt": ("law", "亚里士多德", "Rhetoric", "Gutenberg #19745 public domain"),
    "bentham-fragment-46311.txt": ("law", "边沁", "A Fragment on Government", "Gutenberg #46311 public domain"),
    "comenius-orbis-28299.txt": ("education", "夸美纽斯", "The Orbis Pictus", "Gutenberg #28299 public domain"),
    "montessori-handbook-38839.txt": ("education", "蒙台梭利", "Dr. Montessori's Own Handbook", "Gutenberg #38839 public domain"),
    "freud-psychopathology-14969.txt": ("psychology", "弗洛伊德", "Psychopathology of Everyday Life", "Gutenberg #14969 public domain"),
    "freud-three-contrib-48219.txt": ("psychology", "弗洛伊德", "Three Contributions to the Theory of Sex", "Gutenberg #48219 public domain"),
    "confucius-shu-king.txt": ("education", "孔子", "The Shu King (Chinese Classics, Legge)", "Gutenberg #24130 public domain"),
    "hammurabi-avalon.txt": ("law", "汉谟拉比", "Code of Hammurabi (Avalon/King)", "Yale Avalon Project public domain"),
    "pasteur-fermentation-63355.txt": ("clinical_medicine", "巴斯德", "Studies on Fermentation", "Gutenberg #63355 public domain"),
    "smith-essays-13034.txt": ("economics", "亚当·斯密", "Essays on Philosophical Subjects", "Gutenberg #13034 public domain"),
    "nightingale-military-52877.txt": ("clinical_medicine", "南丁格尔", "Subsidiary Notes on Female Nursing in Military Hospitals", "Gutenberg #52877 public domain"),
    "nightingale-life-lessons-74935.txt": ("clinical_medicine", "南丁格尔", "Lessons from the Life of Florence Nightingale", "Gutenberg #74935 public domain (about Nightingale)"),
}

CATALOG = ROOT / "content" / "major_atlas" / "corpus" / "literature_catalog.json"

# 中文策展摘录：公版传统名言/概述，供中文提问命中（非伪造页码）
CURATED_ZH = {
    "clinical_medicine:希波克拉底": [
        {"title": "誓言要点·不伤害", "text": "希波克拉底传统里，医学伦理的首要提醒是：首先，不伤害（primum non nocere 的相关精神）。医生的行动要以病人的利益为先，并承认能力边界。", "source": "希波克拉底誓言传统表述（公版流传）"},
        {"title": "誓言要点·保密", "text": "誓言要求医生对在诊疗中得知的患者隐私保密，不得无故外传。这是职业信任的基础。", "source": "希波克拉底誓言传统表述（公版流传）"},
        {"title": "誓言要点·不害人", "text": "医生不得利用职务给予致命药物，也不得参与有害行为；要把技艺用于救助，而不是伤害。", "source": "希波克拉底誓言传统表述（公版流传）"},
        {"title": "誓言要点·师承与责任", "text": "誓言强调对授业者的尊敬，并把医学当作需要终身学习与审慎判断的技艺，而不是随意试验。", "source": "希波克拉底誓言传统表述（公版流传）"},
        {"title": "名言·生命短暂", "text": "常被归入希波克拉底传统的说法包括：生命短暂，技艺长久；时机稍纵即逝；经验危险；判断困难。", "source": "希波克拉底《箴言》传统（公版流传）"},
        {"title": "名言·自然疗愈", "text": "希波克拉底传统强调观察自然病史：自然本身具有疗愈力量，医生要协助自然，而不是粗暴对抗。", "source": "希波克拉底著作传统概述（公版流传）"},
        {"title": "名言·整体观察", "text": "诊断要结合空气、水、地点、季节与人的生活方式来观察，而不是只盯局部症状。", "source": "《空气、水与地方》思想传统（公版译本可见）"},
        {"title": "伦理边界", "text": "注意：这里的对话是历史文献阐释，不是诊疗建议，不能替代现代医生的专业判断。", "source": "产品安全说明"},
    ],
    "design:威廉·莫里斯": [
        {"title": "美与有用", "text": "什么是美的？莫里斯主张：不要拥有无用或不美之物。美与有用应同时成立，反对无意义的粗劣堆砌。", "source": "莫里斯常用公开主张"},
        {"title": "工艺与日常", "text": "工艺美术运动把诚实材料、手工与日常器物连在一起：美应回到生活，而不是只留给少数奢侈品。", "source": "News from Nowhere / 公开史学概述"},
        {"title": "反对粗劣复制", "text": "莫里斯批评工业时代粗劣复制：数量上去了，品质与人的尊严却可能下降，因此要重新认真对待制作。", "source": "News from Nowhere 及相关公开论述"},
    ],
    "education:孔子": [
        {"title": "有教无类", "text": "孔子主张有教无类：人不分贵贱，都应当有受教育的机会。", "source": "《论语》公版传统"},
        {"title": "因材施教", "text": "教学要看对象：同样问仁问政，孔子对不同学生给出不同回答，体现因材施教。", "source": "《论语》公版传统"},
        {"title": "学而时习", "text": "学而时习之，不亦说乎：学习要反复练习，把知识变成可实践的习惯。", "source": "《论语》学而"},
        {"title": "温故知新", "text": "温故而知新，可以为师矣：复习旧学，才能开出新知，也才有资格去教别人。", "source": "《论语》为政"},
        {"title": "己所不欲", "text": "己所不欲，勿施于人：把推己及人当作伦理底线。", "source": "《论语》卫灵公"},
    ],
    "law:亚里士多德": [
        {"title": "法治优于人治", "text": "法治优于一人之治：法律应是理性的体现，减少个人任意统治。", "source": "亚里士多德政治学传统表述"},
        {"title": "人是政治动物", "text": "人在本性上是政治动物：城邦生活是实现人的能力与德性的场所。", "source": "《政治学》公版译本思想"},
        {"title": "中道", "text": "德性常在过度与不及之间的中道：勇敢介于鲁莽与怯懦之间。", "source": "《尼各马可伦理学》思想传统"},
    ],
    "education:杜威": [
        {"title": "教育即生长", "text": "杜威认为教育即生长、即生活：学校应连接儿童经验与民主社会，而不是只灌输现成知识。", "source": "Democracy and Education 公版"},
        {"title": "从做中学", "text": "学习发生在有目的的活动与反思中：做中学，不只是听讲记忆。", "source": "Democracy and Education 公版"},
    ],
    "economics:亚当·斯密": [
        {"title": "分工与财富", "text": "斯密强调劳动分工提高生产力，市场交换把个人追求变成社会协作。", "source": "国富论 公版"},
        {"title": "看不见的手", "text": "在讨论自利与公共福利时，斯密用「看不见的手」描述个体追求如何可能促成社会利益——但并非主张放任一切。", "source": "国富论 公版传统解读"},
    ],
}


def strip_gutenberg(text: str) -> str:
    start = re.search(r"\*\*\*\s*START OF .+?\*\*\*", text, re.I | re.S)
    end = re.search(r"\*\*\*\s*END OF .+?\*\*\*", text, re.I | re.S)
    if start:
        text = text[start.end() :]
    if end:
        text = text[: end.start()]
    return text.strip()


def chunk_text(text: str, size: int = 700, overlap: int = 80, limit: int = 80) -> list[str]:
    text = re.sub(r"\r\n?", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    parts = []
    i = 0
    n = len(text)
    while i < n and len(parts) < limit:
        j = min(n, i + size)
        # prefer break at paragraph
        cut = text.rfind("\n\n", i + size // 2, j)
        if cut > i:
            j = cut
        piece = text[i:j].strip()
        if len(piece) >= 120:
            parts.append(piece)
        if j >= n:
            break
        i = max(j - overlap, i + 1)
    return parts


def prefer_keywords(text: str) -> int:
    keys = [
        "oath", "ethic", "patient", "harm", "physician", "medicine",
        "beauty", "useful", "craft", "art", "education", "learn",
        "law", "justice", "liberty", "wealth", "labour", "labor",
        "psychology", "consciousness", "democracy", "experience",
        "誓言", "伦理", "美", "有用", "教育", "法治", "分工",
    ]
    low = text.lower()
    return sum(1 for k in keys if k.lower() in low or k in text)


def main() -> None:
    show = json.loads(SHOW.read_text(encoding="utf-8"))
    corpus = {"version": 4, "note": "showcase + 每人2-4部文献策展 + 公版切块", "experts": {}}
    sources = []

    # base from showcase
    for m in show["majors"]:
        mid = m["id"]
        agent = m.get("agent") or {}
        for i, e in enumerate(m["experts"]):
            key = f"{mid}:{e['name']}"
            chunks = []
            if e.get("quote"):
                chunks.append({"id": f"{mid}-{i}-quote", "title": f"{e['name']}·名言", "text": e["quote"], "source": "展示名言", "kind": "quote"})
            if e.get("why"):
                chunks.append({"id": f"{mid}-{i}-why", "title": f"{e['name']}·为何重要", "text": e["why"], "source": "展示说明", "kind": "why"})
            if e.get("work"):
                chunks.append({"id": f"{mid}-{i}-work", "title": f"{e['name']}·工作", "text": f"{e['name']}的代表线索是「{e['work']}」。", "source": "展示说明", "kind": "work"})
            for bi, b in enumerate(agent.get("books") or []):
                chunks.append({"id": f"{mid}-{i}-book-{bi}", "title": "书单", "text": f"可参考：{b}", "source": agent.get("name", "书单"), "kind": "booklist"})
            corpus["experts"][key] = {"majorId": mid, "name": e["name"], "chunks": chunks}

    # curated zh (legacy pilots)
    for key, items in CURATED_ZH.items():
        entry = corpus["experts"].setdefault(key, {"majorId": key.split(":")[0], "name": key.split(":")[1], "chunks": []})
        for j, it in enumerate(items):
            entry["chunks"].append({
                "id": f"zh-{key}-{j}",
                "title": it["title"],
                "text": it["text"],
                "source": it["source"],
                "kind": "curated_zh",
            })

    # literature catalog: 2–4 works / expert
    if CATALOG.exists():
        cat = json.loads(CATALOG.read_text(encoding="utf-8"))
        for key, pack in (cat.get("experts") or {}).items():
            entry = corpus["experts"].setdefault(
                key, {"majorId": pack.get("majorId") or key.split(":")[0], "name": pack.get("name") or key.split(":")[-1], "chunks": []}
            )
            lit_titles = []
            for wi, work in enumerate(pack.get("works") or []):
                title = work.get("title") or f"文献{wi+1}"
                lit_titles.append(title)
                note = work.get("note") or work.get("license") or "策展文献"
                for j, ex in enumerate(work.get("excerpts") or []):
                    entry["chunks"].append({
                        "id": f"lit-{key}-{wi}-{j}",
                        "title": f"{title} · {ex.get('title') or f'摘录{j+1}'}",
                        "text": ex.get("text") or "",
                        "source": f"{title}｜{note}",
                        "kind": "literature",
                        "workTitle": title,
                    })
            entry["literature"] = lit_titles
            entry["literatureCount"] = len(lit_titles)

    # gutenberg chunks
    for fname, (mid, name, book, license_) in MAP.items():
        path = RAW / fname
        if not path.exists() or path.stat().st_size < 5000:
            print("skip", fname)
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        body = strip_gutenberg(raw)
        pieces = chunk_text(body)
        ranked = sorted(pieces, key=prefer_keywords, reverse=True)
        keep = ranked[:40]
        key = f"{mid}:{name}"
        entry = corpus["experts"].setdefault(key, {"majorId": mid, "name": name, "chunks": []})
        for j, piece in enumerate(keep):
            entry["chunks"].append({
                "id": f"pd-{fname}-{j}",
                "title": f"{book} · 摘录{j+1}",
                "text": piece[:900],
                "source": f"{book}｜{license_}",
                "kind": "public_domain",
                "workTitle": book,
            })
        sources.append({"file": fname, "expert": name, "majorId": mid, "book": book, "license": license_, "chunks": len(keep), "bytes": path.stat().st_size})
        print("chunked", name, book, len(keep))

    OUT.write_text(json.dumps(corpus, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    META.parent.mkdir(parents=True, exist_ok=True)
    # coverage ledger
    cov = []
    for key, e in corpus["experts"].items():
        lit = e.get("literature") or sorted({c.get("workTitle") for c in e["chunks"] if c.get("workTitle")})
        lit = [x for x in lit if x]
        cov.append({"key": key, "name": e["name"], "literatureCount": len(lit) if lit else e.get("literatureCount", 0), "titles": lit[:4]})
    META.write_text(
        json.dumps({"updated": "2026-07-16", "sources": sources, "coverage": cov}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    total = sum(len(v["chunks"]) for v in corpus["experts"].values())
    bad = [c for c in cov if c["literatureCount"] < 2]
    print("experts", len(corpus["experts"]), "chunks", total, "under2", len(bad))


if __name__ == "__main__":
    main()
