---
title: 引き出しの早見表と使用例
section: explanation
order: 3
description: それぞれの引き出しの基本的な呼び出しと、読みの割り当て、文章からの抽出、文の難しさの使用例です。
---

## 使用例

### 読みを漢字に割り当て、テストを作る

`segmentWord` は、単語とその読みを、学校のかん字テストの書き方と同じように、漢字、かな、送りがなに分けます。`buildKanjiTest` は単語の一覧からテストを作ります。シードが同じなら、同じテストになります。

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

辞書がなければ、日差しの日差のように続いた漢字は分けずにまとめておきます。漢字の読みを調べる関数を `segmentWord` に渡すと、区切りがはっきりしているところで分けます。日本陸軍では、日本は「にほん」をまとめて受け持ち、陸と軍にはそれぞれの読みが付きます。漢字だけの並びには `segmentCompound` を使います。同じ `WordSegment` のオブジェクトを返し、`text` に一字以上の漢字、`reading` にその読みが入ります。全体を分けきれる場合は、送りがなを除いた訓の語幹も使います。一部だけを分ける場合、`segmentWord` が語幹だけの読みを認めるのは、最後の漢字にその送りがなが続くとき（梅雨明けなど）に限ります。KANJIDIC2 の読みを使うと、どちらの関数も明後日（あさって）は分けません。漢字一字ごとの文字列が必要で、分け方が一通りに決まる場合は `shareCompound` を使います。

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

まれに、全体でひとまとまりに読む単語を、漢字の一覧にある読みだけで分けてしまうことがあります。真正面を「まとも」と読むと、真（ま）と正面（とも）に分かれますが、正面を「とも」と読むことはありません。漢字一字ずつの決まりでは、これを義太夫（ぎだゆう）と区別できません。こちらは義（ぎ）と太夫（だゆう）に分けるのが正しい読み方です。そのため、漢字の並びの読みも呼び出し側から教えられます。並びの読みを返す関数（`RunReadings`）を `segmentWord` または `segmentCompound` の最後の引数に渡すと、分けた残りのまとまりを確認できたときだけ、一部を分けます（太夫は「だゆう」）。確認できないまとまりは残りと一緒のままで、全体を分けません。この引数を渡さなければ結果はこれまでと同じで、パッケージに辞書が入らないことも変わりません。まとまりは、その位置での音の変化も含めて問い合わせます。相撲の「すもう」は大相撲の「ずもう」も確認でき、ほかの漢字の前にあるまとまりは小さい「っ」で終わることがあります。送りがなの前の並びは書かれたとおりに問い合わせるので、巫山戯るでは巫山戯を調べ、「ふざけ」という答えになります。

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

### 貼り付けた文章から単語と漢字を取り出す

本の1ページを貼り付けたとします。文章は決まった長さで切り、制御文字を取り除き、呼び出し側が持つ辞書と長いものから順に照らし合わせます。返るのは、辞書形の単語と漢字です。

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

### やさしい例文を先に並べる

文の難しさは、文の長さと、いちばん難しい漢字で決まります。漢字ごとの難しさは、手元の学年や使用頻度から呼び出し側が渡し、パッケージは点数を計算します。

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

## 引き出し

それぞれの引き出しと、基本的な呼び出しです。答えの決め方と受け付けない場合は、ドキュメントの[各引き出しの仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/ja/guides/how-it-works.html)にまとめています。関数ごとのページは[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/)にあります。

### 元号の年：`/wareki`

```ts
import { eraOnDate, eraYearOf, eraYearsOf, formatEraYearJapanese, parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

parseEraYear("Heisei 3")?.westernYear;                    // 1991
parseEraYear("令和元年")?.westernYear;                     // 2019
eraYearsOf(1989).map((one) => `${one.era.kanji}${one.year}`);   // ["平成1", "昭和64"]: both are right
eraOnDate("1989-01-07");                                  // 昭和64
eraOnDate("1989-01-08");                                  // 平成1
formatEraYearJapanese(eraYearOf(2019)!, { gannen: true }); // "令和元年"
```

