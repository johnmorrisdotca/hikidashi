---
title: Hikidashi の使い方
section: how-to
order: 8
description: 別名でインストールする方法、引き出しを一つだけ読み込む方法、ページやフレームワークで使う方法です。
---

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

- **戻り値に型が付いています。** すべてのエクスポートにドキュメントコメントがあります。どの関数も純粋で、新しい値を返し、受け取った値を変更しません。
- **推測で答えません。** 数として読めない文字列、元号に存在しない年、単語に合わない読みには、`null` または空の一覧を返します。それらしい誤答は返しません。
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
    return year ? `西暦${year.westernYear}年` : "元号の年を入力してください";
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
    document.getElementById("answer").textContent = year ? `西暦${year.westernYear}年` : "元号の年を入力してください";   // null when it is not an era year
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

テスト（`*.test.ts`）は対象のコードと同じ場所にあります。`scripts/` はデモ、API リファレンスのページ、ドキュメントサイトをビルドし、README 用の画像を撮り、npm でパッケージ化した状態を確認します。`demo/` にページが、`e2e/` にそのブラウザーテストがあります。

## 見た目の変更

関数そのものには見た目がありません。色もマークアップもスタイルも作らないので、関数を使ったページの見た目は、そのページしだいです。デモはその実例です。関連パッケージ共通のスタイルシートの上に、[`demo/demo.js`](../../../demo/demo.js) と [`demo/hikidashi.css`](../../../demo/hikidashi.css) でパネルを描いています。

[カスタム要素](embed-text-tools.md)は違います。結果を画面に表示し、自分のスタイルを持っています。文字は端末の標準フォントで、色は明るい配色用（`#1f2320`）と暗い配色用（`#ece8dc`）があり、背景色はありません。`theme` 属性で `light`（明るい）か `dark`（暗い）を選べます。指定しなければ、読む人の端末の設定に合わせます。`size` 属性では `small`、`medium`、`large` を選べます。色を変える属性はありません。色を変えるには、`hikidashi-era[data-hikidashi-embed] > .hk-result` のような、より詳細度の高いセレクターでスタイルを指定してください。

## アクセシビリティ

関数は何も描画しません。文字列を受け取り、文字列や数値、一覧を返します。アクセシビリティの面で関数ができるのは、スクリーンリーダーで読み上げられる結果をページに渡すことです。デモは、これらの関数を使ったページの実例です。

カスタム要素は結果を文字で表示します。ふりがなにはブラウザー標準の `ruby` タグを使い、対応していない場合は括弧で表示します。結果は `aria-live="polite"` で読み上げ、入力を読み取れないときのメッセージは状態（`status`）として示します。`label` 属性を指定すると、要素はその名前の付いたグループになります。

- **読み上げられる結果。** `readJapaneseNumber` は「さんびゃく」のような音の変化を含めて数値をひらがなにし、`formatEraYearJapanese` は「令和元年」のように元号の年を書き表します。`segmentWord` は漢字一字または漢字のまとまりにその読みを対応させるので、ページで単語のその部分の読みを読み上げられます。
- **答えは色や音に頼りません。** 関数は色も音も出しません。カスタム要素が色を使うのは文字そのものだけで、音は出しません。関数が答えられないときは、それらしい誤答を出さずに `null` または空の一覧を返すので、ページは入力を読み取れなかったことをはっきり伝えられます。
- **デモのどのパネルも、名前の付いた領域です。** 各パネルは見出しで名前を付けた `section` で、入力欄には `label` があります。答えは `aria-live="polite"` の領域に表示され、入力してもフォーカスは移りません。入力欄には `lang="ja"` を指定しているので、スクリーンリーダーは入力内容を日本語で読み上げます。
- **例にはボタンを使っています。** 名前の付いたグループにまとめ、選んだボタンには `aria-pressed` が付きます。言語の切り替えと各ボタンは縦横ともに44ピクセル以上で、フォーカス時には枠がはっきり表示されます。ページは幅390ピクセルのスマートフォンに収まります。
- **キーボード。** デモは、Tab キーでの移動、文字の入力、ボタン上の Enter または Space キーだけで操作できます。
- **動きの軽減。** パッケージにもデモのパネルにも動く部分はありません。
- **未確認の項目。** デモの色のコントラスト比は WCAG に照らして計測しておらず、日本語は母語話者による確認をまだ受けていません（[対応言語](../../../README.md#languages--対応言語)を参照）。

## 今後の予定

以下はまだ対応していません。どれも [Issue](https://github.com/johnmorrisdotca/hikidashi/issues) での提案を歓迎します。

- 命令形や敬語の動詞を辞書形に戻すこと。
- 年を書くときに使う、ゼロ以外の数字が複数ある位取り表記の漢数字（二〇二四）。現在は受け付けませんが、二〇や一〇〇は読み取れます。
- 明治より前の元号。

辞書、単語の一覧、学年の表は、更新が必要で、それぞれにライセンスがあるため、あえて含めていません。ネットワークへのリクエストも行いません。

## 対応ブラウザーと実行環境

DOM、ネットワーク、ファイルシステムに触れないため、JavaScript が動く環境ならどこでも使えます。Node 22 以降（CI では Linux、macOS、Windows の Node 22 と 24 で確認）と、ES2020 のモジュールおよび正規表現の Unicode プロパティエスケープ（`\p{Script=Han}`）に対応するブラウザーが対象です。具体的には Chrome と Edge 80 以降、Safari 13.1 以降、Firefox 78 以降で、いずれも2020年以降のバージョンです。デモは実際の Chromium でスマートフォンの幅（タッチ操作あり）とパソコンの幅、Safari のエンジンである WebKit でスマートフォンの幅を使って動作確認しています。この確認に Firefox は含まれません。Deno と Bun ではテストしていません。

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

カバレッジの下限は [`vitest.config.mjs`](../../../vitest.config.mjs) にあり、引き上げることだけができます。Playwright の比較用スクリーンショットには、[`AGENTS.md`](../../../AGENTS.md) に記載した Linux ARM64 版の Playwright イメージを使います。

ドキュメントのガイドは、英語版が [`docs/guides/`](../)、日本語版が [`docs/guides/ja/`](./) に Markdown で置かれています。リファレンスは `src/` のドキュメントコメントから作ります。生成には、関連パッケージ共通の [`@johnmorrisdotca/kazoku-ui`](https://github.com/johnmorrisdotca/kazoku-ui) にある `kazoku-docs-site` コマンドを使います。
