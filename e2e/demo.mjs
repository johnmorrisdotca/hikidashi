// The demo tests fulfil requests for the built site inside Playwright, without opening a socket.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect } from "@playwright/test";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
/** Serve `site/` at the test project's base URL. */
export async function serve(page) {
  if (!existsSync(join(site, "index.html")))
    throw new Error("site/ is not built: run `pnpm site` first (`pnpm test:demo` does)");
  await page.route("/**", (route) => {
    const { pathname } = new URL(route.request().url());
    const file = join(site, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ path: file });
  });
}

/** Collect anything the page complains of. */
function listen(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  return errors;
}

export const at = (id) => `[data-testid="${id}"]`;

/** Open the demo with a query and wait until its panels are written; returns what the page complains of. */
export async function open(page, query = "") {
  const errors = listen(page);
  await serve(page);
  await page.goto(`/${query}`);
  await page.waitForSelector('main[data-ready="true"]');
  return errors;
}

/** Type into a field the way a person does, replacing what is there. */
export async function type(page, id, text) {
  const field = page.locator(at(id));
  if (!(await field.isVisible())) await page.locator(`#tools [aria-controls="${id.split("-")[0]}"]`).click();
  await field.fill(text);
}

/** Nothing the demo drew sits beyond the page's own width. */
export async function noSidewaysScroll(page) {
  const [scroll, client] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(scroll).toBeLessThanOrEqual(client);
}

/** Tap, as a finger would where the page is touched and as a mouse where it is not. */
export async function tap(page, selector, testInfo) {
  const target = typeof selector === "string" ? page.locator(selector).first() : selector;
  await target.scrollIntoViewIfNeeded();
  if (testInfo.project.use.hasTouch === true) await target.tap();
  else await target.click();
}

/** Choose the page's language with the header's button. */
export async function speak(page, lang, testInfo) {
  await tap(page, "header kazoku-language-picker button.opener", testInfo);
  await tap(page, `kazoku-language-picker button[data-v="${lang}"]`, testInfo);
  await page.keyboard.press("Escape");
}

/** Press something in the header's Menu (a cloth, Help), then close it. */
export async function inMenu(page, selector, testInfo) {
  await tap(page, "header kazoku-menu.fam-menu button.opener", testInfo);
  await tap(page, `header kazoku-menu.fam-menu ${selector}`, testInfo);
  await page.keyboard.press("Escape");
}
