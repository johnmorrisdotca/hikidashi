import { expect, test } from "@playwright/test";
import { serve } from "./demo.mjs";

const articleURL = "http://article.test:8396/";
const site = "https://johnmorrisdotca.github.io/hikidashi/";
const formats = {
  element: '<script type="module" src=',
  iframe: "<iframe src=",
  module: "document.createElement(",
  react: "export function Example()",
  vue: "<script setup>",
  svelte: "<script>\n",
  angular: "@Component(",
  html: '<script type="module" src=',
  url: site,
};
const inputs = {
  furigana: ["text", "reading"],
  era: ["era-value", "format", "gannen"],
  numerals: ["numerals-value", "mode", "formal"],
};

test("the shared builder previews all three tools and writes every host format", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await serve(page);
  await page.goto("/builder.html?lang=ja");
  await expect(page.locator("#bld-stage ruby")).toBeVisible();
  await expect(page.locator("#bld-preview-title")).toHaveText("プレビュー");
  const panel = page.locator("#bld-embed");
  await expect(panel.locator("[part=copy]")).toHaveText("コードをコピー");
  await expect(panel.locator("[part=note]")).toHaveText("コードには、必須の設定と、初期値から変更した設定が含まれます。");
  await expect(panel.locator("[part=credits]")).toContainText("Hikidashi は MIT");
  await expect(panel.locator("[part=docs]")).toHaveAttribute("href", "docs/ja/index.html");
  await expect(panel.locator("[part=preview]")).toBeHidden();
  await expect(panel.locator("[part=size]")).toBeHidden();
  await expect(panel.locator('button[slot="actions"]')).toHaveText([
    "このテキストツールへのリンクをコピー",
    "最初からやり直す",
  ]);
  await expect(page.locator("#bld-makers button")).toHaveCount(3);
  const optionGroups = page.locator("#bld-groups");
  for (const [maker, fields] of Object.entries(inputs)) {
    await page.locator(`#bld-makers [data-maker="${maker}"]`).click();
    await expect(page.locator(`#bld-stage hikidashi-${maker} .hk-result`)).not.toHaveText("");
    await expect(optionGroups.getByRole("heading")).toHaveText(["テキストの設定", "表示の設定"]);
    await expect(optionGroups.locator("details")).toHaveCount(0);
    const options = [...fields, "size", "width", "theme", "lang", "label"];
    await expect(optionGroups.locator("[data-option]")).toHaveCount(options.length);
    for (const option of options) await expect(optionGroups.locator(`[data-option="${option}"]`)).toBeVisible();
    await expect(panel.getByRole("tab")).toHaveCount(9);
    await expect(panel.locator("[part=open]")).toHaveAttribute("href", new RegExp(`^embed/${maker}/\\?`));
    for (const [format, marker] of Object.entries(formats)) {
      const tab = panel.locator(`[data-kind="${format}"]`);
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
      await expect(panel.locator("[part=code]")).toContainText(marker);
      await expect(page).toHaveURL(new RegExp(`&show=${format}$`));
    }
  }
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= globalThis.innerWidth)).toBe(true);
});

test("the embed link, iframe and URL use the page language when the tool language is unset", async ({ page }) => {
  await serve(page);
  await page.goto("/builder.html?lang=ja");
  await page.locator('#bld-makers [data-maker="era"]').click();
  await page.locator("#opt-era-value").fill("2026-02-30");
  await page.locator('#opt-lang [data-value=""]').click();
  await expect(page.locator("#bld-stage [role=status]")).toHaveText("入力を読み取れません。値を確認してください。");
  const panel = page.locator("#bld-embed");
  const address = "embed/era/?value=2026-02-30&size=medium&lang=ja";
  await expect(panel.locator("[part=open]")).toHaveAttribute("href", address);
  await panel.locator('[data-kind="url"]').click();
  await expect(panel.locator("[part=code]")).toHaveText(site + address);
  await panel.locator('[data-kind="iframe"]').click();
  await expect(panel.locator("[part=code]")).toContainText(`src="${site}${address.replaceAll("&", "&amp;")}"`);
});

test("the builder copies the code and the setup, restores the tab and starts again", async ({ page }) => {
  await serve(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          globalThis.copied = text;
        },
      },
    });
  });
  await page.goto("/builder.html?lang=en");
  const panel = page.locator("#bld-embed");
  await expect(panel.getByRole("tab")).toHaveText([
    "Custom element",
    "iframe",
    "ES module",
    "React 19",
    "Vue",
    "Svelte",
    "Angular",
    "Plain HTML",
    "iframe URL",
  ]);
  await expect(panel.locator("[part=docs]")).toHaveAttribute("href", "docs/index.html");
  await expect(panel.locator("[part=note]")).toHaveText(
    "The code includes required settings and any other settings you changed from their defaults.",
  );
  await expect(panel.locator("[part=credits]")).toContainText("Hikidashi is open source under the MIT licence.");
  await page.locator('#opt-size [data-value="large"]').click();
  await panel.locator('[data-kind="url"]').click();
  const code = panel.locator("[part=code]");
  await expect(code).toContainText("size=large");
  const address = await panel.locator("[part=open]").getAttribute("href");
  await expect(code).toHaveText(site + address);
  await panel.locator("[part=copy]").click();
  await expect.poll(() => page.evaluate(() => globalThis.copied)).toBe(await code.textContent());
  await page.locator("#bld-link").click();
  await expect.poll(() => page.evaluate(() => globalThis.copied)).toBe(page.url());
  const link = await page.evaluate(() => globalThis.copied);
  await page.goto("about:blank");
  await page.goto(link);
  await expect(panel.locator('[data-kind="url"]')).toHaveAttribute("aria-selected", "true");
  await expect(code).toContainText("size=large");
  await page.locator("#bld-reset").click();
  await expect(code).toContainText("size=medium");
});

