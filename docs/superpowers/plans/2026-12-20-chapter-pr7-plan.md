# PR 7 하위 쪽 셋 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** /pyeobom/revisions · /pyeobom/tests · /pyeobom/troubleshooting 세 자리(ChapterStub)를 글로 채운다. 글은 content/revisions.json · tests.json · troubleshooting.json 그대로.

**Architecture:** 세 쪽이 같은 짜임(제목 → 한 줄 → 소제목 칸들 → 근거)이라, JSON의 `sections`를 그리는 부품 하나(components/ChapterSections.tsx)를 만들고 세 페이지가 함께 쓴다. 칸 안에는 목록(items) · 이름표 목록(pairs) · 표(table) · 화면 그림(screens) · 작은 글씨(notes)가 있을 수 있다. 표는 PR 5의 StackTable, 그림은 PR 6의 Zoom과 아이폰 테두리를 그대로 쓴다.

**Tech Stack:** Next.js 16 정적 내보내기, React 19, TypeScript, Playwright e2e, node --test.

**Spec:** docs/superpowers/specs/2026-12-18-chapter-pages-design.md 4절, 5.2 ~ 5.4절, 6절. 글은 5.2 ~ 5.4 대신 세 JSON(사용자 확인 12/20, 펴봄 저장소 main 1fb9601과 대조)이 기준이다. 5.2의 "시간 순"은 "최신 판이 맨 위"로 바뀌었다(사용자 12/20, Task 4에서 설계에 표시).

## Global Constraints

- 글은 세 JSON 글자 그대로. JSON을 고치지 않는다(SHA-256은 지시 블록 0번). 화면에 JSON 밖 글을 새로 쓰지 않는다(표 칸 이름 · 그림 단추 이름 · 닫기도 JSON에 있음)
- 숫자 다시 세기(설계 5절): 펴봄 저장소를 main 1fb9601로 두고 `python scripts/count.py ai-mistakes`가 채팅 Claude 182 · Claude Code 103 · 함께 2 · 합계 287이 아니면 멈추고 보고한다(JSON을 고치지 않음). 펴봄 저장소는 읽기만 한다
- 화면 값은 DESIGN.md와 app/tokens.css 변수만. 새 색 · 새 글자 크기 · 새 모서리 값을 쓰지 않는다. 여백은 8의 배수
- 흰 판은 하나(하지 말 것 5). 쌍점 머리말 · 가운뎃점 글 묶음을 만들지 않는다(하지 말 것 6). 이름표와 값은 이름표 줄 → 값 줄(`dl.pair`)
- 본문 폭 40em(.panel p · ul · ol · dl). 작은 글씨는 `.note`(13 / 400, 보조 회색)
- 실제 화면은 아이폰 테두리 안에(DESIGN.md "모양" 실제 화면). 두 대 사이 48px은 표지 아이폰 두 대와 같은 값. 그림 폭은 `min(300px, 100%)`(케이스 쪽 .shot과 같음)
- 그림을 누르면 그림 파일로 넘어가지 않고 확대 창(하지 말 것 9). 링크는 모두 같은 탭. 근거 링크는 https://github.com/mini-cs/ 로 시작
- 새 그림은 1차 화면 캡처 하나: 펴봄 저장소 main 1fb9601의 docs/design/screens/01-first-360.png를 바이트 그대로 public/media/pyeobom-v1-home.png로(SHA-256 9f3638cf156da8060885a51fe4d386607aef32cd9a866b9b3b277d6a85887bdc, 360×740). 다르면 멈춘다
- 쪽 넘김 · 등장 효과는 넣지 않는다. 새 질문을 보내지 않는다(AI 비용 0)
- 이름 · 메일 같은 값을 테스트 · 보고 · 커밋 · 개발일지에 옮기지 않는다. 회사 이름 · 테스터 이름을 쓰지 않는다

## Review Focus

1. 320px 휴대폰 → 아이폰 그림 두 대와 시험 성적서 표가 판 밖으로 나가지 않는다 — Task 2 `subpages fit at 320`
2. 개정 이력 그림을 누르고 ESC로 닫은 사람 → 주소는 그대로이고, 포커스가 누른 그림 단추로 돌아온다 — Task 2 `revisions pictures zoom in place`
3. 스크립트가 꺼진 브라우저 → 그림 두 장은 보이고 아무 일도 하지 않는 단추는 없다 — Task 2 `pictures without script`
4. 근거 → 쪽에 나온 번호는 모두 근거 목록에 있고, 목록의 번호는 모두 쪽 어딘가에 나온다 — Task 2 `no orphan refs`, PR 5 `ref marks reach the list`
5. 작은 표본 → 시험 성적서의 "응답자 5명"은 작은 글씨에만 있고 본문 · 표에는 사람 수가 없다 — Task 3 `small samples in small print`

