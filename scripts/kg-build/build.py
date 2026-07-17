#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""RAG 构建占位：后续接 Chroma + embeddings。"""
import argparse
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--major", default="architecture")
    ap.add_argument("--figure", required=True)
    args = ap.parse_args()
    src = os.path.join(ROOT, "content", "majors", args.major, "sources", args.figure)
    out = os.path.join(ROOT, "dist", "rag", args.major, args.figure)
    if not os.path.isdir(src):
        print(f"无 sources: {src}")
        return 1
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "manifest.json"), "w", encoding="utf-8") as f:
        import json
        json.dump({"status": "pending", "figure": args.figure, "note": "接 Chroma embed"}, f)
    print(f"stub build -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
