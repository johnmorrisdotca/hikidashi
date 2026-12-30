import { expect, test } from "@playwright/test";
import { serve, speak } from "./demo.mjs";

for (const path of ["/", "/builder.html"]) {
  test(`Docs follows the selected language on ${path}`, async ({ page }, info) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await serve(page);
    await page.goto(`${path}?lang=ja&seed=42`);
    const desk = page.locator('header nav > a[data-say="pageDocs"]');
    const phone = !(await desk.isVisible());
    const docs = phone ? page.locator('header kazoku-menu.fam-menu [data-say="pageDocs"]') : desk;
    await expect(docs).toHaveText("ドキュメント");
    await expect(docs).toHaveAttribute("href", "docs/ja/index.html");
    const panelDocs = page.locator("kazoku-embed-panel [part=docs]");
    await expect(panelDocs).toHaveAttribute("href", "docs/ja/index.html");
    await speak(page, "en", info);
    await expect(docs).toHaveAttribute("href", "docs/index.html");
    await expect(panelDocs).toHaveAttribute("href", "docs/index.html");
    await speak(page, "ja", info);
    if (phone) await page.locator("header kazoku-menu.fam-menu button.opener").click();
    await docs.click();
    await expect(page).toHaveURL("/docs/ja/index.html");
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    expect(errors).toEqual([]);
  });
}
test("API anchors lead through a reference and back to the native table", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await serve(page);
  await page.goto("/api.html");
  await expect(page.locator("main h1")).toHaveText("Hikidashi API: every export");
  expect(await page.locator("article[id]").count()).toBeGreaterThan(40);
  await page.locator("#wareki-westernYearFor h3 a").click();
  await expect(page.locator("h1")).toContainText("westernYearFor");
  await expect(page.locator("main")).toContainText("era");
  await page.getByRole("button", { name: /Language/ }).click();
  await page.locator('header .lang a[data-lang="ja"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  const link = page.locator("header nav > a").filter({ hasText: "デモ" });
  if (!(await link.isVisible())) await page.locator("header kazoku-menu.fam-menu button.opener").click();
  await page.getByRole("link", { name: "デモ", exact: true }).click();
  await expect(page.locator('[data-testid="wareki-panel"]')).toBeVisible();
  expect(errors).toEqual([]);
});
