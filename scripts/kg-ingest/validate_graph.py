#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""校验 graph 与 figures 一致性。"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MAJOR = os.path.join(ROOT, "content", "majors", "architecture")


def main() -> int:
    graph = json.load(open(os.path.join(MAJOR, "graph.json"), encoding="utf-8"))
    ids = set(graph.get("figures", []))
    err = []
    for e in graph.get("edges", []):
        if e["from"] not in ids or e["to"] not in ids:
            err.append(f"edge {e['from']}->{e['to']}")
    for fid in ids:
        p = os.path.join(MAJOR, "figures", fid + ".json")
        if not os.path.isfile(p):
            err.append(f"missing {fid}.json")
    if err:
        print("VALIDATE FAIL:", *err, sep="\n ")
        return 1
    print("VALIDATE OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