---

### Task 1: 받은 파일 넣기 · 숫자 확인 · 기록 시작

**Files:**
- Create: `content/revisions.json`, `content/tests.json`, `content/troubleshooting.json`, `docs/superpowers/plans/2026-12-20-chapter-pr7-plan.md`(받은 파일 그대로), `public/media/pyeobom-v1-home.png`, `prompts/2026-12-20-하위-쪽-지시.md`
- Modify: `docs/개발일지/2026-12-20.md`, `docs/AI-실수-기록.md`, `prompts/2026-12-20-케이스-지시.md`

- [ ] **Step 1:** 지시 블록 0번의 SHA-256과 받은 파일 넷을 대조하고 같은 경로로 복사, 복사한 뒤 다시 잰다
- [ ] **Step 2:** 1차 화면 캡처를 Global Constraints대로 복사하고 SHA-256을 잰다
- [ ] **Step 3:** 펴봄 저장소에서 `python scripts/count.py ai-mistakes`(main 1fb9601) 출력을 개발일지에 그대로 적는다. Global Constraints의 값과 다르면 멈춘다
- [ ] **Step 4: 개발일지 2026-12-20.md** 첫 줄 제목을 "장 페이지 PR 6(펴봄 케이스 쪽), PR 7(하위 쪽 셋)"으로 바꾸고, 끝에 `# PR 7 하위 쪽 셋` 부분을 PR 6과 같은 절(한 일 · 결정한 것 · 계획과 다르게 한 것 · AI 실수 · 한계 · 나중에)로 더한다. 사용자 결정에 지시 블록 1번, AI 실수 채팅 Claude에 지시 블록 2번 줄을 글자 그대로
- [ ] **Step 5:** docs/AI-실수-기록.md 끝에 지시 블록 2번 줄을 글자 그대로
- [ ] **Step 6:** 지시 블록 원문을 prompts/2026-12-20-하위-쪽-지시.md로. PR 6 병합 지시 원문은 prompts/2026-12-20-케이스-지시.md 끝에(PR 6 보고에서 이 브랜치에서 하겠다고 한 것)
- [ ] **Step 7: 커밋** `docs(docs): 하위 쪽 글 · PR 7 계획 · 기록`

### Task 2: 칸 부품과 개정 이력

**Files:**
- Create: `components/ChapterSections.tsx`, `e2e/subpages.spec.ts`
- Modify: `app/pyeobom/revisions/page.tsx`, `app/globals.css`, `e2e/chapter.spec.ts`

**Interfaces:**
- Consumes: `Chapter({ href, lead, refs, children })`, `RefMark({ id })` · `RefItem`(PR 5), `StackTable({ caption, columns, rows })`(PR 5), `Zoom({ label, closeLabel, src, alt, width, height, children })`(PR 6), `IPhoneFrame({ className, children })`
- Produces (Task 3이 씀):
  - `type SectionItem = { text: string; ref?: number }`
  - `type SectionPair = { label: string; text: string; ref?: number }`
  - `type SectionScreen = { caption: string; src: string; width: number; height: number; alt: string; zoomLabel: string; ref?: number }`
  - `type ChapterSection = { title: string; date?: string; when?: string; items?: SectionItem[]; pairs?: SectionPair[]; table?: { columns: string[]; rows: string[][] }; closeLabel?: string; screens?: SectionScreen[]; notes?: SectionItem[] }`
  - `export default function ChapterSections({ sections }: { sections: ChapterSection[] })`

- [ ] **Step 1: 실패하는 테스트 (e2e/subpages.spec.ts, 세 쪽 경로와 JSON을 한 표로 묶어 씀)**
  - `subpages replace the stub`: 세 쪽에 "이 장은 준비하고 있어요"가 없고, `.panel h2` 중 "근거"를 뺀 글이 JSON sections의 title과 같은 순서
  - `revisions newest first`: `time[datetime]` 값이 JSON 순서와 같고 내림차순, 첫 칸 제목이 "v2.2"
  - `revisions pictures zoom in place`(1440): `.screens .zoom-open` 2개, 이름이 JSON zoomLabel. 첫 단추를 누르면 `dialog.zoom[open]` 1개, 주소 그대로. Escape → 열린 창 0개, 포커스가 그 단추
  - `pictures without script`(javaScriptEnabled false): `.screens img` 2개 보임, `.zoom-open` 0개
  - `no orphan refs`: 세 쪽마다 `sup a[href^="#ref-"]`의 번호 모음 = JSON refs id 모음
  - `subpages fit at 320`: 320 × 700에서 세 쪽 모두 `scrollWidth <= innerWidth`
  - e2e/chapter.spec.ts: `refsByPath` · `no colon headers` · `body lines near 40 characters`에 세 쪽을 더하고, `label sits above value` cases에 `/pyeobom/revisions` 5 · `/pyeobom/tests` 1 · `/pyeobom/troubleshooting` 2
