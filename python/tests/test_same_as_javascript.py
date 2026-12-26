"""Every case written from the TypeScript version must be answered exactly the same here.

Write the cases first, from the repository root: node python/scripts/generate-cases.ts
"""

from __future__ import annotations

import gzip
import json
from collections.abc import Callable
from dataclasses import fields, is_dataclass
from datetime import date
from pathlib import Path
from typing import Any

import pytest

import hikidashi as h

CASES = Path(__file__).parent / "cases"

if not CASES.is_dir():
    pytest.skip("no cases: run node python/scripts/generate-cases.ts from the repository root", allow_module_level=True)


def camel(name: str) -> str:
    first, *rest = name.split("_")
    return first + "".join(word.title() for word in rest)


def shape(value: Any) -> Any:
    """A result as the JavaScript package writes it as JSON."""
    if is_dataclass(value) and not isinstance(value, type):
        return {camel(f.name): shape(getattr(value, f.name)) for f in fields(value)}
    if isinstance(value, (list, tuple)):
        return [shape(v) for v in value]
    if isinstance(value, date):
        return value.isoformat()
    return value


def lookup(table: dict[str, list[str]] | None) -> Any:
    return None if table is None else table.get


def format_japanese(era: int, year: int, gannen: bool) -> str:
    return h.format_era_year_japanese(h.EraYear(h.JAPANESE_ERAS[era], year, 0), gannen=gannen)


def cost(entry: dict[str, Any] | None) -> int:
    return h.kanji_cost(None if entry is None else h.KanjiDifficultySource(entry["grade"], entry["frequencyRank"]))


RUN: dict[str, Callable[..., Any]] = {
    "western_year_for": lambda era, year: h.western_year_for(h.JAPANESE_ERAS[era], year),
    "parse_era_year": h.parse_era_year,
    "era_years_of": h.era_years_of,
    "era_year_of": h.era_year_of,
    "era_on_date": h.era_on_date,
    "format_era_year_japanese": format_japanese,
    "format_era_year_romaji": lambda era, year: h.format_era_year_romaji(h.EraYear(h.JAPANESE_ERAS[era], year, 0)),
    "write_japanese_number": lambda value, formal: h.write_japanese_number(value, formal=formal),
    "read_japanese_number": h.read_japanese_number,
    "parse_japanese_number": h.parse_japanese_number,
    "parse_english_number": h.parse_english_number,
    "hiragana_to_katakana": h.hiragana_to_katakana,
    "katakana_to_hiragana": h.katakana_to_hiragana,
    "dictionary_forms": h.dictionary_forms,
    "follows_as_verb_stem": h.follows_as_verb_stem,
    "word_classes_of": h.word_classes_of,
    "share_compound": lambda kanji, reading, table: h.share_compound(kanji, reading, table.get),
    "segment_compound": lambda kanji, reading, table, known: h.segment_compound(
        kanji, reading, table.get, lookup(known)
    ),
    "segment_word": lambda word, reading, table, known: h.segment_word(word, reading, lookup(table), lookup(known)),
    "kanji_as_word": h.kanji_as_word,
    "build_kanji_test": lambda pool, seed, count: h.build_kanji_test(
        [h.ReadWord(**one) for one in pool], seed=seed, count=count
    ),
    "sanitize_pasted_text": h.sanitize_pasted_text,
    "word_candidates": h.word_candidates,
    "extract_from_text": h.extract_from_text,
    "kanji_cost": cost,
    "kanji_in": h.kanji_in,
    "sentence_difficulty": h.sentence_difficulty,
}


def test_every_function_has_cases() -> None:
    assert sorted(RUN) == sorted(path.name.removesuffix(".jsonl.gz") for path in CASES.glob("*.jsonl.gz"))


@pytest.mark.parametrize("name", RUN)
def test_same(name: str) -> None:
    with gzip.open(CASES / f"{name}.jsonl.gz", "rt", encoding="utf-8") as lines:
        cases = [json.loads(line) for line in lines.read().split("\n") if line]
    inputs = {json.dumps(case["a"], sort_keys=True) for case in cases}
    assert len(inputs) >= 1000
    wrong = []
    for case in cases:
        got = shape(RUN[name](*case["a"]))
        if got != case["r"]:
            wrong.append((case["a"], case["r"], got))
    assert not wrong, f"{len(wrong)} of {len(cases)} differ, first: {wrong[0]}"
