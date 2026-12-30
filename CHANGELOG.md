# Changelog

All notable changes to this project are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.7.0] - 2026-12-29

- The embed builder puts all nine code tabs, Copy code, Copy a link and Start again together. You can open the embed page with your settings and read the docs in the page's language. / 埋め込みビルダーで、9つのコードのタブと「コードをコピー」「このテキストツールへのリンクをコピー」「最初からやり直す」を一か所にまとめました。選んだ設定で埋め込みページを開いたり、ページと同じ言語でドキュメントを読んだりできます。

## [1.6.1] - 2026-12-28

- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1. / デモとドキュメントサイトのヘッダー、タブ、ボタン、フッターを、Kazoku UI 2.1 の新しいものにしました。

## [1.6.0] - 2026-12-25

### Added

- The demo has "Put it in your page": choose a tool, a size and a theme, see the result and copy the code for HTML, an ES module, React, Vue or an iframe. デモに「自分のページに入れる」を追加しました。ツール、大きさ、配色を選んで結果を確かめ、HTML、ES モジュール、React、Vue、iframe 用のコードをコピーできます。
- A tested guide to using the package in your own project, and Japanese versions of every guide. 自分のプロジェクトで使うための、動作を確認したガイドと、すべてのガイドの日本語版を追加しました。

### Changed

- The demo, the builder and the embed pages carry the family's page header and credit line, from Kazoku UI. デモ、埋め込みコードの作成ページ、埋め込みページに、関連パッケージ共通のヘッダーとクレジット行を付けました。
- The site has a site map, so search engines can find every page. サイトマップを追加し、検索エンジンがすべてのページを見つけられるようにしました。
- The README is now in English and Japanese and fits npm's length limit; the longer detail moved to the guides. The package keywords are filled in. README を英語と日本語の二言語にし、npm の文字数の上限に収まる長さにしました。詳しい説明はガイドに移しました。パッケージのキーワードも整えました。

### Fixed

- Bold text in four Japanese guides no longer shows as literal asterisks. 日本語のガイド4ページで、太字の記号がそのまま表示される箇所を直しました。
- `readJapaneseNumber` shortens one, eight or ten before 兆 with a small っ: 11兆 is じゅういっちょう. / `readJapaneseNumber` は、一、八、十で終わる数に「兆」が続くとき、小さい「っ」で読むようになりました。11兆は「じゅういっちょう」です。
- `parseJapaneseNumber` answers null for units in the wrong order, such as 1万20000 or 十15, and no longer adds them. / `parseJapaneseNumber` は、1万20000 や 十15 のように単位の順がおかしいとき、足し合わせずに null を返すようになりました。
- `parseEnglishNumber` multiplies large units: "five sen man" is 50,000,000. It refuses a minus sign, two numbers side by side ("nineteen eighty-four") and a comma that does not mark thousands. / `parseEnglishNumber` は、"five sen man" のように大きい単位が続くと、掛け合わせて5000万と読むようになりました。マイナスの記号、2つ並んだ数（"nineteen eighty-four"）、桁区切りではないコンマは受け付けません。
- `dictionaryForms` also turns back ないで, くても, かったり and long forms such as 食べさせられていなかった. / `dictionaryForms` は、「ないで」「くても」「かったり」や、「食べさせられていなかった」のような長い形も、辞書形に戻せるようになりました。
- `wordClassesOf` no longer treats つくる or おくる as 来る. / `wordClassesOf` は、「つくる」「おくる」を「来る」として扱わなくなりました。
- `extractFromText` keeps a noun before ますます, たいてい or ましてや. / `extractFromText` は、「ますます」「たいてい」「ましてや」の前の名詞を残します。
- Text that stores voicing marks as separate characters, as Mac file names do, is read like other text. A variation selector stays with its kanji. / 濁点や半濁点が別の文字になっている文章（Mac のファイル名など）も、ふつうの文章と同じように読めるようになりました。異体字セレクタは直前の漢字と切り離しません。
- `kanjiIn` and `sentenceDifficulty` count 𠮟 and other kanji outside Unicode's basic range as kanji. / `kanjiIn` と `sentenceDifficulty` は、「𠮟」のような基本の範囲外の漢字も、漢字として数えるようになりました。
- `eraOnDate` answers null for a Date past the year 9999. / `eraOnDate` は、9999年より後の `Date` に null を返すようになりました。
- `parseJapaneseNumber` reads kanji digits written one by one, when there are four or more or a 〇 is among them: 一九八九 is 1989 and 二〇二六 is 2026. Two or three without 〇 stay unanswered, since 二三日 is "two or three days" and 一二三 can be a name. / `parseJapaneseNumber` は、漢数字が四字以上並ぶときや「〇」を含むときは、一字ずつ読むようになりました。「一九八九」は1989、「二〇二六」は2026です。「〇」のない二、三字は読みません。「二三日」は「2、3日」の意味で、「一二三」は名前のこともあるからです。
- `dictionaryForms` also turns back よかった to いい (and かっこよかった to かっこいい), 問うた to 問う, and ください to くださる. / `dictionaryForms` は、「よかった」を「いい」に（「かっこよかった」は「かっこいい」に）、「問うた」を「問う」に、「ください」を「くださる」に戻せるようになりました。
- The elements keep properties set before they were registered. An error in your `onChange` is no longer shown as bad input. `onChange` and `onError` are now called after the events, and only for the newest value. / カスタム要素は、タグを登録する前に設定した値を残すようになりました。`onChange` の中でエラーが起きても、入力の間違いとして表示しなくなりました。`onChange` と `onError` は、イベントのあとで、いちばん新しい値についてだけ呼ぶようになりました。

