# 펴봄 설명서 1단계(뼈대 · 표지 · 첫 배포) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 새 공개 저장소에 Next.js 정적 사이트 뼈대와 표지(첫 화면)를 만들고 Cloudflare Workers로 첫 배포를 한다.

**Architecture:** Next.js App Router를 `output: "export"`로 빌드해 `out/`을 만들고, `wrangler.jsonc`가 그 폴더를 Workers 정적 자산으로 올린다. 서버 코드는 없다. 테스트는 `wrangler dev`(Cloudflare와 같은 주소 규칙)로 `out/`을 띄워 Playwright로 본다.

**Tech Stack:** Next.js 16.5.x · React 19 · TypeScript(create-next-app 기본) · @fontsource/gothic-a1 5.3.x · wrangler 4.174.x · @playwright/test 1.66.x · Node 22.19 이상(`.node-version` 24)

**Spec:** `docs/superpowers/specs/2026-12-16-site-design.md`

**이 계획 밖(다음 계획):** 장 내용(1장 케이스 · 1-1 ~ 1-3 · 사양 비교표 · 출시 예정 · 고객 지원 글), 그림 확대 창, 쪽 넘김, 위임 로그, README의 만든 방법 · AI 사용 지도

## Global Constraints

- `next.config.ts`: `output: "export"`, `images: { unoptimized: true }`. `redirects` · `headers` · `rewrites` · `trailingSlash` 쓰지 않음(정적 내보내기에서 지원 안 함 / 기본값 유지)
- `wrangler.jsonc`(주석 없는 JSON): `name` `"pyeobom-portfolio"`(Cloudflare 워커 이름과 같아야 함), `compatibility_date` `"2026-12-16"`, `assets.directory` `"./out"`, `assets.not_found_handling` `"404-page"`. `html_handling`은 적지 않음(기본 auto-trailing-slash). `main` 없음
- 색: `#1E2329` 먹색 · `#F1F3F5` 바탕 · `#FFFFFF` 판 · `#16A34A` 점 하나만 · `#5B636E` 보조 글자 · `#D5DAE0` 선. 아이폰 테두리 그림 전용 `#1C1C1E` `#4A4A4E` `#2C2C2E` `#000000`. 이 밖의 색 금지(주황 금지)
- 글꼴: Gothic A1 400 · 600 · 800, `@fontsource/gothic-a1`의 `400.css` `600.css` `800.css`만. 바깥 주소 요청 0
- 크기(넓은 화면 / 720px 이하): 한 줄 소개 60·800 / 36, 장 제목 34·800 / 26, 이름 줄 24·800 / 20, 본문 · 역량 17·400 / 16, 메뉴 · 버튼 15·600, 출처 13·400. 줄 간격 제목 1.2 · 본문 1.6 · 역량 1.7. 자간 한 줄 소개 -0.045em · 이름 -0.02em
- 여백 8의 배수만(8 · 16 · 24 · 32 · 48 · 56 · 64), 폭 1240px, 좌우 40px(720px 이하 20px). 버튼 모서리 8px · 안쪽 16px 24px, 판 모서리 28px, 아이폰 폭 300 · 안쪽 9 · 54px/45px
- 포커스: `outline: 3px solid #1E2329; outline-offset: 3px; border-radius: 6px`
- 링크는 모두 같은 탭(`target` 속성 금지)
- 정한 문구(글자 그대로): 한 줄 소개 `답보다 근거를` / `먼저 확인하는 개발자`, 역량 `설명서를 찾아 답하는 AI 서비스 운영` · `로그인과 요청 권한을 DB에서 지키는 백엔드` · `재현해서 원인을 찾는 테스트`, 버튼 `펴봄 설명서 펴기`, 점 이름 `운영 중`, 영상 이름 `펴봄에서 질문을 적어 보내면 설명서를 펴 보는 중 표시 뒤 답이 나오고, 근거 보기를 누르면 사용설명서 38쪽 원문이 펼쳐지는 장면. 실제 화면 코드로 재생했고 답은 저장된 실제 답`, 왼쪽 그림 대체 글 `펴봄 첫 화면`
- 이름 · 이메일은 `content/profile.json`에만. 보고 · 커밋 메시지 · 개발일지에 옮겨 적지 않음
- AI API 호출 없음

