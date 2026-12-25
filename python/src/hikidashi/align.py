"""A word's reading shared out over its kanji (読みの割り当て), and a かん字テスト made from a word list.

食べる read たべる is 食 (た) and べる. The kana a word is written with are anchors in its reading, which lets
the rest be shared out between the kanji, with nothing to look up. Give the readings each kanji can have (in
KANJIDIC2's form, "の.む") to split a run of kanji further.
"""

from __future__ import annotations

import itertools
import math
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass
from typing import Literal

from ._data import SPACE, need, one_of, utf16_length
from .kana import compose_kana, katakana_to_hiragana

SegmentKind = Literal["kanji", "kana", "okurigana"]
SEGMENT_KINDS: tuple[SegmentKind, ...] = ("kanji", "kana", "okurigana")

#: The longest word and reading that are shared out.
ALIGN_WORD_LIMIT = 64
ALIGN_READING_LIMIT = 256

#: The readings one kanji can have, or None. ``dict.get`` is one.
KanjiReadings = Callable[[str], Sequence[str] | None]
#: The readings a group of kanji can have, or None.
RunReadings = Callable[[str], Sequence[str] | None]


@dataclass(frozen=True)
class WordSegment:
    """One piece of a word and its share of the reading."""

    text: str
    kind: SegmentKind
    reading: str


@dataclass(frozen=True)
class ReadWord:
    """A word and how it is read."""

    word: str
    reading: str


@dataclass(frozen=True)
class KanjiTestQuestion(ReadWord):
    segments: tuple[WordSegment, ...]


@dataclass(frozen=True)
class KanjiTest:
    """A writing half (see the reading, write the kanji) and a reading half, from the same words."""

    writing: list[KanjiTestQuestion]
    reading: list[KanjiTestQuestion]


_REPEAT_MARK = "々"
_VOICED = dict(zip("かきくけこさしすせそたちつてとはひふへほ", "がぎぐげござじずぜぞだぢづでどばびぶべぼ", strict=True))
_HALF_VOICED = dict(zip("はひふへほ", "ぱぴぷぺぽ", strict=True))
_SOKUON_ENDINGS = frozenset("くつちき")
_NOUN_ENDINGS = dict(zip("うくぐすつぬぶむる", "いきぎしちにびみり", strict=True))


def _is_han(character: str) -> bool:
    return one_of("han").match(character) is not None


def _blank(said: str) -> bool:
    """Whether a reading has a space or a control character, which no reading has."""
    return any(char in SPACE or char < " " or "\x7f" <= char <= "\x9f" for char in said)


def _runs_of(word: str) -> list[tuple[str, bool]]:
    mark = one_of("mark")
    runs: list[tuple[str, bool]] = []
    for character in word:
        # A variation selector or a mark stays with the character it follows.
        han = runs[-1][1] if runs and character >= "゙" and mark.match(character) else _is_han(character)
        if runs and runs[-1][1] == han:
            runs[-1] = (runs[-1][0] + character, han)
        else:
            runs.append((character, han))
    return runs


def _share(runs: list[tuple[str, bool]], reading: str) -> list[str] | None:
    failed: set[tuple[int, int]] = set()

    def go(run: int, at: int) -> list[str] | None:
        if run == len(runs):
            return [] if at == len(reading) else None
        if (run, at) in failed:
            return None
        text, han = runs[run]
        found: list[str] | None = None
        if han:
            length = 1
            while at + length <= len(reading) and found is None:
                rest = go(run + 1, at + length)
                if rest is not None:
                    found = [reading[at : at + length], *rest]
                length += 1
        else:
            anchor = katakana_to_hiragana(text)
            if reading.startswith(anchor, at):
                rest = go(run + 1, at + len(anchor))
                if rest is not None:
                    found = [anchor, *rest]
        if found is None:
            failed.add((run, at))
        return found

    return go(0, 0)


