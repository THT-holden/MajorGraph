from __future__ import annotations

import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class PublicReleaseTest(unittest.TestCase):
    def test_environment_example_has_no_credential_and_uses_stable_default(self) -> None:
        text = (ROOT / ".env.example").read_text(encoding="utf-8")
        self.assertRegex(text, r"(?m)^LLM_API_KEY=$")
        self.assertIn("LLM_MODEL=deepseek-chat", text)
        self.assertNotRegex(text, r"sk-(?:or-)?[A-Za-z0-9_-]{20,}")
        self.assertNotIn("元/百万", text)

    def test_server_uses_environment_only_and_has_safe_default(self) -> None:
        text = (ROOT / "scripts" / "serve.py").read_text(encoding="utf-8")
        self.assertIn('os.environ.get("LLM_API_KEY")', text)
        self.assertIn('or "deepseek-chat"', text)
        self.assertNotRegex(text, r"sk-(?:or-)?[A-Za-z0-9_-]{20,}")

    def test_missing_key_uses_local_corpus_instead_of_quota_message(self) -> None:
        text = (ROOT / "scripts" / "serve.py").read_text(encoding="utf-8")
        expected = (
            "if not LLM_API_KEY:\n"
            "            reply, citations, mode = _answer_from_local_corpus("
        )
        self.assertIn(expected, text)

    def test_readme_is_written_for_public_downloaders(self) -> None:
        text = (ROOT / "README.md").read_text(encoding="utf-8")
        for required in ("下载代码", "快速开始", "不配置 API Key", "安全说明", "MIT License"):
            self.assertIn(required, text)
        self.assertNotIn("朋友下载后", text)
        self.assertNotIn("archive/", text)

    def test_license_exists(self) -> None:
        license_path = ROOT / "LICENSE"
        self.assertTrue(license_path.is_file())
        self.assertIn("MIT License", license_path.read_text(encoding="utf-8"))

    def test_public_text_has_no_private_windows_path(self) -> None:
        pattern = re.compile(r"[A-Z]:[\\/](?:Users|Desktop|桌面)[\\/]", re.I)
        offenders = []
        for path in ROOT.rglob("*"):
            if not path.is_file() or path.suffix.lower() not in {".md", ".py", ".json", ".html", ".js", ".css"}:
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            if pattern.search(text):
                offenders.append(path.relative_to(ROOT).as_posix())
        self.assertEqual([], offenders)


if __name__ == "__main__":
    unittest.main()
