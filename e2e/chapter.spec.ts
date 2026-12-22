import { test, expect } from "@playwright/test";
import { readingOrder } from "../content/chapters";
import { openFolds } from "./helpers";
import specs from "../content/specs.json";
import support from "../content/support.json";
import profile from "../content/profile.json";
import pyeobom from "../content/pyeobom.json";
import revisions from "../content/revisions.json";
import tests from "../content/tests.json";
import troubleshooting from "../content/troubleshooting.json";
import next from "../content/next.json";

const refsByPath: [string, { id: number; links: { href: string }[] }[]][] = [
  ["/specs", specs.refs],
  ["/pyeobom", pyeobom.refs],
  ["/pyeobom/revisions", revisions.refs],
  ["/pyeobom/tests", tests.refs],
  ["/pyeobom/troubleshooting", troubleshooting.refs],
  ["/next", next.refs],
];

const subpagePaths = ["/pyeobom/revisions", "/pyeobom/tests", "/pyeobom/troubleshooting"];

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
    for (const href of ["/pyeobom", "/specs", "/support"]) {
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
    await expect(cell.locator("[aria-hidden=true]")).toHaveAttribute("data-mark", markOf(c.verdict));
    expect(["○", "△", "×"]).toContain(markOf(c.verdict));
  }
});

test("ref marks reach the list", async ({ page }) => {
  for (const [path, refs] of refsByPath) {
    await page.goto(path);
    const marks = await page.locator(`sup a[href^="#ref-"]`).evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    expect(marks.length, path).toBeGreaterThan(0);
    for (const href of marks) await expect(page.locator(`li${href}`), `${path} ${href}`).toHaveCount(1);
    await expect(page.locator(".refs li"), path).toHaveCount(refs.length);
  }
  expect(specs.refs.length).toBe(9);
});

test("refs title is small print", async ({ page }) => {
  await page.goto("/specs");
  const title = page.locator(".refs h2");
  await expect(title).toHaveCSS("font-size", "13px");
  await expect(title).toHaveCSS("font-weight", "600");
});

test("ref links are repo files", async ({ page }) => {
  for (const [path, refs] of refsByPath) {
    await page.goto(path);
    const hrefs = await page.locator(".refs a").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs.map((h) => decodeURI(h)), path).toEqual(refs.flatMap((r) => r.links.map((l) => l.href)));
    for (const h of hrefs) expect(h, path).toMatch(/^https:\/\/github\.com\/mini-cs\//);
    await expect(page.locator(".refs a[target]"), path).toHaveCount(0);
  }
});

