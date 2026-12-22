import { test, expect, type Page } from "@playwright/test";
import pyeobom from "../content/pyeobom.json";

// Case page, one step at a time from 1024px with script (DESIGN 모양, 쪽 넘기기), and the intro film on its first page.
const ids = pyeobom.index.map((i) => i.id);
const label = (id: string) => pyeobom.index.find((i) => i.id === id)!.label;
const shown = (page: Page) =>
  page.locator(".case > section").evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => e.id));
const index = (page: Page) => page.locator(`nav[aria-label="${pyeobom.indexTitle}"]`);
const turn = (page: Page) => page.locator(".page-turn");
const link = (page: Page, name: string) => turn(page).getByRole("link", { name, exact: true });

async function expectPage(page: Page, id: string, where = id) {
  await expect.poll(() => shown(page), where).toEqual([id]);
  await expect(turn(page), where).toContainText(`${ids.indexOf(id) + 1} / 7`);
  await expect(index(page).locator("[aria-current]"), where).toHaveText([label(id)]);
}

for (const width of [1440, 1024]) {
  test(`case turns pages at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    await expectPage(page, "answer");
    await expect(page.locator("html")).toHaveAttribute("data-case-pages", "on");
    await expect(link(page, "이전 쪽")).toHaveCount(0);
    await expect(link(page, "다음 쪽")).toBeVisible();

    await index(page).getByRole("link", { name: "결과" }).click();
    await expectPage(page, "result");
    await expect(page).toHaveURL(/#result$/);
    await expect(page.locator("#result > h2")).toBeFocused();

    await link(page, "다음 쪽").click();
    await expectPage(page, "lessons");
    await expect(page).toHaveURL(/#lessons$/);
    // The panel top is on screen again after a turn from the page foot.
    const top = await page.locator(".panel").evaluate((e) => e.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(-1);
    expect(top).toBeLessThan(200);

    await page.goBack();
    await expectPage(page, "result", "back");
    await page.goForward();
    await expectPage(page, "lessons", "forward");
    await page.goBack();
    await page.goBack();
    await expectPage(page, "answer", "back to the first");

    await page.goto("/pyeobom#more");
    await expectPage(page, "more");
    await expect(link(page, "다음 쪽")).toHaveCount(0);
    await link(page, "이전 쪽").click();
    await expectPage(page, "lessons");
  });
}

test("case opens at the page in the address", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom#process");
  await expectPage(page, "process");
  await page.waitForLoadState("networkidle");
  const top = await page.locator(".panel").evaluate((e) => e.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(-1);
  await page.reload();
  await expectPage(page, "process", "reload");
});

test("case pages have open folds and no lines between", async ({ page }) => {
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ids) {
      const at = `${id} @${width}`;
      await page.goto(`/pyeobom#${id}`);
      await expectPage(page, id, at);
      const step = page.locator(`#${id}`);
      await expect(step, at).toHaveCSS("border-top-width", "0px");
      const folds = await step.locator("details").evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open));
      expect(folds, at).toEqual(folds.map(() => true));
      expect(folds.length, at).toBe(["problem", "role", "process", "lessons"].includes(id) ? 1 : 0);
      for (const s of await step.locator("summary").all()) await expect(s, at).toBeHidden();
      for (const li of await step.locator("li").all()) await expect(li, at).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at).toBe(true);
    }
  }
});

test("page turn row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom#role");
  await expectPage(page, "role");
  await expect(turn(page)).toHaveCSS("border-top", "1px solid rgb(213, 218, 224)");
  await expect(turn(page)).toHaveCSS("margin-top", "48px");
  await expect(turn(page)).toHaveCSS("padding-top", "24px");
  for (const name of ["이전 쪽", "다음 쪽"]) {
    const a = link(page, name);
    await expect(a).toHaveCSS("border", "1px solid rgb(213, 218, 224)");
    await expect(a).toHaveCSS("border-radius", "8px");
    await expect(a).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(a).toHaveCSS("font-weight", "600");
    await expect(a).toHaveCSS("font-size", "15px");
    expect((await a.boundingBox())!.height).toBe(48);
  }
  // Count stays in the middle, also when one link is missing.
  const middle = async () => {
    const row = (await turn(page).boundingBox())!;
    const count = (await turn(page).locator(".page-turn-count").boundingBox())!;
    return Math.abs(count.x + count.width / 2 - (row.x + row.width / 2));
  };
  expect(await middle()).toBeLessThanOrEqual(1);
  await page.goto("/pyeobom#more");
  await expectPage(page, "more");
  expect(await middle()).toBeLessThanOrEqual(1);
  // The evidence list and the chapter links stay under it.
  const tops = await page.locator(".page-turn, .refs, .page-nav").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(tops).toHaveLength(3);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test("ref mark keeps the case page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom#result");
  await expectPage(page, "result");
  await page.locator("#result .ref-mark a").first().click();
  await expect(page).toHaveURL(/#ref-11$/);
  await expect(page.locator("#ref-11")).toBeInViewport();
  await expectPage(page, "result", "after the mark");
});

