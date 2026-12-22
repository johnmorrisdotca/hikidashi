---
title: More ways to use Hikidashi / Hikidashi の使い方
section: how-to
order: 8
description: Install under an alias, import a single drawer, or use it on a page or in a framework.
---

別名でインストールする方法、引き出しを一つだけインポートする方法、ページやフレームワークで使う方法を紹介します。

## Use it in your project / プロジェクトで使う

### Install under another name / 別の名前でインストールする

The package's name is Japanese. If your code reads better with the job in plain English, npm can install it under a name of your choosing, an alias, and your imports use that name:

パッケージ名は日本語です。英語で用途が分かる名前のほうがコードを読みやすい場合は、npm で好きな別名を付けてインストールし、その名前でインポートできます。

```sh
npm install japanese-text@npm:@johnmorrisdotca/hikidashi
```

```ts no-check
import { parseEraYear } from "japanese-text/wareki";
```

pnpm and yarn take the same `<alias>@npm:<package>` form. The alias is only a name in your `package.json`: it is the same package, version and code.

pnpm と yarn でも同じ `<alias>@npm:<package>` の形で指定できます。変わるのは `package.json` に書く名前だけで、パッケージ、バージョン、コードは同じです。

### 1. A drawer on a server or in an app / 1. サーバーやアプリで一つの引き出しを使う

```ts
import { parseJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

const form = { amount: "2万5千" };
parseJapaneseNumber(form.amount);   // a number, or null when it is not one
```

Each drawer is an entry of its own (`/wareki`, `/numerals`, `/deinflect`, `/align`, `/extract`, `/difficulty`), so a bundler keeps only what is imported, and the main entry has them all. The package is ES modules with `sideEffects: false`; on Node 22.12 or later it loads by `require` too.

引き出しごとにエントリーポイント（`/wareki`、`/numerals`、`/deinflect`、`/align`、`/extract`、`/difficulty`）があるので、バンドラーはインポートしたものだけを残します。メインのエントリーポイントにはすべて入っています。パッケージは ES モジュールで、`sideEffects: false` を指定しています。Node 22.12 以降では `require` でも読み込めます。

### 2. In a page, with no bundler / 2. バンドラーなしでページに組み込む

```html
<script type="module">
  import { eraYearsOf } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/wareki.js";
  console.log(eraYearsOf(2019).map((one) => `${one.era.kanji}${one.year}`));   // ["令和1", "平成31"]
</script>
```

### What a developer gets / 開発者向けの特長

- **Typed results**, with a doc comment on every export. Every function is pure: it returns new values and never changes what it was given.
  **戻り値に型があります。** すべてのエクスポートにドキュメントコメントがあります。どの関数も純粋で、新しい値を返し、受け取った値を変更しません。
- **Refusal rather than a guess.** A text that is not a number, a year an era never had, a reading that does not fit its word: each gives `null` or an empty list, never a plausible wrong answer.
  **推測で答えません。** 数として読めない文字列、元号になかった年、単語に合わない読みには、`null` または空の一覧を返します。それらしい誤答は返しません。
- **No dependencies.** One entry for each drawer.
  **依存パッケージはありません。** 引き出しごとにエントリーポイントがあります。
