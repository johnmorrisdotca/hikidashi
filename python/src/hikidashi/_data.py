"""The tables written from the TypeScript source, and JavaScript's behaviour where Python's differs."""

from __future__ import annotations

import json
import re
from functools import cache
from importlib import resources
from typing import Any

#: What JavaScript counts as space, in ``trim`` and ``\s``.
SPACE = "\t\n\v\f\r \xa0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"


@cache
def tables() -> dict[str, Any]:
    text = resources.files("hikidashi").joinpath("data/tables.json").read_text(encoding="utf-8")
    loaded: dict[str, Any] = json.loads(text)
    return loaded


def need(name: str, value: object, kind: type) -> None:
    """A TypeError that names the argument, where Python's own would name something inside."""
    if not isinstance(value, kind) or (kind is int and isinstance(value, bool)):
        raise TypeError(f"hikidashi: {name} must be of type {kind.__name__}; got {type(value).__name__}")


@cache
def members(name: str) -> str:
    """The inside of a character set for one of the Unicode classes, as the JavaScript version reads it."""
    return "".join(
        re.escape(chr(first)) if first == last else f"{re.escape(chr(first))}-{re.escape(chr(last))}"
        for first, last in tables()["classes"][name]
    )


@cache
def one_of(name: str) -> re.Pattern[str]:
    return re.compile(f"[{members(name)}]")


def utf16_length(text: str) -> int:
    return len(text) + sum(1 for char in text if char > "\uffff")


def half_width_digits(text: str) -> str:
    return text.translate(_DIGITS)


_DIGITS = {code: code - 0xFEE0 for code in range(0xFF10, 0xFF1A)}
