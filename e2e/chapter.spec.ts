import { test, expect } from "@playwright/test";
import { readingOrder } from "../content/chapters";

test("one panel per chapter", async ({ page }) => {
  for (const { href } of readingOrder) {
    await page.goto(href);
    await expect(page.locator(".panel"), href).toHaveCount(1);
    await expect(page.locator(".panel h1"), href).toHaveCount(1);
  }
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("panel keeps page end on phone", async ({ page }) => {
    for (const href of ["/specs", "/support"]) {
      await page.goto(href);
      await expect(page.locator("#toc"), href).toBeVisible();
      await expect(page.locator(".page-bar"), href).toBeVisible();
    }
  });
});
