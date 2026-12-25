"""The dictionary forms a conjugated verb or adjective (活用) could come from.

A written form is walked back through its endings, one at a time: 行きませんでした is the polite negative past of
行く. Every answer says which class of word it would have to be, so keep only the ones your dictionary
confirms. Covered: godan and ichidan verbs, い adjectives, する and 来る. Not covered: the imperative, keigo
verbs except ください, and な adjectives.
"""

from __future__ import annotations

import re
from collections.abc import Sequence
from dataclasses import dataclass
from functools import cache
from typing import Literal

from ._data import SPACE, members, need
from .kana import compose_kana

WordClass = Literal["godan", "ichidan", "iAdjective", "suru", "kuru"]
#: The word classes, spelled as the JavaScript version spells them.
WORD_CLASSES: tuple[WordClass, ...] = ("godan", "ichidan", "iAdjective", "suru", "kuru")


@dataclass(frozen=True)
class Deinflection:
    """A dictionary form and the class of word it would have to be."""

    base: str
    word_class: WordClass


@dataclass(frozen=True)
class _Rule:
    ending: str
    to: str
    gives: str
    accepts: tuple[str, ...]
    after: re.Pattern[str] | None = None


# A te-form waiting for its verb: 見ている is 見て + いる.
_TE = "te"

# The dictionary ending and the i, a, e and o rows, the te-form and the past.
_GODAN_ROWS = (
    ("く", "き", "か", "け", "こ", "いて", "いた"),
    ("ぐ", "ぎ", "が", "げ", "ご", "いで", "いだ"),
    ("す", "し", "さ", "せ", "そ", "して", "した"),
    ("つ", "ち", "た", "て", "と", "って", "った"),
    ("ぬ", "に", "な", "ね", "の", "んで", "んだ"),
    ("ぶ", "び", "ば", "べ", "ぼ", "んで", "んだ"),
    ("む", "み", "ま", "め", "も", "んで", "んだ"),
    ("る", "り", "ら", "れ", "ろ", "って", "った"),
    ("う", "い", "わ", "え", "お", "って", "った"),
)

# Endings on the stem 食べ / 行き. 行きたい is an adjective, so 行きたくない comes back through it.
_STEM_ENDINGS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("ます", ()),
    ("ました", ()),
    ("ません", ()),
    ("ませんでした", ()),
    ("ましょう", ()),
    ("まして", ()),
    ("ながら", ()),
    ("なさい", ()),
    ("たい", ("iAdjective",)),
)
# Endings on the a-row (godan) or the stem (ichidan): the negative, passive and causative.
_NEGATIVE_ENDINGS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("ない", ("iAdjective",)),
    ("ないで", ()),
    ("れる", ("ichidan",)),
    ("せる", ("ichidan",)),
)
_TE_ENDINGS: tuple[tuple[str, tuple[str, ...]], ...] = (("", (_TE,)), ("も", ()))
_TA_ENDINGS = ("", "ら", "り")


def _godan_rules() -> list[_Rule]:
    rules = []
    for to, i, a, e, o, te, ta in _GODAN_ROWS:
        rules += [_Rule(i + ending, to, "godan", accepts) for ending, accepts in _STEM_ENDINGS]
        rules += [_Rule(a + ending, to, "godan", accepts) for ending, accepts in _NEGATIVE_ENDINGS]
        rules.append(_Rule(e + "ば", to, "godan", ()))
        # The potential, 行ける, conjugates as an ichidan verb of its own.
        rules.append(_Rule(e + "る", to, "godan", ("ichidan",)))
        rules.append(_Rule(o + "う", to, "godan", ()))
        rules += [_Rule(te + suffix, to, "godan", accepts) for suffix, accepts in _TE_ENDINGS]
        rules += [_Rule(ta + suffix, to, "godan", ()) for suffix in _TA_ENDINGS]
    # 行く is the one godan verb whose te-form is not the く row's.
    for stem in ("行", "い"):
        rules += [_Rule(f"{stem}って{suffix}", f"{stem}く", "godan", accepts) for suffix, accepts in _TE_ENDINGS]
        rules += [_Rule(f"{stem}った{suffix}", f"{stem}く", "godan", ()) for suffix in _TA_ENDINGS]
    return rules


