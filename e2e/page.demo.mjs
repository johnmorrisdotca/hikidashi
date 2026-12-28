// The page around the drawers: the family's header, the embed panel and the credit line.
import { expect, test } from "@playwright/test";

import { snippet, USUAL } from "../demo/snippets.js";
import { open, serve, speak, tap } from "./demo.mjs";

test("Put it in your page follows the choices and the language, and shows the tool", async ({ page }, info) => {
  const errors = await open(page);
  await tap(page, "#tab-use", info);
  const panel = page.locator("#embed-panel");
  await expect(panel.locator("pre")).toContainText(snippet("html", USUAL).split("\n")[1]);
  await tap(page, '#embed-tool [data-value="era"]', info);
  await expect(panel.locator("pre")).toContainText("<hikidashi-era ");
  await expect(page.frameLocator('[data-testid="embed-preview"]').locator(".hk-result")).toContainText("令和元年");
  await speak(page, "ja", info);
  await expect(page.locator("#embed-title")).toHaveText("自分のページに入れる");
  await expect(panel.locator("pre")).toContainText('lang="ja"');
  await expect(page.locator('header nav > a[data-say="pageApi"]')).toHaveText("API");
  expect(errors).toEqual([]);
});

for (const path of ["/", "/builder.html"]) {
  test(`${path} keeps the header the same height in both languages`, async ({ page }, info) => {
    await serve(page);
    await page.goto(path);
    const box = () =>
      page.evaluate(() => [
        Math.round(document.querySelector("header").getBoundingClientRect().height),
        Math.round(document.querySelector("header").getBoundingClientRect().bottom),
      ]);
    await expect(page.locator("header .intro")).toBeVisible();
    const english = await box();
    await speak(page, "ja", info);
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    expect(await box()).toEqual(english);
  });
}

test("every page says what it is and where it comes from", async ({ page }) => {
  await serve(page);
  for (const path of ["/", "/builder.html", "/embed/furigana/"]) {
    await page.goto(path);
    if (path.startsWith("/embed/")) await expect(page.locator("kazoku-page-credits")).toBeVisible();
    else await expect(page.locator("footer .fam-notes")).toContainText("KANJIDIC2");
  }
});