## [1.5.0] - 2026-12-15

### Added

- `segmentWord` and `segmentCompound` take an optional last argument, `RunReadings` (new type), a function that gives the readings of a run of two or more kanji. With it, a partial split is made only when the caller confirms the group it leaves (太夫 as だゆう in 義太夫, 相撲 as すもう in 大相撲), so 真正面 (まとも), 金糸雀 (カナリア), 野呂松 (のろま), 巫山戯る (ふざける) and 嗚呼嗚呼 (ああああ) stay whole instead of being cut where the first kanji happens to have that reading listed. Without the argument every answer is what it was, checked over more than 21,000 spellings; `shareCompound` is unchanged. `segmentWord`と`segmentCompound`は、最後の引数として、二字以上の漢字の並びの読みを返す関数（`RunReadings`）を任意で受け取ります。渡すと、部分的に分けるのは残るまとまりの読み（「義太夫」の「太夫」の「だゆう」など）が確かめられたときだけになり、「真正面（まとも）」のような語が誤って分けられません。渡さなければ、答えはこれまでと同じです。

## [1.4.0] - 2026-12-15

- French: the elements' message for an input that cannot be read, in the status shown and in the `hikidashi-error` event and `onError` detail, is now also given in French, chosen by `lang="fr"` or a page in any `fr-*` language. The builder and embed pages offer French.

## [1.3.1] - 2026-12-13

### Fixed

- `segmentCompound` and `segmentWord` keep 明後日 (あさって) together. For a partial split, a bare okurigana stem needs its matching kana immediately after the run, as in 梅雨明け. `segmentCompound`と`segmentWord`で「明後日（あさって）」を一つにまとめます。一部だけを分けるときは、「梅雨明け」のように、漢字の並びの直後に対応する送り仮名がある場合だけ語幹を使います。

## [1.3.0] - 2026-12-13

### Added

- `segmentCompound` returns kanji and their readings as `WordSegment` objects, keeping a shared reading together. 日本陸軍 gives 日本 (にほん), 陸 (りく) and 軍 (ぐん). `segmentCompound`は、一つの読みを共有する漢字をまとめて返します。

### Changed

- With a dictionary, `segmentWord` now splits the parts of a compound whose readings can be assigned individually. 読みを返す関数を渡すと、`segmentWord`は一字ずつ読みを割り当てられる部分を分けます。

## [1.2.0] - 2026-12-12

### Added

- `shareCompound(kanji, reading, readingsOf)` shares a compound's reading out kanji by kanji when exactly one way fits (日差 ひざ is ひ and ざ), taking the dictionary as a function that gives a kanji's readings (`KanjiReadings`), with rendaku, sokuon, noun forms and the repeat mark 々.
- `segmentWord` takes that function as an optional third argument and then shares each compound of several kanji between its kanji where `shareCompound` answers, so 日差し read ひざし is 日, 差 and し. Without it every answer is what it was.

## [1.1.2] - 2026-12-06

### Fixed

