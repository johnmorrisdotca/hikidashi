from __future__ import annotations

import datetime as dt
import random
import time
from typing import Any

import pytest

import hikidashi as h


def test_dates_go_in_and_out() -> None:
    found = h.era_on_date(dt.date(1989, 1, 7))
    assert found is not None
    assert (found.era.kanji, found.year) == ("昭和", 64)
    assert h.era_on_date(dt.datetime(2019, 5, 1, 23, 59)) == h.era_on_date("2019-05-01")
    assert found.era.end_date == dt.date(1989, 1, 7)
    assert h.JAPANESE_ERAS[-1].end_date is None


def test_numbers_that_are_not_whole() -> None:
    assert h.write_japanese_number(5.0) == "五"  # type: ignore[arg-type]
    for value in (True, 1.5, float("nan"), float("inf"), -1, 2**53):
        assert h.write_japanese_number(value) is None  # type: ignore[arg-type]
        assert h.read_japanese_number(value) is None  # type: ignore[arg-type]
    assert h.parse_japanese_number("9" * 10_000) is None
    assert h.parse_english_number("9" * 10_000) is None


def test_huge_numbers_give_no_answer() -> None:
    huge = 10**400
    assert h.write_japanese_number(huge) is None
    assert h.read_japanese_number(-huge) is None
    assert h.western_year_for(h.JAPANESE_ERAS[0], huge) is None
    assert h.era_years_of(huge) == []
    # Twenty-five times a power of two is a whole float that "hundred" can multiply past the largest float.
    assert h.parse_english_number(f"{25 * 2**1015} hundred hundred") is None


def test_every_number_round_trips() -> None:
    draw = random.Random(1)
    for value in [draw.randrange(10 ** draw.randrange(1, 16)) for _ in range(3000)]:
        for formal in (False, True):
            written = h.write_japanese_number(value, formal=formal)
            assert written is not None
            assert h.parse_japanese_number(written) == value


def test_longest_ending_is_true() -> None:
    from hikidashi.deinflect import _rules_by_last

    assert max(len(rule.ending) for rules in _rules_by_last().values() for rule in rules) == h.LONGEST_ENDING


def test_long_texts_finish() -> None:
    start = time.perf_counter()
    result = h.extract_from_text("行き" * 30_000, {"行く": ["godan"]})
    assert result.stats.truncated
    assert result.stats.characters == h.EXTRACT_CHARACTER_LIMIT
    assert h.segment_word("日" * 64, "に" * 256, {"日": ["に", "にに"]}.get) is not None
    assert time.perf_counter() - start < 60


def test_results_are_not_shared() -> None:
    first = h.dictionary_forms("食べた")
    first.clear()
    assert h.dictionary_forms("食べた")
    assert h.__version__ == "0.1.0"
    for name in h.__all__:
        assert hasattr(h, name), name


@pytest.mark.parametrize(
    ("call", "argument"),
    [
        (lambda: h.era_on_date(None), "date"),
        (lambda: h.era_on_date(2019), "date"),
        (lambda: h.parse_era_year(None), "raw"),
        (lambda: h.parse_japanese_number(5), "text"),
        (lambda: h.parse_english_number(5), "text"),
        (lambda: h.sentence_difficulty("水", None), "costs"),
        (lambda: h.sentence_difficulty(None, {}), "text"),
        (lambda: h.kanji_in(None), "text"),
        (lambda: h.dictionary_forms(None), "written"),
        (lambda: h.word_classes_of("行く", "godan verb"), "parts_of_speech"),
        (lambda: h.extract_from_text(None), "raw"),
        (lambda: h.katakana_to_hiragana(None), "value"),
        (lambda: h.segment_word("食べる", None), "reading"),
        (lambda: h.build_kanji_test([], seed=1.0, count=2), "seed"),
        (lambda: h.build_kanji_test([], seed=1, count=float("inf")), "count"),
        (lambda: h.build_kanji_test([], seed=1, count=float("nan")), "count"),
    ],
)
def test_a_wrong_type_names_the_argument(call: Any, argument: str) -> None:
    with pytest.raises(TypeError, match=f"hikidashi: {argument} must"):
        call()


def test_a_seed_javascript_cannot_hold_is_refused() -> None:
    with pytest.raises(ValueError, match="seed"):
        h.build_kanji_test([], seed=2**70 + 1, count=2)
