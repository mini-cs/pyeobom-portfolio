import { test, expect } from "@playwright/test";
import { readingOrder } from "../content/chapters";
import specs from "../content/specs.json";
import support from "../content/support.json";
import profile from "../content/profile.json";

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

test("refs title is small print", async ({ page }) => {
  await page.goto("/specs");
  const title = page.locator(".refs h2");
  await expect(title).toHaveCSS("font-size", "13px");
  await expect(title).toHaveCSS("font-weight", "600");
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
  const github = page.locator(".panel").getByRole("link", { name: profile.github });
  await expect(github).toHaveAttribute("href", profile.github);
  await expect(page.locator(".panel a[target]")).toHaveCount(0);
});

test("support links troubleshooting", async ({ page }) => {
  await page.goto("/support");
  await expect(page.getByRole("link", { name: support.aiLink.text })).toHaveAttribute("href", support.aiLink.href);
  expect(support.aiLink.href).toBe("/pyeobom/troubleshooting");
});

test("no colon headers", async ({ page }) => {
  for (const path of ["/support", "/specs"]) {
    await page.goto(path);
    const texts = await page.locator("main p, main li").allInnerTexts();
    expect(texts.filter((t) => /^\S{1,8}:/.test(t.trim())), path).toEqual([]);
  }
});
