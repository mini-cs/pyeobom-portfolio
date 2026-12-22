import { test, expect } from "@playwright/test";
import { nav, subChapters, readingOrder } from "../content/chapters";

const chapters = [...nav, ...subChapters];
const allPages = ["/", ...chapters.map((c) => c.href)];

test("nav pages open with titles", async ({ page }) => {
  for (const { href, label } of chapters) {
    const response = await page.goto(href);
    expect(response?.status(), href).toBe(200);
    await expect(page.locator("h1")).toHaveText(label);
  }
});

test("chapter titles have no numbers", async ({ page }) => {
  for (const { href, label } of readingOrder) {
    await page.goto(href);
    const title = await page.locator("h1").innerText();
    expect(title, href).toBe(label);
    expect(title, href).not.toMatch(/^\d/);
  }
});

test("unknown path shows 404 guide", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("찾는 쪽이 없어요")).toBeVisible();
  await expect(page.getByRole("link", { name: "표지로" })).toHaveAttribute("href", "/");
});

test("trailing slash", async ({ page }) => {
  const response = await page.goto("/pyeobom/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("펴봄");
});

test("unknown sub path", async ({ page }) => {
  const response = await page.goto("/pyeobom/xyz");
  expect(response?.status()).toBe(404);
});

test("no link has target", async ({ page }) => {
  for (const path of allPages) {
    await page.goto(path);
    await expect(page.locator("a[target]"), path).toHaveCount(0);
  }
});

test("no request leaves the site", async ({ page }) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  for (const path of allPages) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect([...origins]).toEqual([new URL(page.url()).origin]);
});

test("font is Pretendard", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const faces = [...document.fonts];
    const pretendard = faces.filter((f) => f.family.replace(/"/g, "") === "Pretendard");
    // Subset files overlap, so document.fonts.check() can be false while the drawn subset is loaded.
    // Instead: every h1 character has a loaded 800 subset whose unicode-range covers it.
    const covers = (range: string, code: number) =>
      range.split(",").some((part) => {
        const [lo, hi = lo] = part.trim().replace(/^U\+/i, "").split("-");
        const start = parseInt(lo.replace(/\?/g, "0"), 16);
        const end = parseInt(hi.replace(/\?/g, "F"), 16);
        return code >= start && code <= end;
      });
    const loaded800 = pretendard.filter((f) => f.weight === "800" && f.status === "loaded");
    const chars = [...(document.querySelector("h1")?.textContent ?? "")].filter((c) => c.trim());
    return {
      missing: chars.filter((c) => !loaded800.some((f) => covers(f.unicodeRange, c.codePointAt(0)!))),
      chars: chars.length,
      loaded: pretendard.some((f) => f.status === "loaded"),
      // Every face is Pretendard, so the old font is not loaded at all.
      otherFaces: faces.length - pretendard.length,
      family: getComputedStyle(document.body).fontFamily,
    };
  });
  expect(result.chars).toBeGreaterThan(0);
  expect(result.missing).toEqual([]);
  expect(result.loaded).toBe(true);
  // Chrome drops the quotes around a one-word family name.
  expect(result.family.split(",")[0].replace(/"/g, "").trim()).toBe("Pretendard");
  expect(result.otherFaces).toBe(0);
});

test("text visible when fonts blocked", async ({ page }) => {
  await page.route("**/*.woff2", (route) => route.abort());
  await page.route("**/*.woff", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
});

test("keyboard focus visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    return { width: s.outlineWidth, style: s.outlineStyle, color: s.outlineColor };
  });
  expect(outline).toEqual({ width: "3px", style: "solid", color: "rgb(30, 35, 41)" });
});

for (const width of [320, 360, 390, 1440]) {
  test(`no horizontal overflow at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of allPages) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} @${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test("content width 1240 at 1440", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const left = await page.locator("h1").evaluate((h) => h.getBoundingClientRect().left);
  expect(left, "/").toBe((1440 - 1240) / 2);
  // Chapter pages: the white panel is the content column (the title sits inside its padding).
  await page.goto("/pyeobom");
  const box = (await page.locator(".panel").boundingBox())!;
  expect(box.x, "/pyeobom").toBe((1440 - 1240) / 2);
  expect(box.width, "/pyeobom").toBe(1240);
});

test("base colors", async ({ page }) => {
  await page.goto("/");
  const colors = await page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { bg: s.backgroundColor, fg: s.color };
  });
  expect(colors).toEqual({ bg: "rgb(241, 243, 245)", fg: "rgb(30, 35, 41)" });
});