| 元号 | 読み | 最初の日 | 最後の日 | 年 |
| --- | --- | --- | --- | --- |
| 明治 | めいじ | 1868-10-23 | 1912-07-29 | 1〜45 |
| 大正 | たいしょう | 1912-07-30 | 1926-12-24 | 1〜15 |
| 昭和 | しょうわ | 1926-12-25 | 1989-01-07 | 1〜64 |
| 平成 | へいせい | 1989-01-08 | 2019-04-30 | 1〜31 |
| 令和 | れいわ | 2019-05-01 | 継続中 | 1〜99 |

元号は西暦の年の途中で変わるので、1912年、1926年、1989年、2019年は二つの元号にまたがります。`eraYearsOf` は両方を返し、`eraOnDate` はその日がどちらに入るかを返します。元号にない年（昭和65年）、暦にない日、明治より前は `null` です。詳しくは[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/wareki/index.html)をご覧ください。

### 漢数字：`/numerals`

```ts
import { parseEnglishNumber, parseJapaneseNumber, readJapaneseNumber, writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

parseJapaneseNumber("1億2000万");              // 120000000
parseJapaneseNumber("2万5千");                 // 25000
writeJapaneseNumber(120_000_000);              // "一億二千万"
writeJapaneseNumber(10_000, { formal: true }); // "壱万"
readJapaneseNumber(800);                       // "はっぴゃく"
parseEnglishNumber("5 man");                   // 50000
```

日本語では一万を単位に数える（万、億、兆）ので、120,000,000は一億二千万です。漢字、算用数字、その混ぜ書きを読み取り、数でないもの（万億、一二三、万だけ）には `null` を返します。対象は0から9,007,199,254,740,991までの整数です。詳しくは[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/numerals/index.html)をご覧ください。

### 辞書形：`/deinflect`

```ts
import { dictionaryForms, wordClassesOf } from "@johnmorrisdotca/hikidashi/deinflect";

dictionaryForms("食べませんでした");
// [{ base: "食べる", wordClass: "ichidan" }, { base: "食ぶ", wordClass: "godan" }, …]
wordClassesOf("行く", ["v5k-s", "vi"]);       // ["godan"], from JMdict's tags
```

文の中では「行きます」と書かれ、辞書には「行く」と載っています。`dictionaryForms` は、書かれた単語のもとになりうる辞書形を、可能性の高い順に、語の種類とともに挙げます。どれが実在するかは、`wordClassesOf` を通して手元の辞書で確かめます。命令形、敬語の動詞、な形容詞には対応していません。詳しくは[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/deinflect/index.html)をご覧ください。

### 読みの割り当て：`/align`

基本的な呼び出しと動きは、README の[読みの割り当て](../../../README.md#reading-alignment-align--読みの割り当て)をご覧ください。

### 貼り付けた文章：`/extract`

```ts
import type { WordClass } from "@johnmorrisdotca/hikidashi/deinflect";
import { extractFromText, wordCandidates } from "@johnmorrisdotca/hikidashi/extract";

const known = new Map<string, WordClass[]>([["先生", []], ["学校", []], ["行く", ["godan"]]]);
extractFromText({ text: "先生と学校へ行きます", known });
// { words: ["先生", "学校", "行く"], kanji: ["先", "生", "学", "校", "行"], stats: { characters: 10, … } }
```

文章は保存しません。長さも信用せず、`EXTRACT_LIMITS.characters` で切ります。返るのは、手元の辞書（`known`）にあった単語の辞書形と、漢字一字ずつです。`wordCandidates` はデータベースに問い合わせる候補を挙げるので、貼り付け一回につき問い合わせは一回で済みます。詳しくは[手順](https://johnmorrisdotca.github.io/hikidashi/docs/ja/guides/extract-words-from-a-paste.html)と[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/extract/index.html)をご覧ください。

### 文の難しさ：`/difficulty`

```ts
import { kanjiCost, sentenceDifficulty } from "@johnmorrisdotca/hikidashi/difficulty";

const costs = new Map([["水", kanjiCost({ grade: 1, frequencyRank: 223 })], ["飲", kanjiCost({ grade: 3, frequencyRank: 969 })]]);
sentenceDifficulty("水を飲む。", costs);   // 14: five characters and three times the hardest kanji's 3
```

点数は、文の長さに、いちばん難しい漢字の難しさの三倍を足したものです。そのため、かなだけの文が先に並びます。`kanjiCost` は、手元の学年や使用頻度の順位を1から20の難しさに変えます。表は同梱していません。詳しくは[リファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/difficulty/index.html)をご覧ください。