## Review Focus

1. 자바스크립트가 꺼졌거나 영상 재생이 막힌 휴대폰 → 대표 그림(포스터)이 보이고 오류가 나지 않는다 — Task 4 `poster without js` · `play rejected`
2. 글꼴 파일을 못 받은 느린 연결 → 글자가 기본 글꼴로라도 바로 보인다 — Task 3 `text visible when fonts blocked`
3. 320px 좁은 화면 → 가로로 밀리지 않는다 — Task 3 · 4 `no horizontal overflow` (320 · 390 · 1440)
4. 끝에 `/`를 붙인 주소(`/pyeobom/`)와 없는 하위 주소(`/pyeobom/xyz`) → 앞은 같은 장, 뒤는 404 안내 — Task 3 `trailing slash` · `unknown sub path`
5. 키보드만 쓰는 사람 → 포커스 테두리가 먹색 3px로 보인다 — Task 3 `keyboard focus visible`

## 파일 지도

- `package.json` · `next.config.ts` · `wrangler.jsonc` · `.node-version` · `.gitignore` · `playwright.config.ts` — 빌드 · 배포 · 테스트 설정(Task 1, 3)
- `scripts/config.test.mjs` — 설정 값 확인(Task 1)
- `scripts/privacy-check.mjs` · `scripts/privacy-check.test.mjs` — 개인정보 점검(Task 2)
- `app/tokens.css` — DESIGN.md 값의 CSS 변수(Task 3)
- `app/layout.tsx` · `components/SiteHeader.tsx` · `content/chapters.ts` — 공통 틀과 목차(Task 3)
- `components/ChapterStub.tsx` · `app/pyeobom/page.tsx` · `app/pyeobom/revisions/page.tsx` · `app/pyeobom/tests/page.tsx` · `app/pyeobom/troubleshooting/page.tsx` · `app/specs/page.tsx` · `app/next/page.tsx` · `app/support/page.tsx` · `app/not-found.tsx` — 장 자리와 없는 주소(Task 3)
- `app/page.tsx` · `app/page.module.css` · `components/IPhoneFrame.tsx` · `components/IPhoneFrame.module.css` · `components/SearchSceneVideo.tsx` · `content/profile.json` · `public/media/*` — 표지(Task 4)
- `e2e/layout.spec.ts` · `e2e/cover.spec.ts` — 화면 테스트(Task 3, 4)
- `docs/개발일지/2026-12-16.md`(또는 작업한 날) · `docs/AI-실수-기록.md` · `prompts/` · `docs/screenshots/` — 기록(Task 1, 5)

---

### Task 1: 저장소 시작 (main 첫 커밋)

**Files:**
- Create: create-next-app 결과 전체, `next.config.ts`, `wrangler.jsonc`, `.node-version`, `.gitignore`, `scripts/config.test.mjs`, `README.md`
- Copy: `_canvas/repo-files/` 아래 `CLAUDE.md` · `DESIGN.md` · `brand.md` · `docs/superpowers/specs/2026-12-16-site-design.md` · `docs/superpowers/plans/2026-12-16-site-phase1-plan.md`를 같은 경로로

**Interfaces:**
- Produces: `npm run build` → `out/`, `npm test` → `node --test "scripts/*.test.mjs"`

