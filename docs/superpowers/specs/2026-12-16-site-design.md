# 3차 포트폴리오 사이트 설계 (2026-12-16)

- 상태: 사용자 승인 12/16("그렇게 해" — Next.js 정적 내보내기 + Cloudflare Workers, 저장소 pyeobom-portfolio). 1단계 계획: docs/superpowers/plans/2026-12-16-site-phase1-plan.md
- 표시: (사용자) = 사용자가 정함, (채팅 Claude) = 채팅 Claude 판단이라 고칠 수 있음, (확인 필요) = 구현 전에 공식 문서로 확인

## 1. 무엇을, 왜

- 3차 제출물 "포트폴리오 사이트". 펴봄을 가전 설명서 · 브로셔처럼 소개하고, 그 안에서 만든 사람(직군 · 강점)이 30초 안에 보이게 한다(가이드 01 목표 ① · 04 평가, 강사 콘셉트 허락 12/16)
- 이력서가 아니라 서비스를 소개하는 사이트(사용자 12/16)
- 4차(최종)도 펴봄을 이어 가며 이 사이트를 계속 고친다(결정 (235))
- 화면은 12/16 캔버스에서 고른 것(채팅 Claude 디자인 캔버스의 표지 AnimB2와 장 시안 "A 에나멜", 참고 파일은 _canvas/design/)과 claude/3차-DESIGN-초안.md · claude/3차-brand-초안.md를 따른다

## 2. 목표

1. 표지(첫 화면): 이름(한글 실명) · 한 줄 소개 "답보다 근거를 / 먼저 확인하는 개발자" · 역량 세 줄 · 버튼 하나 · 흰 판(초록 점 + 펴봄 + pyeobom.help 같은 탭 링크) · 아이폰 두 대(왼쪽 펴봄 첫 화면 그림, 오른쪽 실제 검색 장면 영상 13.15초 반복)(사용자, 12/16)
2. 장 페이지(목차는 사용자 12/16 "그렇게 해")
   1. 1장 펴봄 — 케이스(가이드 02-② 순서: 문제 → 역할 · 판단 → 과정 → 결과 → 배운 점 → 링크), 2차 중심 + 1차 → 2차 트러블슈팅 · 추가된 것(캠프 답 12/15)
   2. 1-1 개정 이력
   3. 1-2 시험 성적서(환각률 0%의 이유와 한계, 분모 작은 글씨 유지 — 사용자 12/16)
   4. 1-3 고장 신고 전 확인 사항(AI 실수)
   5. 사양 비교표 = 역량 매트릭스(직무만, 회사 이름 없음 — 사용자 12/16)
   6. 출시 예정 = 최종 기획 1장
   7. 제작 노트(선택, 시간이 남으면) — 사이트를 어떻게 만들었나(발표 3번 꼭지와 같은 내용)
   8. 고객 지원 = 소개(짧은 글 · 쓸 줄 아는 도구, AI를 어떻게 쓰는지 포함) + 연락(이메일 · GitHub)(가이드 02-①. 소개를 여기 넣는 것은 채팅 Claude)
3. 프로젝트 칸은 펴봄 하나(캠프 답 12/15 "펴봄 하나면 충분하대", 사용자 12/16). 카드 3칸은 만들지 않는다
4. 배포 주소에서 열리고 휴대폰(390px)에서 안 깨진다(통과 조건 1)
5. 제출 파일이 저장소에 있다: README(만든 방법 · AI 사용 지도) · CLAUDE.md · brand.md · DESIGN.md · 역량 매트릭스(직무판) · 최종 기획 1장 · 위임 로그 docs/위임로그/본인이름.md

## 3. 하지 않을 것

- 서버 기능(API, 문의 폼, 방문 기록 — 가이드에서 "선택"), 로그인, 다른 프로젝트 칸, 다크 모드, 영어판

## 4. 이러면 실패 (기능은 되어도)

1. 화면이 시안과 달라 Claude 기본 디자인처럼 보임(멘토 12/10)
2. 지어낸 숫자 · 화면, 출처 없는 숫자(제작 원칙 2, 통과 조건 3)
3. 회사 이름 · 지원 상태가 공개 사이트 · 공개 저장소에 나옴(사용자 선택 "직무만")
4. 키 · 토큰 · 개인정보, 다른 사람 실명(멘토 · 테스터 · 조원). 연락처는 이메일 · GitHub만(제작 원칙 6)
5. 새 탭 링크, 그림을 누르면 그림 파일로 넘어감(멘토 12/11 · 12/14)
6. 동작 줄이기 설정을 무시하고 영상이 계속 움직임

## 5. 제약

- 제출 12/22(화) 오전 10시(사용자 확인 12/16), 준비 마감 12/21(월) 밤
- 저장소 공개 필수, 제출 파일 이름 자동 확인: brand로 시작 · DESIGN으로 시작 · 역량 또는 매트릭스 · 기획 · 위임. 역량 매트릭스 · 최종 기획 파일 이름에 "발표"를 넣지 않음(과제 제출 안내 12/16)
- DESIGN 초안의 색 · 글꼴 · 크기 · 여백 · 하지 말 것