- [ ] **Step 2:** 돌려서 실패 확인(쪽이 아직 자리만 있음) → 커밋 `test(e2e): 하위 쪽 테스트 먼저`
- [ ] **Step 3: ChapterSections 구현** 칸마다 `<section>`에 `<h2>`, `when`이 있으면 `<p className="note"><time dateTime={date}>{when}</time></p>`, 그다음 items(`ul`) → pairs(`dl.pair`) → table(StackTable, caption = 칸 제목, 열 key c0 · c1 · c2…) → screens → notes(`p.note`) 순서. ref가 있으면 글 끝에 RefMark 하나
  - screens: `div.screens` 안에 그림마다 `figure` → `Zoom`(label = zoomLabel, closeLabel = 칸의 closeLabel) 안에 `IPhoneFrame className="screens-frame"` 안에 `next/image`(alt = JSON alt) → `figcaption className="note"`(caption + RefMark)
  - globals.css: `.screens` flex, wrap, gap 48px, 위 여백 16px / `.screens figure` margin 0, 폭 `min(300px, 100%)` / `.screens .screens-frame` 폭 100% / `.screens figcaption` 위 여백 8px
- [ ] **Step 4:** app/pyeobom/revisions/page.tsx를 `<Chapter href="/pyeobom/revisions" lead={revisions.lead} refs={revisions.refs}><ChapterSections sections={revisions.sections} /></Chapter>`로
- [ ] **Step 5:** 개정 이력 테스트와 PR 5 · 6 테스트 통과 확인 → 커밋 `feat(revisions): 개정 이력 쪽`

### Task 3: 시험 성적서 · 고장 신고 전 확인 사항

**Files:**
- Modify: `app/pyeobom/tests/page.tsx`, `app/pyeobom/troubleshooting/page.tsx`, `e2e/subpages.spec.ts`, `e2e/mobile.spec.ts`

**Interfaces:**
- Consumes: Task 2의 `ChapterSections`와 타입
- Produces: 없음

- [ ] **Step 1: 실패하는 테스트**
  - `tests table rows`: /pyeobom/tests의 `tbody tr` 5개, 첫 칸 글이 JSON table.rows[i][0]
  - `small samples in small print`: /pyeobom/tests에서 `.panel p:not(.note), .panel li, .panel dd, .panel th, .panel td` 글에 `/\d+명/`이 없고, `.note` 글 하나에 "5명"이 있다
  - e2e/mobile.spec.ts `bar at bottom on short page`: 경로 "/pyeobom/tests"를 "/next"로(시험 성적서는 이제 짧은 쪽이 아님. /next는 PR 8 전까지 자리만 있음). 바꾼 이유를 개발일지 "계획과 다르게 한 것"이 아니라 "한 일"에 적는다
- [ ] **Step 2:** 실패 확인 → 커밋 `test(e2e): 시험 성적서 · 고장 쪽 테스트 먼저`
- [ ] **Step 3:** 두 page.tsx를 Task 2 Step 4와 같은 모양으로(각 JSON)
- [ ] **Step 4:** 전체 e2e 통과 확인 → 커밋 `feat(subpages): 시험 성적서 · 고장 신고 전 확인 사항 쪽`

### Task 4: 설계 표시 · 화면 확인 · PR · 검토

- [ ] **Step 1: 설계 5.2 표시** docs/superpowers/specs/2026-12-18-chapter-pages-design.md 5.2 첫 줄의 "시간 순으로"를 `~~시간 순으로~~ 최신 판이 맨 위로(사용자 12/20 "추천대로", Keep a Changelog의 최신 판 먼저)`로. 다른 줄은 그대로 → 커밋 `docs(docs): 개정 이력 순서 바뀜을 설계에 표시`
- [ ] **Step 2: 스크린샷**(배율 2) docs/screenshots/2026-12-20/revisions-1440.png · revisions-390.png · revisions-zoom-390.png(확대 창 열린 화면) · tests-1440.png · tests-390.png · troubleshooting-1440.png · troubleshooting-390.png
- [ ] **Step 3:** 개발일지 "한 일"에 테스트 수(명령 출력) · 스크린샷 → 커밋 `docs(docs): PR 7 화면 확인 기록`
- [ ] **Step 4:** 전체 테스트 · 빌드 · 개인정보 점검 → push → PR → Cloudflare 빌드 · 미리보기 주소 전체 e2e
- [ ] **Step 5: 새 검토자 한 번**(requesting-code-review, push한 브랜치 기준). 지적은 고치지 않고 개발일지에 적지도 않은 채 보고하고 멈춤(병합하지 않음). 고칠지는 사용자가 정함