- The element's error message is Japanese on a page marked `ja-JP` (or any `ja-*` tag), not only on one marked `ja`.
- The README's line about the latest release had lost its end.

### Added

- The README opens with the package's thumbnail, and the demo carries it as its link preview (og:image) and publishes the card, a dark card and an icon on Pages at `thumbnail.png`, `thumbnail-dark.png` and `icon.png`.

## [1.1.1] - 2026-10-31

### Changed

- Biome replaces ESLint as the formatter and linter, with the family's shared settings in `scripts/biome-family.json`; `pnpm lint` checks formatting too, and `pnpm format` applies it. The code is formatted once to 120 columns. Nothing a user of the package sees has changed.
- `pnpm check` also holds every source file to at most 500 lines of code (`scripts/check-size.mjs`; blank lines, comments, tests and data files are not counted). TypeScript targets ES2022, treats an indexed read as possibly missing, and refuses switch fallthrough and unmarked overrides.

### Fixed

- The issue chooser's security link shows again: an unquoted colon had made `.github/ISSUE_TEMPLATE/config.yml` invalid YAML.

## [1.1.0] - 2026-10-14

The furigana, era-year and numeral tools are custom elements with the family's standard embed attributes and a shared builder, and the package has an English and Japanese documentation site with a checked example for every export. The existing functions and their results are unchanged.

### Added

- Furigana, Japanese era-year and numeral custom elements, a shared embed builder and validated iframe routes. Attributes reflect to properties; structured results and host callbacks are available, with composed JSON-safe native events.
- Share a package-independent embed builder for option controls, preview adapters, code tabs and shareable links.

### Changed

- Preserve repository-level guides and real source links for workspace SDKs, and include generated type-only entries in the shared documentation reference.
- Generate valid default imports and retain their native declaration names in the HTML and Markdown references.
- Budget the exhaustive docs browser walk by page count, retaining every page check and its original minimum deadline.
- Keep large resource catalogues on the docs entry index and the active resource beside core navigation, preserving all reference pages while avoiding repeated catalogues on every page.
- Add language-aware Docs and API navigation to the text-tool embed builder.
- Keep text-conversion results in local getters/callbacks; public embed events and frame messages carry status metadata only. Add the embed job to the English/Japanese documentation guides.
- The API link in the header reads "API" in English, so that the header takes the same number of rows in English and in Japanese on a phone, as the demo's test of a language change asks.
- The demo's test of the family footer counts eight groups and thirty-two packages, after the sports packages joined the list.
- Group the package family by kind, alphabetize each group, and include the geography packages and REST in Pieces in the shared footer and README.
- Update the shared family description for addresses in all seven supported countries, including France and Germany.

## [1.0.3] - 2026-10-09

Nothing that is exported has changed: the package's code is the same, and every export now carries the doc comment its documentation page is made from.

### Added

- A documentation site at https://johnmorrisdotca.github.io/hikidashi/docs/, in English and Japanese: a page for every export, with its definition, its parameters, what it returns and what `null` means, and examples that are run when the site is built, shown with what they print; Getting started, five how-to guides, two explanations, Troubleshooting & FAQ, and Upgrading (with Intl's Japanese calendar, wanakana and kuromoji compared); the changelog; search that runs in the browser; `llms.txt` and `llms-full.txt`. `api.html` stays, as an index whose old anchors each lead to the export's page.
- Every export has a doc comment with `@param`, `@returns` and an `@example`, so an editor shows them on hover.
- The README's title carries the English job beside the name, "Hikidashi 引き出し — Japanese text tools for JavaScript", and so does the npm description; the README has a size badge (6.4 kB minified and gzipped, measured with esbuild), an npm provenance badge, links to the documentation, and a note on installing the package under an English name (`npm install japanese-text@npm:@johnmorrisdotca/hikidashi`).
- Repository only: `scripts/docs-site.mjs`, the family's documentation site generator, with `pnpm docs:site`, `pnpm docs:check` and `pnpm size`; `src/docs-site.test.js` and `e2e/docs-site.demo.mjs`; `docs/ROLLOUT.md`, the steps by which every package of the family adopts it; `scripts/social-preview.mjs`, which makes each package's 1280×640 social preview.

### Changed

- The README's section on the drawers keeps each drawer's first calls and the era table, and points to the documentation's "How each drawer works", where the longer explanations now are, in full.
- The demo's header has a Docs link beside the API reference.

