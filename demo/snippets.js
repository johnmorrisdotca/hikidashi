// The code of "Put it in your page" for the choices made, one text for each way a page is made. No imports: the panel
// and a test read it, and the files in examples/ hold the same text at the usual choices.
const SITE = "https://johnmorrisdotca.github.io/hikidashi/";
const CDN = "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/hikidashi@1/dist/element-define.js";
const DEFINE = "@johnmorrisdotca/hikidashi/element/define";
const TITLES = {
  en: { furigana: "Furigana", era: "Japanese era year", numerals: "Japanese numerals" },
  ja: { furigana: "ふりがな", era: "和暦", numerals: "漢数字" },
};
const VALUES = {
  furigana: { text: "食べる", reading: "たべる" },
  era: { value: "2019-05-01" },
  numerals: { value: "12345" },
};

/** The frame's width and height at each size, in pixels: room for the tool and the credit line under it. */
export const WIDTHS = { small: 320, medium: 480, large: 640 };
export const HEIGHTS = { small: 120, medium: 140, large: 160 };

export const USUAL = { tool: "furigana", size: "medium", theme: "auto", lang: "en" };

/** The element's attributes for these choices: the theme and the language are written only when they change something. */
export function toolAttributes({ tool, size, theme, lang }) {
  return { ...VALUES[tool], size, ...(theme === "auto" ? {} : { theme }), ...(lang === "ja" ? { lang } : {}) };
}

/** The embed page's address for these choices: `base` is "" for this site's own copy. */
export function embedAddress(choices, base = SITE) {
  return `${base}embed/${choices.tool}/?${new URLSearchParams(toolAttributes(choices))}`;
}

const escaped = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const tag = ({ tool }) => `hikidashi-${tool}`;
const component = ({ tool }) => `Japanese${tool[0].toUpperCase()}${tool.slice(1)}`;

/** The attributes as the lines of an object in code. */
const object = (choices, pad) =>
  Object.entries(toolAttributes(choices))
    .map(([name, value]) => `${pad}${name}: ${JSON.stringify(value)},`)
    .join("\n");

const html = (choices) => `<script type="module" src="${CDN}"></script>
<${tag(choices)} ${Object.entries(toolAttributes(choices))
  .map(([name, value]) => `${name}="${escaped(value)}"`)
  .join(" ")}></${tag(choices)}>`;

const module = (choices) => `import "${DEFINE}";

const tool = document.createElement("${tag(choices)}");
for (const [name, value] of Object.entries({
${object(choices, "  ")}
}))
  tool.setAttribute(name, value);
document.querySelector("#tool")!.append(tool);`;

const react = (choices) => `import "${DEFINE}";
import { createElement } from "react";

export function ${component(choices)}() {
  return createElement("${tag(choices)}", {
${object(choices, "    ")}
  });
}`;

const vue = (choices) => `import "${DEFINE}";
import { createApp, h } from "vue";

createApp({
  render: () => h("${tag(choices)}", {
${object(choices, "    ")}
  }),
}).mount("#tool");`;

const iframe = (choices, base) =>
  `<iframe src="${escaped(embedAddress(choices, base))}" title="${TITLES[choices.lang][choices.tool]}" width="${WIDTHS[choices.size]}" height="${HEIGHTS[choices.size]}" style="border:0;max-width:100%" loading="lazy"></iframe>`;

const KINDS = { html, module, react, vue, iframe };

export const snippet = (kind, choices, base) => KINDS[kind](choices, base);
