# PR 6 펴봄 케이스 쪽 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** /pyeobom 자리(ChapterStub)를 케이스 쪽으로 채운다. 글은 content/pyeobom.json 그대로, 그림 확대 창과 넓은 화면 단계 목차를 함께 만든다.

**Architecture:** 서버 쪽 정적 페이지 app/pyeobom/page.tsx가 JSON을 읽어 섹션을 그린다. 브라우저 스크립트가 필요한 것은 그림 확대 창(components/Zoom.tsx)과 단계 목차(components/StepIndex.tsx) 둘뿐이고, 스크립트가 없어도 그림과 목차 링크는 그대로 보인다. 장 부품(components/Chapter.tsx)에 목차 자리를 하나 더한다.

**Tech Stack:** Next.js 16 정적 내보내기, React 19, TypeScript, Playwright e2e, node --test.

**Spec:** docs/superpowers/specs/2026-12-18-chapter-pages-design.md 3절 1 · 2, 4절, 5.1절. 글은 5.1 대신 content/pyeobom.json(사용자 확정 12/20, 레퍼런스 · 멘토 의견 반영 3판)이 기준이다.

## Global Constraints

- 글은 content/pyeobom.json 글자 그대로. JSON을 고치지 않는다(SHA-256 8f561babf15ed36084688e8986d4dd919d70e1ac45b206a03abc0f7616a29b05). 화면에 JSON 밖 글을 새로 쓰지 않는다(표 칸 이름 · 단추 이름도 JSON에 있음)
- 화면 값은 DESIGN.md와 app/tokens.css 변수만. 이번에 DESIGN.md에 더하는 값(Task 5)만 새로 쓴다: 단계 목차 200px, 칸 이름 200px, 목차와 본문 사이 48px, 칸 이름과 내용 사이 32px, 그림 번호 동그라미 24px(먹색 바탕 · 흰 글자 15 / 600 · 흰 테두리 2px)
- 1024px 이상만 단계 목차 + 두 칸 줄. 1023px 이하는 한 줄로 쌓는다(설계 3절 2)
- 휴대폰과 1023px 이하 순서: 제목 → 한 줄 → 한눈에 → 이렇게 답해요 → 1 ~ 5 → 더 보기 → 근거. 1024px 이상은 이렇게 답해요가 한눈에 위로 온다. HTML 순서는 휴대폰 순서로 두고 넓은 화면만 CSS order로 바꾼다
- 흰 판은 하나(하지 말 것 5). 쌍점 머리말 · 가운뎃점 글 묶음을 새로 만들지 않는다(하지 말 것 6). 이름표와 값은 이름표 줄 → 값 줄(DESIGN.md "글자")
- 본문 폭 40em(DESIGN.md "글자", .panel p · ul · ol · dl). 판정 기호 · 표 판정 칸 규칙은 이 쪽에 없음
- 링크는 모두 같은 탭(target 없음). 근거 링크는 https://github.com/mini-cs/ 로 시작
- 그림을 누르면 그림 파일로 넘어가지 않는다(하지 말 것 9). 쪽 넘김 · 등장 효과 · 부드러운 스크롤은 넣지 않는다
- 새 질문을 보내지 않는다(AI 비용 0). 그림은 이미 있는 public/media/pyeobom-search-poster.jpg
- 이름 · 메일 같은 값을 테스트 · 보고 · 커밋 · 개발일지에 옮기지 않는다

## Review Focus

1. ESC로 확대 창을 닫은 사람 → 창이 닫히고 포커스가 누른 그림 단추로 돌아온다 — Task 3 `zoom opens and closes`
2. 1023px과 1024px 경계 → 1023에서는 목차가 안 보이고 한 줄로 쌓이며, 1024에서는 목차와 두 칸 줄이 보이고 가로 넘침이 없다 — Task 2 `step rows by width`, Task 4 `step index on wide screens`
3. 320px 휴대폰 → 아이폰 그림이 판 밖으로 나가지 않는다(아이폰 폭 300px보다 판 안쪽이 좁음) — Task 3 `phone fits at 320`
4. 스크립트가 꺼진 브라우저 → 목차 링크를 누르면 그 칸으로 가고, 그림은 보인다 — Task 4 `step index works without script`
5. 화면 낭독기 → 그림 위 번호(1 ~ 4)는 읽히지 않고, 같은 번호의 설명 목록이 읽힌다 — Task 3 `answer marks match list`

