---
title: "Python"
section: how-to
order: 9
description: "Python で Hikidashi を使う方法です。結果は JavaScript版と同じで、日付には datetime.date を使います。ほかのパッケージは不要です。"
---

## インストール

```sh
pip install hikidashi   # Python 3.10 以降
```

ほかのパッケージは必要ありません。Linux、macOS、Windows で同じ wheel を使います。

## 使い方

```text
import datetime as dt
import hikidashi as h

print(h.format_era_year_japanese(h.era_on_date(dt.date(2019, 5, 1)), gannen=True))  # 令和元年
print(h.parse_japanese_number("2万5千"))  # 25000
print(h.extract_from_text("学校へ行きます", {"学校": [], "行く": ["godan"]}).words)  # ['学校', '行く']
```

関数の名前はスネークケース（`parse_era_year`、`dictionary_forms`）です。結果は変更できない dataclass で、日付は `datetime.date` です。漢字の読みは関数として渡すので、`dict.get` が使えます。

## JavaScript版との違い

Web 部品と埋め込み機能は JavaScript版だけにあります。関数の結果は同じで、`null` は `None` になります。`Date` のタイムゾーンを気にする必要はありません。調べたい日付をそのまま渡してください。

そのほかの使用例、ほかのパッケージとの比較、ライセンスは [python/README.md](https://github.com/johnmorrisdotca/hikidashi/tree/main/python#readme)（英語と日本語）をご覧ください。
