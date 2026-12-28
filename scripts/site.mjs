// Builds the static demo for GitHub Pages into ./site: the page, written here from the family's
// shared header and footer, with the family's stylesheet, Hikidashi's own, the page's script and the
// compiled library beside it.
import { appendFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import process from "node:process";

import { familyCssPath } from "@johnmorrisdotca/kazoku-ui/family-style";
import {
  FAMILY_EMBED_BUILDER_WORDS,
  FAMILY_SCRIPT,
  familyEmbedBuilder,
  familyFooter,
  familyHead,
  familyHeader,
  familyUnreviewed,
  withFamilyTabs,
} from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml, pageHeaderHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { build } from "esbuild";
import { publishThumbnails, thumbnailHead } from "./family-thumbnail.mjs";

const id = "hikidashi";
const ALT =
  "Hikidashi: 引き出し with its reading over each kanji, 一億二千万 in kanji, formal kanji and said aloud, and 2019 as 令和元年 and 平成31年.";
const BUILDER_HEADER = {
  en: {
    name: "Hikidashi 引き出し",
    what: "Embed builder",
    description: "Choose a tool and copy the code for your page.",
  },
  ja: {
    name: "引き出し Hikidashi",
    what: "埋め込みコードの作成",
    description: "ツールを選んで、コードをコピーできます。",
  },
};
const { credits } = JSON.parse(readFileSync("docs/site.json", "utf8"));
const footer = familyFooter({ id, credits: credits.en, creditsJa: credits.ja, creditsHref: credits.href });
const filled = (html, frame) => html.replace(/<!--frame:([a-z]+)-->/g, (_match, key) => frame[key]);

rmSync("site", { recursive: true, force: true });
mkdirSync("site", { recursive: true });
cpSync("demo", "site", { recursive: true });
cpSync(familyCssPath(), "site/family.css");
// Darken the light theme's muted text over the page background; the docs copy this built stylesheet too.
appendFileSync("site/family.css", "\nbody { --muted: light-dark(#5f645d, #a09d93); }\n");
cpSync("dist", "site/dist", { recursive: true });

const parts = {
  "<!--family:head-->": familyHead({
    id,
    title: "Hikidashi · Japanese era dates, kanji numerals, verb dictionary forms and more",
    description:
      "Small Japanese text tools you can try in your browser: era years and dates (令和6年 to 2024 and back), kanji numerals both ways, the dictionary forms of a conjugated verb, a reading shared out over its kanji, words pulled from pasted text, and sentence difficulty. Free and open source, in English and Japanese.",
    ogTitle: "Hikidashi: a drawer of Japanese text tools",
    ogDescription:
      "Era dates, kanji numerals, verb dictionary forms, readings over kanji, pasted-text extraction and sentence difficulty. No data, no dependencies.",
  }),
  "<!-- family:thumbnail -->": thumbnailHead(JSON.parse(readFileSync("package.json", "utf8")), { alt: ALT }),
  "<!-- family:header -->": familyHeader({
    id,
    links: [
      { href: "docs/index.html", say: "pageDocs" },
      { href: "api.html", say: "pageApi" },
      { href: "builder.html", say: "pageBuilder" },
    ],
  }),
  "<!-- family:unreviewed -->": familyUnreviewed({ id }),
  "<!-- family:footer -->": footer,
  "<!-- family:script -->": `<script>${FAMILY_SCRIPT}</script>`,
};
let page = readFileSync("demo/index.html", "utf8");
for (const [mark, part] of Object.entries(parts)) {
  if (!page.includes(mark)) throw new Error(`demo/index.html has no ${mark}`);
  page = page.replace(mark, () => part);
}
writeFileSync("site/index.html", withFamilyTabs(page, { id, docs: "docs/index.html", api: "api.html" }));
// The family's card, dark card and icon, at <site>/thumbnail.png, thumbnail-dark.png and icon.png.
publishThumbnails(".", "site");
writeFileSync(
  "site/family-embed-builder.js",
  `export const FAMILY_EMBED_BUILDER_WORDS = ${JSON.stringify(FAMILY_EMBED_BUILDER_WORDS)};\nexport ${familyEmbedBuilder.toString()};\n`,
);
const builderParts = {
  head: familyHead({
    id,
    title: "Hikidashi · build a Japanese text embed",
    description: "Preview furigana, Japanese era years and numerals and copy the embed code.",
  }),
  builderHeader: familyHeader({
    id,
    links: [
      { href: "./", say: "toGallery" },
      { href: "docs/index.html", say: "pageDocs" },
      { href: "api.html", say: "pageApi" },
    ],
  }),
  unreviewed: familyUnreviewed({ id }),
  script: `<script>${FAMILY_SCRIPT}</script>
    <script type="module" src="kazoku-parts.js"></script>
    <script type="module" src="page-frame.js"></script>`,
};
writeFileSync(
  "site/builder.html",
  filled(
    readFileSync("demo/builder.html", "utf8").replace(
      /<!-- ?family:([A-Za-z]+) ?-->/g,
      (_match, key) => builderParts[key],
    ),
    { header: pageHeaderHtml(BUILDER_HEADER), credits: footer },
  ),
);

// The embed pages carry the small credit line.
cpSync("demo/embed", "site/embed", { recursive: true });
for (const tool of ["furigana", "era", "numerals"])
  writeFileSync(
    `site/embed/${tool}/index.html`,
    filled(readFileSync(`demo/embed/${tool}/index.html`, "utf8"), {
      credits: pageCreditsHtml(
        { en: ["Made with the Hikidashi package (MIT)."], ja: ["Hikidashi パッケージで作っています（MIT）。"] },
        { href: "https://johnmorrisdotca.github.io/hikidashi/", embed: true },
      ),
    }),
  );

const bundle = (options) => build({ bundle: true, format: "esm", minify: true, logLevel: "silent", ...options });
await bundle({
  stdin: { contents: 'import "@johnmorrisdotca/kazoku-ui/page-frame/define";\n', resolveDir: process.cwd() },
  outfile: "site/page-frame.js",
});
// "Put it in your page": Kazoku UI's embed panel, filled with this package's choices and code.
await bundle({ entryPoints: ["demo/embed-panel.js"], outfile: "site/embed-panel.js", allowOverwrite: true });
console.log("site/ is ready: serve it, or let the Pages workflow publish it.");