---

### Task 1: 받은 파일 넣기 · 기록 시작

**Files:**
- Create: `content/pyeobom.json`, `docs/superpowers/plans/2026-12-20-chapter-pr6-plan.md`(받은 파일 그대로), `docs/개발일지/2026-12-20.md`, `prompts/2026-12-20-케이스-지시.md`
- Modify: `docs/AI-실수-기록.md`

- [ ] **Step 1:** 지시 블록 0번의 SHA-256과 받은 파일을 대조하고 복사, 복사한 뒤 다시 잰다
- [ ] **Step 2: 개발일지 2026-12-20.md** 절은 한 일 · 결정한 것(사용자 결정 / Claude 판단) · AI 실수(채팅 Claude / Claude Code) · 나중에. 사용자 결정(12/20)에 지시 블록 1번 목록을 날짜와 함께, AI 실수 채팅 Claude에 지시 블록 2번 두 줄을 글자 그대로
- [ ] **Step 3:** docs/AI-실수-기록.md 끝에 같은 두 줄을 글자 그대로
- [ ] **Step 4:** 지시 블록 원문을 prompts/2026-12-20-케이스-지시.md로
- [ ] **Step 5: 커밋** `docs(docs): 케이스 글 · PR 6 계획 · 12/20 기록`

### Task 2: 케이스 쪽 글과 짜임

**Files:**
- Modify: `app/pyeobom/page.tsx`, `app/globals.css`, `e2e/chapter.spec.ts`
- Create: `e2e/case.spec.ts`

**Interfaces:**
- Consumes: `Chapter`(PR 5), `RefMark` · `RefItem`(PR 5), `StackTable({ caption, columns, rows })`(PR 5), `subChapters`(content/chapters.ts), `content/pyeobom.json`
- Produces: 섹션 id `summary` · `answer` · `problem` · `role` · `process` · `result` · `lessons` · `more`(Task 3 · 4가 씀). 섹션마다 `<section id=… className="step">`에 `<h2>`와 `<div className="step-body">`. `#answer`는 Task 3이 채울 빈 자리(제목만)

- [ ] **Step 1: 실패하는 테스트 (e2e/case.spec.ts)**
  - `case sections in order`: 390에서 `section[id]` 순서가 summary, answer, problem, role, process, result, lessons, more이고 위쪽 좌표도 이 순서. 1440에서는 `#answer` 위 끝 < `#summary` 위 끝
  - `summary is label list`: `dl.summary`의 `dt` 글이 JSON summary.rows의 label 여섯 개와 같은 순서. 390에서 각 `dt` 아래 끝 ≤ 짝 `dd` 위 끝, 1440에서 `dt`와 짝 `dd`의 위 끝 차이 ≤ 4px(같은 줄)
  - `step rows by width`: 1024 · 1440에서 `.step > h2`의 오른쪽 끝 < 같은 섹션 `.step-body`의 왼쪽 끝. 1023 · 390에서 `.step > h2` 아래 끝 ≤ `.step-body` 위 끝
  - `result table`: `#result` 표의 몸통 줄 5개, 줄마다 셀 글이 JSON result.rows의 when · what · value와 같음. `#result .note` 두 개가 JSON notes와 같음
  - `case links`: `#more`에 subChapters 세 쪽 링크와 JSON more.links 두 개. `#lessons`에 `/pyeobom/troubleshooting` 링크. `.panel a[target]` 0개
  - `no overflow on case`: 320 · 390 · 1023 · 1024 · 1440에서 `document.documentElement.scrollWidth <= innerWidth`