def _candidate_shares(
    readings: Sequence[str], position: int, count: int, following_kana: str | None = None
) -> list[str]:
    bases: dict[str, None] = {}
    for listed in readings:
        stem, *tail = katakana_to_hiragana(listed.replace("-", "")).split(".")
        okurigana = "".join(tail)
        stem_fits = following_kana is None or following_kana.startswith(okurigana)
        if stem_fits:
            bases[stem] = None
        if not tail:
            continue
        whole = stem + okurigana
        bases[whole] = None
        last = okurigana[-1:]
        if last == "る" and (len(okurigana) > 1 or stem_fits):
            bases[whole[:-1]] = None
        noun = _NOUN_ENDINGS.get(last)
        if noun:
            bases[whole[:-1] + noun] = None
    every = dict(bases)
    if position > 0:
        for base in bases:
            for table in (_VOICED, _HALF_VOICED):
                voiced = table.get(base[:1])
                if voiced:
                    every[voiced + base[1:]] = None
    if position < count - 1:
        for base in list(every):
            if len(base) > 1 and base[-1] in _SOKUON_ENDINGS:
                every[base[:-1] + "っ"] = None
    every.pop("", None)
    return list(every)


def _group_shares(listed: Sequence[str], after_kanji: bool, before_kanji: bool) -> set[str]:
    every: set[str] = set()
    for reading in listed:
        base = katakana_to_hiragana(reading)
        if not base:
            continue
        every.add(base)
        if not after_kanji:
            continue
        for table in (_VOICED, _HALF_VOICED):
            voiced = table.get(base[:1])
            if voiced:
                every.add(voiced + base[1:])
    if before_kanji:
        for base in list(every):
            if len(base) > 1 and base[-1] in _SOKUON_ENDINGS:
                every.add(base[:-1] + "っ")
    return every


def _groups_known(parts: list[WordSegment], count: int, run_readings_of: RunReadings) -> bool:
    start = 0
    for part in parts:
        end = start + len(part.text)
        if len(part.text) > 1:
            known = _group_shares(run_readings_of(part.text) or (), start > 0, end < count)
            if part.reading not in known:
                return False
        start = end
    return True


@dataclass
class _Compound:
    said: str
    options: list[list[str]]
    partial_options: list[list[str]]


def _compound(kanji: str, reading: str, readings_of: KanjiReadings, following_kana: str | None) -> _Compound | None:
    said = katakana_to_hiragana(compose_kana(reading))
    count = len(kanji)
    if count < 2 or count > ALIGN_WORD_LIMIT or utf16_length(said) > ALIGN_READING_LIMIT:
        return None
    if kanji[0] == _REPEAT_MARK or not all(char == _REPEAT_MARK or _is_han(char) for char in kanji):
        return None
    options: list[list[str]] = []
    partial: list[list[str]] = []
    source = kanji[0]
    for position, character in enumerate(kanji):
        if character != _REPEAT_MARK:
            source = character
        listed = readings_of(source) or ()
        shares = _candidate_shares(listed, position, count)
        # Only a partial split can leave unknown kanji in a group.
        if not shares and following_kana is None:
            return None
        options.append(shares)
        if following_kana is not None:
            tail = following_kana if position == count - 1 else ""
            partial.append(_candidate_shares(listed, position, count, tail))
    return _Compound(said, options, partial)


def _match_offsets(said: str, options: list[list[str]], offsets: list[set[int]], from_end: bool) -> None:
    for index in range(len(options)):
        position = len(options) - 1 - index if from_end else index
        before = offsets[position + 1 if from_end else position]
        after = offsets[position if from_end else position + 1]
        for at in before:
            for reading in options[position]:
                if from_end:
                    if said.endswith(reading, 0, at):
                        after.add(at - len(reading))
                elif said.startswith(reading, at):
                    after.add(at + len(reading))


def _empty_offsets(count: int) -> list[set[int]]:
    return [set() for _ in range(count + 1)]


def _agreed_offsets(
    from_left: list[set[int]],
    from_right: list[set[int]],
    from_end: bool,
    limit: int,
    partial: tuple[str, list[list[str]]] | None = None,
) -> list[int]:
    agreed: list[int] = []
    for index in range(limit + 1):
        position = len(from_left) - 1 - index if from_end else index
        shared = from_left[position] & from_right[position]
        if len(shared) != 1:
            break
        cut = next(iter(shared))
        if partial is not None and index > 0:
            said, options = partial
            previous = agreed[index - 1]
            own = said[cut:previous] if from_end else said[previous:cut]
            if own not in options[position if from_end else position - 1]:
                break
        agreed.append(cut)
    return agreed