- [ ] **Step 1: 시작 확인.** `node -v`가 22.19 이상, 폴더에 `_canvas/`가 있고, GitHub 저장소 `mini-cs/pyeobom-portfolio`가 비어 있는지 확인. 하나라도 아니면 멈추고 사용자에게 묻는다
- [ ] **Step 2: `git init -b main`, `.gitignore`에 `node_modules/` `.next/` `out/` `.wrangler/` `test-results/` `playwright-report/` `_canvas/` `.private/` `.env*`(`!.env.example`) 추가.** `git status`에 `_canvas/`가 안 보이면 통과
- [ ] **Step 3: Next.js 뼈대.** 빈 임시 폴더에서 `npx create-next-app@latest`로 만든 뒤 이 폴더로 옮긴다(`--help`로 플래그 확인). 조건: TypeScript, App Router, ESLint 기본값, Tailwind 안 씀, `src/` 안 씀, import alias `@/*`, npm. 만든 기본 페이지 내용은 `app/page.tsx`에서 지우고 `<main><h1>펴봄 설명서</h1></main>`만 둔다
- [ ] **Step 4: 실패하는 설정 테스트 `scripts/config.test.mjs`.** 테스트 이름과 확인:
  - `next config is static export` — `next.config.ts` 글에 `output: "export"`(따옴표 종류 무관)와 `unoptimized: true`가 있고 `redirects` · `headers` · `rewrites` · `trailingSlash` 낱말이 없다
  - `wrangler serves out folder` — `JSON.parse(wrangler.jsonc)`의 `name === "pyeobom-portfolio"`, `assets.directory === "./out"`, `assets.not_found_handling === "404-page"`, `html_handling`과 `main`이 없다
  - `node version pinned` — `.node-version` 내용이 `24`
- [ ] **Step 5: `npm test` → FAIL 확인**(설정 파일이 아직 없음)
- [ ] **Step 6: `next.config.ts` · `wrangler.jsonc` · `.node-version` 작성, `package.json` scripts에 `"test": "node --test \"scripts/*.test.mjs\""`, `"preview": "wrangler dev --port 8787 --ip 127.0.0.1"`. devDependencies에 `wrangler`(4.174.x)**
- [ ] **Step 7: `npm test` → PASS, `npm run build` 뒤 `out/index.html`과 `out/404.html`이 있는지 `ls`로 확인**
- [ ] **Step 8: `_canvas/repo-files/`의 다섯 파일을 복사. `README.md`는 제목 · 한 줄 설명 · 실행 방법(CLAUDE.md의 실행 방법과 같게) · 빈 절 "만든 방법" · "AI 사용 지도"(3차 3일차에 채움)로 쓴다. `docs/AI-실수-기록.md`(머리말만), `prompts/2026-12-16-1단계-지시.md`(사용자가 보낸 지시 블록 원문)를 만든다**
- [ ] **Step 9: 첫 커밋과 push.** `node scripts/privacy-check.mjs`는 아직 없으므로 `git diff --staged`로 `.env` · 키 모양 · 메일 주소가 없는지 눈으로 보고, 본 결과를 보고에 적는다. `chore(setup): Next.js 정적 사이트 뼈대와 Cloudflare 설정` → `git remote add origin https://github.com/mini-cs/pyeobom-portfolio.git` → `git push -u origin main`
- [ ] **Step 10: 멈춤 — 사용자가 Cloudflare에서 저장소를 연결한다.** 사용자에게 "Cloudflare 연결을 해 주세요"라고 알리고, 사용자가 workers.dev 주소를 알려 줄 때까지 다음 Task로 가지 않는다

### Task 2: 개인정보 점검 스크립트 (브랜치 `chore/privacy-check`, PR 1)

**Files:**
- Create: `scripts/privacy-check.mjs`, `scripts/privacy-check.test.mjs`
- Modify: `package.json`(build), `.gitignore`(이미 `.private/`)

**Interfaces:**
- Produces:
  - `scanText(text: string, opts: { allowedEmails: string[], blockedWords: string[] }) → { keys, uuids, mails, urls, blocked }` (모두 개수)
  - `scanTree(rootDir: string, opts) → { envFiles, keys, uuids, mails, urls, blocked }` — 지나가지 않는 폴더: `node_modules` `.next` `.git` `.wrangler` `_canvas` `.private` `test-results` `playwright-report`. 글이 아닌 파일(`.png` `.jpg` `.jpeg` `.webp` `.gif` `.ico` `.mp4` `.webm` `.woff` `.woff2` `.pdf`)은 읽지 않는다
  - CLI `node scripts/privacy-check.mjs [폴더...]`(기본 `.`) → 종류별 개수만 출력, 종료 코드 0 통과 · 1 걸림 · 2 오류. `allowedEmails`는 `content/profile.json`의 `email`(없거나 빈 값이면 빈 목록), `blockedWords`는 `.private/blocked-words.txt`의 줄(파일이 없으면 "차단 단어 파일 없음 — 건너뜀" 한 줄을 출력하고 계속)