- [ ] **Step 2: e2e/chapter.spec.ts의 공통 테스트에 /pyeobom 더하기** — `ref marks reach the list` · `ref links are repo files` · `no colon headers` · `body lines near 40 characters` · `panel keeps page end on phone`의 경로 목록에 "/pyeobom". `label sits above value`에 /pyeobom 1개(`#process dl.pair`)
- [ ] **Step 3:** `npm run test:e2e -- e2e/case.spec.ts e2e/chapter.spec.ts` → 실패 확인 → 커밋 `test(chapter): 케이스 쪽 테스트 추가 (실패 확인)`
- [ ] **Step 4: 구현 `app/pyeobom/page.tsx`** — `Chapter`에 `lead` · `refs`. 본문은 `<div className="case">` 안에 섹션 여덟 개
  - summary: `<dl className="summary">` dt/dd 여섯 쌍, 링크 줄은 dd 안에 링크 둘(쉼표로 잇지 않고 줄 바꿈)
  - problem: `<ul>` 세 줄 + `<p className="note">`(note + RefMark noteRef)
  - role · lessons: `<ul>`, 항목마다 RefMark(ref가 있을 때). lessons 끝에 `<p>`로 link
  - process: `<dl className="pair">` 그룹 셋(dt label, dd 안에 `<ul>`)
  - result: `StackTable`(caption result.title, 칸 when · what · value, value 칸에 RefMark) + `<p className="note">` 두 개
  - more: subChapters 링크 셋 + more.links 둘을 `<ul>`
  - CSS: 1024px 이상에서 `.case`를 세로 flex로 두고 `#answer { order: -1 }`, `.step`을 `grid-template-columns: 200px 1fr`, 사이 32px. 1023px 이하 한 줄. `.summary`는 721px 이상에서 dt 200px | dd 두 칸, 720px 이하 dt 줄 → dd 줄
- [ ] **Step 5:** 테스트 통과 · `npm test` · `npm run build` → 커밋 `feat(chapter): 펴봄 케이스 쪽 — 한눈에 · 1 ~ 5 · 더 보기`

### Task 3: 이렇게 답해요 그림 · 번호 · 그림 확대 창

**Files:**
- Create: `components/Zoom.tsx`, `components/AnswerShot.tsx`
- Modify: `app/pyeobom/page.tsx`, `app/globals.css`, `e2e/case.spec.ts`

**Interfaces:**
- Consumes: `IPhoneFrame({ children, className })`, JSON answer
- Produces: `Zoom({ label, closeLabel, src, alt, width, height, children }: { label: string; closeLabel: string; src: string; alt: string; width: number; height: number; children: ReactNode })` — "use client". 누를 단추(`<button type="button" aria-label={label}>` 안에 children)와 `<dialog>`(큰 `<img src alt>` + 닫기 단추). 다른 쪽(PR 7 시험 성적서 등)도 이 부품을 씀
- Produces: `AnswerShot({ src, alt, width, height, points })` — `<div className="shot">`(폭 `min(300px, 100%)`) 안에 IPhoneFrame, 그 안에 그림(단추 안의 그림은 alt="" — 단추 이름이 이름을 줌)과 번호 동그라미(`<span className="shot-mark" aria-hidden="true">`, `left: x%` · `top: y%`, 가운데 맞춤, 그림 상자 기준)

- [ ] **Step 1: 실패하는 테스트**
  - `answer marks match list`: `#answer ol > li` 4개가 JSON points.text와 같은 순서(RefMark 숫자는 빼고 비교). `#answer .shot-mark` 4개, 글 1 ~ 4, 모두 aria-hidden="true". 각 동그라미 가운데가 그림 상자 안
  - `zoom opens and closes`: 1440에서 단추 `답 화면 크게 보기` 누름 → `dialog[open]` 보이고 안의 img alt가 JSON image.alt, 주소 그대로(그림 파일로 안 감) → Escape → `dialog[open]` 0개, 포커스가 그 단추. 다시 열고 `닫기` 단추로도 닫힘
  - `phone fits at 320`: 320 · 390에서 `#answer .shot` 오른쪽 끝 ≤ `.panel` 안쪽 오른쪽 끝(IPhoneFrame은 CSS 모듈이라 바깥 `.shot`으로 잼)
  - `answer side by side at 1024`: 1024 · 1440에서 `#answer .shot` 오른쪽 끝 < `#answer ol` 왼쪽 끝. 390에서는 `.shot` 아래에 목록
