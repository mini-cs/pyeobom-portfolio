# PR 8 검토 지적 처리 · 근거 번호 모양 · 근거가 뜨는 상자 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PR 8(#8, 브랜치 feat/next-page)의 새 검토자 지적 중 Important 1 · Minor 1 · 4를 고치고, 모든 장 쪽의 근거 번호를 회색 위첨자로 바꾸고, 근거 번호에 마우스를 올리거나 키보드로 오면 그 근거가 뜨는 상자를 더한다.

**Architecture:** 근거 번호 부품(RefMark)의 마크업은 그대로 두고 CSS만 바꾼다. 상자는 클라이언트 부품 하나(RefPopover)를 장 틀(Chapter)에 한 번 두고, 문서에 건 이벤트로 `.ref-mark a`를 알아본 뒤 body 아래에 상자 하나를 그린다. 상자 내용은 Chapter가 이미 받는 refs에서 꺼낸다. 마우스와 키보드에서만 뜨고, 터치는 지금처럼 눌러서 쪽 끝 목록으로 간다.

**Tech Stack:** Next.js 16 정적 내보내기, React 19(createPortal), TypeScript, Playwright e2e.

**Spec:** 사용자 결정 12/21(지시 블록 1번)과 지시 블록 3번의 DESIGN.md 두 줄. 채팅 Claude가 클라우드에서 브랜치 머리 b2d784e 위에 이 계획대로 흉내 낸 판(커밋 안 함)을 빌드해 Task 2 테스트를 돌린 결과: next.spec 5 · refs.spec 6 모두 통과, 전체 e2e 106 통과 · 3 실패(실패 셋은 없는 주소 쪽 — 임시 정적 서버에 404 경로가 없어서이고 wrangler로는 재지 못함). 이때 찾아 계획에 넣은 것: 상자가 뜨기 전에 테스트가 움직이면 페이지 스크립트가 아직 안 붙어 실패 → 준비 표시 / 스크롤 때 닫으면 Playwright가 번호를 화면에 들일 때 난 스크롤로 바로 닫힘 → 상자를 페이지 좌표에 두고 스크롤 때 닫지 않음 / 열린 상자가 다음 번호를 덮음 → 테스트에서 번호마다 ESC로 닫음 / /support에는 근거 번호가 없음.

## Global Constraints

- 글은 받은 content/next.json 그대로(SHA-256은 지시 블록 0번). 화면에 JSON 밖 글을 새로 쓰지 않는다. 상자의 "근거 N"은 근거 목록 제목 "근거"와 번호를 이은 것
- 근거 번호: 색 `var(--sub)`, 13 / 400(`var(--fs-source)`), 글자와 2px 띄움(margin-left), 링크 밑줄 없음, 마우스를 올렸을 때만 밑줄. 위첨자(sup)와 링크 · aria-label "근거 N"은 그대로
- 상자: `position: absolute`(body 아래, 페이지 좌표라 스크롤하면 번호와 함께 움직임), 바탕 `var(--ink)`, 글자 `var(--panel)`, 13 / 400, 줄 간격 1.6, 첫 줄 "근거 N" 600, 안쪽 여백 16px, 모서리 8px, 폭 최대 320px, 상자 안 문단 위아래 여백 0. 나타날 때 움직임 없음(DESIGN 움직임). 새 색 · 새 글자 크기 없음
- 상자는 `aria-hidden="true"`, 상자 안 링크는 `tabIndex={-1}`, 링크는 같은 탭. 화면 낭독기와 키보드는 지금처럼 번호를 눌러 쪽 끝 목록에서 링크를 연다
- 새 패키지 없음
- 이름 · 메일 같은 값을 테스트 · 보고 · 커밋 · 개발일지에 옮기지 않는다. 회사 이름 · 테스터 이름을 쓰지 않는다
- 커밋 제목은 CLAUDE.md "커밋 메시지 규칙"의 type · scope 목록과 "테스트 먼저 커밋" 모양을 따른다

## Review Focus

1. 번호에서 상자로 마우스를 옮기는 사이(8px 틈) 상자가 닫히지 않는다 — Task 2 `ref box stays while moving in`
2. 오른쪽 끝 · 아래 끝 번호에서도 상자가 화면 안에 있다 — Task 2 `ref box inside viewport`(1024 · 1440, 장 쪽 일곱의 보이는 번호 모두)
3. 휴대폰 터치는 상자 없이 목록으로 간다 — Task 2 `ref tap jumps`
4. 키보드로 오면 열리고 ESC로 닫히며 포커스가 번호에 남는다 — Task 2 `ref box keyboard`
5. 상자가 화면 낭독기와 Tab 순서에 겹쳐 들어가지 않는다 — Task 2 `ref box shows list item`(aria-hidden, tabindex)

페이지 스크립트가 붙기 전의 hover · Tab은 상자를 열지 못한다(정적 쪽의 한계, 사람이 느끼기 어려운 짧은 시간). 테스트는 준비 표시를 기다린다.

