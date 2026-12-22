---
title: Drawer reference and recipes / 引き出しのリファレンスと使用例
section: explanation
order: 3
description: See each drawer's first calls and try recipes for reading alignment, text extraction and sentence difficulty.
---

各引き出しの基本的な呼び出し方と、読みの割り当て、文章からの抽出、文の難しさの使用例を紹介します。

## Examples / 使用例

### A reading divided over its kanji, and a test made from it / 読みの割り当てとかん字テスト

`segmentWord` cuts a word and its reading into kanji, kana and okurigana, the way a school's かん字テスト writes them. `buildKanjiTest` makes the test from a list, the same test for the same seed.

`segmentWord` は、学校のかん字テストで書くように、単語とその読みを漢字、かな、送りがなに分けます。`buildKanjiTest` は一覧からテストを作り、同じシードなら同じテストになります。

```ts
import { buildKanjiTest, kanjiAsWord, segmentWord } from "@johnmorrisdotca/hikidashi/align";

console.log(segmentWord("形が合う", "かたちがあう")?.map((part) => `${part.text}:${part.reading}:${part.kind}`));
console.log(segmentWord("食べる", "たべる")?.map((part) => `${part.text}:${part.reading}`));
console.log(segmentWord("食べる", "のむ"));                        // a reading that does not fit: null, never a wrong answer

const words = ["食べる", "水", "学校", "形が合う"]
  .map((word, at) => ({ word, reading: ["たべる", "みず", "がっこう", "かたちがあう"][at]! }));
const test = buildKanjiTest(words, { seed: 7, count: 3 });
console.log(Object.keys(test), test.writing.length, test.reading.length);
console.log(kanjiAsWord("食", ["た.べる"], ["ショク"]));       // a kanji and its dictionary readings become a word to ask
```

```text
[ '形:かたち:kanji', 'が:が:kana', '合:あ:kanji', 'う:う:okurigana' ]
[ '食:た', 'べる:べる' ]
null
[ 'writing', 'reading' ] 3 3
{ word: '食べる', reading: 'たべる' }
```

Without a dictionary, a run of kanji such as 日差 in 日差し stays together. Give `segmentWord` a function that looks up a kanji's readings, and it splits the run where the cuts are clear. In 日本陸軍, 日本 shares にほん while 陸 and 軍 get their own readings. For a run of kanji on its own, `segmentCompound` returns the same `WordSegment` objects, with one or more kanji in `text` and their reading in `reading`. A full split can use bare okurigana stems. For a partial split, `segmentWord` accepts a bare stem only on the last kanji and only if its okurigana follows, as in 梅雨明け. With KANJIDIC2 readings, both functions keep 明後日 (あさって) whole. Use `shareCompound` when you need one string per kanji and a unique full split.

辞書がないときは、「日差し」の「日差」のような漢字の並びは一つのままです。漢字一字の読みを返す関数を渡すと、`segmentWord` は切れ目が決まるところで漢字の並びを分けます。「日本陸軍」では「日本（にほん）」「陸（りく）」「軍（ぐん）」になります。漢字だけの並びには `segmentCompound` が使えます。各部分の `text` に一字以上の漢字、`reading` にその読みが入ります。すべての漢字を一字ずつに分けるときは、送りがなを除いた語幹も使えます。一部だけを分けるときに `segmentWord` が語幹を使うのは最後の漢字だけで、「梅雨明け」のように、そのすぐ後に対応する送りがながある場合に限ります。KANJIDIC2 の読みを使うと、どちらの関数でも「明後日（あさって）」は一つにまとまります。`shareCompound` は、全体を一字ずつに分ける方法が一通りに決まるときに、読みの文字列を一字につき一つ返します。

```ts
import { segmentCompound, segmentWord, shareCompound } from "@johnmorrisdotca/hikidashi/align";

const table = new Map([
  ["日", ["ニチ", "ひ", "-び"]], ["差", ["サ", "さ.す"]], ["今", ["コン", "いま"]],
  ["本", ["ホン"]], ["陸", ["リク"]], ["軍", ["グン"]],
]);
const readingsOf = (kanji: string) => table.get(kanji);   // KANJIDIC2 style: on in katakana, kun with a dot, - for a prefix or suffix form
console.log(segmentWord("日差し", "ひざし")?.map((part) => `${part.text}:${part.reading}`));
console.log(segmentWord("日差し", "ひざし", readingsOf)?.map((part) => `${part.text}:${part.reading}`));
// 日本 is read together. 「日本」はまとめて「にほん」と読みます。
console.log(segmentCompound("日本陸軍", "にほんりくぐん", readingsOf)?.map((part) => `${part.text}:${part.reading}`));
console.log(shareCompound("日差", "ひざ", readingsOf));
console.log(shareCompound("今日", "きょう", readingsOf));        // the reading belongs to the whole word: null
```