- [ ] **Step 2:** 실패 확인 → 커밋 `test(chapter): 이렇게 답해요 · 그림 확대 창 테스트 추가 (실패 확인)`
- [ ] **Step 3: 구현** — `<dialog>`의 `showModal()` · `close()`를 쓰고(ESC는 브라우저가 닫음), 닫힌 뒤 단추에 `focus()`. 닫기 단추는 DESIGN 버튼(먹색 바탕 · 흰 글자 · 모서리 8px). 창 안 그림은 화면 높이 안에 들어가게(가로 · 세로 비율 유지), 바탕은 먹색 반투명. 아이폰 폭은 `min(300px, 100%)`. 번호 목록은 `<ol>`, ref가 있으면 RefMark
- [ ] **Step 4:** 통과 · `npm test` · `npm run build` → 커밋 `feat(chapter): 이렇게 답해요 그림 번호와 그림 확대 창`

### Task 4: 넓은 화면 단계 목차

**Files:**
- Create: `components/StepIndex.tsx`
- Modify: `components/Chapter.tsx`, `app/pyeobom/page.tsx`, `app/globals.css`, `e2e/case.spec.ts`

**Interfaces:**
- Produces: `StepIndex({ title, items }: { title: string; items: { id: string; label: string }[] })` — "use client". `<nav aria-label={title}>` 안에 `#id` 링크 목록. 보이는 섹션 링크에 `aria-current="location"`(IntersectionObserver), 스크립트가 없으면 링크만
- Modifies: `Chapter`에 `index?: ReactNode`. 있으면 흰 판 안을 두 칸(왼쪽 목차 200px · 사이 48px · 오른쪽 제목부터 근거까지)으로, 1023px 이하는 목차를 숨김

- [ ] **Step 1: 실패하는 테스트**
  - `step index on wide screens`: 1024 · 1440에서 `nav[aria-label="이 쪽 차례"]` 보이고 링크 8개가 JSON index 순서, 왼쪽 끝이 제목보다 왼쪽. 1023 · 390에서 안 보임
  - `step index follows scroll`: 1440에서 `#result`를 화면 위로 스크롤 → `4 결과` 링크만 aria-current="location". 목차가 화면 안에 남아 있음(sticky)
  - `step index works without script`: javaScriptEnabled: false 문맥, 1440에서 `3 과정` 링크를 누르면 주소 끝이 `#process`이고 `#process`가 화면 안
  - 다른 장 쪽(/specs · /support)에는 목차가 없음
- [ ] **Step 2:** 실패 확인 → 커밋 `test(chapter): 단계 목차 테스트 추가 (실패 확인)`
- [ ] **Step 3: 구현** — 목차 글 15 / 600 보조 회색, 지금 칸은 먹색 800. sticky 위 24px. 부드러운 스크롤 없음
- [ ] **Step 4:** 통과 · 전체 테스트 · 빌드 → 커밋 `feat(chapter): 케이스 쪽 단계 목차`

### Task 5: DESIGN.md · 화면 확인 · PR · 검토

- [ ] **Step 1: DESIGN.md** "모양" 절 끝에 지시 블록 3번 줄을 글자 그대로 → 커밋 `docs(docs): 케이스 쪽 짜임 값을 DESIGN.md에`
- [ ] **Step 2: 스크린샷** docs/screenshots/2026-12-20/case-1440.png · case-1024.png · case-390.png(배율 2) · case-zoom-1440.png(확대 창 열린 화면)
- [ ] **Step 3:** 개발일지 "한 일"에 테스트 수(명령 출력) · 스크린샷 → 커밋 `docs(docs): PR 6 화면 확인 기록`
- [ ] **Step 4:** 전체 테스트 · 빌드 · 개인정보 점검 → push → PR → Cloudflare 빌드 · 미리보기 주소 전체 e2e
- [ ] **Step 5: 새 검토자 한 번**(requesting-code-review, push한 브랜치 기준). 지적은 고치지 않고 개발일지에 적지도 않은 채 보고하고 멈춤(병합하지 않음). 고칠지는 사용자가 정함
