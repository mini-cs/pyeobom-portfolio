# 펴봄 설명서 (3차 포트폴리오 사이트) — Claude Code 작업 규칙

## 개요

캠프 3차 포트폴리오 사이트. 운영 중인 서비스 펴봄(https://pyeobom.help, 저장소 mini-cs/pyeobom)을 가전 설명서 · 브로셔처럼 소개하고, 만든 사람의 직군과 강점이 첫 화면 30초 안에 보이게 한다. 이력서가 아니라 서비스 소개 사이트다. 4차(최종)까지 이 사이트를 계속 고친다.

- 설계: `docs/superpowers/specs/2026-12-16-site-design.md`
- 계획: `docs/superpowers/plans/` 아래 날짜순
- 디자인 규칙: `DESIGN.md` / 말투 · 문구: `brand.md`

## 기술 스택

Next.js(App Router, TypeScript) 정적 내보내기(`output: "export"`) → `out/` 폴더를 Cloudflare Workers 정적 자산으로 배포(`wrangler.jsonc`). 서버 기능 · API · DB · 로그인 없음. 글꼴은 npm `pretendard` 1.3.9의 나눠 받기 파일(같은 주소에서 제공). 테스트는 Playwright(화면) + `node --test`(스크립트).

## 폴더 구조

```
app/                 페이지(표지 /, 장 /pyeobom ..., 없는 주소 not-found)
components/          여러 페이지가 함께 쓰는 부품
content/             문구 · 목차 · 프로필(profile.json)
public/media/        그림 · 영상(펴봄 실제 화면 캡처와 실제 화면 코드로 찍은 영상만)
scripts/             점검 스크립트(표준 라이브러리만)
e2e/                 Playwright 테스트
docs/                설계 · 계획 · 개발일지 · AI 실수 기록 · 위임 로그 · 스크린샷
prompts/             사이트를 만들 때 쓴 프롬프트(제출용)
_canvas/             채팅 Claude가 준 시안 · 자산 원본(git 제외, 읽기만)
.private/            공개하면 안 되는 점검용 단어 목록(git 제외)
```

## 실행 방법

```bash
npm ci
npm run dev            # 개발 서버
npm run build          # next build → out/ 만든 뒤 개인정보 점검까지
npm run preview        # wrangler dev로 out/을 Cloudflare와 같은 규칙으로 띄움(포트 8787)
npm test               # 스크립트 테스트(node --test)
npm run test:e2e       # Playwright(빌드 → wrangler dev → 테스트)
```

Node는 22.19 이상(wrangler 요구). `.node-version`은 24.

## 금지

- 키 · 토큰 · `.env` · 비밀 값 커밋 금지
- 개인정보: 연락처는 이메일 · GitHub만(`content/profile.json`). 집 주소 · 전화번호 · 주민번호 금지
- 다른 사람 실명 금지(멘토 · 강사 · 조원 · 테스터). 펴봄 테스터는 코드(A · B · C · D)로만
- 지원한 회사 이름 · 지원 상태를 사이트 · 저장소에 쓰지 않는다(역량 매트릭스는 직무 · 지역만)
- 지어낸 숫자 · 화면 금지. 숫자는 펴봄 저장소 파일(README · 결정기록 · 리포트)에 있는 것만, 출처 줄과 함께. 모르면 "아직 재지 못함"
- 링크를 새 탭으로 열지 않는다(`target` 속성 금지, 바깥 링크도 같은 탭)
- 바깥 주소에서 글꼴 · 스크립트 · 그림을 불러오지 않는다(모두 같은 주소)
- AI API 호출 금지(이 저장소는 AI 비용이 드는 일이 없다). 펴봄 화면을 다시 찍을 때도 새 질문을 보내지 않고 저장된 대화만 연다
- `_canvas/` · `.private/` 안의 파일을 고치거나 커밋하지 않는다

## 작업 규칙

- 화면 값(색 · 글자 크기 · 여백 · 모서리)은 `DESIGN.md`와 `app/tokens.css`의 CSS 변수만 쓴다. 표에 없는 값이 필요하면 멈추고 묻는다
- 문구는 `brand.md`의 말투(해요체, 쉬운 말)를 따른다. 정해진 문구(한 줄 소개 · 역량 세 줄 · 버튼)는 글자 하나도 바꾸지 않는다
- 작업 후 `docs/개발일지/YYYY-MM-DD.md` 갱신. "결정한 것"(사용자 결정 / Claude 판단 구분)과 "AI 실수"(채팅 Claude / Claude Code 구분) 절을 둔다
- AI 실수는 그날 개발일지에 자세히, `docs/AI-실수-기록.md`에는 한 줄(날짜 · 주체 · 요약 · 개발일지 링크)
- 사이트를 만들 때 쓴 프롬프트(사용자가 보낸 지시 블록 포함)는 `prompts/YYYY-MM-DD-주제.md`에 원문 그대로 둔다. 이름 · 이메일이 들어 있으면 그 부분만 `[이름]`으로 바꾼다
- 원인을 확인하지 않은 채 이유를 붙이지 않는다. 확인하지 못했으면 "확인하지 못함"
- Next.js · Cloudflare 설정은 공식 문서로 확인한 뒤 적용한다. 확인하지 않은 내용을 사실처럼 쓰지 않는다
- 계획에 없는 기능은 만들지 말고 개발일지의 "나중에"에 적는다
- 새 규칙이나 새 이름(줄임말 · 기호 이름, 기록에 계속 쓸 용어)은 사용자에게 먼저 묻고 추가한다. PR · 브랜치 · 파일 이름은 예외(보고에만 적는다)
- 수(개수 · 합계 · 시각 · 줄 번호)를 보고 · 기록에 적을 때는 명령으로 세고, 그 명령과 출력을 보고에 붙인다
- 이름 · 이메일을 보고 · 커밋 메시지 · 개발일지에 옮겨 적지 않는다(사이트에 보이는 곳은 `content/profile.json` 하나)

## 브랜치 전략

- `main`은 항상 배포 가능한 상태로 두고 직접 커밋하지 않는다(최초 커밋 제외)
- 기능 하나 = 브랜치 하나 = PR 하나. 이전 브랜치를 병합한 뒤 최신 `main`에서 다음 브랜치를 만든다
- 브랜치 마무리: `npm test` · `npm run test:e2e` 통과 → `npm run build`(개인정보 점검 포함) 통과 → push → PR → Cloudflare 미리보기 주소(PR 댓글)에서 1440 · 390 화면 확인 → 병합은 사용자가 보낸 병합 블록으로만 → 브랜치 삭제 → 개발일지에 PR 링크
- 사용자가 보낸 지시 블록에 적힌 범위(커밋 · push · PR)는 승인으로 보고 진행한다. 블록에 없는 push · PR · 병합은 하기 전에 사용자에게 확인한다
- push 전 점검: `node scripts/privacy-check.mjs`가 0이어야 한다. 0이 아니면 멈추고 종류별 개수만 사용자에게 보고한다(값 · 줄 · 경로를 적지 않음)

## 커밋 메시지 규칙

타입 · 범위는 영어, 제목 · 본문은 한국어.

```
<type>(<scope>): <제목 — 무엇을 했는지, 50자 이내, 마침표 없음>

- 무엇을: <바뀐 내용 1~3줄>
- 왜: <이유, 설계 문서 절>
- 테스트: <실행한 명령과 결과>

Refs: <계획 파일> Task <번호>
```

- type: `feat` · `fix` · `test` · `refactor` · `docs` · `chore`
- scope: `setup` · `check` · `layout` · `cover` · `chapter` · `deploy` · `docs`

## 테스트 먼저 커밋

코드 작업은 커밋을 두 번 한다. 1) 실패 확인 직후 `test(<scope>): … 테스트 추가 (실패 확인)` 2) 통과 후 `feat`/`fix`. 병합은 merge commit 방식.

## 스킬

- 계획 실행: `superpowers:executing-plans` / 테스트: `superpowers:test-driven-development`
- 원인 모르는 문제: `superpowers:systematic-debugging` / "끝났다" 전: `superpowers:verification-before-completion`
- PR 전 검토: `superpowers:requesting-code-review`
