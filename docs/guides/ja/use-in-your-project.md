---
title: 自分のプロジェクトで使う
section: how-to
order: 6
description: script タグ、iframe、Vite、React、Vue、TypeScript、Node の使い方を、テスト済みのコピーできる例で紹介します。
---

下の例はどれもリポジトリにあるファイルです。変更を取り込む前に、配布用にまとめたパッケージで実際に動かして確かめているので、そのままコピーして使えます。

## script タグで使う

CDN のモジュールを一つ読み込むと、どのページでもタグが使えます。`@1` はメジャーバージョンです。ほかに `<hikidashi-era>` と `<hikidashi-numerals>` があります。

```html
<!doctype html>
<meta charset="utf-8">
<title>Hikidashi from jsDelivr</title>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/element-define.js"></script>
<hikidashi-furigana text="食べる" reading="たべる" size="medium"></hikidashi-furigana>
```

## iframe

スクリプトを使えないページ向けです。枠の中では何も保存しません。高さは、ツールとクレジットの行が入る大きさです。

```html
<!doctype html>
<meta charset="utf-8">
<title>Hikidashi in a frame</title>
<iframe src="https://johnmorrisdotca.github.io/hikidashi/embed/furigana/?text=%E9%A3%9F%E3%81%B9%E3%82%8B&amp;reading=%E3%81%9F%E3%81%B9%E3%82%8B&amp;size=medium" title="Furigana" width="480" height="140" style="border:0;max-width:100%" loading="lazy"></iframe>
```

## Vite で使う

パッケージをインストールし、この2つのファイルを同じ場所に置いて `vite` を実行します。

```html
<!doctype html>
<meta charset="utf-8">
<title>Hikidashi with Vite</title>
<div id="tool"></div>
<script type="module" src="./main.ts"></script>
```

```ts no-run
import "@johnmorrisdotca/hikidashi/element/define";

const tool = document.createElement("hikidashi-furigana");
for (const [name, value] of Object.entries({
  text: "食べる",
  reading: "たべる",
  size: "medium",
}))
  tool.setAttribute(name, value);
document.querySelector("#tool")!.append(tool);
```

## React で使う

コンポーネントと、それを配置するファイルです。ページには `<div id="tool"></div>` を置き、`main.tsx` を読み込みます。

```tsx
import "@johnmorrisdotca/hikidashi/element/define";
import { createElement } from "react";

export function JapaneseFurigana() {
  return createElement("hikidashi-furigana", {
    text: "食べる",
    reading: "たべる",
    size: "medium",
  });
}
```

```tsx
import { createRoot } from "react-dom/client";
import { JapaneseFurigana } from "./Furigana";

createRoot(document.querySelector("#tool")!).render(<JapaneseFurigana />);
```

## Vue で使う

ページには `<div id="tool"></div>` を置きます。

```ts no-run
import "@johnmorrisdotca/hikidashi/element/define";
import { createApp, h } from "vue";

createApp({
  render: () => h("hikidashi-furigana", {
    text: "食べる",
    reading: "たべる",
    size: "medium",
  }),
}).mount("#tool");
```

## TypeScript と Node で使う

パッケージには型が付いています。文字列を扱う関数にはページは要りません。

```ts no-run
import { writeJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";
import { parseEraYear } from "@johnmorrisdotca/hikidashi/wareki";

const year: number | undefined = parseEraYear("令和6年")?.westernYear;
console.log(year, writeJapaneseNumber(120_000_000));
```

```js no-run
import { eraOnDate, formatEraYearJapanese } from "@johnmorrisdotca/hikidashi/wareki";

const day = eraOnDate("2019-05-01");
console.log(day === null ? "" : formatEraYearJapanese(day, { gannen: true }));
```
