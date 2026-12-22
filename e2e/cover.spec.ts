import { test, expect, type Page } from "@playwright/test";
import profile from "../content/profile.json";
import pyeobom from "../content/pyeobom.json";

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

for (const width of [320, 390, 768, 1024, 1440]) {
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

const figures = [
  ["답이 없는 질문에 지어낸 답", "0%", "1차 함정 5문항"],
  ["모델 하나 더하는 시간", "56분 → 23분", "같은 모델을 두 번째로 넣은 시간"],
  ["10번 물으면 맞는 답", "6.3 → 7.9", "사람이 판정한 답 84개"],
];
const cells = (page: Page) => page.locator(".cover-figures > div");

test("cover phones are whole", async ({ page }) => {
  for (const width of [1440, 1280, 1024, 900, 390]) {
    const at = `@${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const m = await page.locator("main section").evaluate((s) => {
      const r = (e: Element) => {
        const { top, bottom, left, right, width, height } = e.getBoundingClientRect();
        return { top, bottom, left, right, width, height };
      };
      return {
        overflow: getComputedStyle(s).overflow,
        radius: getComputedStyle(s).borderBottomRightRadius,
        panel: r(s),
        phones: [...s.querySelectorAll('[class*="_iphone"]')]
          .filter((e) => e.checkVisibility())
          .map((e) => ({ frame: r(e), screen: r(e.querySelector('[class*="_screen"]')!) })),
      };
    });
    expect(m.overflow, at).toBe("visible");
    expect(m.radius, at).toBe("28px");
    expect(m.phones, at).toHaveLength(width === 390 ? 1 : 2);
    for (const p of m.phones) {
      expect(p.frame.bottom, at).toBeLessThan(m.panel.bottom);
      expect(Math.abs(p.frame.height - p.screen.height - 18), at).toBeLessThanOrEqual(1);
      if (width >= 1024) expect(p.frame.width, at).toBeGreaterThanOrEqual(270);
    }
    if (width >= 1024) expect(Math.abs(m.phones[0].frame.bottom - m.phones[1].frame.bottom), at).toBeLessThanOrEqual(1);
  }
});

test("cover figures", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 1280, 1152, 1024, 900, 390]) {
    const at = `@${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(cells(page), at).toHaveCount(3);
    for (const [i, [name, value, note]] of figures.entries()) {
      const cell = cells(page).nth(i);
      await expect(cell.locator("dt"), at).toHaveText(name);
      await expect(cell.locator(".cover-value > :last-child"), at).toHaveText(value);
      await expect(cell.locator("dd").last(), at).toHaveText(note);
      // 34 on phones, as in the type steps of DESIGN.md.
      await expect(cell.locator(".cover-value"), at).toHaveCSS("font-size", width === 390 ? "34px" : "40px");
      await expect(cell.locator(".cover-value"), at).toHaveCSS("font-weight", "800");
      for (const small of [cell.locator("dt"), cell.locator("dd").last()]) await expect(small, at).toHaveCSS("font-size", "15px");
    }
    const boxes = await cells(page).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const phones = await page
      .locator('main section [class*="_iphone"]')
      .evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const left = Math.min(...phones.map((p) => p.left));
    const top = Math.min(...phones.map((p) => p.top));
    if (width >= 1024 && width < 1280) {
      for (const b of boxes) expect(Math.abs(b.top - boxes[0].top), at).toBeLessThanOrEqual(1);
    } else {
      expect(boxes[1].top, at).toBeGreaterThanOrEqual(boxes[0].bottom);
      expect(boxes[2].top, at).toBeGreaterThanOrEqual(boxes[1].bottom);
    }
    if (width >= 1280) for (const b of boxes) expect(b.right, at).toBeLessThan(left);
    else for (const b of boxes) expect(b.bottom, at).toBeLessThan(top);
  }
});

test("cover summary repeats the case lines", async ({ page }) => {
  const steps = [pyeobom.problem, pyeobom.role, pyeobom.process, pyeobom.lessons];
  for (const [width, columns] of [[1440, 4], [1024, 4], [900, 2], [390, 1]]) {
    const at = `@${width}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const items = page.locator(".cover-summary > div");
    await expect(items.locator("dt"), at).toHaveText(steps.map((s) => s.title));
    await expect(items.locator("dd"), at).toHaveText(steps.map((s) => s.lead));
    const lefts = await items.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    expect(new Set(lefts).size, at).toBe(columns);
  }
});

const changing = "6.3 → 7.9";
test("cover figures count up once", async ({ page }) => {
  // Every text the moving "23분" and "7.9" show, frame by frame from the first paint.
  await page.addInitScript(() => {
    const seen: { t: number; text: string[] }[] = [];
    (window as unknown as { seen: typeof seen }).seen = seen;
    const look = () => {
      const text = [...document.querySelectorAll(".cover-value > [aria-hidden]")].map((e) => e.textContent!);
      if (text.length && text.join() !== seen.at(-1)?.text.join()) seen.push({ t: performance.now(), text });
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const seen = () => page.evaluate(() => (window as unknown as { seen: { t: number; text: string[] }[] }).seen);
  await expect.poll(async () => (await seen()).length).toBeGreaterThan(5);
  await page.waitForTimeout(1500);
  const all = await seen();
  expect(all.at(-1)!.text).toEqual(["56분 → 23분", changing]);
  const moving = all.filter((s) => s.text[0] !== "56분 → 23분" || s.text[1] !== changing);
  expect(moving.length).toBeGreaterThan(5);
  const minutes = moving.map((s) => Number(s.text[0].match(/^56분 → (\d+)분$/)![1]));
  const answers = moving.map((s) => Number(s.text[1].match(/^6\.3 → (\d\.\d)$/)![1]));
  expect(minutes).toEqual([...minutes].sort((a, b) => b - a));
  expect(answers).toEqual([...answers].sort((a, b) => a - b));
  // Still moving 0.2s in, and over in about 0.9s.
  expect(moving.at(-1)!.t - moving[0].t).toBeGreaterThan(200);
  expect(all.at(-1)!.t - moving[0].t).toBeLessThan(1500);
  // Screen readers get the final value all along.
  await expect(cells(page).nth(1).locator(".visually-hidden")).toHaveText("56분 → 23분");

  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(300);
  expect((await seen()).length).toBe(all.length);
});

test("cover figures wait on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/");
  const value = cells(page).nth(1).locator("[aria-hidden]");
  await page.waitForTimeout(1200);
  await expect(value).toHaveText("56분 → 23분");
  await cells(page).nth(1).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await expect(value).not.toHaveText("56분 → 23분");
  await expect(value).toHaveText("56분 → 23분");
});

test("cover figures stay still", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const values = page.locator(".cover-value > [aria-hidden]");
  for (let i = 0; i < 5; i++) {
    expect(await values.allTextContents()).toEqual(["56분 → 23분", changing]);
    await page.waitForTimeout(100);
  }
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plain = await context.newPage();
  await plain.goto("/");
  await expect(plain.locator(".cover-value > [aria-hidden]")).toHaveText(["56분 → 23분", changing]);
  await context.close();
});
