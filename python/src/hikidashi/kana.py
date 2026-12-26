"""Hiragana and katakana."""

from __future__ import annotations

import re
import unicodedata

from ._data import need

_TO_KATAKANA = {code: code + 0x60 for code in range(ord("ぁ"), ord("ゖ") + 1)}
_TO_HIRAGANA = {code: code - 0x60 for code in range(ord("ァ"), ord("ヶ") + 1)}
_MARKED = re.compile("[ぁ-ヿ][\u3099\u309a]")


def hiragana_to_katakana(value: str) -> str:
    """Every hiragana letter (ぁ to ゖ) as its katakana; the rest unchanged."""
    need("value", value, str)
    return value.translate(_TO_KATAKANA)


def katakana_to_hiragana(value: str) -> str:
    """Every katakana letter (ァ to ヶ) as its hiragana; the rest unchanged."""
    need("value", value, str)
    return value.translate(_TO_HIRAGANA)


def compose_kana(value: str) -> str:
    """Kana written with a separate voicing mark (U+3099, U+309A) joined into one character where there is one."""
    if "\u3099" not in value and "\u309a" not in value:
        return value
    return _MARKED.sub(lambda pair: unicodedata.normalize("NFC", pair[0]), value)
