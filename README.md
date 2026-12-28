<p align="center"><a href="https://johnmorrisdotca.github.io/hikidashi/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/thumbnail.png" alt="Hikidashi: 引き出し with its reading over each kanji, 一億二千万 in kanji, formal kanji and said aloud, and 2019 as 令和元年 and 平成31年." width="1200"></picture></a></p>

<h1 align="center">Hikidashi <sub>引き出し</sub> — Japanese text tools for JavaScript</h1>

<p align="center"><strong>A drawer of small Japanese text tools for JavaScript and TypeScript.</strong><br>
Era dates (和暦) and kanji numerals both ways, the dictionary forms a conjugated verb or adjective could come from, a word's reading shared out over its kanji (かん字テスト), Japanese words and kanji pulled out of pasted text, and how hard a sentence is to read. Pure functions with no data of their own. No dependencies.</p>

<p align="center"><strong>JavaScript と TypeScript で使える、日本語の小さな道具を入れた引き出しです。</strong><br>
和暦と漢数字の相互変換、活用した動詞や形容詞の辞書形の候補、漢字への読みの割り当て（かん字テスト）、貼り付けた文章からの単語と漢字の抽出、文の難しさの判定ができます。どれも独自のデータを持たない純粋な関数です。依存パッケージはありません。</p>

<p align="center">
  <a href="https://github.com/johnmorrisdotca/hikidashi/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/johnmorrisdotca/hikidashi/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/@johnmorrisdotca/hikidashi"><img alt="npm" src="https://img.shields.io/npm/v/@johnmorrisdotca/hikidashi?color=2f5d4a"></a>
  <a href="./LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-2f5d4a"></a>
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-0-2f5d4a">
  <img alt="TypeScript" src="https://img.shields.io/badge/types-TypeScript-3178c6">
  <a href="https://johnmorrisdotca.github.io/hikidashi/docs/api/main/index.html"><img alt="9.0 kB minified and gzipped" src="https://img.shields.io/badge/min%2Bgzip-9.0%20kB-2f5d4a"></a>
  <a href="https://www.npmjs.com/package/@johnmorrisdotca/hikidashi#provenance"><img alt="Published with npm provenance" src="https://img.shields.io/badge/npm-provenance-2f5d4a"></a>
</p>

<p align="center"><a href="https://johnmorrisdotca.github.io/hikidashi/"><strong>Try the drawers →</strong></a> · <a href="https://johnmorrisdotca.github.io/hikidashi/docs/">Documentation</a> · <a href="https://johnmorrisdotca.github.io/hikidashi/docs/guides/getting-started.html">Getting started</a> · <a href="https://johnmorrisdotca.github.io/hikidashi/api.html">API reference</a></p>

<table align="center">
<tr>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/hero-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/hero-desk-light.webp" alt="The demo on a desk, in English: the header with its language chooser, the Docs and API reference links, five cloth patches and the Help switch, then panels in two columns, each with a box to type in, a row of examples and the answer with the call that made it: Era years showing 令和6年 worked out as 2024, Kanji numerals showing 2万5千 as 25,000 and 二万五千, and under them Dictionary forms and Reading alignment" width="600">
</picture>
<br><em>The demo on a desk: four of the six drawers, each answering the example in its box.</em>
<br><em>パソコンで開いたデモです。六つの引き出しのうち四つを表示し、それぞれの入力欄の例に答えを出しています。</em>
</td>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/hero-phone-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/hero-phone-light.webp" alt="The demo on a phone, in Japanese: the header and its language chooser and patches, then the first panel for era years, 元号の年, with 令和6年 typed in, its examples, and the start of its answer, 西暦 2024 and 和暦 令和6年" width="190">
</picture>
<br><em>On a phone, in Japanese, in the device's light or dark.</em>
<br><em>スマートフォンで日本語表示にしたデモです。明るい表示と暗い表示は端末の設定に合わせます。</em>
</td>
</tr>
</table>

