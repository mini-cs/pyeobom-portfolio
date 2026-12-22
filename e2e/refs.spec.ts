import { test, expect, type Page } from "@playwright/test";
import pyeobom from "../content/pyeobom.json";
import { openFolds } from "./helpers";

// The box script attaches after load; hover or Tab before that opens nothing.
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => document.documentElement.dataset.refPop === "on");
}

// /next facts marks: 0 문제(1) · 1 문제(2) · 2 누구를 위해(3) · 3 지켜야 할 것(1) · 4 하지 않을 것(4)
const factMarks = (page: Page) => page.locator(".plan-facts .ref-mark a");

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("ref marks look light", async ({ page }) => {
    await open(page, "/next");
    const mark = page.locator(".ref-mark").first();
    await expect(mark).toHaveCSS("color", "rgb(91, 99, 110)");
    await expect(mark).toHaveCSS("font-weight", "400");
    await expect(mark.locator("a")).toHaveCSS("text-decoration-line", "none");
  });

  test("ref box shows list item", async ({ page }) => {
    await open(page, "/next");
    await factMarks(page).nth(3).hover();
    const pop = page.locator(".ref-pop");
    await expect(pop).toBeVisible();
    await expect(pop.locator(".ref-pop-title")).toHaveText("근거 1");
    const read = (sel: string) =>
      page.locator(sel).evaluateAll((as) => as.map((a) => [a.textContent, a.getAttribute("href")]));
    const listLinks = await read("#ref-1 a");
    expect(listLinks.length).toBeGreaterThan(0);
    expect(await read(".ref-pop a")).toEqual(listLinks);
    await expect(pop).toHaveAttribute("aria-hidden", "true");
    for (const a of await pop.locator("a").all()) await expect(a).toHaveAttribute("tabindex", "-1");
  });

  test("ref box stays while moving in", async ({ page }) => {
    await open(page, "/next");
    await factMarks(page).nth(3).hover();
    const pop = page.locator(".ref-pop");
    await expect(pop).toBeVisible();
    const box = (await pop.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
    await page.waitForTimeout(400);
    await expect(pop).toBeVisible();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(400);
    await expect(pop).toHaveCount(0);
  });

  test("ref box keyboard", async ({ page }) => {
    await open(page, "/next");
    await factMarks(page).nth(2).focus();
    await page.keyboard.press("Tab");
    const activeHref = () => page.evaluate(() => document.activeElement?.getAttribute("href"));
    expect(await activeHref()).toBe("#ref-1");
    const pop = page.locator(".ref-pop");
    await expect(pop).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(pop).toHaveCount(0);
    expect(await activeHref()).toBe("#ref-1");
  });

  test("ref box inside viewport", async ({ page }) => {
    test.setTimeout(120_000);
    // /support has no ref marks.
    // The case page shows one step at a time; "더 보기" has no marks.
    const casePages = pyeobom.index.filter((i) => i.id !== "more").map((i) => `/pyeobom#${i.id}`);
    const paths = [...casePages, "/pyeobom/revisions", "/pyeobom/tests", "/pyeobom/troubleshooting", "/specs", "/next"];
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const path of paths) {
        await open(page, path);
        if (path.includes("#")) await expect(page.locator(path.slice(path.indexOf("#"))), path).toBeVisible();
        await openFolds(page);
        const marks = page.locator(".ref-mark a:visible");
        let seen = 0;
        for (const mark of await marks.all()) {
          await expect(mark, path).toBeVisible();
          seen++;
          const id = (await mark.getAttribute("href"))!.replace("#ref-", "");
          const where = `${path} @${width} 근거 ${id}`;
          await mark.hover();
          const pop = page.locator(".ref-pop");
          await expect(pop.locator(".ref-pop-title"), where).toHaveText(`근거 ${id}`);
          const box = (await pop.boundingBox())!;
          expect(box.x, where).toBeGreaterThanOrEqual(0);
          expect(box.y, where).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width, where).toBeLessThanOrEqual(width);
          expect(box.y + box.height, where).toBeLessThanOrEqual(800);
          // An open box can cover the next mark.
          await page.keyboard.press("Escape");
          await expect(pop, where).toHaveCount(0);
        }
        expect(seen, `${path} @${width}`).toBeGreaterThan(0);
      }
    }
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("ref tap jumps", async ({ page }) => {
    await open(page, "/next");
    await factMarks(page).nth(3).tap();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#ref-1");
    await expect(page.locator(".ref-pop")).toHaveCount(0);
  });
});

test.describe("box details", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("ref box link opens", async ({ page }) => {
    await open(page, "/next");
    // Record clicks on box links instead of leaving the site.
    await page.evaluate(() => {
      const w = window as unknown as { clicked: string[] };
      w.clicked = [];
      document.addEventListener(
        "click",
        (e) => {
          const a = (e.target as Element).closest(".ref-pop a");
          if (!a) return;
          e.preventDefault();
          w.clicked.push(a.getAttribute("href")!);
        },
        true,
      );
    });
    const clicked = () => page.evaluate(() => (window as unknown as { clicked: string[] }).clicked);
    const boxLink = page.locator(".ref-pop a").first();

    // Opened by keyboard, then clicked with the mouse.
    await factMarks(page).nth(2).focus();
    await page.keyboard.press("Tab");
    const first = await boxLink.getAttribute("href");
    await boxLink.click();
    expect(await clicked()).toEqual([first]);

    // Escape with the mark focused, then opened by mouse and clicked.
    await factMarks(page).nth(2).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(page.locator(".ref-pop")).toHaveCount(0);
    await factMarks(page).nth(3).hover();
    await boxLink.click();
    expect(await clicked()).toEqual([first, first]);
  });

  test("ref box closes on mark press", async ({ page }) => {
    await open(page, "/next");
    // Opened by keyboard; Enter jumps to the list and must not leave the box behind.
    await factMarks(page).nth(2).focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(".ref-pop")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#ref-1");
    await expect(page.locator(".ref-pop")).toHaveCount(0);
  });

  test("ref box inside short window", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 140 });
    await open(page, "/next");
    const mark = factMarks(page).nth(3);
    // Put the mark 60px from the top: no room below or above for the box.
    await mark.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 60));
    const m = (await mark.boundingBox())!;
    await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
    const b = (await page.locator(".ref-pop").boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(16);
    expect(b.y + b.height).toBeLessThanOrEqual(140);
  });
});

test.describe("narrow mouse window", () => {
  test.use({ viewport: { width: 700, height: 600 } });

  test("ref box above page bar", async ({ page }) => {
    await open(page, "/next");
    const mark = factMarks(page).nth(3);
    await mark.hover();
    const h = (await page.locator(".ref-pop").boundingBox())!.height;
    await page.keyboard.press("Escape");
    await page.mouse.move(2, 2);
    // Put the mark so the box opens below it and ends 17px above the window bottom, over the bar.
    await mark.evaluate((el, boxH) => {
      const ch = document.documentElement.clientHeight;
      window.scrollBy(0, el.getBoundingClientRect().bottom - (ch - 16 - boxH - 8 - 1));
    }, h);
    const m = (await mark.boundingBox())!;
    await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
    const b = (await page.locator(".ref-pop").boundingBox())!;
    const onTop = await page.evaluate(
      ([x, y]) => !!document.elementFromPoint(x, y)?.closest(".ref-pop"),
      [b.x + b.width / 2, b.y + b.height - 4],
    );
    expect(onTop).toBe(true);
  });
});
