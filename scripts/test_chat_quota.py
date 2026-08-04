#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""每日专家对话限额的回归测试。"""
import os
import tempfile
import unittest
from datetime import date, timedelta

from scripts.chat_quota import DailyExpertQuota


class DailyExpertQuotaTest(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.temp_dir.name, "quota.sqlite3")
        self.today = date(2026, 7, 23)
        self.quota = DailyExpertQuota(
            self.db_path,
            today_factory=lambda: self.today,
        )

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_blocks_sixth_question_for_same_visitor_and_expert(self):
        for expected_used in range(1, 6):
            allowed, used = self.quota.consume("203.0.113.9", "architecture:梁思成")
            self.assertTrue(allowed)
            self.assertEqual(expected_used, used)

        allowed, used = self.quota.consume("203.0.113.9", "architecture:梁思成")
        self.assertFalse(allowed)
        self.assertEqual(5, used)

    def test_keeps_limits_separate_by_expert_and_day(self):
        for _ in range(5):
            self.quota.consume("203.0.113.9", "architecture:梁思成")

        other_allowed, other_used = self.quota.consume(
            "203.0.113.9", "architecture:贝聿铭"
        )
        self.assertTrue(other_allowed)
        self.assertEqual(1, other_used)

        self.today += timedelta(days=1)
        next_day_allowed, next_day_used = self.quota.consume(
            "203.0.113.9", "architecture:梁思成"
        )
        self.assertTrue(next_day_allowed)
        self.assertEqual(1, next_day_used)


if __name__ == "__main__":
    unittest.main()