test("furigana uses native ruby, era boundaries and numeral conversions use the core", async ({ page }) => {
  await serve(page);
  await page.goto("/embed/furigana/?text=食べる&reading=たべる&size=small");
  await expect(page.locator("ruby rt")).toHaveText("た");
  expect(await page.locator("hikidashi-furigana").evaluate((element) => element.result)).toEqual([
    { text: "食", kind: "kanji", reading: "た" },
    { text: "べる", kind: "okurigana", reading: "べる" },
  ]);
  await page.goto("/embed/era/?value=2019-05-01&gannen=off");
  await expect(page.locator(".hk-result")).toHaveText("令和1年");
  await page.locator("hikidashi-era").evaluate((element) => {
    element.gannen = true;
    element.value = "1989-01-07";
  });
  await expect(page.locator(".hk-result")).toHaveText("昭和64年");
  await page.goto("/embed/numerals/?value=12345&mode=write");
  await expect(page.locator(".hk-result")).toHaveText("一万二千三百四十五");
  await page.locator("hikidashi-numerals").evaluate((element) => {
    element.mode = "parse";
    element.value = "一億二千万";
  });
  expect(await page.locator("hikidashi-numerals").evaluate((element) => element.result)).toBe(120000000);
});
test("custom tags, reflected properties, JSON events and label/width restoration work in shadow roots", async ({
  page,
}) => {
  await serve(page);
  await page.goto("/embed/furigana/");
  await expect(page.locator("ruby")).toBeVisible();
  const result = await page.evaluate(async () => {
    const { defineNumerals } = await import("../../dist/element.js");
    defineNumerals("article-number");
    defineNumerals("article-number");
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    document.body.append(host);
    const number = document.createElement("article-number");
    number.style.width = "270px";
    number.setAttribute("role", "note");
    number.setAttribute("aria-label", "Original");
    shadow.append(number);
    number.label = "Article";
    number.width = 320;
    const heard = new Promise((resolve) =>
      document.addEventListener(
        "hikidashi-change",
        (event) =>
          resolve({
            bubbles: event.bubbles,
            composed: event.composed,
            detail: JSON.parse(JSON.stringify(event.detail)),
          }),
        { once: true },
      ),
    );
    number.value = 123;
    const detail = await heard;
    number.label = null;
    number.width = null;
    return {
      detail,
      width: number.style.width,
      role: number.getAttribute("role"),
      label: number.getAttribute("aria-label"),
      result: number.result,
      style: shadow.querySelector("style") !== null,
    };
  });
  expect(result).toMatchObject({
    detail: { bubbles: true, composed: true, detail: { kind: "numerals", valid: true } },
    width: "270px",
    role: "note",
    label: "Original",
    result: "百二十三",
    style: true,
  });
});
for (const maker of ["furigana", "era", "numerals"])
  test(`copied ${maker} iframe forwards plain detail and fits a narrow article`, async ({ baseURL, page }) => {
    await serve(page);
    await page.goto("/builder.html?lang=en");
    await expect(page.locator("#bld-stage ruby")).toBeVisible();
    await page.locator(`#bld-makers [data-maker="${maker}"]`).click();
    await page.locator('#bld-embed [data-kind="iframe"]').click();
    const code = (await page.locator("#bld-embed [part=code]").textContent())
      .replaceAll(site, `${baseURL}/`)
      .replace('loading="lazy"', "");
    await page.route(articleURL, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<style>body{margin:0;width:320px}</style><script>window.messages=[];addEventListener('message',e=>messages.push(e.data));</script>${code}`,
      }),
    );
    await page.goto(articleURL);
    await expect(page.frameLocator("iframe").locator(".hk-result")).not.toHaveText("");
    await expect
      .poll(() => page.evaluate(() => globalThis.messages.some((m) => m.type === "hikidashi-load")))
      .toBe(true);
    expect(
      await page.evaluate(() =>
        globalThis.messages
          .filter((m) => m.type !== "hikidashi-error")
          .every((m) => !Object.hasOwn(m.detail, "result")),
      ),
    ).toBe(true);
    const frame = page.frames().find((f) => f.url().startsWith(`${baseURL}/embed/`));
    expect(
      await frame.evaluate(
        () =>
          document.documentElement.scrollHeight <= globalThis.innerHeight &&
          document.documentElement.scrollWidth <= globalThis.innerWidth &&
          localStorage.length === 0,
      ),
    ).toBe(true);
  });
test("invalid inputs are visible plain text and malformed enums are ignored", async ({ page }) => {
  await serve(page);
  await page.goto("/embed/era/?value=2026-02-30&lang=ja&label=%3Cimg%3E&theme=bad&width=Infinity&gannen=bad");
  await expect(page.getByRole("status")).toHaveText("入力を読み取れません。値を確認してください。");
  await expect(page.locator("hikidashi-era")).toHaveAttribute("aria-label", "<img>");
  expect(await page.locator("img").count()).toBe(0);
  await expect(page.locator("hikidashi-era")).not.toHaveAttribute("theme", /.*/);
  await expect(page.locator("hikidashi-era")).not.toHaveAttribute("width", /.*/);
  await expect(page.locator("hikidashi-era")).not.toHaveAttribute("gannen", /.*/);
});