- 세는 모양: 키 접두어 `sk-` `sb_secret_` `sb_publishable_` `eyJ` `re_` `ghp_` `github_pat_` 바로 뒤에 영문 · 숫자(앞 글자가 영문 · 숫자면 세지 않음), uuid 모양, 메일 주소(허용 목록 · `example.com` 계열 제외), 노션 주소(`notion` 뒤 `.so` · `.site`), 구글 설문 · 시트 · 문서 주소(`docs.google` 뒤 `.com/` + forms · spreadsheets · document), 짧은 설문 주소(`forms` 뒤 `.gle`), 드라이브 주소(`drive.google` 뒤 `.com`) — 이 계획 · 스크립트 · 테스트에는 주소를 통째로 적지 않는다(스크립트는 정규식의 `\.`로, 테스트는 실행 중에 이어 붙여 만든다), 차단 단어, `.env`로 시작하는 파일(`.env.example` 제외)

- [ ] **Step 1: `git switch -c chore/privacy-check`**
- [ ] **Step 2: 실패하는 테스트 `scripts/privacy-check.test.mjs`.** 가짜 값은 저장소에 그대로 적지 않고 실행 중에 이어 붙여 만든다(예: `"s" + "k-" + "TESTONLY123"`). 테스트:
  - `counts key-shaped value` → keys 1 / `ignores bare prefix in a sentence`(`sk-` 뒤 띄어쓰기) → 0 / `ignores prefix inside word`(`mask-image`) → 0
  - `counts uuid` → 1
  - `allows profile email and example.com` → mails 0, `counts other email` → 1(주소는 `"someone" + "@" + "fake.test"`)
  - `counts notion and forms urls` → 2
  - `counts blocked words` → 차단 목록 `["가짜회사"]`, 글 `"가짜회사 지원"` → blocked 1
  - `scanTree counts env file but not env example` → 임시 폴더에 `.env`와 `.env.example` → envFiles 1
  - `scanTree skips excluded folders` → `node_modules/a.txt` · `_canvas/a.txt`에 키 모양 → 0
  - `scanTree skips binary files` → `a.png`에 키 모양 글자를 써 넣어도 → 0
  - `cli prints counts only` → 걸리는 임시 폴더로 CLI 실행 → 종료 코드 1, 출력에 가짜 값 글자가 없다
- [ ] **Step 3: `npm test` → FAIL 확인 → 커밋 `test(check): 개인정보 점검 테스트 추가 (실패 확인)`**
- [ ] **Step 4: `scripts/privacy-check.mjs` 구현(표준 라이브러리만). `package.json` `"build": "next build && node scripts/privacy-check.mjs"`(기본 `.`이 `out/`까지 본다). `out/`의 라이브러리 코드에서 걸리면 멈추고 종류 · 개수와 걸린 파일이 `out/_next/` 안인지만 보고한다**
- [ ] **Step 5: `npm test` PASS, `npm run build` PASS(점검 0) → 커밋 `feat(check): 빌드 끝에 개인정보 점검`**
- [ ] **Step 6: push → PR(제목 · 무엇을 · 왜 · 테스트 결과). PR에 Cloudflare 미리보기 댓글이 달리는지 확인해 보고(안 달리면 "확인하지 못함"으로 적고 멈추지 않음). 병합은 사용자 병합 블록을 기다린다**

### Task 3: 공통 틀 · 장 자리 · 없는 주소 (브랜치 `feat/cover`, PR 2 앞부분)

**Files:**
- Create: `app/tokens.css`, `components/SiteHeader.tsx`, `content/chapters.ts`, `components/ChapterStub.tsx`, 장 페이지 7개, `app/not-found.tsx`, `playwright.config.ts`, `e2e/layout.spec.ts`
- Modify: `app/layout.tsx`, `app/globals.css`(create-next-app 기본 스타일은 지우고 tokens만), `package.json`

