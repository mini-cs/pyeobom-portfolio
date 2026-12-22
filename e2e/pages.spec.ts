import { test, expect } from "@playwright/test";
import { readingOrder } from "../content/chapters";
import { openFolds } from "./helpers";
import pyeobom from "../content/pyeobom.json";
import revisions from "../content/revisions.json";
import specs from "../content/specs.json";
import support from "../content/support.json";
import tests from "../content/tests.json";
import troubleshooting from "../content/troubleshooting.json";

type Section = { title: string; date?: string; items?: { text: string }[]; pairs?: { label: string; text: string }[]; notes?: { text: string }[] };

const cover = { href: "/", label: "표지" };

test("page end shows previous and next", async ({ page }) => {
  for (const [i, { href }] of readingOrder.entries()) {
    const want = [readingOrder[i - 1] ?? cover, readingOrder[i + 1] ?? cover];
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(href);
    const nav = page.locator('.panel nav[aria-label="이전 · 다음 쪽"]');
    await expect(nav, href).toBeVisible();
    const links = nav.getByRole("link");
    await expect(links.locator(".page-nav-title"), href).toHaveText(want.map((w) => w.label));
    await expect(links.locator(".page-nav-dir"), href).toHaveText(["이전", "다음"]);
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href"))), href).toEqual(want.map((w) => w.href));
    const boxes = await links.evaluateAll((as) => as.map((a) => a.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right, height: r.height })));
    for (const b of boxes) expect(b.height, href).toBeGreaterThanOrEqual(48);
    expect(boxes[0].right, href).toBeLessThanOrEqual(boxes[1].left);
    // Last thing in the panel.
    expect(await nav.evaluate((n) => n.nextElementSibling === null), href).toBe(true);
    await page.setViewportSize({ width: 721, height: 900 });
    await expect(nav, `${href} @721`).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(nav, `${href} @390`).toBeHidden();
  }
});

const foldPages: { path: string; counts: number[] }[] = [
  { path: "/pyeobom/tests", counts: [2, 2] },
  { path: "/pyeobom/troubleshooting", counts: [2, 2, 2] },
];

test("subpage folds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const { path, counts } of foldPages) {
    await page.goto(path);
    const folds = page.locator(".panel details");
    await expect(folds.locator("summary"), path).toHaveText(counts.map((n) => `나머지 ${n}개 더 보기`), { useInnerText: true });
    for (const [i, n] of counts.entries()) {
      const fold = folds.nth(i);
      const where = `${path} fold ${i + 1}`;
      const lines = fold.locator("li, dt");
      await expect(lines, where).toHaveCount(n);
      await expect(lines.first(), where).toBeHidden();
      // Mouse and keyboard in turn.
      if (i % 2 === 0) await fold.locator("summary").click();
      else await fold.locator("summary").press("Enter");
      await expect(lines.first(), where).toBeVisible();
      await expect(fold.locator("summary"), where).toHaveText("접기", { useInnerText: true });
    }
  }
});

// li and dt per page on main before PR 14 (628c9e8): moving lines out of the folds must not lose any.
const lineCounts = [
  { path: "/pyeobom/revisions", folds: 2, li: 13, dt: 15 },
  { path: "/pyeobom/tests", folds: 2, li: 12, dt: 6 },
  { path: "/pyeobom/troubleshooting", folds: 3, li: 9, dt: 6 },
  { path: "/specs", folds: 0, li: 17, dt: 2 },
];

test("first line stays out of the fold", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path, folds, li, dt } of lineCounts) {
      const at = `${path} @${width}`;
      await page.goto(path);
      await expect(page.locator(".panel details"), at).toHaveCount(folds);
      const seen = await page.locator(".panel details").evaluateAll((ds) =>
        ds.map((d) => {
          const list = d.previousElementSibling!;
          const last = list.getBoundingClientRect();
          return {
            shown: list.checkVisibility() ? list.querySelectorAll("li, dt").length : 0,
            sameList: list.tagName === d.querySelector("ul, dl")!.tagName,
            under: Math.round(last.top - list.previousElementSibling!.getBoundingClientRect().bottom),
            gap: Math.round(d.getBoundingClientRect().top - last.bottom),
            folded: d.querySelectorAll("li, dt").length,
          };
        }),
      );
      for (const s of seen) {
        expect(s, at).toMatchObject({ shown: 1, sameList: true, under: 16, gap: 24 });
        expect(s.folded, at).toBeGreaterThanOrEqual(2);
      }
      // Lists of one or two lines are not folded: every section shows something under its title.
      const empty = await page.locator(".panel h2").evaluateAll((hs) => hs.filter((h) => !h.nextElementSibling?.checkVisibility() || h.nextElementSibling.tagName === "DETAILS").map((h) => h.textContent));
      expect(empty, at).toEqual([]);
      await openFolds(page);
      await expect(page.locator(".panel li"), at).toHaveCount(li);
      await expect(page.locator(".panel dt"), at).toHaveCount(dt);
      for (const line of await page.locator(".panel li, .panel dt").all()) await expect(line, at).toBeVisible();
    }
  }
});

