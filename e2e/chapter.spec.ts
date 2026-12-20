import { test, expect } from "@playwright/test";
import { readingOrder } from "../content/chapters";
import specs from "../content/specs.json";

const markOf = (word: string) => specs.legend.find((l) => l.word === word)!.mark;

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

test("specs shows five competencies", async ({ page }) => {
  await page.goto("/specs");
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(5);
  await expect(rows.locator("> :first-child")).toHaveText(specs.competencies.map((c) => c.name));
});

test("verdict has a word", async ({ page }) => {
  await page.goto("/specs");
  const cells = page.locator(`tbody [data-label="${specs.columns.verdict}"]`);
  await expect(cells).toHaveCount(specs.competencies.length);
  for (const [i, c] of specs.competencies.entries()) {
    const cell = cells.nth(i);
    await expect(cell.locator(".visually-hidden")).toHaveText(c.verdict);
    expect(["강함", "약함", "없음"]).toContain(c.verdict);
    await expect(cell.locator("[aria-hidden=true]")).toHaveText(markOf(c.verdict));
    expect(["○", "△", "×"]).toContain(markOf(c.verdict));
  }
});

test("ref marks reach the list", async ({ page }) => {
  await page.goto("/specs");
  const marks = await page.locator(`sup a[href^="#ref-"]`).evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  expect(marks.length).toBeGreaterThan(0);
  for (const href of marks) await expect(page.locator(`li${href}`), href).toHaveCount(1);
  await expect(page.locator(".refs li")).toHaveCount(specs.refs.length);
  expect(specs.refs.length).toBe(9);
});

test("ref links are repo files", async ({ page }) => {
  await page.goto("/specs");
  const hrefs = await page.locator(".refs a").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.map((h) => decodeURI(h))).toEqual(specs.refs.flatMap((r) => r.links.map((l) => l.href)));
  for (const h of hrefs) expect(h).toMatch(/^https:\/\/github\.com\/mini-cs\//);
  await expect(page.locator(".refs a[target]")).toHaveCount(0);
});

for (const width of [320, 390]) {
  test(`specs stacks on phone at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/specs");
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits).toBe(true);
    await expect(page.locator("tbody tr").first().locator("td").first()).toHaveCSS("display", "block");
  });
}

test("specs has no small sample numbers", async ({ page }) => {
  await page.goto("/specs");
  const text = await page.locator("main").innerText();
  expect(text).not.toContain("21명");
  expect(text).not.toContain("1건");
});
