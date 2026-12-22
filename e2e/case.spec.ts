import { test, expect, type Page } from "@playwright/test";
import { subChapters } from "../content/chapters";
import pyeobom from "../content/pyeobom.json";
import revisions from "../content/revisions.json";
import tests from "../content/tests.json";
import troubleshooting from "../content/troubleshooting.json";

// Same order on every width: HTML, focus and view.
const caseOrder = ["answer", "problem", "role", "process", "result", "lessons", "more"];
// Sections drawn as two-column rows (200px name | content) on wide screens: 1 ~ 5 and more.
const rowSteps = ["problem", "role", "process", "result", "lessons", "more"];

const box = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  });

test("case sections in order", async ({ page }) => {
  for (const width of [1440, 1023, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const ids = await page.locator(".case > section[id]").evaluateAll((els) => els.map((e) => e.id));
    expect(ids, `@${width}`).toEqual(caseOrder);
    const tops = await page.evaluate((order) => order.map((id) => document.getElementById(id)!.getBoundingClientRect().top), caseOrder);
    expect(tops, `@${width}`).toEqual([...tops].sort((a, b) => a - b));
  }
});

test("focus order follows view on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await expect(page.getByRole("button", { name: pyeobom.answer.zoomLabel })).toHaveCount(1);
  const tops = await page.locator(".case").evaluate((c) =>
    // Links inside a closed fold are not drawn (they still report boxes, so ask checkVisibility); the fold's own line (summary) takes focus instead.
    [...c.querySelectorAll("a, button, summary")]
      .filter((e) => !e.closest("dialog") && e.checkVisibility())
      .map((e) => e.getBoundingClientRect().top),
  );
  expect(tops.length).toBeGreaterThan(1);
  // Same line within 4px does not count as going back up.
  for (let i = 1; i < tops.length; i++) expect(tops[i], `item ${i}`).toBeGreaterThanOrEqual(tops[i - 1] - 4);
});

// Bullet lines inside each fold (DESIGN 모양, 케이스 쪽).
const folds = { problem: 3, role: 3, process: 8, lessons: 2 };
const leadSteps = ["problem", "role", "process", "result", "lessons"] as const;

test("lead and fold", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  for (const id of leadSteps) {
    const lead = (pyeobom[id] as { lead?: string }).lead;
    expect(typeof lead, id).toBe("string");
    await expect(page.locator(`#${id} .lead-line`), id).toHaveText(lead!);
  }
  for (const [id, n] of Object.entries(folds)) {
    const details = page.locator(`#${id} details`);
    await expect(details, id).toHaveCount(1);
    expect(await details.evaluate((d) => (d as HTMLDetailsElement).open), id).toBe(false);
    await expect(details.locator("summary"), id).toHaveText(`자세히 보기 · ${n}`, { useInnerText: true });
    // The link row under the lessons is not a bullet line.
    await expect(details.locator("li:not(.more-list li)"), id).toHaveCount(n);
    await expect(details.locator("li").first(), id).toBeHidden();
  }

  const role = page.locator("#role details");
  await role.locator("summary").click();
  expect(await role.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true);
  await expect(role.locator("summary")).toHaveText("접기", { useInnerText: true });
  await expect(role.locator("li").first()).toBeVisible();

  const problem = page.locator("#problem details");
  await problem.locator("summary").focus();
  await page.keyboard.press("Enter");
  expect(await problem.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true);
  await expect(problem.locator("li").first()).toBeVisible();

  await expect(page.locator("#result details")).toHaveCount(0);
  await expect(page.locator("#result table")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("한눈에");
});

const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0];

test("more rows", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const rows = page.locator("#more a");
    await expect(rows, `@${width}`).toHaveCount(5);
    const hrefs = await rows.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([...subChapters.map((c) => c.href), "https://pyeobom.help", "https://github.com/mini-cs/pyeobom"]);
    await expect(rows.locator(".more-title")).toHaveText([...subChapters.map((c) => c.label), "펴봄 서비스", "GitHub"]);
    await expect(rows.locator(".more-sub")).toHaveText([
      ...[revisions, tests, troubleshooting].map((p) => firstSentence(p.lead)),
      "pyeobom.help",
      "mini-cs/pyeobom",
    ]);
    const heights = await rows.evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
    for (const h of heights) expect(h, `@${width}`).toBeGreaterThanOrEqual(48);
    // Stacked (1023px and below): the first row line keeps 16px under the name, like every other step.
    if (width < 1024) {
      const gap = (await box(page, "#more .more-list >> nth=0")).top - (await box(page, "#more > h2")).bottom;
      expect(gap, `@${width}`).toBeGreaterThanOrEqual(16);
    }
  }
});

test("line above each step", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const gap = width === 1440 ? "48px" : "32px";
    for (const id of rowSteps) {
      const step = page.locator(`#${id}`);
      await expect(step, `${id} @${width}`).toHaveCSS("border-top", "1px solid rgb(213, 218, 224)");
      await expect(step, `${id} @${width}`).toHaveCSS("margin-top", gap);
      await expect(step, `${id} @${width}`).toHaveCSS("padding-top", gap);
    }
    await expect(page.locator("#answer"), `@${width}`).toHaveCSS("border-top-width", "0px");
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

test("answer side by side at 1280", async ({ page }) => {
  for (const width of [1280, 1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    const shot = await box(page, "#answer .shot");
    const list = await box(page, "#answer ol");
    if (width >= 1280) expect(shot.right, `@${width}`).toBeLessThan(list.left);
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
  await expect(nav.locator('a[aria-current="location"]')).toHaveText(["결과"]);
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
    await indexNav(page).getByRole("link", { name: "과정" }).click();
    await expect(page).toHaveURL(/#process$/);
    await expect(page.locator("#process")).toBeInViewport();
  });
});

test("answer list not narrow", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/pyeobom");
  // At 1024 a list beside the phone would be about 252px (about ten characters a line), so it goes under the picture.
  expect((await box(page, "#answer ol")).top).toBeGreaterThanOrEqual((await box(page, "#answer .shot")).bottom);
});

test("step index at top", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await expect(indexNav(page).locator('a[aria-current="location"]')).toHaveText([pyeobom.index[0].label]);
});

test("step index at bottom", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1280, 800], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/pyeobom");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(indexNav(page).locator('a[aria-current="location"]'), `${width}x${height}`).toHaveText([pyeobom.index.at(-1)!.label]);
  }
});

const zoomButton = (page: Page) => page.getByRole("button", { name: pyeobom.answer.zoomLabel });

test("zoom closes on backdrop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await zoomButton(page).click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(zoomButton(page)).toBeFocused();
});

test("page does not scroll under zoom", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await zoomButton(page).click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("zoom button needs script", async ({ page, browser, baseURL }) => {
  const noScript = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plain = await noScript.newPage();
  await plain.goto("/pyeobom");
  await expect(plain.locator("#answer .shot-picture img")).toBeVisible();
  await expect(plain.locator("button.zoom-open")).toHaveCount(0);
  await noScript.close();

  await page.goto("/pyeobom");
  await expect(zoomButton(page)).toHaveCount(1);
});