test("long case page below 1024", async ({ page }) => {
  for (const width of [1023, 768, 390]) {
    const at = `@${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    await page.waitForFunction(() => document.documentElement.dataset.refPop === "on");
    expect(await shown(page), at).toEqual(ids);
    await expect(turn(page), at).toHaveCount(0);
    await expect(page.locator("html"), at).not.toHaveAttribute("data-case-pages");
    expect(await page.locator(".case details").evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open)), at).toEqual(Array(4).fill(false));
  }
  // Across the border and back.
  await page.setViewportSize({ width: 1440, height: 900 });
  await expectPage(page, "answer");
  await page.setViewportSize({ width: 768, height: 900 });
  await expect.poll(() => shown(page)).toEqual(ids);
  expect(await page.locator(".case details").evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open))).toEqual(Array(4).fill(false));
});

test("page turn motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await expectPage(page, "answer");
  const running = () =>
    page.evaluate(() => document.getAnimations().map((a) => ({ name: (a as CSSAnimation).animationName, ms: a.effect!.getTiming().duration })));
  expect(await running()).toEqual([]);
  // Click and look in the same frame the new page is drawn.
  const turnTo = (id: string) =>
    page.evaluate(async (id) => {
      document.querySelector<HTMLAnchorElement>(`.step-index a[href="#${id}"]`)!.click();
      while (!document.getElementById(id)!.checkVisibility()) await new Promise(requestAnimationFrame);
    }, id);
  await turnTo("result");
  expect(await running()).toEqual([{ name: "page-turn-in", ms: 250 }]);
  await expect.poll(running).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await turnTo("role");
  expect(await running()).toEqual([]);
});

test.describe("case without script", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

  test("all steps show without script", async ({ page }) => {
    await page.goto("/pyeobom");
    for (const id of ids) await expect(page.locator(`#${id}`), id).toBeVisible();
    await expect(turn(page)).toHaveCount(0);
  });
});

const film = {
  name: "펴봄 소개 영상",
  length: "24초, 소리 있음",
  play: "소개 영상 재생",
  pause: "소개 영상 멈춤",
  src: "/media/pyeobom-intro.mp4",
  poster: "/media/pyeobom-intro-poster.jpg",
};
const filmState = (page: Page) =>
  page.locator(".film video").evaluate((v: HTMLVideoElement) => ({ paused: v.paused, muted: v.muted, controls: v.controls, time: v.currentTime }));

for (const width of [1440, 390]) {
  test(`intro film at ${width}`, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith(film.src)) requests.push(r.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/pyeobom");
    await expect(page.locator(".panel figure:has(video)")).toHaveCount(1);
    const video = page.locator(".film video");
    for (const name of ["autoplay", "loop", "muted"]) expect(await video.getAttribute(name), name).toBeNull();
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toHaveAttribute("playsinline", "");
    await expect(video).toHaveAttribute("poster", film.poster);
    await expect(video).toHaveAttribute("src", film.src);
    await expect(video).toHaveAttribute("aria-label", /24초 영상$/);
    await expect(video).toHaveCSS("border-top-left-radius", "8px");

    const button = page.locator(".film").getByRole("button", { name: film.play, exact: true });
    await expect(button).toBeVisible();
    await expect(page.locator(".film")).toContainText(film.name);
    await expect(page.locator(".film")).toContainText(film.length);
    const m = await page.locator(".film").evaluate((f) => {
      const r = (e: Element) => {
        const { top, bottom, width, height } = e.getBoundingClientRect();
        return { top, bottom, width, height };
      };
      const answer = document.getElementById("answer")!;
      const lead = document.querySelector(".panel .lead")!;
      const after = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return {
        ordered: after(lead, f) && after(f, answer),
        lead: r(lead),
        film: r(f),
        video: r(f.querySelector("video")!),
        caption: r(f.querySelector("figcaption")!),
        button: r(f.querySelector("button")!),
        title: r(answer.querySelector("h2")!),
        em: parseFloat(getComputedStyle(document.querySelector(".panel")!).fontSize),
      };
    });
    expect(m.ordered).toBe(true);
    expect(m.film.top - m.lead.bottom).toBeCloseTo(32, 0);
    expect(m.video.width).toBeLessThanOrEqual(40 * m.em + 1);
    expect(Math.abs(m.video.height - (m.video.width * 9) / 16)).toBeLessThanOrEqual(1);
    expect(m.caption.top - m.video.bottom).toBeCloseTo(16, 0);
    expect([m.button.width, m.button.height]).toEqual([48, 48]);
    expect(m.title.top - m.film.bottom).toBeCloseTo(width === 390 ? 32 : 48, 0);

    expect((await filmState(page)).controls).toBe(false);
    await page.waitForLoadState("networkidle");
    expect(requests).toEqual([]);

    await button.click();
    const pause = page.locator(".film").getByRole("button", { name: film.pause, exact: true });
    await expect(pause).toBeVisible();
    await expect.poll(async () => (await filmState(page)).time).toBeGreaterThan(0);
    expect(await filmState(page)).toMatchObject({ paused: false, muted: false, controls: true });
    expect(requests.length).toBeGreaterThan(0);
    await pause.click();
    await expect(button).toBeVisible();
    expect((await filmState(page)).paused).toBe(true);
  });
}

