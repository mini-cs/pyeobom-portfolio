# PR 8 출시 예정 쪽 · 개정 이력 고침 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** /next 자리(ChapterStub)를 4차 최종 기획 1장 쪽으로 채우고, 제출 파일 최종-기획.md를 넣고, 개정 이력 1차 "고친 것" 줄의 잘못된 비교를 고친다.

**Architecture:** 출시 예정 쪽은 시안 마(사용자 12/21 "추천대로")의 짜임이다. 맨 위 목표 한 줄 → 만들 것 세 칸(주차 · 제목 · 한 줄 · 지표) → 작은 글씨 → 기획 1장 줄(칸 이름 | 내용) → 작은 글씨 → 근거. 이 쪽만 쓰는 짜임이라 부품을 따로 만들지 않고 app/next/page.tsx에 둔다. 자리 부품 ChapterStub은 쓰는 곳이 없어지므로 지운다.

**Tech Stack:** Next.js 16 정적 내보내기, React 19, TypeScript, Playwright e2e, node --test.

**Spec:** docs/superpowers/specs/2026-12-18-chapter-pages-design.md 5.6절("문제 · 대상 · 만들 것 · 증명할 역량 · 성공 지표 · 3주 일정", 4차 개인 · 그룹이 정해진 뒤 쓴다). 글은 content/next.json과 최종-기획.md(사용자 확인 12/21, 캠프 제출 예시 · PRD 템플릿 · Google 설계 문서 · 가드레일 지표 · 멘토 의견과 대조)가 기준이다.

## Global Constraints

- 글은 받은 파일 글자 그대로. JSON과 최종-기획.md를 고치지 않는다(SHA-256은 지시 블록 0번). 화면에 JSON 밖 글을 새로 쓰지 않는다
- 화면 값은 DESIGN.md와 app/tokens.css 변수만. 새 색 · 새 글자 크기를 쓰지 않는다. 여백은 8의 배수, 선은 `--line` 1px
- 시안 마의 값: 목표 한 줄 24 / 800(위 여백 32), 세 칸 위아래 선과 칸 사이 선 1px, 칸 안쪽 여백 32, 주차 15 / 600 보조 회색, 칸 제목 24 / 800(주차와 8 띄움), 지표는 `.note`. 기획 1장 줄은 칸 이름 200px | 내용, 사이 32px, 줄 위아래 여백 16px, 줄 아래 선 1px, 칸 이름 600
- 넓이 경계는 케이스 쪽과 같은 1024px: 1024px 이상은 세 칸 나란히 · 칸 이름 | 내용 나란히, 1023px 이하는 세 칸을 위아래로 쌓고(칸 사이 선은 위쪽 선) 칸 이름 줄 → 내용 줄
- 흰 판은 하나(하지 말 것 5). 쌍점 머리말 · 가운뎃점 글 묶음을 만들지 않는다(하지 말 것 6). 작은 숫자의 분모는 같은 쪽 작은 글씨(buildsNote)
- 링크는 모두 같은 탭. 근거 링크는 https://github.com/mini-cs/ 로 시작
- 펴봄 저장소는 읽기만 한다. 새 질문을 보내지 않는다(AI 비용 0)
- 이름 · 메일 같은 값을 테스트 · 보고 · 커밋 · 개발일지에 옮기지 않는다. 회사 이름 · 테스터 이름을 쓰지 않는다
- 커밋 제목은 CLAUDE.md "커밋 메시지 규칙"의 type · scope 목록과 "테스트 먼저 커밋" 모양을 따른다

## Review Focus

1. 1023px과 1024px 경계 → 1023에서는 세 칸이 위아래로 쌓이고 칸 이름 줄이 내용 위에 있으며, 1024에서는 세 칸의 위 끝이 같고 칸 이름과 내용이 같은 줄에 있다. 가로 넘침 없음 — Task 2 `next board by width`
2. 320px 휴대폰 → 쪽이 가로로 넘치지 않는다 — Task 2 `next fits at 320`
3. 근거 → 쪽의 근거 번호는 모두 목록에 있고 목록 번호는 모두 쪽에 나온다. 최종-기획.md 링크도 근거 목록에 있다 — Task 2 `refsByPath`, `no orphan refs`
4. 작은 표본 → "응답자 5명"은 작은 글씨에만 있다 — Task 2 `small samples in small print`
5. 개정 이력 → "7.8초"가 쪽에 없고, 1차 "고친 것" 줄의 근거 목록 12번은 결정기록 018 하나다 — Task 2 `revisions first phase fix`

---

### Task 1: 받은 파일 넣기 · 기록 시작

**Files:**
- Create: `content/next.json`, `최종-기획.md`(저장소 맨 위), `docs/superpowers/plans/2026-12-21-chapter-pr8-plan.md`, `docs/개발일지/2026-12-21.md`, `prompts/2026-12-21-출시-예정-지시.md`
- Modify: `docs/AI-실수-기록.md`

- [ ] **Step 1:** 지시 블록 0번의 SHA-256과 받은 파일 넷을 대조한다. 셋(next.json · 최종-기획.md · 계획)을 같은 경로로 복사하고 다시 잰다. revisions.json은 테스트가 먼저 실패하도록 Task 2 Step 3에서 복사한다
- [ ] **Step 2: 개발일지 2026-12-21.md** 절은 한 일 · 결정한 것(사용자 결정 / Claude 판단) · 계획과 다르게 한 것 · AI 실수(채팅 Claude / Claude Code) · 한계 · 나중에. 사용자 결정에 지시 블록 1번, AI 실수에 지시 블록 2번 줄을 넣는다(개발일지 안에서는 링크 "](개발일지/"만 "]("로)
- [ ] **Step 3:** docs/AI-실수-기록.md 끝에 지시 블록 2번 줄을 글자 그대로
- [ ] **Step 4:** 지시 블록 원문을 prompts/2026-12-21-출시-예정-지시.md로
- [ ] **Step 5: 커밋** `docs(docs): 출시 예정 글 · 최종 기획 · PR 8 계획 · 기록`

