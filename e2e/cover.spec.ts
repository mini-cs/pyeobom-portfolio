import { test, expect, type Page } from "@playwright/test";
import profile from "../content/profile.json";

const strengths = [
  "설명서를 찾아 답하는 AI 서비스 운영",
  "로그인과 요청 권한을 DB에서 지키는 백엔드",
  "재현해서 원인을 찾는 테스트",
];
const videoLabel =
  "펴봄에서 질문을 적어 보내면 설명서를 펴 보는 중 표시 뒤 답이 나오고, 근거 보기를 누르면 사용설명서 38쪽 원문이 펼쳐지는 장면. 실제 화면 코드로 재생했고 답은 저장된 실제 답";

const videoState = (page: Page) =>
  page.locator("video").evaluate((v: HTMLVideoElement) => ({
    muted: v.muted,
    loop: v.loop,
    playsInline: v.playsInline,
    poster: v.poster,
    label: v.getAttribute("aria-label"),
    currentSrc: v.currentSrc,
    paused: v.paused,
    currentTime: v.currentTime,
  }));

test("cover texts", async ({ page }) => {
  await page.goto("/");
  const nameLine = page.locator("h1").locator("xpath=preceding-sibling::p[1]");
  await expect(nameLine).toHaveText(profile.name);
  expect(profile.name).not.toBe("이름");
  expect(await page.locator("h1").innerText()).toBe("답보다 근거를\n먼저 확인하는 개발자");
  await expect(page.locator("main ul li")).toHaveText(strengths);
  const button = page.getByRole("link", { name: "펴봄 설명서 펴기" });
  await expect(button).toHaveCount(1);
  await expect(button).toHaveAttribute("href", "/pyeobom");
});

for (const width of [1440, 390]) {
  test(`one button at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const buttons = await page.locator("a").evaluateAll((links) =>
      links
        .filter((a) => a.getClientRects().length > 0)
        .map((a) => getComputedStyle(a))
        .filter((s) => s.backgroundColor === "rgb(30, 35, 41)")
        .map((s) => s.borderRadius),
    );
    expect(buttons).toEqual(["8px"]);
  });
}

test("status row", async ({ page }) => {
  await page.goto("/");
  const dot = page.getByRole("img", { name: "운영 중" });
  await expect(dot).toHaveCount(1);
  await expect(dot).toHaveCSS("background-color", "rgb(22, 163, 74)");
  const href = await page.getByRole("link", { name: "pyeobom.help" }).getAttribute("href");
  expect(href?.startsWith("https://pyeobom.help")).toBe(true);
});

test("video plays when motion allowed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.waitForTimeout(2000);
  const v = await videoState(page);
  expect(v.muted && v.loop && v.playsInline).toBe(true);
  expect(v.poster.endsWith("pyeobom-search-poster.jpg")).toBe(true);
  expect(v.label).toBe(videoLabel);
  expect(v.currentSrc).toMatch(/\.(mp4|webm)$/);
  expect(v.paused).toBe(false);
});

test("video paused with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(2000);
  const v = await videoState(page);
  expect(v.paused).toBe(true);
  expect(v.currentTime).toBe(0);
});

test.describe("without javascript", () => {
  test.use({ javaScriptEnabled: false });

  test("poster without js", async ({ page }) => {
    await page.goto("/");
    const video = page.locator("video");
    await expect(video).toHaveAttribute("poster", /pyeobom-search-poster\.jpg$/);
    expect(await video.getAttribute("autoplay")).toBeNull();
    await expect(page.locator("h1")).toBeVisible();
  });
});

test("play rejected", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("blocked", "NotAllowedError"));
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

for (const width of [1440, 390]) {
  test(`strengths on one line at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const lines = await page.locator("main ul li").evaluateAll((items) =>
      items.map((li) => {
        const range = document.createRange();
        range.selectNodeContents(li);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      }),
    );
    expect(lines).toEqual([1, 1, 1]);
  });
}

