import { FAMILY, FAMILY_GROUPS } from "@johnmorrisdotca/kazoku-ui/family-template";
import { expect, test } from "@playwright/test";

import { noSidewaysScroll, open, speak } from "./demo.mjs";

test("the family groups remain readable and translate on phones and desks", async ({ page }, info) => {
  const errors = await open(page);
  const group = FAMILY_GROUPS.find((one) => one.members.includes("hikidashi"));
  const shown = page.locator("footer [data-kind]").filter({ has: page.locator('[aria-current="page"]') });
  await expect(shown.locator(".fam-stat b")).toHaveText(group.en);
  await expect(shown.locator("ul a")).toHaveText(group.members.map((id) => FAMILY.find((one) => one.id === id).name));
  await expect(page.locator('footer a[aria-current="page"]')).toHaveText("Hikidashi");
  await noSidewaysScroll(page);
  await speak(page, "ja", info);
  await expect(shown.locator(".fam-stat b")).toHaveText(group.ja);
  await noSidewaysScroll(page);
  await speak(page, "en", info);
  await expect(shown.locator(".fam-stat b")).toHaveText(group.en);
  expect(errors).toEqual([]);
});