def _ichidan_rules() -> list[_Rule]:
    rules = [_Rule(ending, "る", "ichidan", accepts) for ending, accepts in _STEM_ENDINGS]
    rules += [
        _Rule("ない", "る", "ichidan", ("iAdjective",)),
        _Rule("ないで", "る", "ichidan", ()),
        _Rule("られる", "る", "ichidan", ("ichidan",)),
        _Rule("させる", "る", "ichidan", ("ichidan",)),
        _Rule("れば", "る", "ichidan", ()),
        _Rule("よう", "る", "ichidan", ()),
    ]
    rules += [_Rule(f"て{suffix}", "る", "ichidan", accepts) for suffix, accepts in _TE_ENDINGS]
    rules += [_Rule(f"た{suffix}", "る", "ichidan", ()) for suffix in _TA_ENDINGS]
    # 見ている / 見てる is 見て and the verb いる, which itself conjugates.
    rules += [
        _Rule("ている", "て", _TE, ("ichidan",)),
        _Rule("てる", "て", _TE, ("ichidan",)),
        _Rule("でいる", "で", _TE, ("ichidan",)),
        _Rule("でる", "で", _TE, ("ichidan",)),
    ]
    return rules


def _adjective_rules() -> list[_Rule]:
    return [
        _Rule(ending, "い", "iAdjective", ("iAdjective",) if ending == "くない" else ())
        for ending in ("かった", "かったら", "くない", "くて", "くても", "かったり", "く", "ければ")
    ]


def _irregular_rules() -> list[_Rule]:
    forms: tuple[tuple[str, tuple[str, ...]], ...] = (
        *_STEM_ENDINGS,
        ("ない", ("iAdjective",)),
        ("ないで", ()),
        ("て", (_TE,)),
        ("ても", ()),
        ("た", ()),
        ("たら", ()),
        ("たり", ()),
        ("よう", ()),
    )
    rules = []
    for ending, accepts in forms:
        rules.append(_Rule(f"し{ending}", "する", "suru", accepts))
        rules.append(_Rule(f"来{ending}", "来る", "kuru", accepts))
    rules += [
        _Rule("すれば", "する", "suru", ()),
        _Rule("される", "する", "suru", ("ichidan",)),
        _Rule("させる", "する", "suru", ("ichidan",)),
        _Rule("来れば", "来る", "kuru", ()),
        _Rule("来られる", "来る", "kuru", ("ichidan",)),
        _Rule("来させる", "来る", "kuru", ("ichidan",)),
    ]
    # 来る in kana changes its stem: き, こ, く. Only after kana (持ってきた) or alone (きた): after a kanji,
    # 行きました is 行く.
    kana = re.compile(f"(?:\\A|[{members('hiragana')}{members('katakana')}ー])\\Z")
    rules += [
        _Rule(f"き{ending}", "くる", "kuru", accepts, kana)
        for ending, accepts in forms
        if not ending.startswith("ない") and ending != "よう"
    ]
    rules += [
        _Rule("こない", "くる", "kuru", ("iAdjective",), kana),
        _Rule("こないで", "くる", "kuru", (), kana),
        _Rule("こよう", "くる", "kuru", (), kana),
        _Rule("こられる", "くる", "kuru", ("ichidan",), kana),
        _Rule("こさせる", "くる", "kuru", ("ichidan",), kana),
        _Rule("くれば", "くる", "kuru", (), kana),
    ]
    return rules


def _exception_rules() -> list[_Rule]:
    """A few everyday words that leave their class's pattern: いい, 問うた and ください."""
    # いい conjugates as よい, but only these stems make it いい: つよかった is 強い.
    before_ii = re.compile(r"\A(?:かっこ|格好|気持ち|心地|居心地|仲|都合|調子|運|頭)?\Z")
    rules = [
        _Rule("よ" + ending, "いい", "iAdjective", ("iAdjective",) if ending == "くない" else (), before_ii)
        for ending in ("かった", "かったら", "かったり", "くない", "くて", "くても", "ければ")
    ]
    asked = re.compile(r"[問請乞]\Z")
    rules += [_Rule(f"うて{suffix}", "う", "godan", accepts, asked) for suffix, accepts in _TE_ENDINGS]
    rules += [_Rule(f"うた{suffix}", "う", "godan", (), asked) for suffix in _TA_ENDINGS]
    please = re.compile(r"(?:くだ|(?:\A|[てでを])下)さ\Z")
    rules += [_Rule(f"い{ending}", "る", "godan", accepts, please) for ending, accepts in (("", ()), *_STEM_ENDINGS)]
    return rules