test("compared postings are all in view", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/specs");
    await expect(page.locator(".panel details"), `@${width}`).toHaveCount(0);
    const list = page.locator(".panel h2", { hasText: specs.postingsTitle }).locator("+ ul");
    await expect(list.locator("li"), `@${width}`).toHaveText(specs.postings);
    const seen = await list.evaluate((ul) => ({
      shown: [...ul.children].every((li) => li.checkVisibility()),
      under: Math.round(ul.getBoundingClientRect().top - ul.previousElementSibling!.getBoundingClientRect().bottom),
    }));
    expect(seen, `@${width}`).toEqual({ shown: true, under: 16 });
  }
});

test("fold line is a grey band", async ({ page }) => {
  for (const [path, width] of [["/pyeobom/tests", 1440], ["/pyeobom/tests", 390], ["/pyeobom", 390], ["/pyeobom", 1023]] as const) {
    const at = `${path} @${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const fold = page.locator(".panel details").first();
    const line = fold.locator("summary");
    if (path === "/pyeobom") await expect(line, at).toHaveText("자세히 보기 · 3", { useInnerText: true });
    for (const e of [fold, line]) for (const side of ["top", "bottom"]) await expect(e, at).toHaveCSS(`border-${side}-width`, "0px");
    await expect(line, at).toHaveCSS("background-color", "rgb(241, 243, 245)");
    await expect(line, at).toHaveCSS("border-radius", "8px");
    await expect(line, at).toHaveCSS("padding-left", "16px");
    await expect(line, at).toHaveCSS("padding-right", "16px");
    await expect(line, at).toHaveCSS("transition-duration", "0s");
    expect((await line.boundingBox())!.height, at).toBeGreaterThanOrEqual(48);
    await line.hover();
    await expect(line, at).toHaveCSS("background-color", "rgb(213, 218, 224)");
    await line.click();
    await page.mouse.move(1, 1);
    await expect(line, at).toHaveText("접기", { useInnerText: true });
    await expect(line, at).toHaveCSS("background-color", "rgb(241, 243, 245)");
  }
});

test("no overflow on folded pages", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path } of lineCounts) {
      await page.goto(path);
      await openFolds(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} @${width}`).toBe(true);
    }
  }
});

test("limits stay in view", async ({ page }) => {
  for (const { path, sections } of [
    { path: "/pyeobom/tests", sections: tests.sections as Section[] },
    { path: "/pyeobom/troubleshooting", sections: troubleshooting.sections as Section[] },
  ]) {
    await page.goto(path);
    for (const n of sections.flatMap((s) => s.notes ?? [])) await expect(page.locator(".panel .note", { hasText: n.text }), path).toBeVisible();
  }
  await page.goto("/pyeobom/tests");
  await expect(page.locator(".panel table")).toBeVisible();
  await page.goto("/specs");
  await expect(page.getByText(specs.postingsNote)).toBeVisible();
});

const versions = (revisions.sections as Section[]).filter((s) => s.date);

