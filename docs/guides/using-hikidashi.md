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

```sh
npm install japanese-text@npm:@johnmorrisdotca/hikidashi
```

```ts no-check
import { parseEraYear } from "japanese-text/wareki";
```

pnpm and yarn take the same `<alias>@npm:<package>` form. The alias is only a name in your `package.json`: it is the same package, version and code.

### 1. A drawer on a server or in an app / 1. サーバーやアプリで一つの引き出しを使う

```ts
import { parseJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

const form = { amount: "2万5千" };
parseJapaneseNumber(form.amount);   // a number, or null when it is not one
```

Each drawer is an entry of its own (`/wareki`, `/numerals`, `/deinflect`, `/align`, `/extract`, `/difficulty`), so a bundler keeps only what is imported, and the main entry has them all. The package is ES modules with `sideEffects: false`; on Node 22.12 or later it loads by `require` too.

### 2. In a page, with no bundler / 2. バンドラーなしでページに組み込む

```html
<script type="module">
  import { eraYearsOf } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/wareki.js";
  console.log(eraYearsOf(2019).map((one) => `${one.era.kanji}${one.year}`));   // ["令和1", "平成31"]
</script>
```

### What a developer gets / 開発者向けの特長

- **Typed results**, with a doc comment on every export. Every function is pure: it returns new values and never changes what it was given.
- **Refusal rather than a guess.** A text that is not a number, a year an era never had, a reading that does not fit its word: each gives `null` or an empty list, never a plausible wrong answer.
- **No dependencies.** One entry for each drawer.
- **Where it runs.** See [Browser and runtime support](#browser-and-runtime-support).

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
