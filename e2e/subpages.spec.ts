import { test, expect } from "@playwright/test";
import revisions from "../content/revisions.json";
import tests from "../content/tests.json";
import troubleshooting from "../content/troubleshooting.json";

type PageData = { sections: { title: string }[]; refs: { id: number }[] };

const subpages: { path: string; data: PageData }[] = [
  { path: "/pyeobom/revisions", data: revisions },
  { path: "/pyeobom/tests", data: tests },
  { path: "/pyeobom/troubleshooting", data: troubleshooting },
];

const screens = revisions.sections.flatMap((s) => s.screens ?? []);

test("subpages replace the stub", async ({ page }) => {
  for (const { path, data } of subpages) {
    await page.goto(path);
    await expect(page.getByText("이 장은 준비하고 있어요"), path).toHaveCount(0);
    const titles = (await page.locator(".panel h2").allInnerTexts()).filter((t) => t !== "근거");
    expect(titles, path).toEqual(data.sections.map((s) => s.title));
  }
});

test("revisions newest first", async ({ page }) => {
  await page.goto("/pyeobom/revisions");
  const dates = await page.locator("time[datetime]").evaluateAll((ts) => ts.map((t) => t.getAttribute("datetime")!));
  expect(dates).toEqual(revisions.sections.flatMap((s) => (s.date ? [s.date] : [])));
  expect(dates).toEqual([...dates].sort().reverse());
  await expect(page.locator(".panel h2").first()).toHaveText("v2.2");
});

test("revisions pictures zoom in place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom/revisions");
  const url = page.url();
  const buttons = page.locator(".screens .zoom-open");
  await expect(buttons).toHaveCount(2);
  const labels = await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")));
  expect(labels).toEqual(screens.map((s) => s.zoomLabel));

  await buttons.first().click();
  await expect(page.locator("dialog.zoom[open]")).toHaveCount(1);
  expect(page.url()).toBe(url);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.zoom[open]")).toHaveCount(0);
  await expect(buttons.first()).toBeFocused();
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("pictures without script", async ({ page }) => {
    await page.goto("/pyeobom/revisions");
    const pictures = page.locator(".screens img:visible");
    await expect(pictures).toHaveCount(2);
    for (const p of await pictures.all()) await expect(p).toBeVisible();
    await expect(page.locator(".zoom-open")).toHaveCount(0);
  });
});

test("no orphan refs", async ({ page }) => {
  for (const { path, data } of subpages) {
    await page.goto(path);
    const used = await page.locator(`sup a[href^="#ref-"]`).evaluateAll((as) => as.map((a) => Number(a.getAttribute("href")!.slice(5))));
    expect([...new Set(used)].sort((a, b) => a - b), path).toEqual(data.refs.map((r) => r.id).sort((a, b) => a - b));
  }
});

test("subpages fit at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const { path } of subpages) {
    await page.goto(path);
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits, path).toBe(true);
  }
});