```text
[ '日差:ひざ', 'し:し' ]
[ '日:ひ', '差:ざ', 'し:し' ]
[ '日本:にほん', '陸:りく', '軍:ぐん' ]
[ 'ひ', 'ざ' ]
null
```

A few rare words are read as a whole by a kanji that also has that reading listed in full: 真正面 read まとも gives 真 (ま) and 正面 (とも), though 正面 is never read とも. No rule about single kanji can tell that from 義太夫 read ぎだゆう, which is rightly 義 (ぎ) and 太夫 (だゆう). So the caller can answer for a run of kanji too. Pass a function that gives the readings of a run (`RunReadings`) as the last argument of `segmentWord` or `segmentCompound`, and a partial split is made only when it confirms the group the split leaves: 太夫 as だゆう. A group it does not confirm stays with the rest, and the run stays whole. Without the argument every answer is what it was, and the package still carries no dictionary. A group is asked for with the sound change of its place: 相撲 as すもう also confirms the ずもう of 大相撲, and a group before another kanji may end in a small っ. A run before okurigana is asked for as written, so 巫山戯る asks about 巫山戯 and is answered ふざけ.

まれに、一字の読みがそのまま語全体の読みに当たってしまう語があります。「真正面（まとも）」は「真（ま）」と「正面（とも）」に分かれますが、「正面」を「とも」と読むことはありません。一字ずつの規則では、これを「義太夫（ぎだゆう）」の「義（ぎ）」と「太夫（だゆう）」という正しい分け方と区別できません。そこで、漢字の並びの読みも呼び出し側が答えられるようにしました。`segmentWord` か `segmentCompound` の最後の引数に、並びの読みを返す関数（`RunReadings`）を渡すと、部分的に分けるのは、残るまとまりの読み（「太夫」の「だゆう」）が確かめられたときだけになります。確かめられなければ、並びは一つのままです。引数を渡さなければ、答えはこれまでと同じで、パッケージに辞書は入りません。まとまりの読みは、その場所での音の変化も含めて確かめます。「相撲（すもう）」は「大相撲」の「ずもう」も確かめ、別の漢字の前のまとまりは小さい「っ」で終わってもかまいません。送りがなの前の並びは、書かれたとおりに（「巫山戯る」なら「巫山戯」）尋ね、「ふざけ」と答えます。

```ts
import { segmentWord, type KanjiReadings, type RunReadings } from "@johnmorrisdotca/hikidashi/align";

const kanji = new Map([
  ["真", ["シン", "ま", "まこと"]], ["正", ["セイ", "ショウ", "ただ.しい", "まさ"]], ["面", ["メン", "おも", "つら"]],
  ["義", ["ギ"]], ["太", ["タイ", "ふと.い"]], ["夫", ["フ", "おっと"]],
]);
const runs = new Map([["太夫", ["だゆう"]], ["正面", ["しょうめん"]]]);
const readingsOf: KanjiReadings = (one) => kanji.get(one);
const runReadingsOf: RunReadings = (run) => runs.get(run);
const parts = (word: string, reading: string, ...rest: [RunReadings?]) =>
  segmentWord(word, reading, readingsOf, ...rest)?.map((part) => `${part.text}:${part.reading}`);
console.log(parts("真正面", "まとも"));
console.log(parts("真正面", "まとも", runReadingsOf));
// 太夫 is known as だゆう, so it stays a group. 「太夫」は「だゆう」と分かっているので、まとまりのままです。
console.log(parts("義太夫", "ぎだゆう", runReadingsOf));
```

```text
[ '真:ま', '正面:とも' ]
[ '真正面:まとも' ]
[ '義:ぎ', '太夫:だゆう' ]
```

### Words and kanji out of pasted text / 貼り付けた文章から単語と漢字を取り出す

Somebody pastes a page of a book. The text is cut to a length, stripped of control characters, matched longest first against a dictionary that the caller holds, and what comes back is words in dictionary form and the kanji.

本の1ページを貼り付けると、文章を上限までに切り詰め、制御文字を取り除いて、呼び出し側が持つ辞書と長い一致から照らし合わせます。辞書形にした単語と漢字が返ります。

```ts
import type { WordClass } from "@johnmorrisdotca/hikidashi/deinflect";
import { extractFromText, wordCandidates } from "@johnmorrisdotca/hikidashi/extract";

const known = new Map<string, WordClass[]>([["先生", []], ["学校", []], ["行く", ["godan"]]]);
const found = extractFromText({ text: "先生と学校へ行きます", known });
console.log(found.words, found.kanji.join(""));
console.log(found.stats);
console.log(wordCandidates("先生と学校").length > 5);   // every substring a dictionary might know: one question to the database
```

```text
[ '先生', '学校', '行く' ] 先生学校行
{ characters: 10, truncated: false, kanji: 5, words: 3 }
true
```

