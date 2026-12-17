import { test, expect, type Locator, type Page } from "@playwright/test";
import { readingOrder, nextAction } from "../content/chapters";

test.use({ viewport: { width: 390, height: 844 } });

const panelOf = (page: Page) =>
  page.locator("section").filter({ has: page.getByRole("img", { name: "운영 중" }) });

const expectInside = async (item: Locator, box: { x: number; y: number; width: number; height: number }) => {
  const b = (await item.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(box.x);
  expect(b.y).toBeGreaterThanOrEqual(box.y);
  expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width);
  expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height);
};

const panelHeadItems = (page: Page) => [
  page.getByRole("img", { name: "운영 중" }),
  page.getByRole("button", { name: /영상 (멈춤|재생)/ }),
  page.getByRole("link", { name: "pyeobom.help" }),
];

test("header on phone", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".site-header nav")).toBeHidden();
  await expect(page.locator(".site-header").getByRole("link", { name: "펴봄 설명서", exact: true })).toBeVisible();
});

test("cover bar", async ({ page }) => {
  await page.goto("/");
  const top = page.locator("main a", { hasText: "펴봄 설명서 펴기" });
  await expect(top).toHaveCount(1);
  await expect(top).toBeHidden();
  const go = page.getByRole("link", { name: "펴봄 설명서 펴기" }).filter({ visible: true });
  await expect(go).toHaveCount(1);
  await expect(go).toHaveAttribute("href", "/pyeobom");
  expect(await go.evaluate((a) => a.closest(".page-bar") !== null)).toBe(true);
  const toc = page.locator(".page-bar").getByRole("link", { name: "목차" });
  await expect(toc).toHaveAttribute("href", "#toc");
  expect((await toc.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test("bar height at 390", async ({ page }) => {
  await page.goto("/");
  expect((await page.locator(".page-bar").boundingBox())!.height).toBeLessThanOrEqual(68);
  const go = page.locator(".page-bar-go");
  await expect(go).toHaveCSS("padding-top", "16px");
  await expect(go).toHaveCSS("padding-left", "24px");
});

test("bar white below", async ({ page }) => {
  await page.goto("/");
  // White paint continues one screen below the bar, so pulling past the end shows white, not the page background.
  await expect(page.locator(".page-bar")).toHaveCSS("box-shadow", "rgb(255, 255, 255) 0px 844px 0px 844px");
});

test("bar sticks then rests", async ({ page }) => {
  await page.goto("/");
  const measure = () =>
    page.evaluate(() => {
      const bar = document.querySelector(".page-bar")!.getBoundingClientRect();
      const toc = document.getElementById("toc")!.getBoundingClientRect();
      return { top: bar.top, bottom: bar.bottom, tocBottom: toc.bottom, inner: innerHeight };
    });
  let m = await measure();
  expect(Math.abs(m.bottom - m.inner)).toBeLessThanOrEqual(1);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect
    .poll(() => page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight))
    .toBe(true);
  m = await measure();
  expect(m.top).toBeGreaterThanOrEqual(m.tocBottom - 1);
  expect(Math.abs(m.bottom - m.inner)).toBeLessThanOrEqual(1);
});

test("bar at bottom on short page", async ({ page }) => {
  for (const path of ["/pyeobom/tests", "/pyeobom/xyz"]) {
    await page.goto(path);
    const gap = await page.evaluate(() => innerHeight - document.querySelector(".page-bar")!.getBoundingClientRect().bottom);
    expect(Math.abs(gap), path).toBeLessThanOrEqual(1);
  }
});

test("bar action by page", async ({ page }) => {
  for (const { href } of readingOrder) {
    await page.goto(href);
    const want = nextAction(href);
    const go = page.locator(".page-bar-go");
    await expect(go, href).toHaveText(want.label);
    await expect(go, href).toHaveAttribute("href", want.href);
  }
  await page.goto("/pyeobom/xyz");
  await expect(page.locator(".page-bar-go")).toHaveCount(0);
  await expect(page.locator(".page-bar").getByRole("link", { name: "목차" })).toBeVisible();
});

test.describe("without javascript", () => {
  test.use({ javaScriptEnabled: false });

  test("bar without js", async ({ page }) => {
    await page.goto("/pyeobom/tests");
    await expect(page.getByRole("link", { name: "고장 신고 전 확인 사항 펴기" })).toBeVisible();
  });
});

test("toc at end", async ({ page }) => {
  await page.goto("/");
  const toc = page.locator("#toc");
  await toc.scrollIntoViewIfNeeded();
  await expect(toc).toBeVisible();
  await expect(toc.getByRole("link")).toHaveText([
    "펴봄",
    "개정 이력",
    "시험 성적서",
    "고장 신고 전 확인 사항",
    "사양 비교표",
    "출시 예정",
    "고객 지원",
  ]);
});

test("panel on phone", async ({ page }) => {
  await page.goto("/");
  const panel = panelOf(page);
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  for (const corner of ["top-left", "top-right", "bottom-left", "bottom-right"]) {
    await expect(panel).toHaveCSS(`border-${corner}-radius`, "28px");
  }
  const box = (await panel.boundingBox())!;
  for (const item of panelHeadItems(page)) await expectInside(item, box);
  const phone = page.locator("video").locator('xpath=ancestor::div[contains(@class, "_iphone")]');
  const p = (await phone.boundingBox())!;
  expect(p.y + p.height).toBeLessThanOrEqual(box.y + box.height);
});

test("long label at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/pyeobom/tests");
  const b = (await page.locator(".page-bar-go").boundingBox())!;
  expect(b.x + b.width).toBeLessThanOrEqual(300);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("panel head at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const box = (await panelOf(page).boundingBox())!;
  for (const item of panelHeadItems(page)) await expectInside(item, box);
});

test("desktop unchanged", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("#toc")).toBeHidden();
  await expect(page.locator(".page-bar")).toBeHidden();
  await expect(page.locator(".site-header nav")).toBeVisible();
  await expect(page.locator("main a", { hasText: "펴봄 설명서 펴기" })).toBeVisible();
});
