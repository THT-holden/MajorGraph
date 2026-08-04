#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""按访客 IP、专家与自然日计数的 SQLite 对话限额。"""
import os
import sqlite3
import threading
from datetime import date


class DailyExpertQuota:
    """每个访客对每位专家每天最多提问指定次数。"""

    def __init__(self, database_path: str, daily_limit: int = 5, today_factory=date.today):
        self.database_path = database_path
        self.daily_limit = daily_limit
        self.today_factory = today_factory
        self._lock = threading.Lock()
        self._initialize()

    def _connect(self) -> sqlite3.Connection:
        return sqlite3.connect(self.database_path, timeout=10)

    def _initialize(self) -> None:
        directory = os.path.dirname(self.database_path)
        if directory:
            os.makedirs(directory, exist_ok=True)
        conn = self._connect()
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS expert_daily_quota (
                    visit_day TEXT NOT NULL,
                    visitor_ip TEXT NOT NULL,
                    expert_key TEXT NOT NULL,
                    used_count INTEGER NOT NULL,
                    PRIMARY KEY (visit_day, visitor_ip, expert_key)
                )
                """
            )
        finally:
            conn.close()

    def consume(self, visitor_ip: str, expert_key: str) -> tuple[bool, int]:
        """原子地占用一次配额，返回（是否允许，本日已用次数）。"""
        visit_day = self.today_factory().isoformat()
        with self._lock:
            conn = self._connect()
            try:
                conn.execute("BEGIN IMMEDIATE")
                row = conn.execute(
                    """
                    SELECT used_count FROM expert_daily_quota
                    WHERE visit_day = ? AND visitor_ip = ? AND expert_key = ?
                    """,
                    (visit_day, visitor_ip, expert_key),
                ).fetchone()
                used_count = row[0] if row else 0
                if used_count >= self.daily_limit:
                    return False, used_count
                used_count += 1
                conn.execute(
                    """
                    INSERT INTO expert_daily_quota (visit_day, visitor_ip, expert_key, used_count)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(visit_day, visitor_ip, expert_key)
                    DO UPDATE SET used_count = excluded.used_count
                    """,
                    (visit_day, visitor_ip, expert_key, used_count),
                )
                conn.commit()
                return True, used_count
            finally:
                conn.close()