- **Where it runs.** See [Browser and runtime support](#browser-and-runtime-support--対応ブラウザーと実行環境).
  **動作環境。** [対応ブラウザーと実行環境](#browser-and-runtime-support--対応ブラウザーと実行環境)をご覧ください。

### In a framework / フレームワークで使う

#### Angular

```ts no-check
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

@Component({
  selector: "era-year",
  standalone: true,
  imports: [FormsModule],
  template: `<label>年 <input [(ngModel)]="text" lang="ja" /></label><output>{{ answer() }}</output>`,
})
export class EraYearComponent {
  text = "令和6年";
  answer() {
    const year = parseEraYear(this.text);
    return year ? `西暦${year.westernYear}年` : "年号の年を入れてください";
  }
}
```

## Examples / 使用例

### A form that turns an era year into a Western one / 元号の年を西暦に変えるフォーム

A page with no bundler: one drawer, from a CDN (`@1` is the major version), and a box that answers as you type. Save it as a file and open it.

バンドラーを使わないページです。CDN から引き出しを一つ読み込み（`@1` はメジャーバージョンです）、入力するとその場で答えが出る欄を作ります。ファイルに保存して開いてください。

```html
<!doctype html>
<meta charset="utf-8">
<title>和暦 to 西暦</title>
<label>年 <input id="year" value="令和6年" lang="ja" autocomplete="off"></label>
<p id="answer" role="status"></p>
<script type="module">
  import { parseEraYear } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/wareki.js";

  const input = document.getElementById("year");
  const show = () => {
    const year = parseEraYear(input.value);
    document.getElementById("answer").textContent = year ? `西暦${year.westernYear}年` : "年号の年を入れてください";   // null when it is not an era year
  };
  input.addEventListener("input", show);
  show();
</script>
```

## Architecture / 構成

Each drawer is a plain module with no DOM, and an entry of its own in `package.json`, so a bundler keeps only what a page imports. The drawers share nothing but the two kana converters, and `deinflect` is used by `extract`.

各引き出しは DOM に触れないふつうのモジュールで、`package.json` に専用のエントリーポイントがあります。バンドラーはページがインポートしたものだけを残します。引き出し間で共用するのは二つのかな変換関数だけで、`extract` は `deinflect` を使います。

```text
src/
├── element.ts                   # furigana, era and numeral elements
├── element-define.ts            # default tag registration
├── index.ts            the main entry: every drawer
├── wareki.ts           era years and dates, both ways: the "/wareki" entry
├── numerals.ts         kanji numerals, read, written and said aloud: the "/numerals" entry
├── englishNumbers.ts   numbers in English words and romaji, read by "/numerals"
├── deinflect.ts        the dictionary forms of a conjugated word: the "/deinflect" entry
├── align.ts            a reading shared out over its kanji, and a kanji test: the "/align" entry
├── extract.ts          words and kanji pulled out of pasted text: the "/extract" entry
├── difficulty.ts       what a kanji costs and how hard a sentence is: the "/difficulty" entry
├── kana.ts             hiragana and katakana into each other
└── version.ts          the package's version
```

Tests sit beside the code they test (`*.test.ts`). `scripts/` builds the demo, its API reference page and the documentation site, takes the README's pictures and checks the package as npm packs it; `demo/` is the page, and `e2e/` its browser tests.

テスト（`*.test.ts`）は対象のコードと同じ場所にあります。`scripts/` はデモ、API リファレンスのページ、ドキュメントサイトをビルドし、README 用の画像を撮り、npm でパッケージをまとめた状態を確認します。`demo/` にページが、`e2e/` にブラウザーテストがあります。

## Theming / 見た目の変更

None, on purpose: Hikidashi makes no colours, no markup and no styles, so there is nothing of its own to theme, and a page built on it looks however the page looks. The demo is the worked example: its panels are drawn by [`demo/demo.js`](../../demo/demo.js) and [`demo/hikidashi.css`](../../demo/hikidashi.css), over the family's shared stylesheet.

見た目を変える機能は設けていません。Hikidashi は色やマークアップ、スタイルを作らないので、パッケージ側で変えるものはなく、使うページの見た目はそのページで決まります。デモはその実例です。共通のスタイルシートの上に、[`demo/demo.js`](../../demo/demo.js) と [`demo/hikidashi.css`](../../demo/hikidashi.css) でパネルを表示しています。

## Accessibility / アクセシビリティ

Hikidashi draws nothing: its functions take text and give back text, numbers and lists, so what it can do for accessibility is give a page results a screen reader can say. The demo is the worked example of a page built on them.

Hikidashi は何も描画しません。関数は文字列を受け取り、文字列や数値、一覧を返すので、アクセシビリティのために、スクリーンリーダーが読み上げられる結果をページに渡せます。デモは、この関数を使ったページの実例です。

- **Results that can be spoken.** `readJapaneseNumber` gives a number as hiragana with the sound changes (さんびゃく), `formatEraYearJapanese` gives an era year as written (令和元年), and `segmentWord` pairs each kanji or group of kanji with its reading, so a page can speak the reading of that part of the word.
  **読み上げられる結果。** `readJapaneseNumber` はさんびゃくのような音の変化を含めて数値をひらがなにし、`formatEraYearJapanese` は令和元年のように元号の年を書き表します。`segmentWord` は漢字一字または漢字のまとまりとその読みを組み合わせるので、ページで単語のその部分の読みを読み上げられます。
- **Nothing depends on colour or sound.** The package makes no colours and no sounds. A function that cannot answer says so with `null` or an empty list, never with a plausible wrong answer, so a page can say plainly that it could not read what was typed.
  **色や音に頼りません。** パッケージは色も音も出しません。関数が答えられないときは、それらしい誤答を出さずに `null` または空の一覧を返すので、ページで入力を読み取れなかったことを伝えられます。
- **In the demo, every panel is a labelled region.** Each is a `section` named by its heading, each box has a `label`, and the answer is an `aria-live="polite"` region, so what a person types is answered without moving focus. The boxes are marked `lang="ja"`, so a screen reader reads what is typed in Japanese.
  **デモの各パネルにはラベルがあります。** 各パネルは見出しで名前を付けた `section` で、入力欄には `label` があります。答えは `aria-live="polite"` の領域に表示され、入力してもフォーカスは移りません。入力欄には `lang="ja"` を指定しているので、スクリーンリーダーは入力内容を日本語で読み上げます。
- **The examples are real buttons**, in a labelled group, with `aria-pressed` for the one in use; the language chooser and every button are at least 44 pixels square, with a visible focus ring, and the page fits a phone at 390 pixels.
  **例にはボタンを使っています。** 名前の付いたグループにまとめ、選んだボタンには `aria-pressed` が付きます。言語の切り替えと各ボタンは縦横ともに44ピクセル以上で、フォーカスの枠が見えます。ページは幅390ピクセルのスマートフォンに収まります。
- **The keyboard.** The demo needs nothing but Tab, typing and Enter or Space on a button.
  **キーボード。** デモは Tab キーで移動し、文字を入力し、ボタンを Enter または Space キーで押すだけで使えます。
- **Reduced motion.** Nothing in the package or the demo's panels moves.
  **動きの軽減。** パッケージにもデモのパネルにも動く部分はありません。
- **Not yet.** The demo's colours have not been measured against WCAG contrast ratios, and its Japanese has not been read by a native reader (see [Languages](../../README.md#languages--対応言語)).
  **未確認の項目。** デモの色のコントラスト比は WCAG に照らして計測しておらず、日本語は母語話者による確認をまだ受けていません（[対応言語](../../README.md#languages--対応言語)を参照）。

## Roadmap / 今後の予定

Not here yet, and each welcome as an [issue](https://github.com/johnmorrisdotca/hikidashi/issues):

以下はまだ対応していません。どれも [Issue](https://github.com/johnmorrisdotca/hikidashi/issues) での提案を歓迎します。

- The imperative form, and keigo, in the dictionary forms.
  命令形や敬語の動詞を辞書形に戻すこと。
- Positional numerals with several non-zero digits (二〇二四), which kanji numerals use for years and which are refused today (二〇 and 一〇〇 are read).
  年を書くときに使う、ゼロ以外の数字が複数ある位取り表記の漢数字（二〇二四）。現在は受け付けませんが、二〇や一〇〇は読み取れます。
- Era names before 明治.
  明治より前の元号。

Left out on purpose: any dictionary, word list or grade table, which would need keeping up to date and has its own licence; and any network request.

辞書、単語の一覧、学年の表は、更新が必要で、それぞれにライセンスがあるため、含めていません。ネットワークへのリクエストも行いません。

## Browser and runtime support / 対応ブラウザーと実行環境

Nothing here touches the DOM, the network or the file system, so the package runs anywhere JavaScript does: Node 22 or later (CI tests 22 and 24, on Linux, macOS and Windows), and any browser with ES2020 modules and Unicode property escapes in regular expressions (`\p{Script=Han}`): Chrome and Edge 80, Safari 13.1, Firefox 78, all from 2020 on. The demo is played in a real Chromium at a phone's width (with touch) and a desk's, and in WebKit, Safari's engine, at a phone's width; Firefox is not in that run. Deno and Bun are not tested.

DOM、ネットワーク、ファイルシステムに触れないため、JavaScript が動く環境で使えます。Node 22 以降（CI では Linux、macOS、Windows の Node 22 と 24 で確認）と、ES2020 のモジュールおよび正規表現の Unicode プロパティエスケープ（`\p{Script=Han}`）に対応するブラウザーが対象です。Chrome と Edge 80、Safari 13.1、Firefox 78 はいずれも2020年以降のものです。デモは実際の Chromium でスマートフォンの幅（タッチ操作あり）とパソコンの幅で動かし、Safari のエンジンである WebKit でもスマートフォンの幅で動かしています。この確認に Firefox は含まれません。Deno と Bun ではテストしていません。

## Development / 開発

```sh
pnpm install --frozen-lockfile
pnpm lint           # check code and formatting with Biome
pnpm check          # Biome, strict types, build, Vitest coverage, package and size checks
pnpm test:coverage  # run Vitest and enforce the coverage floors
pnpm test:package   # pack, install and import it as somebody who installed it would
pnpm test:demo      # Playwright behaviour tests, screenshot comparisons and axe checks
pnpm site           # build the demo into site/, as the Pages workflow publishes it
pnpm test:readme    # run every example in the README against the built package
pnpm screenshots:readme   # take the README's pictures from the built demo, in light and dark
pnpm docs:make      # rewrite docs/strings-ja.md after changing a word of the demo
pnpm docs:check     # the docs' checks: a TSDoc summary, @param, @returns and @example on every export, guide links, every example run
pnpm docs:site      # build the documentation into site/docs/ (after pnpm site), with its search index, llms.txt and llms-full.txt
pnpm size           # each entry point, bundled, minified and gzipped (pnpm size --write records docs/bundle-size.json)
```

The Vitest coverage floors are in [`vitest.config.mjs`](../../vitest.config.mjs) and may only rise. The Playwright screenshot baselines use the Linux ARM64 Playwright image named in [`AGENTS.md`](../../AGENTS.md).

カバレッジの下限は [`vitest.config.mjs`](../../vitest.config.mjs) にあり、引き上げることだけができます。スクリーンショットの比較元には、[`AGENTS.md`](../../AGENTS.md) に記載された Linux ARM64 用のブラウザーテスト環境のイメージを使います。

開発時は `pnpm check` で Biome、型、ビルド、Vitest のカバレッジ、パッケージを確認します。`pnpm test:demo` では Playwright のスクリーンショット比較と axe のアクセシビリティ検査も実行します。

The documentation's guides are Markdown in [`docs/guides/`](./) (English) and [`docs/guides/ja/`](./ja/) (Japanese); the reference is made from the doc comments in `src/`. The generator, `scripts/docs-site.mjs`, is the same file in every package of the family; [docs/ROLLOUT.md](../ROLLOUT.md) says how a package adopts it.

ドキュメントのガイドは、英語版が [`docs/guides/`](./)、日本語版が [`docs/guides/ja/`](./ja/) に Markdown で置かれています。リファレンスは `src/` のドキュメントコメントから作ります。生成スクリプトの `scripts/docs-site.mjs` は関連パッケージで共通です。各パッケージへの導入方法は [docs/ROLLOUT.md](../ROLLOUT.md) にあります。
