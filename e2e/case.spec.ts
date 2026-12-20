import { test, expect, type Page } from "@playwright/test";
import { subChapters } from "../content/chapters";
import pyeobom from "../content/pyeobom.json";

const phoneOrder = ["summary", "answer", "problem", "role", "process", "result", "lessons", "more"];
// Sections drawn as two-column rows (200px name | content) on wide screens: 1 ~ 5 and more.
const rowSteps = ["problem", "role", "process", "result", "lessons", "more"];

const box = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  });

test("case sections in order", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pyeobom");
  const sections = page.locator(".case > section[id]");
  const ids = await sections.evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(phoneOrder);
  const tops = await sections.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(tops).toEqual([...tops].sort((a, b) => a - b));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  expect((await box(page, "#answer")).top).toBeLessThan((await box(page, "#summary")).top);
});

test("summary is label list", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    await expect(page.locator("dl.summary dt")).toHaveText(pyeobom.summary.rows.map((r) => r.label));
    const pairs = await page.locator("dl.summary dt").evaluateAll((dts) =>
      dts.map((dt) => ({ dt: dt.getBoundingClientRect(), dd: dt.nextElementSibling!.getBoundingClientRect() })),
    );
    for (const { dt, dd } of pairs) {
      if (width === 390) expect(dt.bottom).toBeLessThanOrEqual(dd.top);
      else expect(Math.abs(dt.top - dd.top)).toBeLessThanOrEqual(4);
    }
  }
});

test("step rows by width", async ({ page }) => {
  for (const width of [1440, 1024, 1023, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    for (const id of rowSteps) {
      const h2 = await box(page, `#${id} > h2`);
      const body = await box(page, `#${id} > .step-body`);
      if (width >= 1024) expect(h2.right, `${id} @${width}`).toBeLessThan(body.left);
      else expect(h2.bottom, `${id} @${width}`).toBeLessThanOrEqual(body.top);
    }
  }
});

test("result table", async ({ page }) => {
  await page.goto("/pyeobom");
  const rows = page.locator("#result tbody tr");
  await expect(rows).toHaveCount(pyeobom.result.rows.length);
  const cells = await rows.evaluateAll((trs) =>
    trs.map((tr) =>
      [...tr.children].map((cell) => {
        const copy = cell.cloneNode(true) as HTMLElement;
        copy.querySelectorAll("sup").forEach((s) => s.remove());
        return copy.textContent!.trim();
      }),
    ),
  );
  expect(cells).toEqual(pyeobom.result.rows.map((r) => [r.when, r.what, r.value]));
  await expect(page.locator("#result .note")).toHaveText(pyeobom.result.notes);
});

test("case links", async ({ page }) => {
  await page.goto("/pyeobom");
  const hrefs = await page.locator("#more a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual([...subChapters.map((c) => c.href), ...pyeobom.more.links.map((l) => l.href)]);
  await expect(page.locator(`#lessons a[href="${pyeobom.lessons.link.href}"]`)).toHaveText(pyeobom.lessons.link.text);
  expect(pyeobom.lessons.link.href).toBe("/pyeobom/troubleshooting");
  await expect(page.locator(".panel a[target]")).toHaveCount(0);
});

test("no overflow on case", async ({ page }) => {
  for (const width of [320, 390, 1023, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits, `@${width}`).toBe(true);
  }
});
