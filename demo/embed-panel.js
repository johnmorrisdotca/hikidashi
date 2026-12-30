// The demo's "Put it in your page": Kazoku UI's embed panel, filled with these tools' choices and code.
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import { embedAddress, HEIGHTS, snippet, USUAL, WIDTHS } from "./snippets.js";

export function panelCredit({ lang }) {
  return lang === "ja"
    ? "Hikidashi は MIT ライセンスのオープンソースです。"
    : "Hikidashi is open source under the MIT licence.";
}

export function mountPanel() {
  const panel = document.getElementById("embed-panel");
  const rows = {
    tool: document.getElementById("embed-tool"),
    theme: document.getElementById("embed-theme"),
    size: document.getElementById("embed-size"),
  };
  const choices = { ...USUAL };
  const now = () => ({ ...choices, lang: document.documentElement.lang === "ja" ? "ja" : "en" });

  const refresh = () => {
    panel.setAttribute("lang", now().lang);
    panel.docsHref = now().lang === "ja" ? "docs/ja/index.html" : "docs/index.html";
    for (const [key, row] of Object.entries(rows))
      for (const button of row.children)
        button.setAttribute("aria-pressed", String(button.dataset.value === choices[key]));
    panel.setAttribute("size", String(WIDTHS[choices.size]));
    panel.setAttribute("aspect", String(HEIGHTS[choices.size] / WIDTHS[choices.size]));
    panel.openHref = embedAddress(now(), "");
    panel.update();
  };

  for (const [key, row] of Object.entries(rows))
    for (const button of row.children)
      button.addEventListener("click", () => {
        choices[key] = button.dataset.value;
        refresh();
      });

  panel.generate = ({ kind, preview }) => snippet(kind, now(), preview ? "" : undefined);
  /** The picture the code makes: the embed page itself, at the size chosen. */
  panel.preview = () => {
    const frame = document.createElement("iframe");
    frame.src = embedAddress(now(), "");
    frame.title = "Hikidashi";
    frame.width = String(WIDTHS[choices.size]);
    frame.height = String(HEIGHTS[choices.size]);
    frame.dataset.testid = "embed-preview";
    return frame;
  };
  panel.credits = () => panelCredit(now());
  new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ["lang"] });
  refresh();
}