for (const width of [320, 390]) {
  test(`specs stacks on phone at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/specs");
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits).toBe(true);
    await expect(page.locator("tbody tr").first().locator("td").first()).toHaveCSS("display", "block");
    // Each cell shows its column name above the value.
    const labels = await page.locator("tbody tr").first().locator("th, td").evaluateAll((cells) =>
      cells.map((c) => getComputedStyle(c, "::before").content),
    );
    expect(labels).toEqual(Object.values(specs.columns).map((l) => `"${l}"`));
  });
}

test("specs has no small sample numbers", async ({ page }) => {
  await page.goto("/specs");
  const text = await page.locator("main").innerText();
  expect(text).not.toContain("21명");
  expect(text).not.toContain("1건");
});

test("support sections", async ({ page }) => {
  await page.goto("/support");
  await expect(page.locator(".panel > h2")).toHaveText([
    support.aboutTitle,
    support.toolsTitle,
    support.aiTitle,
    support.contactTitle,
  ]);
  await expect(page.locator(".panel").getByText(profile.name, { exact: true })).toBeVisible();
});

// Values are read from profile.json, never written in this file.
test("contact links", async ({ page }) => {
  expect(profile.email, "profile.json email is empty").not.toBe("");
  expect(profile.github, "profile.json github is empty").toMatch(/^https:\/\/github\.com\//);
  await page.goto("/support");
  const mail = page.locator(".panel a[href^=\"mailto:\"]");
  await expect(mail).toHaveCount(1);
  await expect(mail).toHaveAttribute("href", `mailto:${profile.email}`);
  const github = page.locator(`.panel a[href="${profile.github}"]`);
  await expect(github).toHaveCount(1);
  await expect(github).toHaveAccessibleName(/GitHub/);
  await expect(page.locator(".panel a[target]")).toHaveCount(0);
});

test("support links troubleshooting", async ({ page }) => {
  await page.goto("/support");
  await expect(page.getByRole("link", { name: support.aiLink.text })).toHaveAttribute("href", support.aiLink.href);
  expect(support.aiLink.href).toBe("/pyeobom/troubleshooting");
});

test("no colon headers", async ({ page }) => {
  for (const path of ["/pyeobom", ...subpagePaths, "/support", "/specs", "/next"]) {
    await page.goto(path);
    await openFolds(page);
    const texts = await page.locator("main p, main li").allInnerTexts();
    expect(texts.filter((t) => /^\S{1,8}:/.test(t.trim())), path).toEqual([]);
  }
});

test("label sits above value", async ({ page }) => {
  const cases = [
    { path: "/specs", count: specs.competencies.filter((c) => c.missing.length > 0).length },
    { path: "/pyeobom#process", count: 1 },
    // A folded list is two: its first pair in view, the rest in the fold.
    { path: "/pyeobom/revisions", count: 7 },
    { path: "/pyeobom/tests", count: 2 },
    { path: "/pyeobom/troubleshooting", count: 4 },
  ];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path, count } of cases) {
      await page.goto(path);
      await openFolds(page);
      const lists = page.locator(".panel dl.pair");
      await expect(lists.first(), `${path} @${width}`).toBeVisible();
      await expect(lists, `${path} @${width}`).toHaveCount(count);
      const gaps = await lists.evaluateAll((dls) =>
        dls.flatMap((dl) =>
          [...dl.querySelectorAll("dt")].map((dt) => {
            const dd = dt.nextElementSibling!;
            return dd.getBoundingClientRect().top - dt.getBoundingClientRect().bottom;
          }),
        ),
      );
      expect(gaps.length, `${path} @${width}`).toBeGreaterThan(0);
      for (const g of gaps) expect(g, `${path} @${width}`).toBeGreaterThanOrEqual(0);
    }
  }
});

test("verdict stays on one line", async ({ page }) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/specs");
    const verdicts = page.locator(`tbody [data-label="${specs.columns.verdict}"] .verdict`);
    await expect(verdicts, `@${width}`).toHaveCount(specs.competencies.length);
    const lines = await verdicts.evaluateAll((els) => els.map((e) => e.getClientRects().length));
    expect(lines, `@${width}`).toEqual(specs.competencies.map(() => 1));
  }
});

test("marks same size", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/specs");
  const boxes = await page.locator(".legend .mark svg").evaluateAll((svgs) =>
    svgs.map((s) => s.getBoundingClientRect()).map((r) => ({ w: r.width, h: r.height })),
  );
  expect(boxes).toHaveLength(3);
  for (const b of boxes) {
    expect(Math.abs(b.w - boxes[0].w)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(b.h - boxes[0].h)).toBeLessThanOrEqual(0.5);
  }
  const texts = await page.locator(".mark").evaluateAll((els) => els.map((e) => e.textContent!.trim()));
  expect(texts.length).toBeGreaterThan(0);
  expect(texts.filter((t) => t !== "")).toEqual([]);
});

test("body lines near 40 characters", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // The case page shows one step at a time at this width; a hidden one has no width to measure.
  const casePages = pyeobom.index.map((i) => `/pyeobom#${i.id}`);
  for (const path of [...casePages, ...subpagePaths, "/specs", "/support", "/next"]) {
    await page.goto(path);
    if (path.includes("#")) await expect(page.locator(path.slice(path.indexOf("#"))), path).toBeVisible();
    await openFolds(page);
    const over = await page.locator(".panel p, .panel li, .panel dd").evaluateAll((els) =>
      els
        .map((e) => ({ text: e.textContent!.slice(0, 20), width: e.getBoundingClientRect().width, limit: 40 * parseFloat(getComputedStyle(e).fontSize) + 1 }))
        .filter((e) => e.width > e.limit),
    );
    expect(over, path).toEqual([]);
  }
});
