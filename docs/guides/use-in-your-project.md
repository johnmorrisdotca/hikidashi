---
title: Use it in your project
section: how-to
order: 6
description: A script tag, an iframe, Vite, React, Vue, TypeScript and Node, each as a tested example to copy.
---

Each example below is a file of the repository that is run against the packed package before a change is merged, so it can be copied as it is.

## A script tag

One module from a CDN adds the tags to any page. The `@1` is the major version. The other tags are `<hikidashi-era>` and `<hikidashi-numerals>`.

```html
<!doctype html>
<meta charset="utf-8">
<title>Hikidashi from jsDelivr</title>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/element-define.js"></script>
<hikidashi-furigana text="食べる" reading="たべる" size="medium"></hikidashi-furigana>
```

## iframe

For a page that allows no scripts. The frame stores nothing. Its height fits the tool and the credit line under it.

```html
<!doctype html>
<meta charset="utf-8">
<title>Hikidashi in a frame</title>
<iframe src="https://johnmorrisdotca.github.io/hikidashi/embed/furigana/?text=%E9%A3%9F%E3%81%B9%E3%82%8B&amp;reading=%E3%81%9F%E3%81%B9%E3%82%8B&amp;size=medium" title="Furigana" width="480" height="140" style="border:0;max-width:100%" loading="lazy"></iframe>
```

## Vite

Install the package, then keep these two files side by side and run `vite`.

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

## React

The component and the entry that mounts it. The page holds `<div id="tool"></div>` and loads `main.tsx`.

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

## Vue

The page holds `<div id="tool"></div>`.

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

## TypeScript and Node

The package has its own types. The text functions need no page.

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
