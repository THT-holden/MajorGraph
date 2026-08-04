#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""验证 .env.local 里的 LLM_API_KEY 能否连通（不打印密钥）。"""
import importlib.util
import os
import sys
import urllib.error
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, ROOT)

spec = importlib.util.spec_from_file_location("serve", os.path.join(ROOT, "scripts", "serve.py"))
serve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(serve)

key = serve.LLM_API_KEY
if not key or key.strip() in {"", "your-key-here"}:
    print("未配置 LLM_API_KEY：请编辑 .env.local，填入 DeepSeek 平台申请的 Key。")
    print("申请入口：https://platform.deepseek.com/")
    sys.exit(1)

url = f"{serve.LLM_BASE_URL}/chat/completions"
body = (
    '{"model":"'
    + serve.LLM_MODEL.replace('"', "")
    + '","messages":[{"role":"user","content":"只回复：连通成功"}],"max_tokens":16}'
).encode("utf-8")
req = urllib.request.Request(
    url,
    data=body,
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {key}",
    },
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = resp.read().decode("utf-8")
    print("LLM 连通成功")
    print(f"  接口: {serve.LLM_BASE_URL}")
    print(f"  模型: {serve.LLM_MODEL}")
    if "连通成功" in data or "choices" in data:
        print("  探针回复已收到，可运行 python scripts/serve.py 使用 rag-llm 模式。")
    sys.exit(0)
except urllib.error.HTTPError as e:
    err = e.read().decode("utf-8", errors="replace")[:400]
    print(f"HTTP {e.code}: {err}")
    if e.code == 401:
        print("Key 无效或已过期，请在 platform.deepseek.com 重新创建。")
    sys.exit(1)
except Exception as exc:
    print(f"请求失败: {exc}")
    sys.exit(1)
