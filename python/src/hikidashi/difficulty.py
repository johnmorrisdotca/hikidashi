"""How hard a sentence is to read (難しさ), so the easiest example can come first.

The score is the sentence's length plus three times the cost of its hardest kanji. A kanji's cost comes from
the school grade or frequency rank you hold for it (KANJIDIC2 has both); the package carries no table.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass

from ._data import need, one_of


@dataclass(frozen=True)
class KanjiDifficultySource:
    grade: int | None
    frequency_rank: int | None


UNKNOWN_KANJI_COST = 20
_HARDEST_WEIGHT = 3


def kanji_cost(entry: KanjiDifficultySource | None) -> int:
    """What one kanji costs a reader: 1 to 6 for a school grade, up to 20 for an unknown one."""
    if entry is None:
        return UNKNOWN_KANJI_COST
    if entry.grade is not None:
        if entry.grade <= 6:
            return entry.grade
        return 9 if entry.grade == 8 else 14
    if entry.frequency_rank is not None:
        return min(18, 10 + math.floor(entry.frequency_rank / 400 + 0.5))
    return UNKNOWN_KANJI_COST


def kanji_in(text: str) -> list[str]:
    """The kanji of a text, each once, in order. Signs such as 々 and 〇 are not counted."""
    need("text", text, str)
    han = one_of("han")
    return list(
        dict.fromkeys(
            char for char in text if char >= "㐀" and not "\U00016fe0" <= char <= "\U00016fff" and han.match(char)
        )
    )


def sentence_difficulty(text: str, costs: Mapping[str, int]) -> int:
    """The score of a sentence, given the cost of each kanji (see ``kanji_cost``)."""
    need("text", text, str)
    need("costs", costs, Mapping)
    hardest = max((costs.get(char, UNKNOWN_KANJI_COST) for char in kanji_in(text)), default=0)
    return len(one_of("mark").sub("", text)) + max(hardest, 0) * _HARDEST_WEIGHT
