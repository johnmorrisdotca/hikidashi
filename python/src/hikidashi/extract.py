"""Japanese words and kanji pulled out of pasted text.

The text is cut to a cap, control characters are dropped, and what comes back is only words your own
dictionary lists and single kanji. Words are matched longest first, and a conjugated verb or adjective is
returned as its dictionary form. The package carries no dictionary: pass yours as ``known``, a mapping from
each word to the classes of word it is.
"""

from __future__ import annotations

import re
from collections.abc import Iterator, Mapping, Sequence
from dataclasses import dataclass
from functools import cache

from ._data import members, need, one_of
from .deinflect import LONGEST_ENDING, Deinflection, WordClass, dictionary_forms, follows_as_verb_stem
from .kana import compose_kana

EXTRACT_CHARACTER_LIMIT = 20_000
EXTRACT_WORD_LENGTH_LIMIT = 8
EXTRACT_CANDIDATE_LIMIT = 4_000

#: Each dictionary word and the classes it is. An empty list is a word that does not conjugate.
KnownWords = Mapping[str, Sequence[WordClass]]


@dataclass(frozen=True)
class SanitizedText:
    text: str
    truncated: bool


@dataclass(frozen=True)
class ExtractStats:
    characters: int
    truncated: bool
    kanji: int
    words: int


@dataclass(frozen=True)
class ExtractResult:
    """The words found, the kanji found (each once, in order) and counts."""

    words: list[str]
    kanji: list[str]
    stats: ExtractStats


# A verb's stem ends in a kana of the i or e row; a noun such as 人口 before ますます does not.
_STEM_KANA_END = re.compile(r"[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]\Z")
_LONGEST_WRITTEN = EXTRACT_WORD_LENGTH_LIMIT + LONGEST_ENDING
# Words that open like an ending and are not one: ますます, まして, and the たい of 大変, 大抵 and their like.
_NOT_AN_ENDING = re.compile(r"ますます|まして|たい(てい|へん|した|して|そう(?![でだ])|せつ|はん|りょう|ふう)")


@cache
def _hiragana_end() -> re.Pattern[str]:
    return re.compile(f"[{members('hiragana')}]\\Z")


@cache
def _japanese_run() -> re.Pattern[str]:
    return re.compile(f"[{members('han')}{members('hiragana')}{members('katakana')}ー々]+")


def _japanese_runs(text: str) -> Iterator[str]:
    # A variation selector picks a kanji's shape and is no part of the spelling a dictionary lists.
    for match in _japanese_run().finditer(one_of("selector").sub("", text)):
        yield match[0]


def sanitize_pasted_text(raw: str) -> SanitizedText:
    """Control and invisible characters turned to spaces, kana marks joined, and the text cut to the limit."""
    need("raw", raw, str)
    cleaned = compose_kana(one_of("control").sub(" ", raw))
    truncated = len(cleaned) > EXTRACT_CHARACTER_LIMIT
    return SanitizedText(cleaned[:EXTRACT_CHARACTER_LIMIT] if truncated else cleaned, truncated)


def _conjugated_forms(written: str) -> list[Deinflection]:
    return dictionary_forms(written) if _hiragana_end().search(written) else []


def word_candidates(text: str) -> list[str]:
    """Everything in the text worth looking up in a dictionary, up to the candidate limit."""
    candidates: dict[str, None] = {}

    def offer(candidate: str) -> bool:
        candidates[candidate] = None
        return len(candidates) >= EXTRACT_CANDIDATE_LIMIT

    for run in _japanese_runs(sanitize_pasted_text(text).text):
        for start in range(len(run)):
            for length in range(min(_LONGEST_WRITTEN, len(run) - start), 1, -1):
                written = run[start : start + length]
                if length <= EXTRACT_WORD_LENGTH_LIMIT and offer(written):
                    return list(candidates)
                for form in _conjugated_forms(written):
                    if len(form.base) >= 2 and offer(form.base):
                        return list(candidates)
    return list(candidates)


def _followed_by_stem_ending(run: str, end: int) -> bool:
    following = run[end : end + 5]
    return follows_as_verb_stem(following) and not _NOT_AN_ENDING.match(following)


def _word_at(run: str, index: int, known: KnownWords) -> tuple[int, str] | None:
    for length in range(min(_LONGEST_WRITTEN, len(run) - index), 1, -1):
        written = run[index : index + length]
        if (
            length <= EXTRACT_WORD_LENGTH_LIMIT
            and written in known
            and not (_STEM_KANA_END.search(written) and _followed_by_stem_ending(run, index + length))
        ):
            return length, written
        for form in _conjugated_forms(written):
            if form.word_class in known.get(form.base, ()):
                return length, form.base
    return None


def extract_from_text(text: str, known: KnownWords | None = None) -> ExtractResult:
    """The words ``known`` lists and every kanji in the text."""
    known = {} if known is None else known
    safe = sanitize_pasted_text(text)
    words: dict[str, None] = {}
    for run in _japanese_runs(safe.text):
        index = 0
        while index < len(run):
            found = _word_at(run, index, known)
            if found is None:
                index += 1
            else:
                words[found[1]] = None
                index += found[0]
    han = one_of("han")
    kanji = list(dict.fromkeys(char for char in safe.text if char not in "々〇" and han.match(char)))
    stats = ExtractStats(len(safe.text), safe.truncated, len(kanji), len(words))
    return ExtractResult(list(words), kanji, stats)
