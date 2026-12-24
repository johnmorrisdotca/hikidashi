---
title: More ways to use Hikidashi
section: how-to
order: 8
description: Install under an alias, import a single drawer, or use it on a page or in a framework.
---

## Use it in your project

### Install under another name

The package's name is Japanese. If your code reads better with the job in plain English, npm can install it under a name of your choosing, an alias, and your imports use that name:

```sh
npm install japanese-text@npm:@johnmorrisdotca/hikidashi
```

```ts no-check
import { parseEraYear } from "japanese-text/wareki";
```

pnpm and yarn take the same `<alias>@npm:<package>` form. The alias is only a name in your `package.json`: it is the same package, version and code.

### 1. A drawer on a server or in an app

```ts
import { parseJapaneseNumber } from "@johnmorrisdotca/hikidashi/numerals";

const form = { amount: "2万5千" };
parseJapaneseNumber(form.amount);   // a number, or null when it is not one
```

Each drawer is an entry of its own (`/wareki`, `/numerals`, `/deinflect`, `/align`, `/extract`, `/difficulty`), so a bundler keeps only what is imported, and the main entry has them all. The package is ES modules, and the only one with side effects is `element/define`; on Node 22.12 or later it loads by `require` too.

### 2. In a page, with no bundler

```html
<script type="module">
  import { eraYearsOf } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/wareki.js";
  console.log(eraYearsOf(2019).map((one) => `${one.era.kanji}${one.year}`));   // ["令和1", "平成31"]
</script>
```

### What a developer gets

- **Typed results**, with a doc comment on every export. Every function is pure: it returns new values and never changes what it was given.
- **Refusal rather than a guess.** A text that is not a number, a year an era never had, a reading that does not fit its word: each gives `null` or an empty list, never a plausible wrong answer.
- **No dependencies.** One entry for each drawer.
- **Where it runs.** See Browser and runtime support, further down this page.

### In a framework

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

## Examples

### A form that turns an era year into a Western one

A page with no bundler: one drawer, from a CDN (`@1` is the major version), and a box that answers as you type. Save it as a file and open it.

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

## Architecture

Each drawer is a plain module with no DOM, and an entry of its own in `package.json`, so a bundler keeps only what a page imports. The drawers share nothing but the two kana converters, and `deinflect` is used by `extract`.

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

## Theming

The functions have no looks of their own: they make no colours, no markup and no styles, so a page built on them looks however the page looks. The demo is the worked example: its panels are drawn by [`demo/demo.js`](../../demo/demo.js) and [`demo/hikidashi.css`](../../demo/hikidashi.css), over the family's shared stylesheet.

The [custom elements](embed-text-tools.md) are different: they draw their result and carry their own style, with a system font, a text colour for light and for dark (`#1f2320` and `#ece8dc`) and no background. The `theme` attribute chooses `light`, `dark` or, by default, the reader's own setting, and `size` chooses `small`, `medium` or `large`. No attribute changes the colours; a page can restyle the result with a more specific selector, such as `hikidashi-era[data-hikidashi-embed] > .hk-result`.

## Accessibility

The functions draw nothing: they take text and give back text, numbers and lists, so what they can do for accessibility is give a page results a screen reader can say. The demo is the worked example of a page built on them.

The custom elements do draw: they show their result as text, with furigana as native `ruby` markup and parentheses as a fallback. A result is announced politely, the message for input that cannot be read is shown as a status, and the `label` attribute names the element as a group.

- **Results that can be spoken.** `readJapaneseNumber` gives a number as hiragana with the sound changes (さんびゃく), `formatEraYearJapanese` gives an era year as written (令和元年), and `segmentWord` pairs each kanji or group of kanji with its reading, so a page can speak the reading of that part of the word.
- **No answer depends on colour or sound.** The functions make neither, and the elements use colour only for their plain text and make no sound. A function that cannot answer says so with `null` or an empty list, never with a plausible wrong answer, so a page can say plainly that it could not read what was typed.
- **In the demo, every panel is a labelled region.** Each is a `section` named by its heading, each box has a `label`, and the answer is an `aria-live="polite"` region, so what a person types is answered without moving focus. The boxes are marked `lang="ja"`, so a screen reader reads what is typed in Japanese.
- **The examples are real buttons**, in a labelled group, with `aria-pressed` for the one in use; the language chooser and every button are at least 44 pixels square, with a visible focus ring, and the page fits a phone at 390 pixels.
- **The keyboard.** The demo needs nothing but Tab, typing and Enter or Space on a button.
- **Reduced motion.** Nothing in the package or the demo's panels moves.
- **Not yet.** The demo's colours have not been measured against WCAG contrast ratios, and its Japanese has not been read by a native reader (see [Languages](../../README.md#languages--対応言語)).

## Roadmap

Not here yet, and each welcome as an [issue](https://github.com/johnmorrisdotca/hikidashi/issues):

- The imperative form, and keigo, in the dictionary forms.
- Positional numerals with several non-zero digits (二〇二四), which kanji numerals use for years and which are refused today (二〇 and 一〇〇 are read).
- Era names before 明治.

Left out on purpose: any dictionary, word list or grade table, which would need keeping up to date and has its own licence; and any network request.

## Browser and runtime support

Nothing here touches the DOM, the network or the file system, so the package runs anywhere JavaScript does: Node 22 or later (CI tests 22 and 24, on Linux, macOS and Windows), and any browser with ES2020 modules and Unicode property escapes in regular expressions (`\p{Script=Han}`): Chrome and Edge 80, Safari 13.1, Firefox 78, all from 2020 on. The demo is played in a real Chromium at a phone's width (with touch) and a desk's, and in WebKit, Safari's engine, at a phone's width; Firefox is not in that run. Deno and Bun are not tested.

## Development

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

The documentation's guides are Markdown in [`docs/guides/`](./) (English) and [`docs/guides/ja/`](./ja/) (Japanese); the reference is made from the doc comments in `src/`. The generator is `kazoku-docs-site`, a command of [`@johnmorrisdotca/kazoku-ui`](https://github.com/johnmorrisdotca/kazoku-ui), which the family's packages share.
