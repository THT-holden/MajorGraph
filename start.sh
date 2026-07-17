#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo
echo " MajorGraph 专业星图"
echo " 启动后请打开: http://127.0.0.1:8787/product/index.html"
echo " 按 Ctrl+C 可停止服务"
echo
python3 scripts/serve.py 2>/dev/null || python scripts/serve.py