Hikidashi is the handful of Japanese-text helpers a study tool, a worksheet maker or a reading aid ends up writing for itself, taken out and tested once: what year is 平成3年, how is 一億二千万 written in digits, which verb is 食べませんでした, how does たべる divide over 食べる. It is a drawer of them, each small and each its own import, so a page that wants one era converter does not carry the rest. It was taken out of UmaKuma, a Japanese study app by the same author, and it works in [the demo](https://johnmorrisdotca.github.io/hikidashi/) with nothing to install.

平成3年は何年か、一億二千万は数字でどう書くか、食べませんでしたはどの動詞か、たべるという読みは食べるの各部分にどう分かれるか。Hikidashi は、学習ツールやプリント作成ツール、読解支援ツールがそれぞれ実装しがちな、こうした日本語の処理を一か所にまとめて、テストしたものです。小さな道具を一つずつインポートできるので、和暦の変換だけが必要なページで、ほかの道具まで読み込むことはありません。同じ作者の日本語学習アプリ UmaKuma から取り出したもので、何もインストールせずに[デモ](https://johnmorrisdotca.github.io/hikidashi/)で試せます。

## In 30 seconds / 30秒で試す

```sh
npm install @johnmorrisdotca/hikidashi
```

```ts
import { dictionaryForms, parseEraYear, parseJapaneseNumber, segmentWord, writeJapaneseNumber } from "@johnmorrisdotca/hikidashi";

parseEraYear("令和6年")?.westernYear;             // 2024
parseJapaneseNumber("2万5千");                    // 25000
writeJapaneseNumber(120_000_000);                // "一億二千万"
dictionaryForms("食べませんでした")[0];            // { base: "食べる", wordClass: "ichidan" }
segmentWord("形が合う", "かたちがあう");           // 形 かたち · が · 合 あ · う (okurigana)
```

Or take only the drawer you need:

必要な引き出しだけをインポートすることもできます。

```ts
import { eraOnDate } from "@johnmorrisdotca/hikidashi/wareki";

eraOnDate("1989-01-07");   // 昭和64: the next day, 1989-01-08, is 平成1
```

## Who it is for / こんなときに

- **Language-learning tools** that read what a learner pastes in or types, and want 行きます to be 行く and 一億二千万 to be a number.
  **語学学習ツール**で、学習者が貼り付けたり入力したりした文章を読み取り、行きますを行くに、一億二千万を数値に変えたいときに使えます。
- **Teachers' worksheets and test makers**, who need a reading divided over its kanji, the okurigana in brackets, and a test that is the same one for the same seed.
  **授業用のプリントやテストを作るとき**に、漢字に読みを割り当てたり、送りがなを括弧に入れたり、同じシードで同じテストを作ったりできます。
- **Reading aids and forms**, which meet 令和6年 and 昭和64年 and need the Western year, or the era, from a date.
  **読解支援ツールやフォーム**で、令和6年や昭和64年を西暦に変えたり、日付から元号を求めたりできます。
- **Anyone who wants the logic without the data**: every drawer takes your own dictionary, grades and lists as an argument, so there is nothing to keep up to date here.
  **処理だけを使いたいとき**にも使えます。各引き出しには手元の辞書や学年の表、一覧を引数として渡すので、パッケージ側で更新するデータはありません。

## Features / 機能

- **Era years both ways (和暦).** Five modern eras, 明治 to 令和. 令和6年, Heisei 3 and 昭和元年 to a Western year, and a Western year or a day back to its era year, with 元年 read and written, and the years an era changed in answered with both eras.
  **和暦と西暦の相互変換。** 明治から令和まで五つの元号に対応します。令和6年、Heisei 3、昭和元年を西暦に変えたり、西暦の年や日付から和暦を求めたりできます。元年の読み書きに対応し、改元の年は両方の元号を返します。
- **Kanji numerals both ways (漢数字).** 一億二千万, 1億2000万, 2万5千 and 120000000 to a number, and a number back to kanji, to the largest safe integer. Also in the formal 大字 contracts and banknotes use (壱万), read aloud in hiragana with the sound changes (さんびゃく), and English words and romaji (`five hundred`, `5 man`) read too.
  **漢数字の読み書き。** 一億二千万、1億2000万、2万5千、120000000 を数値に変え、数値を漢数字に戻せます。安全に扱える最大の整数まで対応します。契約書や紙幣に使う大字（壱万）でも書けます。さんびゃくのような音の変化も含めて、ひらがなで読み方を出したり、英語やローマ字（`five hundred`、`5 man`）で書いた数を読み取ったりできます。
- **Dictionary forms (活用).** From a conjugated form to every dictionary form it could come from, with the kind of word it would have to be: godan and ichidan verbs, i-adjectives, する and 来る, in the polite, negative, past, te, conditional, volitional, passive, causative and potential forms and chains of them.
  **辞書形（活用）。** 活用した形から、もとになりうる辞書形を語の種類とともにすべて返します。五段動詞、一段動詞、い形容詞、する動詞、来る動詞の丁寧形、否定形、過去形、て形、条件形、意向形、受け身形、使役形、可能形と、それらを組み合わせた形に対応します。
- **Reading alignment (読みの割り当て).** A word and its reading cut into kanji, kana and okurigana, each kanji with its share of the reading, and a seeded かん字テスト of writing and reading questions built from a list.
  **読みの割り当て。** 単語とその読みを漢字、かな、送りがなに分け、漢字ごとに読みを割り当てます。単語の一覧とシードから、書き取りと読みの問題があるかん字テストも作れます。
- **Pasted-text extraction (抽出).** The words your dictionary knows, in dictionary form and longest match first, and every kanji, from text of any length, with a cap on what it will read and every control character dropped.
  **貼り付けた文章からの抽出。** 長さを問わず文章を受け取り、上限まで読みます。すべての制御文字を取り除き、辞書にある単語を長い一致から探して辞書形で返し、漢字もすべて取り出します。
- **Sentence difficulty (難しさ).** A score from a sentence's length and its hardest kanji, from the school grades or frequency ranks you hold, so the easiest example sentence can lead.
  **文の難しさ。** 文の長さと、手元の学年や頻度順位のデータでいちばん難しい漢字をもとに点数を出します。やさしい例文を先に並べるのに使えます。
- **No data and no dependencies.** No dictionary, no word list, no grade table and no network request. Every function is pure and returns new values.
  **データも依存パッケージもありません。** 辞書、単語の一覧、学年の表は持たず、ネットワークにも接続しません。どの関数も純粋で、新しい値を返します。
- **English and Japanese demo**, with a Help switch that explains each option.
  **デモは英語と日本語に対応します。** ヘルプをオンにすると、各項目の説明が表示されます。

### What's in it / デモで見られるもの

Each picture is the real drawer, a panel of [the demo](https://johnmorrisdotca.github.io/hikidashi/) taken with `pnpm screenshots:readme`, in light and dark. The panel shows the answer and, under it, the call that made it.

どの画像も、[デモ](https://johnmorrisdotca.github.io/hikidashi/)の実際の引き出しを `pnpm screenshots:readme` で撮ったもので、明るい表示と暗い表示があります。パネルには答えが表示され、その下に答えを出した呼び出しが表示されます。

<table>
<tr>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/wareki-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/wareki-desk-light.webp" alt="The Era years panel of the demo on a desk: the title Era years with its import /wareki, a box holding 令和6年, a row of examples, and the answer: Western year 2024, era year 令和6年 and Reiwa 6, the reading れいわ, the era began 2019-05-01 and is still running, with the call parseEraYear(&quot;令和6年&quot;) // 2024 under it" width="400">
</picture>
<br><em><strong>Era years.</strong> 令和6年 is 2024, and the panel says when the era began and that it is still running.</em>
<br><em><strong>元号の年。</strong> 令和6年は2024年です。元号が始まった日と、いまも続いていることを表示します。</em>
</td>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/numerals-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/numerals-desk-light.webp" alt="The Kanji numerals panel of the demo on a desk: a box holding 2万5千, a row of examples, and the answer: value 25,000, kanji 二万五千, formal 弐万五千 and said as にまんごせん, with the call parseJapaneseNumber(&quot;2万5千&quot;) // 25000 under it" width="400">
</picture>
<br><em><strong>Kanji numerals.</strong> 2万5千 is 25,000, written in kanji, in the formal characters, and said aloud.</em>
<br><em><strong>漢数字。</strong> 2万5千は25,000です。漢数字、大字、読み方も表示します。</em>
</td>
</tr>
<tr>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/deinflect-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/deinflect-desk-light.webp" alt="The Dictionary forms panel of the demo on a desk: a box holding 行きました, a row of examples, and the list of dictionary forms it could come from, each with the kind of word it would have to be: 行く godan verb, 行きる ichidan verb, 行きます godan verb, 行きまする suru verb and 行きまし ichidan verb, with the call dictionaryForms(&quot;行きました&quot;) under it" width="400">
</picture>
<br><em><strong>Dictionary forms.</strong> Every form 行きました could come from, likeliest first; your own dictionary says which is real.</em>
<br><em><strong>辞書形。</strong> 行きましたのもとになりうる形を、可能性の高い順にすべて表示します。実在する語かどうかは手元の辞書で確かめます。</em>
</td>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/align-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/align-desk-light.webp" alt="The Reading alignment panel of the demo on a desk: boxes holding the word 食べる and its reading たべる, a row of examples, and the word cut into two cards, 食 with the reading た marked kanji and べる with the reading べる marked okurigana, with the call segmentWord(&quot;食べる&quot;, &quot;たべる&quot;) under it" width="400">
</picture>
<br><em><strong>Reading alignment.</strong> 食べる read たべる: 食 takes た and べる is the okurigana.</em>
<br><em><strong>読みの割り当て。</strong> 食べるの読みはたべるで、食の読みがた、送りがながべるです。</em>
</td>
</tr>
<tr>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/extract-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/extract-desk-light.webp" alt="The Pasted text panel of the demo on a desk: a text box with two Japanese sentences, a row of examples, the words found (先生, 学校, 行く, 毎日, 日本語, 勉強する) and the eleven different kanji found, the counts 25 characters, 6 words, 11 kanji, and the call extractFromText({ text, known }) under it" width="400">
</picture>
<br><em><strong>Pasted text.</strong> The words the demo's small dictionary knows, in dictionary form, and every kanji.</em>
<br><em><strong>貼り付けた文章。</strong> デモの小さな辞書にある単語を辞書形で、漢字はすべて取り出します。</em>
</td>
<td align="center" valign="top" width="50%">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/difficulty-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/hikidashi/main/docs/images/difficulty-desk-light.webp" alt="The Sentence difficulty panel of the demo on a desk: a box holding 水を飲む。, a row of example sentences, and the answer: score 14, length 5, hardest kanji 飲 (cost 3) and the kanji 水 with 1 and 飲 with 3, with the call sentenceDifficulty(&quot;水を飲む。&quot;, costs) under it" width="400">
</picture>
<br><em><strong>Sentence difficulty.</strong> Five characters plus three times the hardest kanji's cost of 3 makes 14.</em>
<br><em><strong>文の難しさ。</strong> 5文字に、いちばん難しい漢字の点数3の3倍を足すと、14になります。</em>
</td>
</tr>
</table>

## Use it in your project / プロジェクトで使う

A script tag, an iframe, Vite, React, Vue, TypeScript and Node, each as a tested example to copy: [Use it in your project](docs/guides/use-in-your-project.md).

script タグ、iframe、Vite、React、Vue、TypeScript、Node の使い方は、テスト済みで、そのままコピーして使える例で紹介しています：[自分のプロジェクトで使う](docs/guides/ja/use-in-your-project.md)。

### Install / インストール

```sh
npm install @johnmorrisdotca/hikidashi
# or: pnpm add @johnmorrisdotca/hikidashi
# or: yarn add @johnmorrisdotca/hikidashi
```

It is ES modules only, with its types included (the only module with side effects is `element/define`), and needs Node 22 or later outside a browser (on Node 22.12 or later it loads by `require` too). A page with no bundler imports a drawer from a CDN (`@1` is the major version).

ES モジュール専用で、型定義を同梱しています（副作用があるモジュールは `element/define` だけです）。ブラウザー以外では Node 22 以降が必要です（Node 22.12 以降では `require` でも読み込めます）。バンドラーを使わないページでは、CDN から引き出しをインポートします（`@1` はメジャーバージョンです）。

### Install under another name / 別の名前でインストールする

The package's name is Japanese. With an npm alias, your imports can use a plain English name:

パッケージ名は日本語です。npm の別名を使えば、分かりやすい英語の名前でインポートできます。

```sh
npm install japanese-text@npm:@johnmorrisdotca/hikidashi
```

### In a framework / フレームワークで使う

The drawers are plain functions, so a framework needs no adapter: call one where you would compute a value. Each of these is an era-year box that answers as you type.

引き出しはふつうの関数なので、フレームワーク用のアダプターは要りません。値を計算する場所でそのまま呼び出せます。どの例も、元号の年を入力するとその場で答えが出る入力欄です。

#### React

```jsx
import { useState } from "react";
import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

export function EraYear() {
  const [text, setText] = useState("令和6年");
  const year = parseEraYear(text);
  return (
    <label>
      年 <input value={text} lang="ja" onChange={(event) => setText(event.target.value)} />
      <output>{year ? `西暦${year.westernYear}年` : "元号の年を入力してください"}</output>
    </label>
  );
}
```

#### Vue

```vue
<script setup>
import { computed, ref } from "vue";
import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

const text = ref("令和6年");
const year = computed(() => parseEraYear(text.value));
</script>

<template>
  <label>年 <input v-model="text" lang="ja" /></label>
  <output>{{ year ? `西暦${year.westernYear}年` : "元号の年を入力してください" }}</output>
</template>
```

#### Svelte

```svelte
<script>
  import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

  let text = "令和6年";
  $: year = parseEraYear(text);
</script>

<label>年 <input bind:value={text} lang="ja" /></label>
<output>{year ? `西暦${year.westernYear}年` : "元号の年を入力してください"}</output>
```

### Embed builder / 埋め込みビルダー

[Build a Japanese text embed](https://johnmorrisdotca.github.io/hikidashi/builder.html), preview furigana, an era year or numerals, and copy element, iframe, module, React 19, Vue, Svelte, Angular, HTML or URL code. Choices stay in the URL; embeds read no storage.

[日本語テキストの埋め込みを作成](https://johnmorrisdotca.github.io/hikidashi/builder.html)して、ふりがな、元号の年、漢数字をプレビューし、カスタム要素、iframe、モジュール、React 19、Vue、Svelte、Angular、HTML、URL の形式でコードをコピーできます。設定は URL に残り、埋め込みはストレージを読み取りません。

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/element-define.js"></script>
<hikidashi-furigana text="食べる" reading="たべる" size="small"></hikidashi-furigana>
<hikidashi-era value="2019-05-01" size="small"></hikidashi-era>
<hikidashi-numerals value="12345" size="small"></hikidashi-numerals>
```

In Svelte, register the tags in the browser.

Svelte ではブラウザーでタグを登録します。

```svelte
<script>
  import { onMount } from "svelte";
  onMount(() => { void import("@johnmorrisdotca/hikidashi/element/define"); });
</script>
<hikidashi-furigana text="食べる" reading="たべる" size="small"></hikidashi-furigana>
```

Every attribute is reflected as a property; `result` keeps the structured conversion result. `options` accepts host callbacks. Public events and frames send status metadata only; full results stay local. `size` is small (320px), medium (480px) or large (640px), with optional pixel `width`, auto/light/dark `theme` and a spoken `label`. See [the embed guide](docs/embeds.md).

すべての属性がプロパティにも反映され、`result` に構造化された変換結果が入ります。`options` には埋め込み先のコールバックを渡せます。公開イベントやフレームが送るのは状態のメタデータだけで、結果全体はその場に残ります。`size` は small（320px）、medium（480px）、large（640px）から選べます。ピクセル単位の `width`、auto、light、dark を選ぶ `theme`、読み上げ用の `label` も指定できます。[埋め込みガイド](docs/guides/ja/embed-text-tools.md)をご覧ください。

## Examples / 使用例

Each example is a whole recipe: copy it and it works. They are run in CI against the built package (`pnpm test:readme`), so none of them is a guess, and the output shown is what they print.

どの例も一通りそろっているので、そのままコピーして動かせます。CI ではビルド済みのパッケージに対して実行しており（`pnpm test:readme`）、どの例も推測で書いたものではありません。掲載しているのは実際の出力です。

### Era years, both ways / 和暦と西暦の相互変換

An era changes partway through a Western year, so a year may belong to two eras, and a day to one. A year an era never had is `null`, never a guess.

西暦の年の途中で改元されると、その年には元号が二つあり、日付が決まっていれば一つに定まります。その元号になかった年には、推測せずに `null` を返します。

```ts
import { eraOnDate, eraYearOf, eraYearsOf, formatEraYearJapanese, parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

console.log(parseEraYear("Heisei 3")?.westernYear, parseEraYear("令和元年")?.westernYear, parseEraYear("昭和65年"));
console.log(eraYearsOf(1989).map((one) => `${one.era.kanji}${one.year}`));
console.log(eraOnDate("1989-01-07")?.era.kanji, eraOnDate("1989-01-08")?.era.kanji);
console.log(formatEraYearJapanese(eraYearOf(2019)!, { gannen: true }));
```

```text
1991 2019 null
[ '平成1', '昭和64' ]
昭和 平成
令和元年
```

### Kanji numerals, both ways / 漢数字の読み書き

A number written in kanji, in digits or in a mixture becomes a number, and a number becomes kanji, in the formal characters a contract uses, and in the reading aloud with its sound changes.

漢数字、数字、または両方を混ぜて書いた数を数値に変換できます。数値からは、普通の漢数字、契約書に使う大字、音の変化を含めた読み方を出せます。

```ts
import { parseEnglishNumber, parseJapaneseNumber, readJapaneseNumber, writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

console.log(parseJapaneseNumber("1億2000万"), parseJapaneseNumber("2万5千"), parseJapaneseNumber("一二三"));
console.log(writeJapaneseNumber(120_000_000), writeJapaneseNumber(10_000, { formal: true }));
console.log(readJapaneseNumber(300), readJapaneseNumber(800), parseEnglishNumber("5 man"));
```

```text
120000000 25000 null
一億二千万 壱万
さんびゃく はっぴゃく 50000
```

### Which verb is this? / 動詞の辞書形を探す

A sentence writes 食べませんでした where a dictionary lists 食べる. `dictionaryForms` proposes every dictionary form it could come from, and the caller keeps only the ones its own dictionary confirms, with `wordClassesOf` to compare the kind of word.

文では食べませんでしたと書くところを、辞書では食べるで引きます。`dictionaryForms` はもとになりうる辞書形をすべて挙げます。呼び出し側は `wordClassesOf` で語の種類を照らし合わせ、手元の辞書で確かめられた候補だけを残します。

```ts
import { dictionaryForms, wordClassesOf } from "@johnmorrisdotca/hikidashi/deinflect";

const proposals = dictionaryForms("食べませんでした");
console.log(proposals.slice(0, 2));

// Your own dictionary says what each word is: here, JMdict's tags for 食べる.
const confirmed = proposals.filter((proposal) => wordClassesOf("食べる", ["v1", "vt"]).includes(proposal.wordClass) && proposal.base === "食べる");
console.log(confirmed);
```

```text
[
  { base: '食べる', wordClass: 'ichidan' },
  { base: '食ぶ', wordClass: 'godan' }
]
[ { base: '食べる', wordClass: 'ichidan' } ]
```

## The drawers / 引き出しの中身

See [Drawer reference and recipes](docs/guides/drawer-recipes.md) for the first calls for each drawer, the modern era table, and recipes for reading alignment, text extraction and sentence difficulty.

[引き出しのリファレンスと使用例](docs/guides/ja/drawer-recipes.md)に、各引き出しの基本的な呼び出し方、明治以降の元号の表、読みの割り当て、文章からの抽出、文の難しさの使用例をまとめています。

### Reading alignment: `/align` / 読みの割り当て

```ts
import { buildKanjiTest, segmentWord, shareCompound } from "@johnmorrisdotca/hikidashi/align";

segmentWord("形が合う", "かたちがあう");
// [{ text: "形", kind: "kanji", reading: "かたち" }, { text: "が", kind: "kana", reading: "が" },
//  { text: "合", kind: "kanji", reading: "あ" }, { text: "う", kind: "okurigana", reading: "う" }]
const words = [{ word: "食べる", reading: "たべる" }, { word: "水", reading: "みず" }];
buildKanjiTest(words, { seed: 7, count: 12 });   // { writing: [...], reading: [...] }, the same test for the same seed
shareCompound("日差", "ひざ", (kanji) => ({ 日: ["ひ"], 差: ["ざ"] })[kanji]);   // ["ひ", "ざ"]; the dictionary is passed in
```

The kana in a word are anchors in its reading. For 形が合う read かたちがあう, the anchors が and う leave 形 (かたち) and 合 (あ). `segmentWord` is `null` when the reading does not fit, so a test leaves the word out. `buildKanjiTest` makes a seeded test from a list. With a dictionary, `segmentWord` divides each run of kanji and keeps any shared reading together. `shareCompound` returns the individual readings when the whole compound can be split exactly one way. See [reading alignment, explained](https://johnmorrisdotca.github.io/hikidashi/docs/guides/how-it-works.html#reading-alignment) and the [`/align` reference](https://johnmorrisdotca.github.io/hikidashi/docs/api/align/index.html).

単語にあるかなを、読みの区切りの目印にします。形が合うの読みがかたちがあうなら、「が」と「う」を目印にして、形にかたち、合にあを割り当てます。単語に読みが合わないと `segmentWord` は `null` を返すので、その単語はテストから除かれます。`buildKanjiTest` は一覧からシードを使ってテストを作ります。辞書があれば、`segmentWord` は漢字の並びを分け、複数の漢字にまたがる読みは一つにまとめます。全体を一字ずつに分ける方法が一通りに決まれば、`shareCompound` が一字ずつの読みを返します。[読みの割り当ての仕組み](https://johnmorrisdotca.github.io/hikidashi/docs/ja/guides/how-it-works.html#読みの割り当て)と [`/align` のリファレンス](https://johnmorrisdotca.github.io/hikidashi/docs/ja/api/align/index.html)をご覧ください。

## Guides / ガイド

| Guide / ガイド | What it covers / 内容 |
| --- | --- |
| [Getting started](docs/guides/getting-started.md) / [はじめに](docs/guides/ja/getting-started.md) | Install and try all six drawers.<br>インストールして六つの引き出しを試します。 |
| [Using Hikidashi](docs/guides/using-hikidashi.md) / [Hikidashi の使い方](docs/guides/ja/using-hikidashi.md) | Install aliases, browser and framework examples, and project details.<br>別名でのインストール、ブラウザーやフレームワークでの例、プロジェクトの詳細です。 |
| [Read era years](docs/guides/read-era-years.md) / [元号の年を読む](docs/guides/ja/read-era-years.md) | Read dates on a form and store the Western year.<br>フォームの日付を読み取り、西暦の年を保存します。 |
| [Write numbers in kanji](docs/guides/write-numbers-in-kanji.md) / [漢数字を書く](docs/guides/ja/write-numbers-in-kanji.md) | Write amounts in kanji, in formal characters and as they are read.<br>金額を漢数字や大字、読み方で表します。 |
| [Make a kanji test](docs/guides/make-a-kanji-test.md) / [かん字テストを作る](docs/guides/ja/make-a-kanji-test.md) | Build writing and reading questions from a list.<br>一覧から書き取りと読みの問題を作ります。 |
| [Extract words](docs/guides/extract-words-from-a-paste.md) / [単語を取り出す](docs/guides/ja/extract-words-from-a-paste.md) | Match words in pasted text against your own dictionary.<br>貼り付けた文章の単語を手元の辞書と照らし合わせます。 |
| [Sort by difficulty](docs/guides/sort-sentences-by-difficulty.md) / [文の難しさ順に並べる](docs/guides/ja/sort-sentences-by-difficulty.md) | Score example sentences using your own kanji data.<br>手元の漢字のデータで例文に点数を付けます。 |
| [Embed text tools](docs/guides/embed-text-tools.md) / [テキストツールを埋め込む](docs/guides/ja/embed-text-tools.md) | Add furigana, era years or numerals with an element or iframe.<br>カスタム要素や iframe でふりがな、元号の年、漢数字を追加します。 |
| [How each drawer works](docs/guides/how-it-works.md) / [各引き出しの仕組み](docs/guides/ja/how-it-works.md) | See how each drawer answers and when it cannot.<br>各引き出しの答えの出し方と、答えられない場合が分かります。 |
| [Drawer reference and recipes](docs/guides/drawer-recipes.md) / [引き出しのリファレンスと使用例](docs/guides/ja/drawer-recipes.md) | First calls, the era table and longer recipes.<br>基本の呼び出し方、元号の表、詳しい使用例です。 |
| [Design](docs/guides/design.md) / [設計](docs/guides/ja/design.md) | Why the drawers use pure functions and data you supply.<br>純粋な関数を使い、データを受け取る設計にした理由です。 |
| [Troubleshooting](docs/guides/troubleshooting.md) / [トラブルシューティング](docs/guides/ja/troubleshooting.md) | Missing results and setup problems.<br>答えが出ないときやセットアップ時の問題を扱います。 |
| [Upgrading](docs/guides/upgrading.md) / [アップグレード](docs/guides/ja/upgrading.md) | Changes between versions and differences from other libraries.<br>バージョン間の変更点やほかのライブラリーとの違いを紹介します。 |

## Python / Python版

The same tools for Python 3.10 and later, with no dependencies and the same answers. See [python/README.md](python/README.md) and the [Python guide](docs/guides/python.md).

同じ機能を Python 3.10 以降でも使えます。ほかのパッケージは不要で、結果も同じです。[python/README.md](python/README.md) と [Python のガイド](docs/guides/ja/python.md)をご覧ください。

```sh
pip install hikidashi
```

```text
import hikidashi as h

print(h.parse_era_year("令和6年").western_year)  # 2024
```

## API / API リファレンス

The [documentation](https://johnmorrisdotca.github.io/hikidashi/docs/) has a page for every export of every entry point: its signature, its parameters, what it returns and what `null` means, and examples that are run when the site is built, with what they print. It is made from the source and its doc comments by `pnpm docs:site`, so it cannot fall behind the code, and it is searchable. The one-page [API reference](https://johnmorrisdotca.github.io/hikidashi/api.html) lists every export and links to its page.

[ドキュメント](https://johnmorrisdotca.github.io/hikidashi/docs/)には、各エントリーポイントのすべてのエクスポートに個別のページがあります。シグネチャ、引数、戻り値、`null` の意味に加え、サイトのビルド時に実行する例とその出力を載せています。`pnpm docs:site` でソースとドキュメントコメントから作るので、コードとずれず、検索もできます。1ページにまとまった [API リファレンス](https://johnmorrisdotca.github.io/hikidashi/api.html)には、すべてのエクスポートと個別ページへのリンクがあります。

| Entry / エントリーポイント | Exports / エクスポート |
| --- | --- |
| `@johnmorrisdotca/hikidashi/wareki` | `JAPANESE_ERAS`, `parseEraYear`, `westernYearFor`, `eraYearsOf`, `eraYearOf`, `eraOnDate`, `formatEraYearJapanese`, `formatEraYearRomaji`, and the types `JapaneseEra` and `EraYear`<br>末尾の2つは型です。 |
| `@johnmorrisdotca/hikidashi/numerals` | `parseJapaneseNumber`, `writeJapaneseNumber`, `readJapaneseNumber`, `parseEnglishNumber`, `LARGEST_JAPANESE_NUMBER` |
| `@johnmorrisdotca/hikidashi/deinflect` | `dictionaryForms`, `wordClassesOf`, `followsAsVerbStem`, `WORD_CLASSES`, `LONGEST_ENDING`, and the types `WordClass` and `Deinflection`<br>末尾の2つは型です。 |
| `@johnmorrisdotca/hikidashi/align` | `segmentWord`, `segmentCompound`, `shareCompound`, `kanjiAsWord`, `buildKanjiTest`, `katakanaToHiragana`, `hiraganaToKatakana`, `SEGMENT_KINDS`, `ALIGN_LIMITS`, and the types `WordSegment`, `ReadWord`, `KanjiTest`, `KanjiTestQuestion`, `KanjiReadings` and `RunReadings`<br>末尾の6つは型です。 |
| `@johnmorrisdotca/hikidashi/extract` | `extractFromText`, `wordCandidates`, `sanitizePastedText`, `EXTRACT_LIMITS`, and the types `KnownWords`, `ExtractInput` and `ExtractResult`<br>末尾の3つは型です。 |
| `@johnmorrisdotca/hikidashi/difficulty` | `kanjiCost`, `kanjiIn`, `sentenceDifficulty`, `UNKNOWN_KANJI_COST`, and the type `KanjiDifficultySource`<br>末尾は型です。 |
| `@johnmorrisdotca/hikidashi/element` | `HikidashiFurigana`, `HikidashiEra`, `HikidashiNumerals`, `defineFurigana`, `defineEra`, `defineNumerals`, `HIKIDASHI_EMBED_OPTION_KEYS`, and the types `HikidashiResult`, `HikidashiElementOptions`<br>末尾の2つは型です。 |
| `@johnmorrisdotca/hikidashi/element/define` | Registers the three default tags and reexports the element entry<br>既定の三つのタグを登録し、カスタム要素のエントリーポイントを再エクスポートします。 |
| `@johnmorrisdotca/hikidashi` | all of the above, from one import<br>上記すべてを一つのインポートで読み込めます。 |

Every function is pure: it returns new values and never changes what it was given. Anything that is not text where text is expected is refused, not thrown at.

どの関数も純粋で、新しい値を返し、受け取った値を変更しません。文字列が必要なところに別の値を渡すと、その値は受け付けず、例外も投げません。

## Theming / 見た目の変更

See [Theming](docs/guides/using-hikidashi.md#theming) for how the demo supplies its own styles.

デモがどのようにスタイルを付けているかは、[見た目の変更](docs/guides/ja/using-hikidashi.md#見た目の変更)をご覧ください。

## Limits / 上限と範囲

All of these are held by tests, and the ones with a name are exported.

どの上限や範囲もテストで確認しており、名前があるものはエクスポートしています。

| Limit / 上限や範囲の対象 | Value / 値 | Where / 該当箇所 |
| --- | --- | --- |
| Eras<br>元号 | the five modern eras, 明治 (1868) to 令和; nothing before<br>明治（1868年）から令和までの五つの元号です。それより前は対象外です。 | `JAPANESE_ERAS` |
| Years of the era still running<br>いまも続いている元号の年 | 1 to 99 | `eraYearsOf`, `westernYearFor` |
| Numbers<br>数値 | whole numbers from 0 to 9,007,199,254,740,991<br>0 から 9,007,199,254,740,991 までの整数です。 | `LARGEST_JAPANESE_NUMBER` |
| Kanji digits side by side<br>並んだ漢数字 | read place by place when four or more, or with a 〇 (一九八九, 二〇二六); two or three are not, as 二三日 is "two or three days" and 一二三 can be a name<br>四字以上並ぶか「〇」を含むときは、一字ずつ読みます（一九八九、二〇二六）。「〇」のない二、三字は読みません。「二三日」は「2、3日」の意味で、「一二三」は名前のこともあるからです。 | `parseJapaneseNumber` |
| A pasted text<br>貼り付けた文章 | read to 20,000 characters, then cut, and `stats.truncated` says so<br>20,000文字まで読み、それを超えると切り詰めて `stats.truncated` で知らせます。 | `EXTRACT_LIMITS.characters` |
| The longest word matched<br>照合する最長の単語 | 8 characters, and the ending a sentence can put on it<br>8文字に、文の中で付く語尾を加えた長さです。 | `EXTRACT_LIMITS.wordLength`, `LONGEST_ENDING` |
| Candidates asked of a dictionary<br>辞書に問い合わせる候補 | 4,000 | `EXTRACT_LIMITS.candidates` |
| A word to align<br>読みを割り当てる単語 | 64 characters; its reading 256<br>単語は64文字、読みは256文字です。 | `ALIGN_LIMITS` |
| A conjugation chain<br>活用語尾の連なり | 8 endings deep<br>語尾を8つまでさかのぼります。 | `dictionaryForms` |

The matching is bounded, not exponential: a word of repeated kana that no reading fits is refused in no time, and a paste of the longest length is read in a moment.

照合にかかる処理量には上限があり、指数的には増えません。同じかなが繰り返され、どの読みも合わない単語はすぐに除かれ、上限いっぱいに貼り付けた文章もすぐに読み取れます。

## Accessibility / アクセシビリティ

See [Accessibility](docs/guides/using-hikidashi.md#accessibility) for screen reader and keyboard behaviour in the demo.

デモの読み上げやキーボードでの操作については、[アクセシビリティ](docs/guides/ja/using-hikidashi.md#アクセシビリティ)をご覧ください。

## Browser and runtime support / 対応ブラウザーと実行環境

See [Browser and runtime support](docs/guides/using-hikidashi.md#browser-and-runtime-support) for supported versions and the demo test environments.

対応するバージョンやデモのテスト環境は、[対応ブラウザーと実行環境](docs/guides/ja/using-hikidashi.md#対応ブラウザーと実行環境)をご覧ください。

## Languages / 対応言語

The functions answer in kanji, kana and numbers, so they have no words of their own to translate. The elements' one message, shown and sent when an input cannot be read, comes in English, Japanese and French, chosen by `lang` on the element or the page's `lang`. The [documentation](https://johnmorrisdotca.github.io/hikidashi/docs/) is in English and [Japanese](https://johnmorrisdotca.github.io/hikidashi/docs/ja/index.html): every guide in both, and the reference's descriptions and examples in English under Japanese headings. The demo is in English and Japanese, chosen by its own chooser, taking the browser's language on a first visit. **Japanese: included; not yet reviewed by a native reader. Corrections welcome.** Every line of the demo is listed beside its English in [docs/strings-ja.md](./docs/strings-ja.md), and there is an [issue template](https://github.com/johnmorrisdotca/hikidashi/issues/new?template=fix-a-translation.md) for fixing one.

関数が返すのは漢字、かな、数値なので、翻訳する文言はありません。カスタム要素が入力を読めなかったときに表示して送るメッセージは一つで、要素またはページの `lang` に応じて英語、日本語、フランス語に切り替わります。[ドキュメント](https://johnmorrisdotca.github.io/hikidashi/docs/)は英語と[日本語](https://johnmorrisdotca.github.io/hikidashi/docs/ja/index.html)で読めます。すべてのガイドは両言語に対応し、リファレンスは見出しが日本語で、説明と例は英語です。デモは英語と日本語を選べます。初回はブラウザーの言語に合わせます。**日本語版があります。母語話者による確認はまだです。修正を歓迎します。** デモのすべての文言は [docs/strings-ja.md](./docs/strings-ja.md) に英語と並べてあり、修正を提案できる [Issue のテンプレート](https://github.com/johnmorrisdotca/hikidashi/issues/new?template=fix-a-translation.md)もあります。

## Roadmap / 今後の予定

See the [Roadmap](docs/guides/using-hikidashi.md#roadmap) for proposed features and what the package leaves to its callers.

これから追加したい機能と、呼び出し側に任せることは、[今後の予定](docs/guides/ja/using-hikidashi.md#今後の予定)をご覧ください。

## Architecture / 構成

See [Architecture](docs/guides/using-hikidashi.md#architecture) for the module layout, source files and tests.

モジュールの構成、ソースファイル、テストは[構成](docs/guides/ja/using-hikidashi.md#構成)をご覧ください。

<a name="the-name"></a>

## The name / 名前について

*Hikidashi* (引き出し) is Japanese for a "drawer": the sliding box in a desk or a chest. It is the noun of the verb 引き出す (*hikidasu*), "to pull out", and the same word means a withdrawal from a bank. 引き出しが多い (*hikidashi ga ōi*), "to have many drawers", is the compliment for somebody with a deep store of knowledge, experience and things to say, all within reach to draw on. This package is that: a drawer of small tools, each one pulled out when wanted. ([Wiktionary: 引き出し](https://en.wiktionary.org/wiki/引き出し), which gives "drawer" and "withdrawal"; the idiom is explained by Japanese writers such as [ダイヤモンド・オンライン](https://diamond.jp/articles/-/318222), for whom it is a person's stock of experience they can bring out in conversation.)

*Hikidashi*（引き出し）は、机やたんすから手前に引いて開ける箱のことです。動詞の「引き出す」（*hikidasu*）に由来する名詞で、銀行からお金を引き出すことも指します。「引き出しが多い」（*hikidashi ga ōi*）は、知識や経験、話題が豊富で、必要なときに取り出せる人をほめる言い方です。このパッケージも同じで、小さな道具をしまっておき、必要なものを一つずつ取り出します。（[Wiktionary: 引き出し](https://en.wiktionary.org/wiki/引き出し)には「たんすの引き出し」と「預金の引き出し」の意味が載っています。[ダイヤモンド・オンライン](https://diamond.jp/articles/-/318222)などでは、この言い回しを、会話で取り出せる経験の蓄えとして説明しています。）

It is a supplement to a larger product, not the product, which is why it is named for a drawer.

より大きな製品を補うもので、製品そのものではないので、「引き出し」と名付けました。

## Where it comes from, and where it is used / 成り立ちと利用例

Hikidashi was built for UmaKuma, a Japanese study app by the same author, and its functions are the ones that app had written, tested and kept for itself: era years for dates on a form, kanji numerals for amounts in a headline, dictionary forms so that a pasted sentence gives 行く and not 行き, a reading shared out over its kanji for a worksheet, and the cost of a sentence so the easiest example comes first. They were pure, so they came out whole.

Hikidashi は、同じ作者の日本語学習アプリ UmaKuma のために作られました。関数はもともと、そのアプリ向けに書いてテストしたものです。フォームの日付に使う元号の年、見出しの金額に使う漢数字、貼り付けた文章から行きではなく行くを得るための辞書形、プリント用の読みの割り当て、やさしい例文を先に並べるための点数がそろっています。どれも純粋な関数だったので、そのまま取り出せました。

### Used by / 使っているプロジェクト

- UmaKuma, a Japanese study app by the same author.
  UmaKuma は同じ作者の日本語学習アプリです。

Using Hikidashi in something? Open an *Add my project* issue and we will add you.

Hikidashi を使っているプロジェクトがあれば、*Add my project* の Issue を作成してください。一覧に追加します。

### The family / 関連パッケージ

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Hikidashi is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Hikidashi は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Hikidashi.** All the demos share one header and footer and link to each other.

**このパッケージは Hikidashi です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

See [Development](docs/guides/using-hikidashi.md#development) for the commands, coverage floors, screenshots and documentation.

コマンド、カバレッジの下限、スクリーンショット、ドキュメントについては、[開発](docs/guides/ja/using-hikidashi.md#開発)をご覧ください。

## Contributing / コントリビュート

See [CONTRIBUTING.md](./CONTRIBUTING.md). The commands are under [Development](docs/guides/using-hikidashi.md#development).

[CONTRIBUTING.md](./CONTRIBUTING.md) をご覧ください。コマンドは[開発](docs/guides/ja/using-hikidashi.md#開発)にあります。

Please follow the [code of conduct](./CODE_OF_CONDUCT.md). Text that makes a function run for a very long time is for the [security policy](./SECURITY.md), not a public issue.

[行動規範](./CODE_OF_CONDUCT.md)を守ってください。関数の実行に非常に時間がかかる入力は、公開 Issue ではなく[セキュリティポリシー](./SECURITY.md)に沿って報告してください。

## Changes / 変更履歴

See [CHANGELOG.md](./CHANGELOG.md). Since 1.1.2, the element's error shows in Japanese on any `ja-*` page.

[CHANGELOG.md](./CHANGELOG.md) をご覧ください。1.1.2以降は、ページの言語が `ja-*` ならカスタム要素のエラーを日本語で表示します。

## Licence / ライセンス

MIT, © John Morris. The package is code only and ships no data. The demo's one small table (the school grade of thirty-odd kanji, typed in to show `kanjiCost`) is credited in [NOTICE.md](./NOTICE.md), and is not part of the published package.

MIT ライセンスです（© John Morris）。パッケージに含まれるのはコードだけで、データは同梱していません。デモ用の小さな表（`kanjiCost` の例として入力した、30字あまりの漢字の学年）は [NOTICE.md](./NOTICE.md) に出典があり、公開パッケージには含まれません。
