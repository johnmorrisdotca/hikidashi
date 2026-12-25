# Hikidashi 引き出し

```python
import hikidashi as h

print(h.parse_era_year("令和6年").western_year)  # 2024
print(h.parse_japanese_number("一億二千万"))  # 120000000
print([f.base for f in h.dictionary_forms("行きます")][:1])  # ['行く']
print([(s.text, s.reading) for s in h.segment_word("食べる", "たべる")])  # [('食', 'た'), ('べる', 'べる')]
```

Small tools for Japanese text: era years and dates, kanji numerals, the dictionary form of a conjugated word, readings shared out over their kanji, words from pasted text, and how hard a sentence is to read. No dependencies, no dictionary inside.

日本語のテキストを扱う小さな道具を集めたライブラリーです。和暦、漢数字、活用した語の辞書形、漢字への読みの割り当て、文章からの単語の抽出、文の難しさの判定ができます。ほかのパッケージは必要ありません。辞書は入っていません。

```sh
pip install hikidashi   # Python 3.10+
```

The answers are the same as those of the [JavaScript package](https://github.com/johnmorrisdotca/hikidashi).

結果は [JavaScript版](https://github.com/johnmorrisdotca/hikidashi)と同じです。

## Era years and dates / 和暦

```python
import datetime as dt
import hikidashi as h

print(h.parse_era_year("Shōwa 64").western_year)  # 1989
print([h.format_era_year_japanese(y) for y in h.era_years_of(1989)])  # ['平成1年', '昭和64年']
print(h.format_era_year_japanese(h.era_on_date(dt.date(2019, 5, 1)), gannen=True))  # 令和元年
print(h.JAPANESE_ERAS[-1].start_date)  # 2019-05-01
```

Five eras, from Meiji. A year or day that an era never had gives `None`. Dates before 1873 were written in the lunar calendar and have to be converted first.

明治以降の5つの元号に対応しています。その元号にない年や日付には `None` を返します。1873年より前の日付は旧暦なので、先に新暦に直してください。

## Kanji numerals / 漢数字

```python
import hikidashi as h

print(h.parse_japanese_number("1億2000万"))  # 120000000
print(h.write_japanese_number(12000, formal=True))  # 壱万弐千
print(h.read_japanese_number(3800))  # さんぜんはっぴゃく
print(h.parse_english_number("5 man"))  # 50000
```

Whole numbers from 0 to 9,007,199,254,740,991. Text that is not a number, and a number outside this range, gives `None`. A value of the wrong type raises `TypeError`.

0から9,007,199,254,740,991までの整数を扱えます。数として読めない文字列や、この範囲の外の数には `None` を返します。型が違う値を渡すと `TypeError` になります。

## Conjugated words / 活用

```python
import hikidashi as h

for form in h.dictionary_forms("食べませんでした"):
    print(form.base, form.word_class)
print(h.word_classes_of("行く", ["godan verb"]))  # ['godan']
```

There is no dictionary inside, so the answer is a list of candidates, each with the class it would have to be. Keep the ones your dictionary lists as that class.

辞書は入っていないので、結果は候補の一覧です。それぞれの候補には、活用の種類が付いています。お使いの辞書に、その種類の語として載っているものを選んでください。

## Readings over kanji, and a kanji test / 読みの割り当てとかん字テスト

```python
import hikidashi as h

readings = {"時": ["ジ", "とき"], "間": ["カン", "あいだ"]}
print([(s.text, s.reading) for s in h.segment_word("時間", "じかん", readings.get)])  # [('時', 'じ'), ('間', 'かん')]

words = [h.ReadWord("食べる", "たべる"), h.ReadWord("学校", "がっこう"), h.ReadWord("行く", "いく")]
test = h.build_kanji_test(words, seed=1, count=2)
print([q.word for q in test.writing], [q.word for q in test.reading])
```

`readings` takes each kanji's readings as KANJIDIC2 writes them (`の.む`). Without them a run of kanji stays together. The same seed gives the same test.

`readings` には、KANJIDIC2 の形式（`の.む`）で漢字ごとの読みを渡します。渡さないと、漢字が続く部分は分けずにまとめます。同じシード値からは、同じテストができます。

## Words from pasted text, and difficulty / 単語の抽出と難しさ

```python
import hikidashi as h

found = h.extract_from_text("先生と学校へ行きます", {"先生": [], "学校": [], "行く": ["godan"]})
print(found.words, found.kanji)  # ['先生', '学校', '行く'] ['先', '生', '学', '校', '行']

cost = h.kanji_cost(h.KanjiDifficultySource(grade=1, frequency_rank=None))
print(h.sentence_difficulty("水を飲む", {"水": cost, "飲": 3}))  # 13
```

The text is cut at 20,000 characters and control characters are dropped. `word_candidates` lists what to look up in your dictionary first. The difficulty score is the length plus three times the cost of the hardest kanji.

文章は20,000文字で打ち切り、制御文字は取り除きます。辞書で調べる語は、先に `word_candidates` で一覧にできます。難しさの点数は、文の長さに、いちばん難しい漢字の点数の3倍を足した値です。

## Compared with other packages / ほかのパッケージとの比較

Each was given the same input. Hikidashi 0.1.0, jeraconv 0.2.1, japanera 2.1.3, kanjize 1.6.1, japanese-numbers-python 0.2.1, jaconv 0.5.0 and Janome 0.5.3, on Python 3.13 on an Apple silicon Mac, 2026-12-25. The script is [compare/compare.py](https://github.com/johnmorrisdotca/hikidashi/blob/main/python/compare/compare.py). The inputs were chosen by this package's author; speeds are calls a second.

同じ入力を使って比べました。使ったのは Hikidashi 0.1.0、jeraconv 0.2.1、japanera 2.1.3、kanjize 1.6.1、japanese-numbers-python 0.2.1、jaconv 0.5.0、Janome 0.5.3 です。2026年12月25日に、Apple シリコン搭載の Mac で Python 3.13 を使って実行しました。スクリプトは [compare/compare.py](https://github.com/johnmorrisdotca/hikidashi/blob/main/python/compare/compare.py) です。入力はこのパッケージの作者が選んだものです。速さは1秒あたりの呼び出し回数です。

### Era years / 和暦

| | Hikidashi | jeraconv | japanera |
|---|---:|---:|---:|
| 163 years written 平成3年 / 「平成3年」形式の163件 | 163 | 163 | 163 |
| 6 typed forms (元年, ３, "Heisei 3", "Shōwa 64", no 年, 昭和65年) / 入力の書き方6通り | 6 | 3 | 5 |
| Year parsing a second / 年の読み取り（1秒あたり） | 670,000 | 350,000 | 230,000 |
| 1,939 dates to an era / 日付から元号（1,939件） | 1,939 | 1,939 | 1,939 |
| Dates a second / 日付の変換（1秒あたり） | 1,100,000 | 9,100 | 50,000 |
| Eras before Meiji / 明治より前の元号 | no / なし | no / なし | yes / あり |

### Kanji numerals / 漢数字

| | Hikidashi | kanjize | japanese-numbers-python |
|---|---:|---:|---:|
| 5,000 numbers in kanji / 漢数字5,000件 | 5,000 | 5,000 | 5,000 |
| The same in daiji (壱, 弐, 拾) / 大字の5,000件 | 5,000 | 5,000 | 335 |
| 12 mixed forms (1億2000万, 二〇二六, 120,000,000) / いろいろな書き方12件 | 12 | 11 | 9 |
| Reading a second / 読み取り（1秒あたり） | 230,000 | 230,000 | 84,000 |
| Writing 5,000 numbers / 漢数字への変換5,000件 | 5,000 | 5,000 | cannot / 不可 |
| Writing a second / 漢数字への変換（1秒あたり） | 770,000 | 560,000 | – |

japanese-numbers-python also finds several numbers inside a sentence, which Hikidashi does not. kanjize has options for how to write (mixed digits and kanji, for one).

japanese-numbers-python は文の中から複数の数を見つけられますが、Hikidashi にはその機能がありません。kanjize では、数字と漢字をまぜるなど、書き方を指定できます。

### Kana / かな

jaconv 0.5.0 gave the same 5,000 hiragana to katakana answers, at about the same speed (600,000 and 660,000 a second). jaconv also converts half-width and full-width characters and romaji, which Hikidashi does not: use jaconv for those.

ひらがなからカタカナへの変換は、5,000件すべてで jaconv 0.5.0 と同じ結果になり、速さもほぼ同じでした（1秒あたり60万回と66万回）。jaconv は半角と全角の変換やローマ字変換もできます。Hikidashi にはないので、その場合は jaconv を使ってください。

### Dictionary forms / 辞書形

30 conjugated words, chosen to include what Hikidashi does not cover (imperatives, な adjectives, keigo, ちゃった). Janome is a morphological analyser with a dictionary inside, so this is not the same kind of tool.

活用した30語を使いました。Hikidashi が対応していない形（命令形、な形容詞、敬語、「ちゃった」）も入れています。Janome は辞書を内蔵した形態素解析器なので、同じ種類の道具ではありません。

| | Hikidashi | Janome |
|---|---:|---:|
| First answer right / 1番目の答えが正しい | 14 / 30 | 30 / 30 |
| Right form among the candidates / 候補の中に正しい形がある | 22 / 30 | – |
| Words a second / 1秒あたりの語数 | 150,000 | 15,000 |
| Installed size / インストール後のサイズ | 0.2 MB | 200 MB |

For the dictionary form of a word on its own, use Janome or another analyser. Hikidashi suits a program that has its own word list and wants a small package that says which entries a written form could be.

単語の辞書形を調べるだけなら、Janome などの形態素解析器を使ってください。Hikidashi が向いているのは、単語の一覧を持っているプログラムです。小さなパッケージで、書かれた形がどの見出し語に当たるかを調べられます。

## Licence / ライセンス

MIT. The only tables inside are the five eras and the Unicode lists of which characters are kanji, kana or marks.

MIT ライセンスです。パッケージに入っている表は、5つの元号の表と、どの文字が漢字、かな、結合文字かを示す Unicode の一覧だけです。
