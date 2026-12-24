import process from "node:process";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { serve } from "./demo.mjs";

const pages = [
  { name: "demo", url: "/?lang=en&help=off", ready: 'main[data-ready="true"]' },
  { name: "builder", url: "/builder.html?lang=en&help=off", ready: "#bld-stage ruby" },
  { name: "documentation", url: "/docs/index.html", ready: "main#content h1" },
];

for (const { name, url, ready } of pages) {
  for (const colorScheme of ["light", "dark"]) {
    test(`${name} passes axe in ${colorScheme} mode`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium-desk", "axe scans the desktop views");
      await page.emulateMedia({ colorScheme });
      await serve(page);
      await page.goto(url);
      await expect(page.locator(ready)).toBeVisible();

      // The preview frame of "Put it in your page" is the embed page, checked by the embed tests.
      const { violations } = await new AxeBuilder({ page }).options({ iframes: name !== "demo" }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  }

  test(`${name} matches its screenshot`, async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium-desk" || process.platform !== "linux" || process.arch !== "arm64",
      "the baselines use Chromium and the Linux ARM64 fonts from the CI image",
    );
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await serve(page);
    await page.goto(url);
    await expect(page.locator(ready)).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await expect(page).toHaveScreenshot(`${name}.png`, { animations: "disabled", caret: "hide" });
  });
}
