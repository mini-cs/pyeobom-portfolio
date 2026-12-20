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

test("answer marks match list", async ({ page }) => {
  await page.goto("/pyeobom");
  const items = await page.locator("#answer ol > li").evaluateAll((lis) =>
    lis.map((li) => {
      const copy = li.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("sup").forEach((s) => s.remove());
      return copy.textContent!.trim();
    }),
  );
  expect(items).toEqual(pyeobom.answer.points.map((p) => p.text));
  const marks = page.locator("#answer .shot-mark");
  await expect(marks).toHaveText(["1", "2", "3", "4"]);
  for (const mark of await marks.all()) await expect(mark).toHaveAttribute("aria-hidden", "true");
  const shot = await box(page, "#answer .shot-picture img");
  const centers = await marks.evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }),
  );
  for (const c of centers) {
    expect(c.x).toBeGreaterThanOrEqual(shot.left);
    expect(c.x).toBeLessThanOrEqual(shot.right);
    expect(c.y).toBeGreaterThanOrEqual(shot.top);
    expect(c.y).toBeLessThanOrEqual(shot.bottom);
  }
});

test("zoom opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  const url = page.url();
  const button = page.getByRole("button", { name: pyeobom.answer.zoomLabel });
  const open = page.locator("dialog[open]");

  await button.click();
  await expect(open).toBeVisible();
  await expect(open.locator("img")).toHaveAttribute("alt", pyeobom.answer.image.alt);
  expect(page.url()).toBe(url);
  await page.keyboard.press("Escape");
  await expect(open).toHaveCount(0);
  await expect(button).toBeFocused();

  await button.click();
  await expect(open).toBeVisible();
  await open.getByRole("button", { name: pyeobom.answer.closeLabel }).click();
  await expect(open).toHaveCount(0);
  await expect(button).toBeFocused();
});

test("phone fits at 320", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/pyeobom");
    const shot = await box(page, "#answer .shot");
    const inner = await page.locator(".panel").evaluate((e) => e.getBoundingClientRect().right - parseFloat(getComputedStyle(e).paddingRight));
    expect(shot.right, `@${width}`).toBeLessThanOrEqual(inner);
  }
});

test("answer side by side at 1024", async ({ page }) => {
  for (const width of [1024, 1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const shot = await box(page, "#answer .shot");
    const list = await box(page, "#answer ol");
    if (width >= 1024) expect(shot.right, `@${width}`).toBeLessThan(list.left);
    else expect(shot.bottom, `@${width}`).toBeLessThanOrEqual(list.top);
  }
});

const indexNav = (page: Page) => page.locator(`nav[aria-label="${pyeobom.indexTitle}"]`);

test("step index on wide screens", async ({ page }) => {
  for (const width of [1440, 1024, 1023, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const nav = indexNav(page);
    if (width < 1024) {
      await expect(nav, `@${width}`).toBeHidden();
      continue;
    }
    await expect(nav, `@${width}`).toBeVisible();
    const links = nav.locator("a");
    await expect(links).toHaveText(pyeobom.index.map((i) => i.label));
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(pyeobom.index.map((i) => `#${i.id}`));
    expect((await box(page, `nav[aria-label="${pyeobom.indexTitle}"]`)).right).toBeLessThan((await box(page, "h1")).left);
  }
});

test("step index follows scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await page.locator("#result").evaluate((e) => e.scrollIntoView({ block: "start" }));
  const nav = indexNav(page);
  await expect(nav.locator('a[aria-current="location"]')).toHaveText(["4 결과"]);
  await expect(nav).toBeInViewport();
});

test("other chapters have no step index", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/specs", "/support"]) {
    await page.goto(path);
    await expect(page.locator("nav.step-index"), path).toHaveCount(0);
  }
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

  test("step index works without script", async ({ page }) => {
    await page.goto("/pyeobom");
    await indexNav(page).getByRole("link", { name: "3 과정" }).click();
    await expect(page).toHaveURL(/#process$/);
    await expect(page.locator("#process")).toBeInViewport();
  });
});
