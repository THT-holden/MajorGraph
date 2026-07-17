#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""L0 smoke：关键文件与 JSON 合法性。"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MAJOR = os.path.join(ROOT, "content", "majors", "architecture")


def main() -> int:
    errors = []
    for name in ["graph.json", "timeline.json", "schema.json"]:
        p = os.path.join(MAJOR, name)
        if not os.path.isfile(p):
            errors.append(f"missing {name}")
            continue
        try:
            json.load(open(p, encoding="utf-8"))
        except json.JSONDecodeError as e:
            errors.append(f"invalid {name}: {e}")

    fig_dir = os.path.join(MAJOR, "figures")
    graph = json.load(open(os.path.join(MAJOR, "graph.json"), encoding="utf-8"))
    for fid in graph.get("t1Sequence", []):
        fp = os.path.join(fig_dir, fid + ".json")
        if not os.path.isfile(fp):
            errors.append(f"missing figure {fid}")
            continue
        f = json.load(open(fp, encoding="utf-8"))
        if not f.get("works"):
            errors.append(f"{fid}: no works")
        if len(f.get("quotes", [])) < 1:
            errors.append(f"{fid}: no quotes")

    for req in [
        os.path.join(ROOT, "product", "kg", "index.html"),
        os.path.join(ROOT, "scripts", "serve.py"),
        os.path.join(ROOT, "README.md"),
    ]:
        if not os.path.isfile(req):
            errors.append(f"missing {req}")

    if errors:
        print("SMOKE FAIL:")
        for e in errors:
            print(" ", e)
        return 1
    print("SMOKE OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
