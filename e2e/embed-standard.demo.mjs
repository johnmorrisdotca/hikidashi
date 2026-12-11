import { expect, test } from "@playwright/test";
import { serve } from "./demo.mjs";

const articleURL = "http://article.test:8396/";

test("the shared builder previews all three tools and writes every host format", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await serve(page);
  await page.goto("/builder.html?lang=ja");
  await expect(page.locator("#bld-stage ruby")).toBeVisible();
  await expect(page.locator("#bld-preview-title")).toHaveText("プレビュー");
  await expect(page.locator("#bld-copy")).toHaveText("コードをコピー");
  const optionGroups = page.locator("#bld-groups");
  for (const maker of ["furigana", "era", "numerals"]) {
    await page.locator(`#bld-makers [data-maker="${maker}"]`).click();
    await expect(page.locator(`#bld-stage hikidashi-${maker} .hk-result`)).not.toHaveText("");
    await expect(optionGroups.getByRole("heading")).toHaveText(["テキストの設定", "表示の設定"]);
    await expect(optionGroups.locator("details")).toHaveCount(0);
    for (const format of ["element", "iframe", "module", "react", "vue", "svelte", "angular", "html", "url"]) {
      await page.locator(`#bld-formats [data-format="${format}"]`).click();
      await expect(page.locator("#bld-code")).not.toHaveText("");
    }
  }
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= globalThis.innerWidth)).toBe(true);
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
    await page.locator('#bld-formats [data-format="iframe"]').click();
    const code = (await page.locator("#bld-code").textContent())
      .replaceAll("https://johnmorrisdotca.github.io/hikidashi/", `${baseURL}/`)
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
