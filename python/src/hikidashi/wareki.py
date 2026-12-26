"""Japanese era years (和暦) and the Western years and dates they name, both ways.

Five eras, back to Meiji. Dates are in the Gregorian calendar, which Japan adopted in 1873: an earlier date
is in the lunar calendar and has to be converted first. An era changes partway through a year, so 1989 is
both 昭和64 (until 7 January) and 平成1.
"""

from __future__ import annotations

import datetime as dt
import math
import re
import unicodedata
from dataclasses import dataclass

from ._data import SPACE, half_width_digits, need, tables


@dataclass(frozen=True)
class JapaneseEra:
    """An era: how it is written, said and counted."""

    kanji: str
    romaji: str
    reading: str
    start_year: int
    #: The highest year the era reached, or None while it is still running.
    last_year: int | None
    start_date: dt.date
    end_date: dt.date | None
    #: Every Latin spelling of the name, in lower case.
    spellings: tuple[str, ...]


@dataclass(frozen=True)
class EraYear:
    """A year of an era and the Western year it names."""

    era: JapaneseEra
    year: int
    western_year: int


#: The five modern eras, oldest first.
JAPANESE_ERAS: tuple[JapaneseEra, ...] = tuple(
    JapaneseEra(
        kanji=row["kanji"],
        romaji=row["romaji"],
        reading=row["reading"],
        start_year=row["startYear"],
        last_year=row["lastYear"],
        start_date=dt.date.fromisoformat(row["startDate"]),
        end_date=None if row["endDate"] is None else dt.date.fromisoformat(row["endDate"]),
        spellings=tuple(row["spellings"]),
    )
    for row in tables()["eras"]
)

#: An era still running is counted to two digits at most.
_OPEN_ERA_LIMIT = 99


def _ceiling(era: JapaneseEra) -> int:
    return _OPEN_ERA_LIMIT if era.last_year is None else era.last_year


def _whole(value: float) -> int | None:
    # An int of any size is whole already, and isfinite cannot take one too large for a float.
    if isinstance(value, bool) or (not isinstance(value, int) and (not math.isfinite(value) or value != int(value))):
        return None
    return int(value)


def western_year_for(era: JapaneseEra, year: int) -> int | None:
    """The Western year of an era year, or None when the era never had that year."""
    number = _whole(year)
    if number is None or number < 1 or number > _ceiling(era):
        return None
    return era.start_year + number - 1


def _era_named(name: str) -> JapaneseEra | None:
    for era in JAPANESE_ERAS:
        if era.kanji == name:
            return era
    spelling = name.lower()
    return next((era for era in JAPANESE_ERAS if spelling in era.spellings), None)


_SPACE_SET = re.escape(SPACE)
_ERA_QUERY = re.compile(rf"(明治|大正|昭和|平成|令和|[a-zA-ZĀ-ſ]+)[{_SPACE_SET}]*(元|[0-9]{{1,3}})[{_SPACE_SET}]*年?")


def parse_era_year(raw: str) -> EraYear | None:
    """The era year a text names, such as 令和6年, 平成３年, 昭和元年 or "Heisei 3".

    None when the text does not name an era year, or names one the era never reached.
    """
    need("raw", raw, str)
    match = _ERA_QUERY.fullmatch(half_width_digits(unicodedata.normalize("NFC", raw).strip(SPACE)))
    if match is None:
        return None
    era = _era_named(match[1])
    if era is None:
        return None
    year = 1 if match[2] == "元" else int(match[2])
    western_year = western_year_for(era, year)
    return None if western_year is None else EraYear(era, year, western_year)


def era_years_of(western_year: int) -> list[EraYear]:
    """Every era year in a Western year, the newest era first: two where an era changed."""
    number = _whole(western_year)
    if number is None:
        return []
    found = []
    for era in reversed(JAPANESE_ERAS):
        year = number - era.start_year + 1
        if 1 <= year <= _ceiling(era):
            found.append(EraYear(era, year, number))
    return found


def era_year_of(western_year: int) -> EraYear | None:
    """The newest era year in a Western year, or None: 1989 gives 平成1."""
    found = era_years_of(western_year)
    return found[0] if found else None


_DAY = re.compile(r"([0-9]{4})-([0-9]{2})-([0-9]{2})")


def era_on_date(date: dt.date | str) -> EraYear | None:
    """The era year a day is in, from a ``datetime.date`` or ``YYYY-MM-DD``.

    None for a text that is not a real day, or a day before Meiji began on 1868-10-23.
    """
    if not isinstance(date, (str, dt.date)):
        raise TypeError(f"hikidashi: date must be a date or a str; got {type(date).__name__}")
    if isinstance(date, str):
        match = _DAY.fullmatch(half_width_digits(date.strip(SPACE)))
        if match is None:
            return None
        try:
            day = dt.date(int(match[1]), int(match[2]), int(match[3]))
        except ValueError:
            return None
    else:
        day = dt.date(date.year, date.month, date.day)
    era = next((one for one in reversed(JAPANESE_ERAS) if one.start_date <= day), None)
    if era is None:
        return None
    year = day.year - era.start_year + 1
    return EraYear(era, year, day.year) if year <= _ceiling(era) else None


def format_era_year_japanese(found: EraYear, *, gannen: bool = False) -> str:
    """平成3年. With ``gannen``, a first year is written 元年."""
    number = "元" if gannen and found.year == 1 else str(found.year)
    return f"{found.era.kanji}{number}年"


def format_era_year_romaji(found: EraYear) -> str:
    """Heisei 3."""
    return f"{found.era.romaji} {found.year}"