test("intro film plays from its picture and ends", async ({ page }) => {
  await page.goto("/pyeobom");
  const video = page.locator(".film video");
  const button = page.locator(".film button");
  await expect(button).toHaveText(film.play);
  await video.click();
  await expect(button).toHaveText(film.pause);
  await expect.poll(async () => (await filmState(page)).time).toBeGreaterThan(0);
  // Fast forward, not a seek: static assets answer Range requests with 200, so the browser cannot seek (measured 12/22).
  await video.evaluate((v: HTMLVideoElement) => {
    v.playbackRate = 8;
  });
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.ended), { timeout: 20_000 }).toBe(true);
  await expect(button).toHaveText(film.play);
});

test("intro film without script", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/pyeobom");
  await expect(page.locator(".film video")).toHaveAttribute("controls", "");
  await expect(page.locator(".film button")).toHaveCount(0);
  await context.close();
});

test("intro film stops when the page turns", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await page.locator(".film button").click();
  await expect.poll(async () => (await filmState(page)).time).toBeGreaterThan(0);
  await index(page).getByRole("link", { name: "문제" }).click();
  await expectPage(page, "problem");
  await expect(page.locator(".film")).toBeHidden();
  await expect.poll(async () => (await filmState(page)).paused).toBe(true);
  await link(page, "이전 쪽").click();
  await expect(page.locator(".film")).toBeVisible();
  expect((await filmState(page)).paused).toBe(true);
});

const panelTop = (page: Page) => page.locator(".panel").evaluate((e) => e.getBoundingClientRect().top);

test("back from another chapter returns to the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom");
  await expectPage(page, "answer");
  await index(page).getByRole("link", { name: "결과" }).click();
  await index(page).getByRole("link", { name: "더 보기" }).click();
  await expectPage(page, "more");
  await page.locator("#more").getByRole("link", { name: /시험 성적서/ }).click();
  await expect(page.locator("h1")).toHaveText("시험 성적서");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("펴봄");
  await expectPage(page, "more", "back from tests");
  await page.goBack();
  await expectPage(page, "result", "back once more");
  // The same for evidence numbers on any other chapter.
  await page.goto("/specs");
  await page.locator(".ref-mark a").first().click();
  await expect(page).toHaveURL(/#ref-/);
  await page.locator("header").getByRole("link", { name: "출시 예정" }).click();
  await expect(page.locator("h1")).toHaveText("출시 예정");
  await page.goBack();
  await expect(page.locator("h1")).toHaveText("사양 비교표");
});

test("top menu goes to the first page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const menu = page.locator("header").getByRole("link", { name: "펴봄", exact: true });
  await page.goto("/pyeobom#result");
  await expectPage(page, "result");
  await menu.click();
  await expectPage(page, "answer", "opened by address");
  await index(page).getByRole("link", { name: "과정" }).click();
  await expectPage(page, "process");
  await menu.click();
  await expectPage(page, "answer", "opened by the index");
});

test("current page link and direct address show the panel top", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom#answer");
  await expectPage(page, "answer");
  await page.waitForLoadState("networkidle");
  expect(await panelTop(page), "direct").toBeGreaterThanOrEqual(-1);
  for (const id of ["answer", "result"]) {
    await page.goto(`/pyeobom#${id}`);
    await expectPage(page, id);
    await index(page).getByRole("link", { name: label(id) }).click();
    await expect.poll(() => panelTop(page), `${id} again`).toBeGreaterThanOrEqual(-1);
  }
});

test("turning the page closes the zoom window", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pyeobom#problem");
  await expectPage(page, "problem");
  await index(page).getByRole("link", { name: "이렇게 답해요" }).click();
  await expectPage(page, "answer");
  await page.locator(".zoom-open").click();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await page.goBack();
  await expectPage(page, "problem");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  await expect(page.locator("#problem > h2")).toBeFocused();
});

test("crossing 1024px keeps the step", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/pyeobom");
  await expectPage(page, "answer");
  await index(page).getByRole("link", { name: "배운 점" }).click();
  await expectPage(page, "lessons");
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator("html")).not.toHaveAttribute("data-case-pages", "on");
  await expect(page.locator("#lessons > h2")).toBeInViewport();
  // Read back up to the result on the long page, then widen.
  await page.locator("#result").evaluate((e) => e.scrollIntoView());
  // A reader sees the step for at least a frame before the width changes.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.setViewportSize({ width: 1366, height: 900 });
  await expectPage(page, "result");
  await expect(page).toHaveURL(/#result$/);
  expect(await panelTop(page)).toBeGreaterThanOrEqual(-1);
});

test("fold band keeps its grey after a tap", async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto("/pyeobom");
  const line = page.locator("#problem summary");
  await line.tap();
  await expect(line).toHaveText("접기", { useInnerText: true });
  await expect(line).toHaveCSS("background-color", "rgb(241, 243, 245)");
  await page.context().close();
});