@cache
def _rules_by_last() -> dict[str, list[_Rule]]:
    by_last: dict[str, list[_Rule]] = {}
    for rule in (*_godan_rules(), *_ichidan_rules(), *_adjective_rules(), *_irregular_rules(), *_exception_rules()):
        by_last.setdefault(rule.ending[-1], []).append(rule)
    return by_last


#: The longest ending any rule strips, in characters.
LONGEST_ENDING = 7

_STEM_ONLY_ENDINGS = ("ます", "ました", "ません", "ましょう", "まして", "たい", "なさい")


def follows_as_verb_stem(following: str) -> bool:
    """Whether the text starts with an ending only a verb's stem takes, so the word before it is that stem."""
    need("following", following, str)
    return following.startswith(_STEM_ONLY_ENDINGS)


# Deep enough for 食べさせられていたくなかった.
_MAX_STEPS = 8


def dictionary_forms(written: str) -> list[Deinflection]:
    """Every dictionary form the written word could come from, the likeliest first."""
    need("written", written, str)
    rules = _rules_by_last()
    found: dict[tuple[str, str], tuple[int, int]] = {}
    frontier: list[tuple[str, str | None, int]] = [(compose_kana(written), None, 0)]
    for step in range(_MAX_STEPS):
        if not frontier:
            break
        following: list[tuple[str, str | None, int]] = []
        for term, tag, outer in frontier:
            for rule in rules.get(term[-1:], ()):
                if tag is not None and tag not in rule.accepts:
                    continue
                if not term.endswith(rule.ending):
                    continue
                stem = term[: len(term) - len(rule.ending)]
                if rule.after is not None and not rule.after.search(stem):
                    continue
                # 来ます has no stem of its own; an ending alone never does.
                if not stem and len(rule.to) < 2:
                    continue
                base = stem + rule.to
                reach = len(rule.ending) if step == 0 else outer
                following.append((base, rule.gives, reach))
                if rule.gives != _TE:
                    found.setdefault((rule.gives, base), (reach, step))
        frontier = following
    ordered = sorted(found.items(), key=lambda item: (-item[1][0], item[1][1]))
    return [Deinflection(base, word_class) for (word_class, base), _ in ordered]  # type: ignore[arg-type]


_LABELS: dict[WordClass, tuple[re.Pattern[str], ...]] = {
    "godan": (re.compile(r"\Agodan verb\Z"), re.compile(r"\Av5")),
    "ichidan": (re.compile(r"\Aichidan verb\Z"), re.compile(r"\Av1(-s)?\Z")),
    "iAdjective": (re.compile(r"\A(i|い)[- ]adjective\Z"), re.compile(r"\Aadj-ix?\Z")),
    "suru": (re.compile(r"\A(suru|する) verb\Z"), re.compile(r"\Avs-[is]\Z")),
    "kuru": (re.compile(r"\Akuru verb\Z"), re.compile(r"\Avk\Z")),
}
_SPELLED_AS_KURU = re.compile(r"(?:来る|來る|\Aくる|[てでに]くる|\Aまたくる)\Z")
_VERB = re.compile(r"\bverb\Z|\Avk", re.ASCII)


def word_classes_of(characters: str, parts_of_speech: Sequence[str]) -> list[WordClass]:
    """The word classes a dictionary entry's part-of-speech labels name (JMdict's or plain English ones)."""
    need("characters", characters, str)
    if isinstance(parts_of_speech, str):
        raise TypeError("hikidashi: parts_of_speech must be a list of labels, not one str")
    parts = [part.strip(SPACE).lower() for part in parts_of_speech]
    classes: list[WordClass] = [
        word_class
        for word_class, labels in _LABELS.items()
        if any(label.search(part) for part in parts for label in labels)
    ]
    if (
        _SPELLED_AS_KURU.search(characters)
        and "godan" not in classes
        and "ichidan" not in classes
        and any(_VERB.search(part) for part in parts)
        and "kuru" not in classes
    ):
        classes.append("kuru")
    return classes