### Put the easiest example sentence first / いちばんやさしい例文を先に並べる

A sentence is as hard as it is long, and as its hardest kanji. You give the costs, from the grades or frequencies you hold; the package gives the score.

文の難しさは、文の長さと、いちばん難しい漢字で決まります。手元の学年や頻度のデータから漢字ごとの難しさを渡すと、パッケージが点数を返します。

```ts
import { kanjiCost, sentenceDifficulty } from "@johnmorrisdotca/hikidashi/difficulty";

const costs = new Map([
  ["水", kanjiCost({ grade: 1, frequencyRank: 223 })],
  ["飲", kanjiCost({ grade: 3, frequencyRank: 969 })],
  ["毎", kanjiCost({ grade: 2, frequencyRank: null })],
  ["日", kanjiCost({ grade: 1, frequencyRank: null })],
]);
const sentences = ["水を飲む。", "みずをのむ。", "毎日、水を飲む。"];
const ranked = sentences.map((sentence) => ({ sentence, score: sentenceDifficulty(sentence, costs) })).sort((a, b) => a.score - b.score);
console.log(ranked);
```

```text
[
  { sentence: 'みずをのむ。', score: 6 },
  { sentence: '水を飲む。', score: 14 },
  { sentence: '毎日、水を飲む。', score: 17 }
]
```

## The drawers / 引き出しの中身

