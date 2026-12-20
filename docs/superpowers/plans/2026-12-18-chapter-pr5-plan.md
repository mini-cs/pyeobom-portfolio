# 장 페이지 PR 5 (장 공통 틀 · 사양 비교표 · 고객 지원) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 장 페이지 일곱 개가 함께 쓰는 틀(흰 판 하나 · 한 줄 · 근거 목록)을 만들고, 사양 비교표(/specs)와 고객 지원(/support)을 채운다.

**Architecture:** `components/Chapter.tsx`가 장 쪽의 겉(제목 · 한 줄 · 흰 판 · 근거 목록 · 페이지 끝)을 맡고, 쪽 글은 `content/specs.json` · `content/support.json`(채팅 Claude가 쓴 글, 글자 그대로)에서 읽는다. 넓은 표는 `components/StackTable.tsx` 하나로 그리고 720px 이하에서 칸 이름이 붙은 목록으로 바뀐다. 서버 코드 없음.

**Tech Stack:** 지금 저장소 그대로(Next.js 16.5.2 정적 내보내기 · React 19 · TypeScript · Playwright 1.66 · node --test)

**Spec:** `docs/superpowers/specs/2026-12-18-chapter-pages-design.md`(이 PR에서 넣음), 바탕 `docs/superpowers/specs/2026-12-16-site-design.md`

**이 계획 밖(다음 PR):** 펴봄 케이스 · 그림 확대 창 · 단계 목차(PR 6), 하위 쪽 셋(PR 7), 출시 예정(PR 8), 12/16 채팅 Claude AI 실수 중 저장소에 아직 없는 것(노션 12/16 3차 페이지 — 채팅 Claude가 따로 줌)

## Global Constraints

- 화면 값은 DESIGN.md와 `app/tokens.css` 변수만. 이번에 쓰는 것: 흰 판 `#FFFFFF` 모서리 28px, 안쪽 여백 48px(720px 이하 24px), 장 제목 34 / 800(26), 소제목 24 / 800(20), 본문 17 / 400(16), 표 머리 · 칸 이름 15 / 600, 작은 글씨(근거 목록 · 판정 설명 · 공고 설명) 13 / 400 보조 회색 `#5B636E`, 선 `#D5DAE0` 1px. 표에 없는 값이 필요하면 멈추고 묻는다
- 장 쪽마다 흰 판은 하나(`.panel` 1개). 판 안에 또 둥근 판을 두지 않는다(DESIGN 하지 말 것 5)
- 화면 글에 머리말("펴봄:" 같은 쌍점 이름표)과 가운뎃점으로 이은 짧은 글 묶음을 새로 만들지 않는다(하지 말 것 6). JSON 글은 이미 그렇게 썼으니 글자 그대로 쓴다
- 판정 표시는 `○ △ ×` 글자(먹색, 800)와 화면 낭독용 낱말(강함 · 약함 · 없음)을 함께. 그림 이모지(색이 들어감)는 쓰지 않는다(DESIGN 색 3개)
- 근거 링크는 같은 탭(`target` 없음), `https://github.com/mini-cs/`로 시작
- 이름 · 이메일 · GitHub 주소는 `content/profile.json`에서만 읽는다. 테스트 · 보고 · 커밋 · 개발일지에 값을 옮기지 않는다
- 사이트는 펴봄만 설명한다(사용자 12/18). 펴봄 밖 경험 · 회사 이름 · 설문 21명 · 요청 1건 같은 작은 숫자를 쓰지 않는다
- AI API 호출 없음

## Review Focus

1. 320 · 390px 휴대폰에서 사양 비교표의 넓은 표 → 옆으로 밀리지 않고 칸 이름이 붙은 목록으로 보인다 — Task 3 `specs stacks on phone`
2. 화면 낭독기로 판정 칸을 읽는 사람 → "강함 · 약함 · 없음" 낱말이 읽힌다(○ △ × 글자만 읽히지 않음) — Task 3 `verdict has a word`
3. 근거 번호를 누른 사람 → 같은 쪽의 근거 목록 항목으로 가고, 그 항목의 링크는 펴봄 · 사이트 저장소 파일로 같은 탭에서 열린다 — Task 3 `ref marks reach the list`
4. 한글이 든 저장소 경로(예: 결정기록 파일) → 링크 주소가 깨지지 않는다 — Task 3 `ref links are repo files`
5. 고객 지원에서 연락 링크 → 이메일은 `mailto:`, GitHub는 profile.json 주소 그대로, 둘 다 같은 탭 — Task 4 `contact links`