**Interfaces:**
- Produces:
  - `content/chapters.ts`: `export const nav = [{ href: "/pyeobom", label: "1장 펴봄" }, { href: "/specs", label: "사양 비교표" }, { href: "/next", label: "출시 예정" }, { href: "/support", label: "고객 지원" }]`, `export const subChapters = [{ href: "/pyeobom/revisions", label: "1-1 개정 이력" }, { href: "/pyeobom/tests", label: "1-2 시험 성적서" }, { href: "/pyeobom/troubleshooting", label: "1-3 고장 신고 전 확인 사항" }]`
  - `SiteHeader()` — 왼쪽 `펴봄 설명서`(→ `/`), 오른쪽 `nav`(`aria-label="목차"`), 15·600, 밑줄 없음
  - `ChapterStub({ title: string, children?: ReactNode })` — 장 제목(34·800) + `이 장은 준비하고 있어요.` 1장 자리(`/pyeobom`)에는 `subChapters` 링크 목록을 children으로
  - `app/tokens.css`의 변수 이름: `--ink --bg --panel --signal --sub --line --phone-body --phone-edge --phone-button --phone-black --fs-hero --fs-chapter --fs-sub --fs-body --fs-ui --fs-source --width --gutter --radius-btn --radius-panel` (720px 이하에서 `--fs-*` · `--gutter` 값 바뀜)
  - 없는 주소: 제목 `찾는 쪽이 없어요`, 글 `목차에서 다시 골라 주세요.`, 링크 `표지로`(→ `/`)
  - `playwright.config.ts`: `BASE_URL`이 있으면 그 주소로(웹 서버 없음), 없으면 `webServer` `npm run build && npm run preview`(주소 `http://127.0.0.1:8787`, 환경 `WRANGLER_SEND_METRICS=false`), chromium 한 개. `package.json` `"test:e2e": "playwright test"`, devDependencies `@playwright/test` 1.66.x(`npx playwright install chromium`)

- [ ] **Step 1: 최신 main에서 `git switch -c feat/cover`, `@fontsource/gothic-a1` 설치, Playwright 설치**
- [ ] **Step 2: 실패하는 테스트 `e2e/layout.spec.ts`**
  - `nav pages open with titles` — `nav`와 `subChapters`의 주소마다 응답 200, `h1`이 label과 같다
  - `unknown path shows 404 guide` — `/no-such-page` 응답 404, `찾는 쪽이 없어요` 보임, `표지로` 링크 href `/`
  - `trailing slash` — `/pyeobom/`로 가면 마지막 응답 200이고 `h1` `1장 펴봄`
  - `unknown sub path` — `/pyeobom/xyz` 응답 404
  - `no link has target` — `/`와 모든 장에서 `a[target]` 0개
  - `no request leaves the site` — `/`와 모든 장에서 페이지가 보낸 요청의 origin이 모두 페이지 origin과 같다
  - `font is Gothic A1` — `document.fonts.ready` 뒤 `document.fonts.check('800 60px "Gothic A1"')`가 true, `body`의 font-family가 `"Gothic A1"`로 시작
  - `text visible when fonts blocked` — `**/*.woff2` · `**/*.woff` 요청을 막아도 `/`의 `h1`이 보인다
  - `keyboard focus visible` — `/`에서 Tab 한 번 뒤 포커스된 요소의 outline이 `3px` · `solid` · `rgb(30, 35, 41)`
  - `no horizontal overflow` — 폭 320 · 390 · 1440에서 모든 장의 `scrollWidth <= clientWidth`
  - `base colors` — `body` 배경 `rgb(241, 243, 245)`, 글자 `rgb(30, 35, 41)`
- [ ] **Step 3: `npm run test:e2e` → FAIL 확인 → 커밋 `test(layout): 공통 틀 · 장 자리 · 없는 주소 테스트 추가 (실패 확인)`**
- [ ] **Step 4: 위 Interfaces대로 구현. `app/layout.tsx`: `<html lang="ko">`, `@fontsource/gothic-a1/400.css` · `600.css` · `800.css` 가져오기, `tokens.css`, `SiteHeader`, metadata 제목 `펴봄 설명서`**
- [ ] **Step 5: `npm run test:e2e` → PASS → 커밋 `feat(layout): 공통 틀과 장 자리, 없는 주소 안내`**