---

### Task 1: 계획 · 기록

**Files:**
- Create: `docs/superpowers/plans/2026-12-21-chapter-pr8-fix-plan.md`
- Modify: `docs/개발일지/2026-12-21.md`, `docs/AI-실수-기록.md`, `prompts/2026-12-21-출시-예정-지시.md`

- [ ] **Step 1:** 지시 블록 0번의 SHA-256과 받은 파일 둘을 대조한다. 계획만 같은 경로로 복사하고 다시 잰다. content/next.json은 테스트가 먼저 실패하도록 Task 3 Step 1에서 복사한다
- [ ] **Step 2: 개발일지 2026-12-21.md** 새 절을 만들지 않고 기존 절에 더한다(앵커 `#ai-실수` 그대로). "사용자 결정"에 지시 블록 1번, "AI 실수 > 채팅 Claude"에 지시 블록 2번 줄(링크 "](개발일지/"만 "]("로), "나중에"에 지시 블록 4번
- [ ] **Step 3:** docs/AI-실수-기록.md 끝에 지시 블록 2번 줄을 글자 그대로
- [ ] **Step 4:** 지시 블록 원문을 prompts/2026-12-21-출시-예정-지시.md 끝에 이어 붙인다
- [ ] **Step 5: 커밋** `docs(docs): PR 8 검토 지적 처리 계획 · 기록`

### Task 2: 테스트 먼저

**Files:**
- Create: `e2e/refs.spec.ts`
- Modify: `e2e/next.spec.ts`

**Interfaces:**
- 준비 표시(Task 3이 만든다): 상자 부품이 이벤트를 건 뒤 `document.documentElement.dataset.refPop = "on"`. refs.spec은 `goto` 뒤마다 `page.waitForFunction(() => document.documentElement.dataset.refPop === "on")`를 기다린다(페이지 스크립트가 붙기 전에 hover · Tab을 하면 상자가 안 뜸)
- 상자 마크업(Task 3이 만든다): `div.ref-pop[aria-hidden="true"]` > `p.ref-pop-title`("근거 N") + `p`(근거 목록 `#ref-N`과 같은 링크들을 ", "로 이음)
- /next의 `.plan-facts .ref-mark a` 순서: 0 문제(1) · 1 문제(2) · 2 누구를 위해(3) · 3 지켜야 할 것(1) · 4 하지 않을 것(4)

- [ ] **Step 1: e2e/next.spec.ts**
  - `next board by width` 고침(Minor 4): 1440 · 1024에서 세 칸 모두 위 끝 차이 1px 안, 모든 `dt`와 짝 `dd`의 위 끝 차이 ≤ 4px. 1023 · 390에서 이웃한 칸 모두(1→2, 2→3) 아래 칸 위 끝 ≥ 위 칸 아래 끝, 모든 `dt` 아래 끝 ≤ 짝 `dd` 위 끝. 네 넓이 모두 `scrollWidth <= innerWidth`
  - `next zero has denominator`: `.plan-board`의 바로 다음 `p.note` 글에 "지어낸 답 0은 1차 함정 5문항"이 있다
- [ ] **Step 2: e2e/refs.spec.ts**(1440 × 900, 따로 적지 않으면 /next)
  - `ref marks look light`: 첫 `.ref-mark`의 color `rgb(91, 99, 110)` · font-weight `400`, 그 안 `a`의 text-decoration-line `none`
  - `ref box shows list item`: 3번 번호(지켜야 할 것)에 hover → `.ref-pop` 보임, `.ref-pop-title` 글 "근거 1", 상자 링크들의 글과 href가 `#ref-1 a`들과 같은 순서로 같음, `aria-hidden` "true", 링크마다 tabindex "-1"
  - `ref box stays while moving in`: 3번 번호에 hover → 상자 가운데로 마우스를 steps 5로 옮기고 400ms → 상자 보임. (2, 2)로 옮기고 400ms → `.ref-pop` 0개
  - `ref box keyboard`: 2번 번호에 focus → Tab → `document.activeElement`의 href "#ref-1", 상자 보임 → Escape → `.ref-pop` 0개, activeElement href 그대로 "#ref-1"
  - `ref box inside viewport`(`test.setTimeout(120_000)`): 1024 × 800 · 1440 × 800에서 근거 번호가 있는 장 쪽 여섯(/pyeobom · /pyeobom/revisions · /pyeobom/tests · /pyeobom/troubleshooting · /specs · /next, /support는 번호 없음)의 보이는 `.ref-mark a` 모두 hover → `.ref-pop-title`이 그 번호의 "근거 N" → 상자 테두리가 [0, 넓이] × [0, 800] 안 → Escape로 닫고 `.ref-pop` 0개 확인(열린 상자가 다음 번호를 덮을 수 있어서)
  - `ref tap jumps`: `test.use({ viewport: 390 × 844, hasTouch: true, isMobile: true })`, 3번 번호 tap → `location.hash` "#ref-1", `.ref-pop` 0개