## 6. 만드는 방법 (고른 것과 이유)

- 고른 것: **Next.js 정적 내보내기(`output: "export"`) + Cloudflare Workers 정적 자산**
  - Next.js: 사용자 선택(12/16, "나")
  - Cloudflare: 사용자 제안(12/16 "Vercel 말고 클라우드플레어는 어때?"), 채팅 Claude 동의
- 비교한 것
  1. 가 HTML · CSS · JS 그대로 + Vercel: 시안과 1:1, 가장 가벼움. 공통 부분을 페이지마다 반복, Next.js를 내세울 수 없음 → 안 고름
  2. 나 Next.js + Vercel: Next.js의 기본 경로, 펴봄과 같은 흐름. 가이드 도구 목록(Next.js · HTML · Vercel · GitHub Pages)에 그대로 있음
  3. 나 Next.js + Cloudflare(고름): 사용자가 이미 쓰는 곳(기존 사이트 portfolio.mini-cs.workers.dev), 정적 자산 요청은 무료 · 무제한(Cloudflare Workers 요금 문서), GitHub 연결 시 브랜치마다 미리보기 주소를 PR 댓글로 남김(Cloudflare 변경 기록 2025-07-23). 가이드 도구 목록에는 없음(가이드 요약 기준, 막는 문장도 없음)
- Cloudflare 쪽 세부(채팅 Claude)
  - 어댑터 없이 정적 파일만 올린다: `next build`가 만든 `out` 폴더를 Workers 정적 자산으로(설정 파일 하나에 폴더만 적음, 확인 필요)
  - Cloudflare는 Workers에서 Next.js를 돌릴 때 vinext를 권함(Next.js 가이드 · Pages 정적 Next.js 가이드 머리 주석, 2026-12-15 · 16 저장본). vinext는 Next.js API를 Vite로 다시 구현한 것(Cloudflare 문서 설명) → 진짜 Next.js 빌드를 쓰려고 고르지 않음. 서버 기능이 필요해지면 그때 다시 정함
  - 그림: Next.js 정적 내보내기 문서의 "지원 안 함" 목록에 기본 loader의 그림 최적화가 있음. 해결은 `images.unoptimized` 또는 직접 만든 loader(Next.js 오류 안내 export-image-api) → 그림을 미리 줄여 넣고 unoptimized(확인 12/16)
  - 같은 목록에 redirects · headers · rewrites도 있음 → Next.js 설정으로 주소 넘기기를 하지 않는다(확인 12/16)
  - 없는 주소: Workers 정적 자산 `not_found_handling = "404-page"`면 가장 가까운 404.html을 보여 줌(Cloudflare 라우팅 문서), Next.js 정적 내보내기가 out/404.html을 만듦(Next.js 문서 Deploying 절)(확인 12/16)
  - 끝 슬래시: 기본값 `auto-trailing-slash`가 파일.html은 슬래시 없이, 폴더/index.html은 슬래시를 붙여 보여 줌(Cloudflare 문서) → Next.js 기본(trailingSlash 끔, /me.html을 만듦)과 맞아 따로 설정하지 않음(확인 12/16)
  - 실제 동작은 첫 배포 때 `/pyeobom` · `/pyeobom/` · 없는 주소를 열어 확인한다
- 다른 배포처 조사(12/16, 사용자 요청 "다른 Next.js 지원하는 Vercel 같은 곳")
  - Next.js 배포 문서: 검증된 어댑터 Vercel · Bun / 자체 연동 Appwrite Sites · AWS Amplify Hosting · Cloudflare · Deno Deploy · Firebase App Hosting · Netlify / Node.js · Docker 예시 Railway · Render · Fly.io · DigitalOcean · Google Cloud Run 등 / 정적 내보내기 예시 GitHub Pages
  - 정적 내보내기라 "Next.js 지원"이 꼭 필요하지 않고, 정적 파일을 올리는 곳이면 됨(Next.js 문서)
  - 무료 · 미리보기 기준: Netlify 무료 300크레딧/월, 미리보기는 크레딧 안 씀, 다 쓰면 다음 달까지 멈춤 / Render 정적 사이트 무료, 무료 정적 사이트의 PR 미리보기도 무료 / GitHub Pages 공개 저장소 무료, PR 미리보기는 직접 워크플로 / Firebase App Hosting은 Blaze(종량제) 요금제 필요 / Vercel Hobby는 개인 · 비상업
  - Deno Deploy · Appwrite Sites · AWS Amplify의 무료 범위는 확인하지 않음
  - 직접 서버(Node.js · Docker)는 Next.js 모든 기능을 지원(Next.js 문서) — 매트릭스 ❌ "Docker · 서버 직접 운영"을 채울 길이라 4차 후보(채팅 Claude)
  - 결론: Cloudflare 유지(채팅 Claude), 사용자 확인 기다림
