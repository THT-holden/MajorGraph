#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""环境变量加载回归测试。"""
import importlib.util
import os
import sys
import tempfile
import unittest

SCRIPTS = os.path.dirname(__file__)
if SCRIPTS not in sys.path:
    sys.path.insert(0, SCRIPTS)
SPEC = importlib.util.spec_from_file_location("serve_for_test", os.path.join(SCRIPTS, "serve.py"))
serve = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(serve)


class EnvironmentLoadingTest(unittest.TestCase):
    def test_env_file_overrides_an_empty_process_value(self):
        with tempfile.TemporaryDirectory() as root:
            with open(os.path.join(root, ".env.local"), "w", encoding="utf-8") as f:
                f.write("LLM_API_KEY=valid-key\n")
            values = {"LLM_API_KEY": ""}

            serve._load_env(root=root, environ=values)

            self.assertEqual("valid-key", values["LLM_API_KEY"])


if __name__ == "__main__":
    unittest.main()