## 파일 지도

- `docs/superpowers/specs/2026-12-18-chapter-pages-design.md` · 이 계획 · `content/specs.json` · `content/support.json` — 채팅 Claude 파일 그대로(Task 1)
- `docs/개발일지/2026-12-18.md` · `docs/AI-실수-기록.md` · `prompts/2026-12-18-장-페이지-지시.md` — 기록(Task 1, 5)
- `components/Chapter.tsx` · `components/Refs.tsx` · `app/globals.css` · `components/ChapterStub.tsx` — 장 공통 틀(Task 2)
- `components/StackTable.tsx` · `components/StackTable.module.css` · `app/specs/page.tsx` — 사양 비교표(Task 3)
- `app/support/page.tsx` — 고객 지원(Task 4)
- `e2e/chapter.spec.ts` — 새 화면 테스트(Task 2 ~ 4)

---

### Task 1: 설계 · 계획 · 글 파일 넣기와 기록

**Files:**
- Copy: `_canvas/2026-12-18-pr5/repo-files/` 아래 네 파일을 같은 경로로
- Create: `docs/개발일지/2026-12-18.md`, `prompts/2026-12-18-장-페이지-지시.md`
- Modify: `docs/AI-실수-기록.md`

- [ ] **Step 1: 시작 확인.** 최신 main에서 브랜치 `feat/chapter-frame`. `.private/blocked-words.txt`가 있고 비어 있지 않은지 줄 수만 확인(내용 출력 금지). 없으면 멈추고 사용자에게 알린다
- [ ] **Step 2: 받은 파일 대조.** `_canvas/2026-12-18-pr5/repo-files/` 네 파일의 SHA-256이 지시 블록에 적힌 값과 같은지 확인. 다르면 멈춘다. 같으면 같은 경로로 복사하고, 복사본 해시도 같은지 다시 확인
- [ ] **Step 3: 개발일지 2026-12-18.** 절은 한 일 · 결정한 것(사용자 결정 / Claude 판단) · AI 실수(채팅 Claude / Claude Code) · 나중에. "결정한 것 > 사용자 결정"에 설계 문서 3절 1 ~ 8과 10절 첫 줄을 날짜와 함께 옮긴다(12/17 저녁 결정은 "(12/17 저녁)"을 붙임). "AI 실수 > 채팅 Claude"에 아래 여섯 줄의 요약과 설계 10절의 자세한 줄
- [ ] **Step 4: AI 실수 기록.** `docs/AI-실수-기록.md` 끝에 지시 블록의 여섯 줄을 글자 그대로 더함
- [ ] **Step 5: 지시 원문.** 이번 지시 블록 원문을 `prompts/2026-12-18-장-페이지-지시.md`에(이름 · 이메일이 있으면 `[이름]`)
- [ ] **Step 6: 점검과 커밋.** `node scripts/privacy-check.mjs` 0 → `git add` 위 파일들 → `docs(docs): 장 페이지 설계 · PR 5 계획 · 12/18 기록` (본문 규칙대로, Refs: 이 계획 Task 1)

### Task 2: 장 공통 틀

**Files:**
- Create: `components/Chapter.tsx`, `components/Refs.tsx`, `e2e/chapter.spec.ts`
- Modify: `components/ChapterStub.tsx`(Chapter를 감싸는 자리 쪽으로), `app/globals.css`