test("revisions timeline", async ({ page }) => {
  expect(versions).toHaveLength(5);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom/revisions");
    const revs = page.locator(".rev");
    await expect(revs, `@${width}`).toHaveCount(5);
    for (const [i, v] of versions.entries()) {
      const where = `${v.title} @${width}`;
      const rev = revs.nth(i);
      const [first, ...rest] = v.pairs!;
      const folded = rest.length > 2 ? rest.slice(1) : [];
      await expect(rev.locator(".rev-lead dt"), where).toHaveText(first.label);
      await expect(rev.locator(".rev-lead dd"), where).toBeVisible();
      await expect(rev.locator(".rev-lead dd"), where).toContainText(first.text);
      expect(await rev.locator(".rev-lead").evaluate((e) => e.closest("details")), where).toBeNull();
      await expect(rev.locator("details summary"), where).toHaveText(folded.length ? [`나머지 ${folded.length}개 더 보기`] : [], { useInnerText: true });
      await expect(rev.locator("details dt"), where).toHaveText(folded.map((p) => p.label));
      await expect(rev.locator(".pair dt"), where).toHaveText(rest.map((p) => p.label));
      await expect(rev.locator(".pair dt").first(), where).toBeVisible();
      const when = (await rev.locator("time").boundingBox())!;
      const h2 = (await rev.locator("h2").boundingBox())!;
      if (width === 1440) expect(when.x + when.width, where).toBeLessThanOrEqual(h2.x);
      else expect(when.y + when.height, where).toBeLessThanOrEqual(h2.y);
      // Line down to the next version: wide screens only, none under the last one.
      const line = await rev.evaluate((e) => getComputedStyle(e, "::before").content !== "none");
      expect(line, where).toBe(width === 1440 && i < 4);
    }
    await expect(page.locator(".rev-lead dd").first()).toHaveCSS("font-size", width === 1440 ? "20px" : "18px");
  }
});

test("revision lead within fold width", async ({ page }) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom/revisions");
    const rights = await page.locator(".rev").evaluateAll((revs) =>
      revs.map((r) => ({
        lead: r.querySelector(".rev-lead")!.getBoundingClientRect().right,
        // The fold line, or the list as wide as it where nothing is folded.
        fold: (r.querySelector("details") ?? r.querySelector(".pair"))!.getBoundingClientRect().right,
      })),
    );
    expect(rights, `@${width}`).toHaveLength(versions.length);
    for (const [i, r] of rights.entries()) {
      const where = `${versions[i].title} @${width}`;
      if (width >= 1024) expect(r.lead, where).toBeLessThanOrEqual(r.fold + 1);
      else expect(Math.max(r.lead, r.fold), where).toBeLessThanOrEqual(width);
    }
  }
});

test("revision screens stage", async ({ page }) => {
  for (const width of [1440, 1024, 768, 390]) {
    const at = `@${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom/revisions");
    const stage = page.locator(".screens");
    await expect(stage, at).toHaveCSS("background-color", "rgb(241, 243, 245)");
    const m = await stage.evaluate((s) => {
      const r = (e: Element) => {
        const { top, bottom, left, right, height } = e.getBoundingClientRect();
        return { top, bottom, left, right, height };
      };
      return {
        stage: r(s),
        figures: [...s.querySelectorAll("figure")].map((f) => ({
          frame: r(f.querySelector(".screens-frame")!),
          caption: r(f.querySelector("figcaption")!),
          captionFirst: f.firstElementChild!.tagName === "FIGCAPTION",
        })),
        fits: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    expect(m.figures, at).toHaveLength(2);
    const [a, b] = m.figures.map((f) => f.frame);
    expect(Math.abs(a.height - b.height), at).toBeLessThanOrEqual(1);
    if (width >= 1024) {
      expect(Math.abs(a.top - b.top), at).toBeLessThanOrEqual(1);
      expect(a.right, at).toBeLessThan(b.left);
      expect(Math.abs(a.left - m.stage.left - (m.stage.right - b.right)), at).toBeLessThanOrEqual(1);
    } else {
      expect(b.top, at).toBeGreaterThan(a.bottom);
      for (const f of [a, b]) expect(Math.abs(f.left - m.stage.left - (m.stage.right - f.right)), at).toBeLessThanOrEqual(1);
    }
    for (const f of m.figures) {
      expect(f.captionFirst, at).toBe(true);
      expect(f.caption.bottom, at).toBeLessThanOrEqual(f.frame.top);
    }
    expect(m.fits, at).toBe(true);
  }
});

test("link rows", async ({ page }) => {
  const rows: Record<string, string[]> = {
    "/support": [`a[href="${support.aiLink.href}"]`, 'a[href^="mailto:"]', 'a[href^="https://github.com/"]'],
    "/pyeobom#lessons": [`#lessons a[href="${pyeobom.lessons.link.href}"]`],
  };
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, selectors] of Object.entries(rows)) {
      await page.goto(path);
      await openFolds(page);
      // A paragraph or value that is nothing but one link should be a row instead.
      const bare = await page.locator(".panel p, .panel dd").evaluateAll((els) =>
        els
          .filter((e) => !e.closest(".refs, nav"))
          .filter((e) => {
            const links = e.querySelectorAll("a");
            return links.length === 1 && links[0].textContent!.trim() === e.textContent!.trim();
          })
          .map((e) => e.tagName),
      );
      expect(bare, `${path} @${width}`).toEqual([]);
      for (const selector of selectors) {
        const where = `${path} ${selector} @${width}`;
        const row = page.locator(".panel").locator(selector).and(page.locator(":not(nav a)"));
        await expect(row, where).toHaveCount(1);
        await expect(row, where).toHaveClass("more-row");
        await expect(row, where).toHaveCSS("text-decoration-line", "none");
        // Points right even inside an open fold, whose own chevron is turned over.
        await expect(row.locator(".chevron"), where).toHaveCSS("transform", "none");
        const box = (await row.boundingBox())!;
        expect(box.height, where).toBeGreaterThanOrEqual(48);
        const body = await page.locator(".panel").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        expect(box.width, where).toBeLessThanOrEqual(40 * body + 1);
      }
      // Every row draws its own line, the last one in a fold too; the fold has none.
      const lines = await page.locator(".panel .more-row").evaluateAll((as) =>
        as.map((a) => ({ folded: !!a.closest("details"), width: getComputedStyle(a).borderBottomWidth })),
      );
      const outside = lines.filter((l) => !l.folded).map((l) => l.width);
      expect(outside, `${path} @${width}`).toEqual(Array(path === "/support" ? 3 : 5).fill("1px"));
      if (path !== "/support") {
        expect(lines.filter((l) => l.folded).map((l) => l.width), `${path} @${width}`).toEqual(["1px"]);
        await expect(page.locator("#lessons details"), `${path} @${width}`).toHaveCSS("border-bottom-width", "0px");
      }
    }
  }
});

