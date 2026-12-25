"""Kanji numerals (漢数字) both ways, read aloud, and numbers written in English words.

Whole numbers from 0 to 9,007,199,254,740,991, the limit of the JavaScript version.
"""

from __future__ import annotations

import math
import re
from decimal import ROUND_HALF_UP, Context, Decimal

from ._data import SPACE, half_width_digits, need

LARGEST_JAPANESE_NUMBER = 2**53 - 1

_DIGITS = "〇一二三四五六七八九"
_FORMAL = str.maketrans("一二三十〇", "壱弐参拾零")
_PLAIN_OF_FORMAL = str.maketrans("壱弐参拾萬", "一二三十万")
_SMALL_UNITS = {"十": 10, "百": 100, "千": 1_000}
_SMALL_DOWN = (("千", 1_000), ("百", 100), ("十", 10))
_MYRIADS = {"兆": 10**12, "億": 10**8, "万": 10**4}
_SPACES = re.compile(f"[{re.escape(SPACE)}]+")
_THOUSANDS = re.compile(r"([0-9]),(?=[0-9]{3}\b)", re.ASCII)
_PLACE_BY_PLACE = re.compile("[〇零]|[一二三四五六七八九]{4}")
_DIGIT_RUN = re.compile("[〇零一二三四五六七八九]{2,}")


def _place_by_place(match: re.Match[str]) -> str:
    run = match[0]
    if len(run) > 3 or "〇" in run or "零" in run:
        return "".join("0" if char == "零" else str(_DIGITS.index(char)) for char in run)
    return run


def parse_japanese_number(text: str) -> int | None:
    """一億二千万, 1億2000万, 2万5千 or 120,000,000 as a number, or None."""
    need("text", text, str)
    cleaned = _THOUSANDS.sub(r"\1", half_width_digits(text.strip(SPACE)))
    cleaned = _SPACES.sub("", cleaned).translate(_PLAIN_OF_FORMAL)
    # 二〇二六 and 一九八九 are written place by place. Two or three without 〇 are not: 二三 is "two or three".
    if _PLACE_BY_PLACE.search(cleaned):
        cleaned = _DIGIT_RUN.sub(_place_by_place, cleaned)
    if not cleaned:
        return None

    total = group = 0
    current: int | None = None
    last_myriad = last_small = math.inf

    for char in cleaned:
        if char in "〇零0123456789":
            current = (current or 0) * 10 + (0 if char in "〇零" else int(char))
            # Past the limit the answer is None whatever follows, so the digits are not carried on.
            current = min(current, 10**20)
            continue
        digit = _DIGITS.find(char)
        if digit > 0:
            if current is not None:
                return None
            current = digit
            continue
        small = _SMALL_UNITS.get(char)
        if small is not None:
            part = (1 if current is None else current) * small
            if part == 0 or part >= last_small:
                return None
            group += part
            current = None
            last_small = small
            continue
        myriad = _MYRIADS.get(char)
        if myriad is None:
            return None
        section = group + (current or 0)
        if section == 0 or (current or 0) >= last_small or section * myriad >= last_myriad:
            return None
        total += section * myriad
        group = 0
        current = None
        last_myriad = myriad
        last_small = math.inf

    tail = group + (current or 0)
    if (current or 0) >= last_small or tail >= last_myriad:
        return None
    value = total + tail
    return value if value <= LARGEST_JAPANESE_NUMBER else None


def _offered(value: float) -> int | None:
    # An int of any size is whole already, and isfinite cannot take one too large for a float.
    if isinstance(value, bool) or (not isinstance(value, int) and (not math.isfinite(value) or value != int(value))):
        return None
    number = int(value)
    return number if 0 <= number <= LARGEST_JAPANESE_NUMBER else None


def _write_below_myriad(value: int) -> str:
    out = ""
    for kanji, unit in _SMALL_DOWN:
        count, value = divmod(value, unit)
        if count:
            out += kanji if count == 1 else _DIGITS[count] + kanji
    return out + _DIGITS[value] if value else out


def write_japanese_number(value: int, *, formal: bool = False) -> str | None:
    """The number in kanji, or with ``formal`` as a contract writes it (壱万). None outside the range."""
    number = _offered(value)
    if number is None:
        return None
    out = "" if number else _DIGITS[0]
    for kanji, unit in _MYRIADS.items():
        count, number = divmod(number, unit)
        if count:
            out += (_write_below_myriad(count) or _DIGITS[1]) + kanji
    out += _write_below_myriad(number)
    return out.translate(_FORMAL) if formal else out