**Interfaces:**
- Produces:
  - `type RefItem = { id: number; links: { text: string; href: string }[] }` (`components/Refs.tsx`)
  - `RefMark({ id }: { id: number })` → `<sup class="ref-mark"><a href="#ref-{id}" aria-label="근거 {id}">{id}</a></sup>`
  - `RefList({ refs }: { refs: RefItem[] })` → `<section class="refs" aria-labelledby="refs-title"><h2 id="refs-title">근거</h2><ol>` 항목마다 `<li id="ref-{id}">`, 링크는 쉼표로 이음. `refs`가 비면 아무것도 그리지 않음
  - `Chapter({ href, lead, refs, children }: { href: string; lead?: string; refs?: RefItem[]; children?: ReactNode })` → `<main class="page"><article class="panel"><h1 class="chapter-title">…</h1>{lead && <p class="lead">}{children}<RefList/></article></main><PageEnd action={nextAction(href)}/>`. 제목은 `readingOrder`의 label
  - `ChapterStub`은 `<Chapter href>` 안에 "이 장은 준비하고 있어요."와 children만 넣는 얇은 감싸개로 남김(아직 안 채운 다섯 쪽)

- [ ] **Step 1: 실패하는 테스트.** `e2e/chapter.spec.ts`
  - `one panel per chapter`: `readingOrder`의 모든 주소에서 `.panel` 1개, `h1`이 `.panel` 안에 있음
  - `panel keeps page end on phone`: 390 × 844에서 `/specs` · `/support`의 `#toc`과 `.page-bar`가 보임
- [ ] **Step 2: 실패 확인.** `npm run test:e2e -- e2e/chapter.spec.ts` → `one panel per chapter`가 `.panel` 0으로 실패 → 커밋 `test(chapter): 장 공통 틀 테스트 추가 (실패 확인)`
- [ ] **Step 3: 구현.** 위 Interfaces대로. `.panel`은 흰 바탕 · 모서리 28px · 안쪽 48px(720px 이하 24px). `.lead`는 본문 크기 보조 없이 먹색, 제목 아래 16px. `.refs`는 판 맨 아래, 위 선 `#D5DAE0` 1px, 위 여백 48px, 글자 13 / 400 보조 회색. `.ref-mark`는 13 / 600
- [ ] **Step 4: 통과 확인.** `npm run test:e2e`(전체, 기존 50개 포함) 통과, `npm run build` 개인정보 점검 통과
- [ ] **Step 5: 커밋.** `feat(chapter): 장 공통 틀 — 흰 판 하나 · 한 줄 · 근거 목록`

### Task 3: 사양 비교표

**Files:**
- Create: `components/StackTable.tsx`, `components/StackTable.module.css`
- Modify: `app/specs/page.tsx`, `e2e/chapter.spec.ts`

**Interfaces:**
- Consumes: `Chapter`, `RefMark`, `RefList`, `RefItem`(Task 2), `content/specs.json`(Task 1)
- Produces: `StackTable({ caption, columns, rows }: { caption: string; columns: { key: string; label: string }[]; rows: Record<string, ReactNode>[] })` → 넓은 화면은 보통 표. 720px 이하는 줄마다 블록, 칸마다 `data-label`의 칸 이름(15 / 600)이 값 위에 보이고 머리 줄은 화면에서만 숨김. `caption`은 화면에서 숨기고 표 이름으로만

- [ ] **Step 1: 실패하는 테스트.** `e2e/chapter.spec.ts`에 더함
  - `specs shows five competencies`: 표 본문 줄 5개, 첫 칸 글이 `specs.json`의 `competencies[].name`과 순서대로 같음
  - `verdict has a word`: 판정 칸마다 화면 숨김 글이 `강함` · `약함` · `없음` 중 하나이고 JSON `verdict`와 같음, 보이는 글자는 `○` · `△` · `×` 중 하나
  - `ref marks reach the list`: `/specs`의 `sup a[href^="#ref-"]`마다 같은 id의 `li`가 있고, `li` 수가 `refs` 길이(9)와 같음
  - `ref links are repo files`: `.refs a`의 `href`가 모두 `https://github.com/mini-cs/`로 시작하고, `decodeURI(href)`가 JSON의 `href`와 같음
  - `specs stacks on phone`: 320 · 390 폭에서 `/specs`의 `document.documentElement.scrollWidth <= innerWidth`, 첫 줄의 `td`가 `display: block`
  - `specs has no small sample numbers`: 쪽 글에 `21명` · `1건`이 없음