- [ ] **Step 3:** 돌려서 실패 확인. `ref tap jumps`와 넓힌 `next board by width`는 지금도 통과할 수 있음(앞은 지금 동작을 지키는 테스트, 뒤는 테스트만 넓힘) — 그대로 두고 보고에 적는다 → 커밋 `test(chapter): 근거가 뜨는 상자 · 분모 · 쌓임 테스트 추가 (실패 확인)`

### Task 3: 구현

**Files:**
- Create: `components/RefPopover.tsx`
- Modify: `content/next.json`(받은 파일로 통째로 바꿈), `app/next/page.tsx`, `components/Chapter.tsx`, `app/globals.css`, `DESIGN.md`

**Interfaces:**
- Consumes: `RefItem`(components/Refs.tsx), Chapter의 `refs`
- Produces: `export default function RefPopover({ refs }: { refs: RefItem[] })`("use client"). Chapter는 `<RefList refs={refs} />` 바로 뒤에 `{refs.length > 0 && <RefPopover refs={refs} />}`

- [ ] **Step 1: content/next.json** 받은 파일로 통째로 바꾸고 SHA-256을 다시 잰다
- [ ] **Step 2: app/next/page.tsx**(Minor 1) `type Fact = { label: string; lines: Line[] }`, `const facts: Fact[] = next.facts;`로 읽고 `as Line[]`를 없앤다(builds와 같은 방식)
- [ ] **Step 3: components/RefPopover.tsx** 동작
  1. 문서에 `pointerover` · `pointerout` · `focusin` · `focusout` · `keydown`, 창에 `resize`를 건다. 건 뒤 준비 표시를 켜고, 정리 함수에서 이벤트를 떼고 표시를 지운다. 번호는 `target.closest(".ref-mark a")`, 번호 id는 그 링크의 `#ref-N`
  2. `pointerType === "mouse"`일 때만: 번호 위로 오면 연다. 번호나 상자에서 둘 다 아닌 곳으로 나가면 200ms 뒤 닫고, 그 사이 번호나 상자로 다시 오면 닫지 않는다
  3. `focusin`에서 번호가 `:focus-visible`이면 연다(손가락으로 눌러 생긴 포커스에서는 열리지 않게). 번호에서 `focusout`이면 닫는다. Escape면 닫는다(포커스는 옮기지 않음). resize면 닫는다. 스크롤 때는 닫지 않는다
  4. 자리(열 때 번호의 getBoundingClientRect를 두고, 그린 뒤 useLayoutEffect에서 상자 크기를 재서 화면 좌표로 셈한 다음 scrollX · scrollY를 더해 left · top에 넣음): 위 = 번호 아래 끝 + 8, 이 위치에서 상자 아래 끝이 innerHeight − 16을 넘으면 위 = 번호 위 끝 − 8 − 상자 높이. 왼쪽 = 번호 왼쪽 − 16을 [16, innerWidth − 상자 폭 − 16] 안으로 맞춘다
  5. 그리기: 열린 번호의 RefItem을 refs에서 찾아 `createPortal`로 body 아래에 Interfaces의 마크업. 번호 클릭(목록으로 이동)은 막지 않는다
- [ ] **Step 4: globals.css** `.ref-mark` · `.ref-mark a` · `.ref-mark a:hover` · `.ref-pop` · `.ref-pop p` · `.ref-pop-title` · `.ref-pop a`(color inherit, 밑줄 그대로)를 Global Constraints 값으로
- [ ] **Step 5: DESIGN.md** "모양" 절 끝에 지시 블록 3번 두 줄을 글자 그대로
- [ ] **Step 6:** 전체 e2e · npm test · 빌드 통과 → 커밋 `feat(chapter): 근거 번호 모양 · 근거가 뜨는 상자 · 분모 문장`

### Task 4: 화면 확인 · push · 검토

- [ ] **Step 1: 스크린샷**(배율 2) docs/screenshots/2026-12-21/에 refbox-next-1440.png(3번 번호에 올린 상태), refbox-case-1024.png(/pyeobom에서 가장 오른쪽 번호에 올린 상태), refs-next-390.png(전체 쪽)
- [ ] **Step 2:** 개발일지 "한 일"에 이번 처리 · 테스트 수(명령 출력) · 스크린샷 → 커밋 `docs(docs): PR 8 검토 지적 처리 화면 확인 기록`
- [ ] **Step 3:** 전체 테스트 · 빌드 · 개인정보 점검 → push → PR #8 본문에 검토 지적 처리와 테스트 수를 더함(scanText 점검, 개수만) → Cloudflare 빌드 · 미리보기 주소 전체 e2e
- [ ] **Step 4: 새 검토자 한 번**(requesting-code-review, 이번 커밋들 기준). 지적은 고치지 않고 개발일지에 적지도 않은 채 보고하고 멈춤(병합하지 않음)
