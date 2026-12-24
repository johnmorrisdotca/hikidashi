---
title: Hikidashi の使い方
section: how-to
order: 8
description: 別名でインストールする方法、引き出しを一つだけ読み込む方法、ページやフレームワークで使う方法です。
---

別名でインストールする方法、引き出しを一つだけインポートする方法、ページやフレームワークで使う方法を紹介します。

## プロジェクトで使う

### 別の名前でインストールする

パッケージ名は日本語です。英語で用途が分かる名前のほうがコードを読みやすい場合は、npm で好きな別名を付けてインストールし、その名前でインポートできます。

```sh
npm install japanese-text@npm:@johnmorrisdotca/hikidashi
```

```ts no-check
import { parseEraYear } from "japanese-text/wareki";
```

pnpm と yarn でも同じ `<alias>@npm:<package>` の形で指定できます。変わるのは `package.json` に書く名前だけで、パッケージ、バージョン、コードは同じです。

### 1. サーバーやアプリで一つの引き出しを使う

```ts
import { parseJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

const form = { amount: "2万5千" };
parseJapaneseNumber(form.amount);   // a number, or null when it is not one
```

引き出しごとにエントリーポイント（`/wareki`、`/numerals`、`/deinflect`、`/align`、`/extract`、`/difficulty`）があるので、バンドラーはインポートしたものだけを残します。メインのエントリーポイントにはすべて入っています。パッケージは ES モジュールで、副作用があるモジュールは `element/define` だけです。Node 22.12 以降では `require` でも読み込めます。

### 2. バンドラーなしでページに組み込む

```html
<script type="module">
  import { eraYearsOf } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/wareki.js";
  console.log(eraYearsOf(2019).map((one) => `${one.era.kanji}${one.year}`));   // ["令和1", "平成31"]
</script>
```

### 開発者向けの特長

- **戻り値に型があります。** すべてのエクスポートにドキュメントコメントがあります。どの関数も純粋で、新しい値を返し、受け取った値を変更しません。
- **推測で答えません。** 数として読めない文字列、元号になかった年、単語に合わない読みには、`null` または空の一覧を返します。それらしい誤答は返しません。
- **依存パッケージはありません。** 引き出しごとにエントリーポイントがあります。
- **動作環境。** このページの下にある「対応ブラウザーと実行環境」をご覧ください。

### フレームワークで使う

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

## 使用例

### 元号の年を西暦に変えるフォーム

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

## 構成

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

テスト（`*.test.ts`）は対象のコードと同じ場所にあります。`scripts/` はデモ、API リファレンスのページ、ドキュメントサイトをビルドし、README 用の画像を撮り、npm でパッケージをまとめた状態を確認します。`demo/` にページが、`e2e/` にブラウザーテストがあります。

## 見た目の変更

見た目を変える機能は設けていません。Hikidashi は色やマークアップ、スタイルを作らないので、パッケージ側で変えるものはなく、使うページの見た目はそのページで決まります。デモはその実例です。共通のスタイルシートの上に、[`demo/demo.js`](../../../demo/demo.js) と [`demo/hikidashi.css`](../../../demo/hikidashi.css) でパネルを表示しています。

## アクセシビリティ

Hikidashi は何も描画しません。関数は文字列を受け取り、文字列や数値、一覧を返すので、アクセシビリティのために、スクリーンリーダーが読み上げられる結果をページに渡せます。デモは、この関数を使ったページの実例です。

- **読み上げられる結果。** `readJapaneseNumber` はさんびゃくのような音の変化を含めて数値をひらがなにし、`formatEraYearJapanese` は令和元年のように元号の年を書き表します。`segmentWord` は漢字一字または漢字のまとまりとその読みを組み合わせるので、ページで単語のその部分の読みを読み上げられます。
- **色や音に頼りません。** パッケージは色も音も出しません。関数が答えられないときは、それらしい誤答を出さずに `null` または空の一覧を返すので、ページで入力を読み取れなかったことを伝えられます。
- **デモの各パネルにはラベルがあります。** 各パネルは見出しで名前を付けた `section` で、入力欄には `label` があります。答えは `aria-live="polite"` の領域に表示され、入力してもフォーカスは移りません。入力欄には `lang="ja"` を指定しているので、スクリーンリーダーは入力内容を日本語で読み上げます。
- **例にはボタンを使っています。** 名前の付いたグループにまとめ、選んだボタンには `aria-pressed` が付きます。言語の切り替えと各ボタンは縦横ともに44ピクセル以上で、フォーカスの枠が見えます。ページは幅390ピクセルのスマートフォンに収まります。
- **キーボード。** デモは Tab キーで移動し、文字を入力し、ボタンを Enter または Space キーで押すだけで使えます。
- **動きの軽減。** パッケージにもデモのパネルにも動く部分はありません。
- **未確認の項目。** デモの色のコントラスト比は WCAG に照らして計測しておらず、日本語は母語話者による確認をまだ受けていません（[対応言語](../../../README.md#languages--対応言語)を参照）。

## 今後の予定

以下はまだ対応していません。どれも [Issue](https://github.com/johnmorrisdotca/hikidashi/issues) での提案を歓迎します。

- 命令形や敬語の動詞を辞書形に戻すこと。
- 年を書くときに使う、ゼロ以外の数字が複数ある位取り表記の漢数字（二〇二四）。現在は受け付けませんが、二〇や一〇〇は読み取れます。
- 明治より前の元号。

辞書、単語の一覧、学年の表は、更新が必要で、それぞれにライセンスがあるため、含めていません。ネットワークへのリクエストも行いません。

## 対応ブラウザーと実行環境

DOM、ネットワーク、ファイルシステムに触れないため、JavaScript が動く環境で使えます。Node 22 以降（CI では Linux、macOS、Windows の Node 22 と 24 で確認）と、ES2020 のモジュールおよび正規表現の Unicode プロパティエスケープ（`\p{Script=Han}`）に対応するブラウザーが対象です。Chrome と Edge 80、Safari 13.1、Firefox 78 はいずれも2020年以降のものです。デモは実際の Chromium でスマートフォンの幅（タッチ操作あり）とパソコンの幅で動かし、Safari のエンジンである WebKit でもスマートフォンの幅で動かしています。この確認に Firefox は含まれません。Deno と Bun ではテストしていません。

## 開発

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

カバレッジの下限は [`vitest.config.mjs`](../../../vitest.config.mjs) にあり、引き上げることだけができます。スクリーンショットの比較元には、[`AGENTS.md`](../../../AGENTS.md) に記載された Linux ARM64 用のブラウザーテスト環境のイメージを使います。

ドキュメントのガイドは、英語版が [`docs/guides/`](../)、日本語版が [`docs/guides/ja/`](./) に Markdown で置かれています。リファレンスは `src/` のドキュメントコメントから作ります。生成スクリプトの `scripts/docs-site.mjs` は関連パッケージで共通です。各パッケージへの導入方法は [docs/ROLLOUT.md](../../ROLLOUT.md) にあります。
