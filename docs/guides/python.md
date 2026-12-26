---
title: "Python"
section: how-to
order: 9
description: "Use Hikidashi from Python: the same answers, datetime.date for eras, and no dependencies."
---

## Install

```sh
pip install hikidashi   # Python 3.10 and later
```

There are no dependencies, and one wheel serves Linux, macOS and Windows.

## Use it

```text
import datetime as dt
import hikidashi as h

print(h.format_era_year_japanese(h.era_on_date(dt.date(2019, 5, 1)), gannen=True))  # 令和元年
print(h.parse_japanese_number("2万5千"))  # 25000
print(h.extract_from_text("学校へ行きます", {"学校": [], "行く": ["godan"]}).words)  # ['学校', '行く']
```

Function names are snake_case (`parse_era_year`, `dictionary_forms`), results are frozen dataclasses, and dates are `datetime.date`. Readings for kanji are passed as a function, so `dict.get` works.

## Differences from the JavaScript package

The web element and the embeds stay in JavaScript. The functions give the same answers, and `null` is `None`. There are no `Date` time zones to think about: pass the day you mean.

More examples, the comparison with other packages and the licence are in [python/README.md](https://github.com/johnmorrisdotca/hikidashi/tree/main/python#readme).