### Task 4: 표지 (같은 브랜치 `feat/cover`)

**Files:**
- Create: `app/page.module.css`, `components/IPhoneFrame.tsx`, `components/IPhoneFrame.module.css`, `components/SearchSceneVideo.tsx`, `content/profile.json`, `e2e/cover.spec.ts`
- Copy: `_canvas/media/pyeobom-home.jpg` · `pyeobom-search.mp4` · `pyeobom-search.webm` · `pyeobom-search-poster.jpg` → `public/media/`
- Modify: `app/page.tsx`, `app/layout.tsx`(metadata 제목)

**Interfaces:**
- Consumes: `tokens.css` 변수, `SiteHeader`
- Produces:
  - `content/profile.json`: `{ "name": string, "email": string, "github": string }` — 이번에는 `name`만 채우고 `email` · `github`는 `""`
  - `IPhoneFrame({ children: ReactNode, className?: string })` — 9:41 상태 줄, 섬, 옆 버튼(왼쪽 3개: top 110/30 · 160/56 · 228/56, 오른쪽 1개: top 180/86, 폭 3px), 장식 요소는 `aria-hidden`
  - `SearchSceneVideo()` — `"use client"`. `<video poster="/media/pyeobom-search-poster.jpg" muted loop playsInline preload="auto" aria-label="…">` 안에 `<source src="/media/pyeobom-search.mp4" type="video/mp4">` 다음 `<source src="/media/pyeobom-search.webm" type="video/webm">`(H.264를 못 트는 브라우저용, 같은 영상의 VP9판), `autoPlay` 속성 없음. 화면에 붙으면 `matchMedia("(prefers-reduced-motion: reduce)")`가 false일 때만 `play()`(거절돼도 잡아서 조용히 둔다), 설정이 바뀌면 따라 멈추거나 재생
- 표지 구성(시안 `_canvas/design/표지-AnimB2.html`(넓은 화면 그림 `표지-AnimB2-1440.png`), 값은 Global Constraints):
  - 위 줄: 왼쪽 이름(24·800) → `h1` 한 줄 소개(두 줄, `<br>`로) | 오른쪽 폭 352px에 역량 세 줄(`ul`, 17·400·1.7, 먹색, `word-break: keep-all`)과 버튼 `펴봄 설명서 펴기`(→ `/pyeobom`, 위 여백 24). 두 칸 사이 48, 아래쪽 맞춤
  - 역량 칸 폭: 시안은 320px인데 Gothic A1 17px에서 둘째 줄이 321.4px라 "백엔/드"로 갈라져(채팅 Claude가 시안을 이 글꼴로 띄워 잼) 352px로 넓힘
  - 흰 판: 위 여백 48, 모서리 28px 28px 0 0, 높이 560(720px 이하 520), 넘치는 부분 숨김, 링크 아님. 머리 줄(안쪽 24px 32px, 15·600): 왼쪽 초록 점(9px, `role="img"` `aria-label="운영 중"`) + `펴봄` / 오른쪽 `pyeobom.help` 링크(`https://pyeobom.help`, 보조 회색, 같은 탭)
  - 아이폰 두 대(사이 48, 가운데 정렬): 왼쪽은 위 여백 56 + `pyeobom-home.jpg`(alt `펴봄 첫 화면`), 오른쪽은 `SearchSceneVideo`. 720px 이하에서는 왼쪽 아이폰을 숨기고 오른쪽 폭을 `min(300px, 100vw - 72px)`로
  - 720px 이하: 위 줄이 세로로(이름 · 한 줄 소개 → 역량 · 버튼), 크기는 Global Constraints의 휴대폰 값
  - metadata 제목 `펴봄 설명서 | ${profile.name}`, 설명 `답보다 근거를 먼저 확인하는 개발자`