### Task 2: 출시 예정 쪽 · 개정 이력 확인

**Files:**
- Create: `e2e/next.spec.ts`
- Modify: `app/next/page.tsx`, `app/globals.css`, `content/revisions.json`(받은 파일로 통째로 바꿈), `e2e/chapter.spec.ts`, `e2e/subpages.spec.ts`, `DESIGN.md`
- Delete: `components/ChapterStub.tsx`

**Interfaces:**
- Consumes: `Chapter({ href, lead, refs, children })`, `RefMark({ id })`, `RefItem`, `content/next.json`(lead · goal · buildsTitle · builds[when, title, text, metric, ref?] · buildsNote{text, ref} · factsTitle · facts[label, lines[text, ref?]] · note{text, ref} · refs)
- Produces: 없음
- 타입: JSON에서 `ref`가 있는 줄과 없는 줄이 섞여 TypeScript가 합친 모양으로 읽으면 `ref`를 못 읽는다(채팅 Claude가 클라우드 빌드에서 TS2339로 확인). 페이지 안에 `type Line = { text: string; ref?: number }`, `type Build = { when: string; title: string; text: string; metric: string; ref?: number }`를 두고 `builds` · `lines`를 이 타입으로 읽는다

- [ ] **Step 1: 실패하는 테스트**
  - e2e/next.spec.ts
    - `next shows plan`: "이 장은 준비하고 있어요"가 없음. `.plan-goal` 글 = JSON goal. `.plan-board > li` 3개, 각 `h2` 글이 JSON builds title 순서, `.plan-when` 글이 when 순서. `.plan-facts dt` 글이 JSON facts label 순서
    - `next board by width`: 1440 · 1024에서 세 칸 `li`의 위 끝이 같고(1px 안), 첫 `dt`와 짝 `dd`의 위 끝 차이 ≤ 4px. 1023 · 390에서 두 번째 칸 위 끝 > 첫 칸 아래 끝, `dt` 아래 끝 ≤ 짝 `dd` 위 끝. 네 넓이 모두 `scrollWidth <= innerWidth`
    - `next fits at 320`: 320 × 700에서 가로 넘침 없음
    - `next lines and fonts`: 1440에서 `.plan-goal` 24px · 800, 칸 `h2` 24px, `.plan-when` 15px · 600, `.plan-facts dt` 600
  - e2e/chapter.spec.ts: `refsByPath`에 `["/next", next.refs]`, `no colon headers` · `body lines near 40 characters` 경로에 `/next`
  - e2e/subpages.spec.ts
    - `no orphan refs`와 `small samples in small print`가 `/next`도 보게(표에 경로와 JSON을 더함)
    - `revisions first phase fix`: /pyeobom/revisions에 "7.8초"가 없고, 근거 목록 `#ref-12`의 링크 글이 "결정기록 018" 하나
- [ ] **Step 2:** 돌려서 실패 확인 → 커밋 `test(chapter): 출시 예정 · 개정 이력 테스트 추가 (실패 확인)`
- [ ] **Step 3: content/revisions.json** 받은 파일로 통째로 바꾸고 SHA-256을 다시 잰다
- [ ] **Step 4: app/next/page.tsx** `<Chapter href="/next" lead refs>` 안에 `<p className="plan-goal">` → `<ol className="plan-board" aria-label={buildsTitle}>`(li마다 `p.plan-when` · `h2` · `p` · `p.note`(지표, ref 있으면 RefMark)) → `<p className="note">`(buildsNote + RefMark) → `<h2 className="visually-hidden">{factsTitle}</h2>` → `<dl className="plan-facts">`(줄마다 `div` > `dt` · `dd` 안에 lines마다 `p`, ref 있으면 RefMark) → `<p className="note">`(note + RefMark)
- [ ] **Step 5: globals.css** Global Constraints의 시안 마 값으로 `.plan-goal` · `.plan-board` · `.plan-when` · `.plan-facts`. `.panel` 안 목록 · 이름표 목록의 40em 제한은 `.plan-board`와 `.plan-facts` 바깥 틀에만 풀고(`max-width: none`), 안의 `p`와 `.plan-facts dd`는 40em 그대로(chapter.spec `body lines near 40 characters`가 `dd`도 잼)
- [ ] **Step 6:** components/ChapterStub.tsx 지움(쓰는 곳 0을 grep으로 확인)
- [ ] **Step 7: DESIGN.md** "모양" 절 끝에 지시 블록 3번 줄을 글자 그대로
- [ ] **Step 8:** 전체 e2e 통과 → 커밋 `feat(chapter): 출시 예정 쪽 · 개정 이력 1차 줄 고침`

### Task 3: 화면 확인 · PR · 검토

- [ ] **Step 1: 스크린샷**(배율 2) docs/screenshots/2026-12-21/next-1440.png · next-1024.png · next-1023.png · next-390.png
- [ ] **Step 2:** 개발일지 "한 일"에 테스트 수(명령 출력) · 스크린샷 → 커밋 `docs(docs): PR 8 화면 확인 기록`
- [ ] **Step 3:** 전체 테스트 · 빌드 · 개인정보 점검 → push → PR → Cloudflare 빌드 · 미리보기 주소 전체 e2e
- [ ] **Step 4: 새 검토자 한 번**(requesting-code-review, push한 브랜치 기준). 지적은 고치지 않고 개발일지에 적지도 않은 채 보고하고 멈춤(병합하지 않음). 고칠지는 사용자가 정함