def _partial_offsets(
    compound: _Compound, from_left: list[set[int]], from_right: list[set[int]]
) -> tuple[list[int], list[int]]:
    said, options = compound.said, compound.options
    count = len(options)
    gap_starts = _empty_offsets(count)
    gap_ends = _empty_offsets(count)
    earliest = [min(offsets, default=math.inf) for offsets in from_left]
    latest = [max(offsets, default=-math.inf) for offsets in from_right]
    first_start, last_end = count, 0
    # A single kanji needs a listed reading. Leaving one unchecked would split 日本 into 日 (に) and 本 (ほん).
    size = 2
    while size <= count and last_end == 0:
        for start in range(count - size + 1):
            end = start + size
            if earliest[start] >= latest[end]:
                continue
            first_start = min(first_start, start)
            last_end = end
            gap_starts[start].update(at for at in from_left[start] if at < latest[end])
            gap_ends[end].update(at for at in from_right[end] if at > earliest[start])
        size += 1
    _match_offsets(said, options, gap_starts, True)
    _match_offsets(said, options, gap_ends, False)
    # A weak cut can still make another cut ambiguous, as in 余所見 (よそみ).
    partial = (said, compound.partial_options)
    return (
        _agreed_offsets(from_left, gap_starts, False, first_start, partial),
        _agreed_offsets(gap_ends, from_right, True, count - last_end, partial),
    )


def _both_ways(compound: _Compound) -> tuple[list[set[int]], list[set[int]]]:
    count = len(compound.options)
    from_left = _empty_offsets(count)
    from_left[0].add(0)
    _match_offsets(compound.said, compound.options, from_left, False)
    from_right = _empty_offsets(count)
    from_right[count].add(len(compound.said))
    _match_offsets(compound.said, compound.options, from_right, True)
    return from_left, from_right


def share_compound(kanji: str, reading: str, readings_of: KanjiReadings) -> list[str] | None:
    """Each kanji's share of a compound's reading, or None unless there is exactly one way to share it."""
    compound = _compound(kanji, reading, readings_of, None)
    if compound is None:
        return None
    count = len(compound.options)
    from_left, from_right = _both_ways(compound)
    if len(compound.said) not in from_left[count]:
        return None
    cuts = _agreed_offsets(from_left, from_right, False, count)
    if len(cuts) != count + 1:
        return None
    return [compound.said[start:end] for start, end in itertools.pairwise(cuts)]


def segment_compound(
    kanji: str, reading: str, readings_of: KanjiReadings, run_readings_of: RunReadings | None = None
) -> list[WordSegment] | None:
    """A run of kanji split as far as its readings allow, keeping together what cannot be told apart."""
    return _segment_run(kanji, reading, readings_of, "", run_readings_of)


def _segment_run(
    kanji: str, reading: str, readings_of: KanjiReadings, following_kana: str, run_readings_of: RunReadings | None
) -> list[WordSegment] | None:
    compound = _compound(kanji, reading, readings_of, following_kana)
    if compound is None or not compound.said or _blank(compound.said):
        return None
    said = compound.said
    count = len(compound.options)
    from_left, from_right = _both_ways(compound)
    full = len(said) in from_left[count]
    if full:
        prefix = _agreed_offsets(from_left, from_right, False, count)
        suffix = _agreed_offsets(from_left, from_right, True, count)
    else:
        prefix, suffix = _partial_offsets(compound, from_left, from_right)
    parts: list[WordSegment] = []
    start = at = 0
    for end in range(1, count + 1):
        if end < len(prefix):
            cut = prefix[end]
        elif count - end < len(suffix):
            cut = suffix[count - end]
        else:
            continue
        parts.append(WordSegment(kanji[start:end], "kanji", said[at:cut]))
        start, at = end, cut
    # A partial split is kept only when the caller knows the group it leaves.
    if not full and run_readings_of is not None and len(parts) > 1 and not _groups_known(parts, count, run_readings_of):
        return [WordSegment(kanji, "kanji", said)]
    return parts


