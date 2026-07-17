# -*- coding: utf-8 -*-
"""Shared registry for literature companion packs."""
from __future__ import annotations

COMPANIONS: dict[str, list[tuple[str, tuple[str, str, str]]]] = {}


def _a(key: str, *works: tuple[str, tuple[str, str, str]]) -> None:
    COMPANIONS[key] = list(works)
