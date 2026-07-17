# -*- coding: utf-8 -*-
import json
from pathlib import Path

root = Path(__file__).resolve().parents[3]
show_path = root / "content" / "major_atlas" / "showcase.json"
cat_path = root / "content" / "major_atlas" / "corpus" / "literature_catalog.json"
show = json.loads(show_path.read_text(encoding="utf-8"))
cat = json.loads(cat_path.read_text(encoding="utf-8"))
for m in show["majors"]:
    for e in m["experts"]:
        key = f"{m['id']}:{e['name']}"
        pack = cat["experts"].get(key)
        if pack:
            e["literature"] = [w["title"] for w in pack["works"][:4]]
show_path.write_text(json.dumps(show, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
sample = show["majors"][3]["experts"][0]
print(sample["name"], sample.get("literature"))