for (const width of [320, 360, 390, 721, 781, 900, 1023, 1024, 1440]) {
  test(`title on two lines at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const lines = await page.locator("h1").evaluate((h1) => {
      const range = document.createRange();
      range.selectNodeContents(h1);
      return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
    });
    expect(lines).toBe(2);
  });
}

test("strengths under the title on tablets", async ({ page }) => {
  for (const width of [721, 781, 900, 1023, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const title = (await page.locator("h1").boundingBox())!;
    const list = (await page.locator("main ul").boundingBox())!;
    const button = (await page.locator("main a", { hasText: "펴봄 설명서 펴기" }).boundingBox())!;
    if (width >= 1024) {
      expect(list.x, `@${width}`).toBeGreaterThanOrEqual(title.x + title.width);
      continue;
    }
    expect(list.y, `@${width}`).toBeGreaterThan(title.y + title.height);
    expect(button.x + button.width, `@${width}`).toBeGreaterThan(list.x + list.width);
  }
});

test("phones by width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByAltText("펴봄 첫 화면")).toBeVisible();
  await expect(page.locator("video")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByAltText("펴봄 첫 화면")).toBeHidden();
  await expect(page.locator("video")).toBeVisible();
});

for (const width of [320, 390, 1440]) {
  test(`no horizontal overflow on cover at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("panel shape", async ({ page }) => {
  await page.goto("/");
  const panel = page.locator("section").filter({ has: page.getByRole("img", { name: "운영 중" }) });
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(panel).toHaveCSS("border-top-left-radius", "28px");
});

const videoPaused = (page: Page) => page.locator("video").evaluate((v: HTMLVideoElement) => v.paused);

test("pause button toggles video", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const button = page.getByRole("button");
  await expect(button).toHaveCount(1);
  await expect(button).toHaveText("영상 멈춤");
  await expect(button).toHaveAttribute("type", "button");
  expect(await button.getAttribute("aria-pressed")).toBeNull();
  await expect(button).toHaveCSS("border-top", "1px solid rgb(213, 218, 224)");
  await expect(button).toHaveCSS("border-top-left-radius", "8px");
  await expect(button).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(button).toHaveCSS("color", "rgb(30, 35, 41)");
  await expect.poll(() => videoPaused(page)).toBe(false);
  await button.click();
  await expect(button).toHaveText("영상 재생");
  expect(await videoPaused(page)).toBe(true);
  await button.click();
  await expect(button).toHaveText("영상 멈춤");
  await expect.poll(() => videoPaused(page)).toBe(false);
});

test("pause button by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const button = page.getByRole("button");
  await expect(button).toHaveText("영상 멈춤");
  let reached = false;
  for (let i = 0; i < 20 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await button.evaluate((b) => b === document.activeElement);
  }
  expect(reached).toBe(true);
  await page.keyboard.press("Enter");
  await expect(button).toHaveText("영상 재생");
  expect(await videoPaused(page)).toBe(true);
  await page.keyboard.press("Space");
  await expect(button).toHaveText("영상 멈춤");
  await expect.poll(() => videoPaused(page)).toBe(false);
});

test("pause button with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button")).toHaveText("영상 재생");
  expect(await videoPaused(page)).toBe(true);
});

for (const width of [1440, 390]) {
  test(`pause button fits at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const button = page.getByRole("button");
    await expect(button).toBeVisible();
    const panel = page.locator("section").filter({ has: page.getByRole("img", { name: "운영 중" }) });
    const p = await panel.boundingBox();
    for (const item of [button, page.getByRole("link", { name: "pyeobom.help" })]) {
      const b = await item.boundingBox();
      expect(b!.x).toBeGreaterThanOrEqual(p!.x);
      expect(b!.x + b!.width).toBeLessThanOrEqual(p!.x + p!.width);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

for (const width of [1440, 390]) {
  test(`pause button is icon only at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const button = page.getByRole("button", { name: /영상 (멈춤|재생)/ });
    const box = await button.boundingBox();
    expect([box!.width, box!.height]).toEqual([48, 48]);
    await expect(button).toHaveCSS("border-top-left-radius", "8px");
    const text = await button.locator("span").boundingBox();
    expect(text!.width).toBeLessThanOrEqual(1);
    expect(text!.height).toBeLessThanOrEqual(1);
    const icon = await button.locator("svg").boundingBox();
    expect([icon!.width, icon!.height]).toEqual([16, 16]);
  });
}