- [ ] **Step 1: 사용자에게 이름(사이트 첫 줄에 보일 한글 이름)을 묻고 `content/profile.json`의 `name`에 넣는다. 이름은 보고 · 커밋 메시지에 적지 않는다**
- [ ] **Step 2: 실패하는 테스트 `e2e/cover.spec.ts`**
  - `cover texts` — 이름 줄 글자가 `profile.json`의 `name`과 같고 `"이름"`이 아니다, `h1` innerText가 `답보다 근거를\n먼저 확인하는 개발자`, 역량 `li` 세 개가 정한 문구 순서대로, `펴봄 설명서 펴기` 링크 하나이고 href `/pyeobom`
  - `one button` — 표지에서 버튼 모양(먹색 바탕) 링크가 1개, 모서리 `8px`
  - `status row` — 이름 `운영 중`인 img 하나, 배경 `rgb(22, 163, 74)`, `pyeobom.help` 링크 href가 `https://pyeobom.help`로 시작
  - `video plays when motion allowed` — `reducedMotion: "no-preference"`에서 video `muted` · `loop` · `playsInline` true, `poster` 끝이 `pyeobom-search-poster.jpg`, aria-label이 정한 문구, `currentSrc` 끝이 `.mp4` 또는 `.webm`, 2초 뒤 `paused === false`
  - `video paused with reduced motion` — `reducedMotion: "reduce"`에서 2초 뒤 `paused === true`, `currentTime === 0`
  - `poster without js` — `javaScriptEnabled: false`에서 video에 `poster`가 있고 `autoplay` 속성이 없다, `h1` 보임
  - `play rejected` — `addInitScript`로 `HTMLMediaElement.prototype.play`가 거절하게 바꿔도 `pageerror`가 0
  - `strengths on one line` — 폭 1440 · 390에서 역량 `li` 세 개가 각각 한 줄(글자 범위의 `getClientRects()` 줄 수 1)
  - `phones by width` — 1440에서 `펴봄 첫 화면` 그림과 video가 모두 보임, 390에서 그림은 안 보이고 video는 보임
  - `no horizontal overflow on cover` — 320 · 390 · 1440
  - `panel shape` — 흰 판 배경 `rgb(255, 255, 255)`, 왼쪽 위 모서리 `28px`
- [ ] **Step 3: `npm run test:e2e` → FAIL 확인 → 커밋 `test(cover): 표지 테스트 추가 (실패 확인)`**
- [ ] **Step 4: 위 Interfaces와 표지 구성대로 구현, 자산 복사**
- [ ] **Step 5: `npm run test:e2e` · `npm test` · `npm run build` → 모두 PASS → 커밋 `feat(cover): 표지와 실제 검색 장면 영상`**
- [ ] **Step 6: 스크린샷 두 장(1440×900, 390×844)을 `docs/screenshots/2026-12-16/cover-1440.png` · `cover-390.png`로 찍고 커밋(`docs(cover): 표지 스크린샷`). 시안 `_canvas/design/표지-AnimB2.html`(넓은 화면 그림 `표지-AnimB2-1440.png`)과 다른 점(색 · 크기 · 여백을 DESIGN.md 값으로 맞춘 곳 포함)을 보고에 목록으로 적는다**

### Task 5: 미리보기 확인 · 기록 · PR 2

**Files:**
- Create: `docs/개발일지/<작업한 날>.md`
- Modify: `docs/AI-실수-기록.md`(있을 때), `prompts/`(이번에 받은 블록)

- [ ] **Step 1: push → PR 2(제목 · 무엇을 · 왜 · 테스트 결과 · 스크린샷 두 장 링크)**
- [ ] **Step 2: PR 댓글의 Cloudflare 미리보기 주소로 `BASE_URL=<미리보기 주소> npx playwright test` → PASS 확인(미리보기 주소가 없으면 "확인하지 못함"으로 적고 로컬 결과만 보고)**
- [ ] **Step 3: 개발일지(결정한 것 — 사용자 결정 / Claude 판단, AI 실수 — 채팅 Claude / Claude Code, 나중에) 작성 → 커밋 `docs(docs): 1단계 개발일지` → push**
- [ ] **Step 4: 멈추고 보고: PR 1 · 2 주소, 테스트 명령과 결과, 미리보기 주소, 스크린샷 두 장. 병합은 사용자 병합 블록을 기다린다. 병합 뒤 운영 주소로 `BASE_URL=<workers.dev 주소> npx playwright test` 결과를 보고한다**
