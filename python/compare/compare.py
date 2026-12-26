"""Hikidashi against other packages for the same jobs, on the same inputs.

pip install hikidashi jaconv japanese-numbers-python kanjize jeraconv japanera janome
"""

from __future__ import annotations

import datetime as dt
import random
import re
import time
from collections.abc import Callable, Sequence
from typing import Any

import jaconv
import japanera
import japanese_numbers
import kanjize
from janome.tokenizer import Tokenizer
from jeraconv import jeraconv

import hikidashi as h


def rate(function: Callable[[Any], Any], items: Sequence[Any]) -> int:
    best = 0.0
    for _ in range(3):
        start = time.perf_counter()
        for item in items:
            function(item)
        best = max(best, len(items) / (time.perf_counter() - start))
    return round(best)


def score(function: Callable[[Any], Any], cases: Sequence[tuple[Any, Any]]) -> str:
    wrong = []
    for given, want in cases:
        try:
            got = function(given)
        except Exception as error:  # noqa: BLE001 - a refusal by another package counts as its answer
            got = type(error).__name__
        if got != want:
            wrong.append((given, want, got))
    return f"{len(cases) - len(wrong)} of {len(cases)} {wrong[:4]}"


# ---------- kanji numerals ----------
draw = random.Random(1)
numbers = [draw.randrange(10 ** draw.randrange(1, 13)) for _ in range(5000)]
kanji = [str(h.write_japanese_number(n)) for n in numbers]
daiji = [(str(h.write_japanese_number(n, formal=True)), n) for n in numbers]
mixed = [
    ("1億2000万", 120000000),
    ("2万5千", 25000),
    ("１２万", 120000),
    ("二〇二六", 2026),
    ("一九八九", 1989),
    ("120,000,000", 120000000),
    ("壱万弐千", 12000),
    ("3億5000万", 350000000),
    ("〇", 0),
    ("零", 0),
    ("5百", 500),
    ("1兆2000億", 1200000000000),
]


def with_japanese_numbers(text: str) -> Any:
    found = japanese_numbers.to_arabic(text)
    return found[0].number if len(found) == 1 else [one.number for one in found]


for name, read in [
    ("hikidashi", h.parse_japanese_number),
    ("kanjize", kanjize.kanji2number),
    ("japanese-numbers-python", with_japanese_numbers),
]:
    print("read plain", name, score(read, list(zip(kanji, numbers, strict=True))))
    print("read daiji", name, score(read, daiji))
    print("read mixed", name, score(read, mixed))
    print("read a second", name, rate(read, kanji))
for name, write in [("hikidashi", h.write_japanese_number), ("kanjize", kanjize.number2kanji)]:
    # Zero may be written 〇 or 零.
    print("write", name, score(lambda n, w=write: w(n).replace("零", "〇"), list(zip(numbers, kanji, strict=True))))
    print("write a second", name, rate(write, numbers))

# ---------- era years ----------
j2w, w2j = jeraconv.J2W(), jeraconv.W2J()
years = [(h.format_era_year_japanese(y), y.western_year) for w in range(1868, 2027) for y in h.era_years_of(w)]
typed = [
    ("昭和元年", 1926),
    ("平成３年", 1991),
    ("Heisei 3", 1991),
    ("Shōwa 64", 1989),
    ("令和6", 2024),
    ("昭和65年", None),
]


def hikidashi_year(text: str) -> int | None:
    found = h.parse_era_year(text)
    return found.western_year if found else None


def jeraconv_year(text: str) -> int | None:
    try:
        return int(j2w.convert(text))
    except ValueError:  # how it refuses
        return None


def japanera_year(text: str) -> int | None:
    # It reads the one format it is given, so it is given each way these are written.
    for pattern in ("%-K%-y年", "%-K%-y", "%-E %-y"):
        try:
            return int(japanera.EraDate.strptime(text, pattern)[0].year)
        except ValueError:
            pass
    return None


for name, year_of in [("hikidashi", hikidashi_year), ("jeraconv", jeraconv_year), ("japanera", japanera_year)]:
    print("era years", name, score(year_of, years))
    print("era typed", name, score(year_of, typed))
    print("era years a second", name, rate(year_of, [text for text, _ in years]))

days = []
day = dt.date(1873, 1, 1)
while day < dt.date(2026, 12, 1):
    era = h.era_on_date(day)
    assert era is not None
    days.append((day, f"{era.era.kanji}{era.year}"))
    day += dt.timedelta(days=29)


def hikidashi_era(date: dt.date) -> str:
    found = h.era_on_date(date)
    assert found is not None
    return f"{found.era.kanji}{found.year}"


def jeraconv_era(date: dt.date) -> str:
    found = re.match(r"(\D+?)(元|\d+)年", w2j.convert(date.year, date.month, date.day, return_type="str"))
    assert found is not None
    return (found[1] + found[2]).replace("元", "1")


def japanera_era(date: dt.date) -> str:
    era, year = japanera.EraDate.from_date(date).strftime("%-K|%-y").split("|")
    return era + str(int(year.replace("元", "1")))


for name, era_of in [("hikidashi", hikidashi_era), ("jeraconv", jeraconv_era), ("japanera", japanera_era)]:
    print("era of date", name, score(era_of, days))
    print("dates a second", name, rate(era_of, [date for date, _ in days]))

# ---------- kana ----------
letters = "".join(map(chr, range(ord("ぁ"), ord("ゖ") + 1))) + "漢字abc、。ー"
lines = ["".join(draw.choice(letters) for _ in range(40)) for _ in range(5000)]
print("kana same as jaconv", sum(h.hiragana_to_katakana(t) == jaconv.hira2kata(t) for t in lines), len(lines))
print("kana a second", rate(h.hiragana_to_katakana, lines), rate(jaconv.hira2kata, lines))

# ---------- dictionary forms ----------
forms = [
    tuple(pair.split(":"))
    for pair in (
        "行きます:行く 食べました:食べる 待って:待つ 高くて:高い 行きませんでした:行く 食べなかった:食べる 読んだ:読む "
        "書いた:書く 話しています:話す 見られる:見る 泳いで:泳ぐ 帰りたくない:帰る 勉強した:勉強する 来ました:来る "
        "良かった:良い 呼んでいた:呼ぶ 飲ませられた:飲む 起きれば:起きる 買わない:買う 死んじゃった:死ぬ 行こう:行く "
        "寝ちゃった:寝る してください:する きれいだった:きれい 静かな:静か 行け:行く 食べろ:食べる くれた:くれる "
        "できなかった:できる いらっしゃいます:いらっしゃる"
    ).split()
]
tokenizer = Tokenizer()


def janome_form(text: str) -> str:
    tokens = list(tokenizer.tokenize(text))
    if len(tokens) > 1 and tokens[1].base_form == "する":
        return str(tokens[0].base_form) + "する"
    return str(tokens[0].base_form)


def first_form(text: str) -> str | None:
    found = h.dictionary_forms(text)
    return found[0].base if found else None


among = [written for written, base in forms if base in [one.base for one in h.dictionary_forms(written)]]
print("first answer, hikidashi", score(first_form, forms))
print("first answer, janome", score(janome_form, forms))
print("among the candidates, hikidashi", len(among), "of", len(forms))
written = [text for text, _ in forms] * 100
print("forms a second", rate(h.dictionary_forms, written), rate(janome_form, written))