def segment_word(
    word: str,
    reading: str,
    readings_of: KanjiReadings | None = None,
    run_readings_of: RunReadings | None = None,
) -> list[WordSegment] | None:
    """The word in pieces (kanji, kana, okurigana), each with its share of the reading.

    None when the reading does not fit the word, or the word has no kanji.
    """
    need("word", word, str)
    need("reading", reading, str)
    text = compose_kana(word)
    said = katakana_to_hiragana(compose_kana(reading.strip(SPACE)))
    if len(text) > ALIGN_WORD_LIMIT or len(said) > ALIGN_READING_LIMIT:
        return None
    if _blank(said):
        return None
    runs = _runs_of(text)
    if not any(han for _, han in runs):
        return None
    shares = _share(runs, said)
    if shares is None:
        return None
    parts: list[WordSegment] = []
    for index, (run, han) in enumerate(runs):
        own = shares[index]
        kind: SegmentKind = "kanji" if han else "okurigana" if index > 0 and index == len(runs) - 1 else "kana"
        segments = None
        if han and readings_of is not None:
            following = shares[index + 1] if index + 1 < len(shares) else ""
            segments = _segment_run(run, own, readings_of, following, run_readings_of)
        parts.extend(segments if segments is not None else [WordSegment(run, kind, own)])
    if text == word:
        return parts
    # Give each piece the letters the word was written with.
    at = 0
    restored = []
    for part in parts:
        taken = ""
        while compose_kana(taken) != part.text and at < len(word):
            taken += word[at]
            at += 1
        restored.append(WordSegment(taken, part.kind, part.reading))
    return restored


def kanji_as_word(kanji: str, kun: Sequence[str], on: Sequence[str]) -> ReadWord | None:
    """One kanji as a word to ask about: its kun reading with its okurigana, or else its on reading."""
    whole = next((value for value in kun if not value.startswith("-") and not value.endswith("-")), None)
    if whole is None:
        whole = kun[0] if kun else ""
    if whole:
        pieces = katakana_to_hiragana(whole.replace("-", "")).split(".")
        stem, tail = pieces[0], pieces[1] if len(pieces) > 1 else ""
        if stem:
            return ReadWord(kanji + tail, stem + tail)
    for value in on:
        said = katakana_to_hiragana(value.replace("-", ""))
        if said:
            return ReadWord(kanji, said)
    return None


def _seeded_random(seed: int) -> Callable[[], float]:
    """mulberry32, as in the JavaScript version."""
    state = seed & 0xFFFFFFFF

    def draw() -> float:
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        value = ((state ^ (state >> 15)) * (state | 1)) & 0xFFFFFFFF
        value ^= (value + ((value ^ (value >> 7)) * (value | 61) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return (value ^ (value >> 14)) / 4294967296

    return draw


def _shuffled(items: list[KanjiTestQuestion], seed: int) -> list[KanjiTestQuestion]:
    draw = _seeded_random(seed)
    out = list(items)
    for index in range(len(out) - 1, 0, -1):
        swap = math.floor(draw() * (index + 1))
        out[index], out[swap] = out[swap], out[index]
    return out


def build_kanji_test(pool: Iterable[ReadWord], *, seed: int, count: int) -> KanjiTest:
    """A writing half and a reading half from a word list: the same test for the same seed."""
    need("seed", seed, int)
    need("count", count, int)
    # past this JavaScript cannot hold the number, and the two would give different tests
    if abs(seed) > 2**53 - 1:
        raise ValueError(f"hikidashi: seed must be between -(2**53 - 1) and 2**53 - 1; got {seed}")
    seen: set[str] = set()
    askable: list[KanjiTestQuestion] = []
    for one in pool:
        segments = segment_word(one.word, one.reading)
        if segments is None or one.word in seen:
            continue
        seen.add(one.word)
        askable.append(KanjiTestQuestion(one.word, one.reading, tuple(segments)))
    size = max(0, count)
    order = _shuffled(askable, seed)
    writing = order[:size]
    rest = order[len(writing) : len(writing) + size]
    top_up = _shuffled(writing, seed + 1)[: max(0, size - len(rest))]
    return KanjiTest(writing, [*rest, *top_up])