_DIGIT_READINGS = ("", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう")
_UNIT_READINGS: dict[str, tuple[str, dict[int, str]]] = {
    "十": ("じゅう", {}),
    "百": ("ひゃく", {3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく"}),
    "千": ("せん", {3: "さんぜん", 8: "はっせん"}),
    "万": ("まん", {}),
    "億": ("おく", {}),
    "兆": ("ちょう", {}),
}
_BEFORE_CHOU = re.compile(r"(いち|はち|じゅう)\Z")


def _read_unit(count: int, kanji: str) -> str:
    base, irregular = _UNIT_READINGS[kanji]
    if count in irregular:
        return irregular[count]
    if count == 1 and kanji in _SMALL_UNITS:
        return base
    said = _read_below_myriad(count)
    if kanji == "兆":
        said = _BEFORE_CHOU.sub(lambda end: end[0][:-1] + "っ", said)
    return said + base


def _read_below_myriad(value: int) -> str:
    if value < 10:
        return _DIGIT_READINGS[value]
    out = ""
    for kanji, unit in _SMALL_DOWN:
        count, value = divmod(value, unit)
        if count:
            out += _read_unit(count, kanji)
    return out + _DIGIT_READINGS[value]


def read_japanese_number(value: int) -> str | None:
    """The number read aloud in hiragana (さんびゃく), or None outside the range. 0 is ゼロ."""
    number = _offered(value)
    if number is None:
        return None
    if number == 0:
        return "ゼロ"
    out = ""
    for kanji, unit in _MYRIADS.items():
        count, number = divmod(number, unit)
        if count:
            out += _read_unit(count, kanji)
    return out + _read_below_myriad(number)


_ONES = {
    word: number
    for number, word in enumerate(
        "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
        "seventeen eighteen nineteen".split()
    )
}
_TENS = {word: (i + 2) * 10 for i, word in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
_HUNDRED = 100
# The Japanese magnitudes are there in romaji too: "5 man" is 50,000.
_SCALES = {
    "thousand": 1e3,
    "million": 1e6,
    "billion": 1e9,
    "sen": 1e3,
    "man": 1e4,
    "oku": 1e8,
    "chou": 1e12,
    "cho": 1e12,
}
_SIGN = re.compile("[-−–]")
_COMMA_IN_NUMBER = re.compile(r"([0-9]),(?=[0-9]{3}(?![0-9]))")
_OTHER_COMMA = re.compile(r"(?<![0-9]),|,(?![0-9])")
_BETWEEN = re.compile(f"[{re.escape(SPACE)}-]+")
_NUMBER = re.compile(r"[0-9]+(?:\.[0-9]+)?")


def parse_english_number(text: str) -> int | float | None:
    """A number written in English words or romaji magnitudes: "five hundred", "5 man", or None."""
    need("text", text, str)
    written = text.strip(SPACE)
    # A sign, not the hyphen of twenty-five.
    if _SIGN.match(written):
        return None
    if "," in written:
        written = _OTHER_COMMA.sub(" ", _COMMA_IN_NUMBER.sub(r"\1", written))
    tokens = [token for token in _BETWEEN.split(written.lower()) if token and token != "a"]
    if all(token == "and" for token in tokens):
        return None

    # Floating point throughout, as JavaScript counts.
    closed: list[tuple[float, float]] = []
    group = 0.0
    # What the group can still take: after twenty only a unit, after five only a magnitude.
    room = math.inf
    # What "and" may add to a round number in digits: 1000 and 500, never 1000 500.
    joined = 0

    for token in tokens:
        if token == "and":
            if joined > 0:
                room = joined
            continue
        joined = 0

        if token == "hundred":
            if room != math.inf and group >= _HUNDRED and group % _HUNDRED != 0:
                return None
            group = float(_HUNDRED) if room == math.inf else group * _HUNDRED
            room = _HUNDRED
            continue

        scale = _SCALES.get(token)
        if scale is not None:
            empty = room == math.inf
            count = group
            # A larger magnitude multiplies the smaller ones before it: sen man is a thousand ten-thousands.
            while closed:
                last_scale, last_value = closed[-1]
                if last_scale > scale:
                    break
                if last_scale == scale and (not empty or count > 0):
                    return None
                count += last_value
                closed.pop()
            closed.append((scale, (1 if empty and count == 0 else count) * scale))
            group = 0.0
            room = math.inf
            continue

        value: float | None = _ONES.get(token)
        following = 0
        if token in _TENS:
            value = _TENS[token]
            following = 10
        elif _NUMBER.fullmatch(token):
            value = float(token)
            if math.isfinite(value):
                if value >= 1000 and value % 1000 == 0:
                    joined = 1000
                elif value > 0 and value % _HUNDRED == 0:
                    joined = _HUNDRED
                elif value >= 20 and value % 10 == 0:
                    joined = 10
        if value is None or value >= room:
            return None
        group += value
        room = following

    total = float(group)
    for _, part in closed:
        total = total + part
    if not math.isfinite(total):
        return None
    # 1.1 thousand is 1100, not 1100.0000000000002.
    if not total.is_integer():
        total = float(Context(prec=15, rounding=ROUND_HALF_UP).plus(Decimal(total)))
    if abs(total) > LARGEST_JAPANESE_NUMBER:
        return None
    return int(total) if total.is_integer() else total