Each drawer in a few lines, with its first calls. How each one decides its answers, and every case it refuses, is in [How each drawer works](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html) in the documentation, and every function has a page of its own in the [reference](https://johnmorrisdotca.github.io/hikidashi/docs/).

各引き出しを、基本の呼び出し方とともに短く紹介します。各引き出しの答えの出し方と、答えられないすべての場合については、ドキュメントの[各引き出しの仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html)をご覧ください。[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/)には、すべての関数の個別ページがあります。

### Era years: `/wareki` / 元号の年

```ts
import { eraOnDate, eraYearOf, eraYearsOf, formatEraYearJapanese, parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

parseEraYear("Heisei 3")?.westernYear;                    // 1991
parseEraYear("令和元年")?.westernYear;                     // 2019
eraYearsOf(1989).map((one) => `${one.era.kanji}${one.year}`);   // ["平成1", "昭和64"]: both are right
eraOnDate("1989-01-07");                                  // 昭和64
eraOnDate("1989-01-08");                                  // 平成1
formatEraYearJapanese(eraYearOf(2019)!, { gannen: true }); // "令和元年"
```

| Era / 元号 | Reading / 読み | First day / 初日 | Last day / 最終日 | Years / 年の範囲 |
| --- | --- | --- | --- | --- |
| 明治 Meiji | めいじ | 1868-10-23 | 1912-07-29 | 1 to 45 |
| 大正 Taisho | たいしょう | 1912-07-30 | 1926-12-24 | 1 to 15 |
| 昭和 Showa | しょうわ | 1926-12-25 | 1989-01-07 | 1 to 64 |
| 平成 Heisei | へいせい | 1989-01-08 | 2019-04-30 | 1 to 31 |
| 令和 Reiwa | れいわ | 2019-05-01 | still running<br>いまも続いています | 1 to 99 |

An era changes partway through a Western year, so the years 1912, 1926, 1989 and 2019 each belong to two eras: `eraYearsOf` answers with both, and `eraOnDate` says which one a day is in. A year an era never reached (昭和65), a day that is not on the calendar and anything before 明治 give `null`. More: [era years, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#era-years), and the [`/wareki` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/wareki/index.html).

西暦の年の途中で元号が変わった1912年、1926年、1989年、2019年には、元号が二つあります。`eraYearsOf` は両方を返し、`eraOnDate` はその日付の元号を返します。その元号になかった年（昭和65）、暦にない日付、明治より前には `null` を返します。[元号の年の仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#era-years)と [`/wareki` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/api/wareki/index.html)もご覧ください。

### Kanji numerals: `/numerals` / 漢数字

```ts
import { parseEnglishNumber, parseJapaneseNumber, readJapaneseNumber, writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

parseJapaneseNumber("1億2000万");              // 120000000
parseJapaneseNumber("2万5千");                 // 25000
writeJapaneseNumber(120_000_000);              // "一億二千万"
writeJapaneseNumber(10_000, { formal: true }); // "壱万"
readJapaneseNumber(800);                       // "はっぴゃく"
parseEnglishNumber("5 man");                   // 50000
```

Japanese counts in ten-thousands (万, 億, 兆), which is why 120 million is 一億二千万. The reader takes kanji, digits and any mixture, and refuses what is not a number (万億, 一二三, a bare 万) with `null`; whole numbers from 0 to 9,007,199,254,740,991 only. More: [kanji numerals, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#kanji-numerals), and the [`/numerals` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/numerals/index.html).

日本語では万、億、兆と4桁ずつ区切るので、120,000,000 は一億二千万です。漢数字、数字、または両方を混ぜた表記を読み取れます。数として読めない表記（万億、一二三、万だけの表記）には `null` を返します。対象は 0 から 9,007,199,254,740,991 までの整数です。[漢数字の仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#kanji-numerals)と [`/numerals` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/api/numerals/index.html)もご覧ください。

### Dictionary forms: `/deinflect` / 辞書形

```ts
import { dictionaryForms, wordClassesOf } from "@johnmorrisdotca/hikidashi/deinflect";

dictionaryForms("食べませんでした");
// [{ base: "食べる", wordClass: "ichidan" }, { base: "食ぶ", wordClass: "godan" }, …]
wordClassesOf("行く", ["v5k-s", "vi"]);       // ["godan"], from JMdict's tags
```

A sentence writes 行きます where a dictionary lists 行く. `dictionaryForms` *proposes* every dictionary form a written word could come from, likeliest first, each with the kind of word it would have to be, and your dictionary confirms which is real, through `wordClassesOf`. Not covered: the imperative, keigo verbs, and な adjectives. More: [dictionary forms, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#dictionary-forms), and the [`/deinflect` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/deinflect/index.html).

文では行きますと書くところを、辞書では行くで引きます。`dictionaryForms` は、書かれた語のもとになりうる辞書形を、語の種類とともに可能性の高い順にすべて挙げます。`wordClassesOf` を使って、手元の辞書で実在する語かどうかを確かめます。命令形、敬語の動詞、な形容詞は対象外です。[辞書形の仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#dictionary-forms)と [`/deinflect` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/api/deinflect/index.html)もご覧ください。

### Reading alignment: `/align` / 読みの割り当て

See the [reading alignment drawer](../../README.md#reading-alignment-align--読みの割り当て) for its first calls and behaviour.

読みの割り当ての基本の呼び出し方や動作は、[読みの割り当ての引き出し](../../README.md#reading-alignment-align--読みの割り当て)をご覧ください。

### Pasted text: `/extract` / 貼り付けた文章

```ts
import type { WordClass } from "@johnmorrisdotca/hikidashi/deinflect";
import { extractFromText, wordCandidates } from "@johnmorrisdotca/hikidashi/extract";

const known = new Map<string, WordClass[]>([["先生", []], ["学校", []], ["行く", ["godan"]]]);
extractFromText({ text: "先生と学校へ行きます", known });
// { words: ["先生", "学校", "行く"], kanji: ["先", "生", "学", "校", "行"], stats: { characters: 10, … } }
```

The text is never stored and never trusted for its length: it is cut to `EXTRACT_LIMITS.characters`, and what comes back is the words your dictionary (`known`) recognised, in dictionary form, and single kanji. `wordCandidates` lists what to ask your database, once per paste. More: [pasted text, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#pasted-text), the [how-to](https://johnmorrisdotca.github.io/hikidashi/docs/guides/extract-words-from-a-paste.html), and the [`/extract` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/extract/index.html).

文章は保存せず、長さにかかわらず `EXTRACT_LIMITS.characters` までに切り詰めます。手元の辞書（`known`）で見つかった単語を辞書形で返し、漢字も一字ずつ返します。`wordCandidates` は、貼り付けるたびにデータベースへ一度に問い合わせる候補を一覧にします。[貼り付けた文章を処理する仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#pasted-text)、[使い方](https://johnmorrisdotca.github.io/hikidashi/docs/guides/extract-words-from-a-paste.html)、[`/extract` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/api/extract/index.html)もご覧ください。

### Sentence difficulty: `/difficulty` / 文の難しさ

```ts
import { kanjiCost, sentenceDifficulty } from "@johnmorrisdotca/hikidashi/difficulty";

const costs = new Map([["水", kanjiCost({ grade: 1, frequencyRank: 223 })], ["飲", kanjiCost({ grade: 3, frequencyRank: 969 })]]);
sentenceDifficulty("水を飲む。", costs);   // 14: five characters and three times the hardest kanji's 3
```

The score is a sentence's length plus three times its hardest kanji's cost, so a kana-only sentence sorts first. `kanjiCost` turns a school grade or a frequency rank you hold into a cost from 1 to 20; none is shipped here. More: [sentence difficulty, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#sentence-difficulty), and the [`/difficulty` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/difficulty/index.html).

点数は、文の長さに、いちばん難しい漢字の難しさを3倍した値を足したものです。かなだけの文が先に並びます。`kanjiCost` は、手元の学年や頻度順位を1から20までの難しさに変えます。学年や頻度順位のデータは同梱していません。[文の難しさの仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#sentence-difficulty)と [`/difficulty` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/api/difficulty/index.html)もご覧ください。