test("support has no lead", async ({ page }) => {
  await page.goto("/support");
  await expect(page.locator(".panel .lead")).toHaveCount(0);
  for (const path of ["/specs", "/next", "/pyeobom/revisions"]) {
    await page.goto(path);
    await expect(page.locator(".panel .lead"), path).toHaveCount(1);
  }
});

test("three figures", async ({ page }) => {
  const highlights = (tests as unknown as { highlights?: { label: string; value: string; ref: number }[] }).highlights;
  expect(highlights).toHaveLength(3);
  for (const width of [1440, 1024, 1023, 721, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom/tests");
    await page.evaluate(() => document.fonts.ready);
    const cells = page.locator(".figures > div");
    await expect(cells.locator("dt"), `@${width}`).toHaveText(highlights!.map((h) => h.label));
    await expect(cells.locator("dd"), `@${width}`).toHaveText(highlights!.map((h) => `${h.value}${h.ref}`));
    const boxes = await cells.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ top: r.top, bottom: r.bottom })));
    if (width >= 1024) for (const b of boxes) expect(Math.abs(b.top - boxes[0].top), `@${width}`).toBeLessThanOrEqual(1);
    else for (let i = 1; i < 3; i++) expect(boxes[i].top, `@${width}`).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    // The value with its ref number stays on one line, inside its cell.
    const lines = await cells.locator("dd").evaluateAll((dds) => dds.map((d) => Math.round(d.getBoundingClientRect().height / parseFloat(getComputedStyle(d).lineHeight))));
    expect(lines, `@${width}`).toEqual([1, 1, 1]);
    await expect(cells.locator("dd").first()).toHaveCSS("font-size", width > 720 ? "40px" : "34px");
  }
});

test("table type", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/pyeobom", "/pyeobom/tests", "/specs"]) {
    await page.goto(path);
    const head = page.locator(".panel thead th").first();
    await expect(head, path).toHaveCSS("font-size", "13px");
    await expect(head, path).toHaveCSS("font-weight", "600");
    await expect(head, path).toHaveCSS("color", "rgb(91, 99, 110)");
    // Big figures only in the v2.2 table.
    const big = path === "/pyeobom/tests";
    await expect(page.locator(".panel tbody td").last(), path).toHaveCSS("font-size", big ? "22px" : "17px");
    await expect(page.locator(".panel tbody th").first(), path).toHaveCSS("font-weight", big ? "400" : "600");
  }
});