## [1.0.2] - 2026-10-06

Nothing that was exported has changed. The README is the family's one layout, in full.

### Added

- The README has a picture of the demo on a desk and on a phone, in light and dark, taken from the demo by `pnpm screenshots:readme` (the pictures are in `docs/images/` and are not in the package), a picture of each of the six drawers' panels, an Examples section of seven examples that run, examples for React, Vue, Svelte and Angular, a Theming section and an Accessibility section.
- `pnpm test:readme` type-checks and runs every TypeScript and JavaScript example in the README against the built package, as a job of its own in CI; `src/readme.test.js` holds the README to the family's standard (sections in order, languages on code fences, pictures with alt text and a caption, no marketing words, version pins) in `pnpm check`; `pnpm test:package` fails if a picture or anything under `docs/` is in the packed package.

### Changed

- `pnpm pictures` is `pnpm screenshots:readme`, and takes WebP pictures in light and dark under `docs/images/`; `docs/desktop.jpg` and `docs/phone.jpg` are gone.
- The README's examples for `/align` and `/extract` now compile and run as written: they named a word list and a dictionary that were not defined, and the dictionary's value type is `WordClass[]`.
- Repository only: the package and everything it exports are unchanged. `CONTRIBUTING.md` is the family's one text with a section of its own for Hikidashi, held to the master in johnmorrisdotca/.github by `src/family.test.js`; `ci.yml` and `pages.yml` are the family's one text (`pnpm check`, the demo, and the package on Linux, macOS and Windows), and any jobs of the package's own after them.

### Fixed

- The API reference page wraps a long entry path instead of running about 2 px wider than a 360 px screen. Nothing the package exports has changed.

## [1.0.1] - 2026-10-05

Nothing that was exported has changed.

### Added

- A test holds every `@johnmorrisdotca/hikidashi@N` version pin in the README to this package's major version.

### Changed

- The family's list, in the README and in the demo's footer, names all twenty-four packages, Karakuri and Houseki included.
- The npm description is one sentence of 250 characters or fewer, so npm and its search show it whole; it is also the repository's About text. `homepage` is the demo site and `author` is `"John Morris"`, the same in every package.
- The GitHub Actions workflows use the current versions of the actions (checkout 7, setup-node 7, pnpm/action-setup 6; configure-pages 6, upload-pages-artifact 5 and deploy-pages 5 for Pages), which clears GitHub's Node 20 deprecation warning.

## [1.0.0] - 2026-10-01

A drawer of small Japanese text tools, taken out of UmaKuma, a Japanese study app by the same author, so that other tools can use them. Each drawer is an entry of its own, and the package has no data and no dependencies.

- **`@johnmorrisdotca/hikidashi/wareki`**: era years (和暦) both ways for 明治 to 令和. `parseEraYear` reads 令和6年, Heisei 3 and 令和元年; `eraYearsOf`, `eraYearOf` and `eraOnDate` go from a Western year or a day to its era year, answering a changeover year with both eras; each era carries its first and last day.
- **`/numerals`**: kanji numerals both ways: `parseJapaneseNumber` (一億二千万, 1億2000万, 2万5千, formal 壱万), `writeJapaneseNumber` (also formal), `readJapaneseNumber` (hiragana, with the sound changes), and `parseEnglishNumber` (words and romaji).
- **`/deinflect`**: `dictionaryForms` gives every dictionary form a conjugated verb or adjective could come from, with the kind of word it must be, for godan and ichidan verbs, i-adjectives, する and 来る (kana too); `wordClassesOf` reads a dictionary's parts of speech, plain or JMdict's tags.
- **`/align`**: `segmentWord` shares a reading out over a word's kanji, kana and okurigana; `kanjiAsWord`; `buildKanjiTest` makes a seeded かん字テスト.
- **`/extract`**: `extractFromText` pulls the words your dictionary knows and every kanji out of pasted text, capped and stripped of control characters; `wordCandidates`.
- **`/difficulty`**: `kanjiCost` and `sentenceDifficulty`, from the grades or frequency ranks you hold.
- A demo with a panel for each drawer, a Help switch, the cloth patches and English and Japanese, and browser tests (`pnpm test:demo`) at a phone's width and a desk's, in Chromium and WebKit.
