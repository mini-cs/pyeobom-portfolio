import { test, expect } from "@playwright/test";
import next from "../content/next.json";

test("next shows plan", async ({ page }) => {
  await page.goto("/next");
  await expect(page.getByText("이 장은 준비하고 있어요")).toHaveCount(0);
  await expect(page.locator(".plan-goal")).toHaveText(next.goal);
  const items = page.locator(".plan-board > li");
  await expect(items).toHaveCount(3);
  await expect(items.locator("h2")).toHaveText(next.builds.map((b) => b.title));
  await expect(items.locator(".plan-when")).toHaveText(next.builds.map((b) => b.when));
  await expect(page.locator(".plan-facts dt")).toHaveText(next.facts.map((f) => f.label));
});

test("next board by width", async ({ page }) => {
  for (const width of [1440, 1024, 1023, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/next");
    const boxes = await page.locator(".plan-board > li").evaluateAll((ls) =>
      ls.map((l) => {
        const r = l.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom };
      }),
    );
    expect(boxes, `@${width}`).toHaveLength(3);
    const pairs = await page.locator(".plan-facts dt").evaluateAll((dts) =>
      dts.map((dt) => {
        const a = dt.getBoundingClientRect();
        const b = dt.nextElementSibling!.getBoundingClientRect();
        return { dtTop: a.top, dtBottom: a.bottom, ddTop: b.top };
      }),
    );
    expect(pairs, `@${width}`).toHaveLength(next.facts.length);
    if (width >= 1024) {
      for (const b of boxes) expect(Math.abs(b.top - boxes[0].top), `@${width}`).toBeLessThanOrEqual(1);
      for (const p of pairs) expect(Math.abs(p.ddTop - p.dtTop), `@${width}`).toBeLessThanOrEqual(4);
    } else {
      // Stacked items touch: each starts where the one above ends.
      for (let i = 1; i < boxes.length; i++)
        expect(boxes[i].top, `@${width} item ${i + 1}`).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
      for (const p of pairs) expect(p.dtBottom, `@${width}`).toBeLessThanOrEqual(p.ddTop);
    }
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits, `@${width}`).toBe(true);
  }
});

test("next zero has denominator", async ({ page }) => {
  await page.goto("/next");
  await expect(page.locator(".plan-board + p.note")).toContainText("지어낸 답 0은 1차 함정 5문항");
});

test("next fits at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/next");
  await expect(page.locator(".plan-board > li")).toHaveCount(3);
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(fits).toBe(true);
});

test("next lines and fonts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/next");
  const goal = page.locator(".plan-goal");
  await expect(goal).toHaveCSS("font-size", "24px");
  await expect(goal).toHaveCSS("font-weight", "800");
  const titles = page.locator(".plan-board > li h2");
  await expect(titles).toHaveCount(3);
  for (const t of await titles.all()) await expect(t).toHaveCSS("font-size", "24px");
  const when = page.locator(".plan-when").first();
  await expect(when).toHaveCSS("font-size", "15px");
  await expect(when).toHaveCSS("font-weight", "600");
  await expect(page.locator(".plan-facts dt").first()).toHaveCSS("font-weight", "600");
});