- [ ] **Step 2: 실패 확인 → 커밋** `test(chapter): 사양 비교표 테스트 추가 (실패 확인)`
- [ ] **Step 3: 구현 `app/specs/page.tsx`.** `Chapter`에 `lead` · `refs`를 넘기고 본문 순서: 소제목 "비교한 공고" → 공고 목록 → 작은 글씨 `postingsNote` → 소제목 "역량과 근거" → 작은 글씨 판정 설명(`legend`, ○ 해 봤고 … 형식) → `StackTable`(칸 `columns`의 네 개) → 소제목 `nextTitle` → `next`. 근거 칸은 `evidence[]`마다 한 줄 + `RefMark`, `missing`이 있으면 그 아래 "아직 없는 것" 한 줄(낱말을 쉼표로). `verdictNote`가 있으면 판정 글자 옆 작은 글씨
- [ ] **Step 4: 통과 확인.** `npm run test:e2e` 전체, `npm run build` 통과
- [ ] **Step 5: 커밋** `feat(chapter): 사양 비교표 — 역량 다섯 줄과 근거`

### Task 4: 고객 지원

**Files:**
- Modify: `app/support/page.tsx`, `e2e/chapter.spec.ts`

**Interfaces:**
- Consumes: `Chapter`(Task 2), `content/support.json`(Task 1), `content/profile.json`

- [ ] **Step 1: 실패하는 테스트**
  - `support sections`: 소제목 네 개가 `aboutTitle` · `toolsTitle` · `aiTitle` · `contactTitle` 순서, 만든 사람 칸에 `profile.json`의 `name`이 보임
  - `contact links`: 이메일 링크 `href`가 `mailto:` + profile `email`, GitHub 링크 `href`가 profile `github`, 둘 다 `target` 없음(값은 테스트가 JSON에서 읽고 파일에 적지 않음)
  - `support links troubleshooting`: `aiLink` 글의 링크가 `/pyeobom/troubleshooting`
  - `no colon headers`: `/support` · `/specs` 본문 `p` · `li` 글 중 `/^\S{1,8}:/`에 맞는 것이 0
- [ ] **Step 2: 실패 확인 → 커밋** `test(chapter): 고객 지원 테스트 추가 (실패 확인)`
- [ ] **Step 3: 구현.** `Chapter`에 `lead`, 본문 순서: 만든 사람(이름 한 줄 24 / 800 + `about` 문단) → 쓴 도구(`tools` 문단) → AI와 일하는 방법(`ai` 목록 + `aiLink`) → 연락(`contactLabels`의 이름과 링크 두 줄)
- [ ] **Step 4: 통과 확인.** `npm run test:e2e` 전체, `npm run build` 통과
- [ ] **Step 5: 커밋** `feat(chapter): 고객 지원 — 만든 사람 · 쓴 도구 · AI와 일하는 방법 · 연락`

### Task 5: 화면 확인과 PR

- [ ] **Step 1: 스크린샷.** `/specs` · `/support`를 1440 · 390 폭(배율 2)으로 찍어 `docs/screenshots/2026-12-18/`에. 이름 · 이메일이 찍힌 `/support`는 저장소에 넣지 않고 보고에 "찍었음"만(개인정보 점검 · 파일 이름 규칙)
- [ ] **Step 2: 검토.** `superpowers:requesting-code-review`(새 검토자 한 번, 범위 main..브랜치). 지적은 고치기 전에 보고
- [ ] **Step 3: 기록.** 개발일지 12/18 "한 일"에 테스트 수(명령 출력과 함께) · 스크린샷 · 검토 지적 요약, 커밋 `docs(docs): PR 5 화면 확인 · 검토 기록`
- [ ] **Step 4: push 전 점검 → push → PR.** `node scripts/privacy-check.mjs` 0, PR 본문도 같은 점검. PR 제목 `feat(chapter): 장 공통 틀 · 사양 비교표 · 고객 지원`
- [ ] **Step 5: 보고하고 멈춤.** Cloudflare 미리보기 주소(PR 댓글), 빌드 결과, 커밋 해시 목록(명령 출력), 테스트 수. 병합은 사용자가 보낸 병합 블록으로만