- 펴봄(Vercel)과 다른 플랫폼이라 매트릭스 "배포 · 운영 환경 △" 증거에 Cloudflare 배포 한 줄을 더할 수 있음. Docker · 서버 직접 운영 ❌는 그대로

## 7. 정한 구성 (채팅 Claude 판단, 고칠 수 있음)

- 저장소: mini-cs 아래 새 공개 저장소. 이름 제안 `pyeobom-portfolio`. 기존 mini-cs/portfolio는 건드리지 않음(결정 (237))
- 주소: `<워커 이름>.<계정 하위 도메인>.workers.dev`. 기존 사이트 주소로 보아 하위 도메인은 mini-cs로 보임(추론, 사용자 계정에서 확인). 워커 이름 `portfolio`는 기존 사이트가 쓰고 있어 다른 이름. 맞춤 도메인은 하지 않음
- 기술: TypeScript, App Router, npm. CSS는 DESIGN 값을 CSS 변수로 두고 CSS 모듈(Tailwind 안 씀 — 시안 CSS를 1:1로 옮기려고). 글꼴 Gothic A1은 빌드 때 가져와 같은 주소에서 제공
- 주소 구성: `/` 표지 · `/pyeobom` 1장 · `/pyeobom/revisions` 1-1 · `/pyeobom/tests` 1-2 · `/pyeobom/troubleshooting` 1-3 · `/specs` 사양 비교표 · `/next` 출시 예정 · `/notes` 제작 노트(선택) · `/support` 고객 지원 · 없는 주소는 안내 페이지(가이드 다듬기 점검)
- 공통 부품: 머리 줄(목차, 같은 탭), 아이폰 테두리, 그림 확대 창(ESC로 닫힘, 닫으면 누른 곳으로 포커스), 출처 줄(저장소 파일 링크), 쪽 넘김(12/21, 동작 줄이기면 바로 넘김)
- 영상 · 그림: 캔버스의 실제 검색 장면 영상(MP4 약 260KB, 같은 영상의 WebM(VP9)판 약 215KB를 함께 — H.264를 못 트는 브라우저용, 채팅 Claude 12/16) · 포스터 · 펴봄 첫 화면 그림을 그대로 씀. 동작 줄이기면 영상을 멈추고 포스터만. 장 페이지 그림은 구현 때 Playwright로 2배 해상도로 다시 찍음(저장된 대화만 열고 질문은 새로 보내지 않음 — AI 비용 없음)
- 캔버스 파일 넘기기: 채팅 Claude가 시안 HTML · 영상 · 그림 · 초안 문서를 압축 파일 하나로 보내고, 사용자가 새 저장소 폴더에 풀어 둔다(폴더 docs는 읽기만, 파일 수정은 Claude Code — 프로젝트 지침). Claude Code는 거기서 옮겨 쓰고 원본 압축 파일은 커밋하지 않음
- 저장소 파일: README.md(만든 방법 · AI 사용 지도) · CLAUDE.md · brand.md · DESIGN.md · 역량-매트릭스.md(직무판, 회사판은 드라이브 제출 폴더에만) · 최종-기획.md(12/20) · docs/위임로그/본인이름.md(사용자가 씀) · prompts/(쓴 프롬프트, 가이드 README 예시) · docs/superpowers/specs · plans
- 확인: 1440px · 390px Playwright 스크린샷, 링크 모두 열림, 없는 주소 안내, 동작 줄이기, 키 · 개인정보 점검(펴봄의 push 전 점검 스크립트를 가져올지는 계획에서 정함)

## 8. 일정 (가이드 일차를 당김)

1. 12/16(수) 밤 ~ 12/17(목): 저장소 · CLAUDE.md · Next.js 뼈대 · 표지 · Cloudflare 연결 · 첫 배포. 사용자 일: GitHub 저장소 만들기, 압축 파일 풀기, Cloudflare에서 저장소 연결(단계별 가이드는 채팅 Claude가)
2. 12/18(금): 장 페이지 뼈대, 사양 비교표 · 고객 지원 글
3. 12/19(토) ~ 12/20(일): 1장 케이스 글과 1-1 ~ 1-3, 최종 기획 1장
4. 12/21(월): 1440 · 390 고치기, 쪽 넘김, 30초 테스트 반영, README · 위임 로그 · 발표 자료 · 시연 영상
5. 12/22(화) 오전 10시 전 제출

## 9. 짓는 사람에게 남기는 것

- 부품 나누는 방법, CSS 세부, 자동 확인 범위는 계획에서 정한다
- 이름 · 이메일 · GitHub 주소는 사용자가 넣는다(이 문서 · 지시 블록에는 적지 않음)

## 10. 짓는 사람 눈으로 다시 읽음 (채팅 Claude가 직접)

- 이미 답이 있는 것: 페이지 목록 · 문구(brand 초안) · 색(DESIGN 초안) · 영상 파일
- 작은 것(채팅 Claude가 정함): 패키지 관리자 npm, 주소 경로 이름(7절)
- 사용자만 답할 수 있는 것: 저장소 이름, 로컬 작업 폴더 위치, Cloudflare 워커 이름
