# 펴봄 설명서

운영 중인 서비스 펴봄(https://pyeobom.help) 을 가전 설명서 · 브로셔처럼 소개하는 포트폴리오 사이트예요.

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

## 만든 방법

![표지(1440px)](docs/screenshots/2026-12-17/cover-1440.png)

운영 중인 펴봄을 가전 설명서처럼 소개하는 사이트예요. 표지에서 시작해 펴봄 케이스와 그 아래 쪽 셋(개정 이력 · 시험 성적서 · 고장 신고 전 확인 사항), 사양 비교표, 출시 예정, 고객 지원 순서로 읽혀요.

Next.js로 쪽마다 반복되는 머리 줄과 장 틀을 한 번만 만들고, 서버가 필요 없는 사이트라 정적 파일로 내보내(`out/`) Cloudflare Workers에 올렸어요. Cloudflare는 이미 쓰고 있던 곳이고, PR마다 미리보기 주소를 만들어 줘서 병합 전에 실제 주소로 확인할 수 있어요([설계 문서](docs/superpowers/specs/2026-12-16-site-design.md)).

화면 값(색 · 글꼴 · 크기 · 여백)은 [DESIGN.md](DESIGN.md)와 [app/tokens.css](app/tokens.css)의 변수만 쓰고, 말투와 한 줄 소개는 [brand.md](brand.md)를 따라요. 화면에 보이는 글은 [content/](content/)의 JSON에 있고, 숫자와 사실마다 펴봄 저장소 원문(결정기록 · 리포트 · 개발일지) 링크를 쪽 끝 근거 목록에 달았어요.

장 쪽 PR(5 ~ 8)은 이렇게 만들었어요.

1. 채팅 Claude가 설계와 계획을 쓰고([docs/superpowers/](docs/superpowers/)), 화면은 실제 사이트 레퍼런스와 시안 여러 개를 보여 줘요. 고르는 건 제가 해요
2. 글은 채팅 Claude가 펴봄 저장소 원문과 대조해 초안을 쓰고, 제가 확인한 판을 해시(SHA-256)와 함께 넘겨요. 넘긴 글과 저장소에 들어간 글이 같은지 해시로 다시 확인해요
3. Claude Code가 지시([prompts/](prompts/))대로 테스트를 먼저 올려 실패를 확인한 뒤 구현해요. 1440 · 390px 스크린샷(넓은 화면 짜임이 있는 쪽은 1024 · 1023px도)을 찍고, push한 뒤 미리보기 주소에서 브라우저 테스트(Playwright) 전체를 돌리고, 새 검토자(코드 리뷰 에이전트)에게 한 번 더 보여요
4. 검토 지적을 고칠지는 제가 정하고, 병합한 뒤 운영 주소에서 브라우저 테스트 전체를 다시 돌려요

빌드할 때마다 개인정보 점검([scripts/privacy-check.mjs](scripts/privacy-check.mjs))이 돌아요. 키 모양 · uuid · 메일 주소 · 비공개 문서 주소 · 막을 낱말 · .env 파일을 개수로만 세고 값은 출력하지 않아요. 사이트에는 회사 이름과 테스터 이름을 쓰지 않아요.

날마다 [docs/개발일지/](docs/개발일지/)에 결정(사용자 결정 / Claude 판단)과 계획과 다르게 한 것을 적고, AI가 틀린 일은 [docs/AI-실수-기록.md](docs/AI-실수-기록.md)에 누가 틀렸는지(채팅 Claude / Claude Code) 나눠 한 줄씩 적어요.

PR 8개(2026-12-16 ~ 12-21)

1. workers.dev · 미리보기 주소 설정
2. 개인정보 점검
3. 표지
4. 휴대폰 표지
5. 장 공통 틀 · 사양 비교표 · 고객 지원
6. 펴봄 케이스
7. 개정 이력 · 시험 성적서 · 고장 신고 전 확인 사항
8. 출시 예정 · 근거 번호 모양과 올리면 뜨는 상자

## AI 사용 지도

채팅 Claude는 설계 · 계획 · 글 초안 · 원문 대조를, Claude Code는 저장소 작업(코드 · 테스트 · 기록 · PR)을 맡았어요. 둘 사이 지시와 보고는 제가 옮겼어요.

| 부분 | 만든 도구 | 쓴 프롬프트 · 스킬 | 사람이 결정한 것 |
| --- | --- | --- | --- |
| 사이트 설계 | 채팅 Claude | brainstorming, [사이트 설계](docs/superpowers/specs/2026-12-16-site-design.md) | 펴봄 하나만 설명서처럼, 장 목차, Cloudflare |
| 말투 · 디자인 규칙 | 채팅 Claude | [brand.md](brand.md), [DESIGN.md](DESIGN.md) | 한 줄 소개(후보 다섯 중 하나), 첫 화면 시안 |
| 표지 | Claude Code, 채팅 Claude(시안 · 검색 장면 영상) | writing-plans, frontend-design, [1단계 지시](prompts/2026-12-16-1단계-지시.md) | 아이폰 두 대와 영상, 영상 멈춤 버튼, 휴대폰 아래 고정 줄 |
| 장 쪽 글 | 채팅 Claude | 근거 붙이기(펴봄을 하며 만든 스킬), [content/](content/) | 넣을 숫자 · 뺄 숫자, 작은 표본은 작은 글씨로 |
| 장 쪽 화면 | Claude Code | executing-plans, test-driven-development, requesting-code-review, [prompts/](prompts/) | 케이스 넓은 화면 짜임, 출시 예정 세 칸 판, 근거 번호 모양 |
| 사양 비교표 | 채팅 Claude(공고 문장을 역량으로 나눠 셈) | job-description-analyzer, [역량-매트릭스.md](역량-매트릭스.md) | 공고 다섯, 판정 다섯, 회사 이름은 사이트에 쓰지 않기 |
| 최종 기획 | 채팅 Claude(캠프 제출 예시 · PRD 템플릿과 대조) | [최종-기획.md](최종-기획.md) | 4차는 개인, 되묻기 → 사진 → 음성, 하지 않을 것 다섯 |
| 검사 · 배포 | Claude Code | Playwright, [개인정보 점검](scripts/privacy-check.mjs), systematic-debugging(첫 빌드 실패) | 병합은 미리보기 테스트가 통과한 뒤 |
| 기록 | Claude Code(작성), 채팅 Claude(원문 대조) | [CLAUDE.md](CLAUDE.md), [개발일지](docs/개발일지/), [AI 실수 기록](docs/AI-실수-기록.md) | 무엇을 사용자 결정으로 적을지, AI 실수를 누가 했는지 나누기 |

## 제출 파일

- 말투와 한 줄 소개 [brand.md](brand.md), 디자인 규칙 [DESIGN.md](DESIGN.md)
- 역량 매트릭스(회사 이름 없는 판) [역량-매트릭스.md](역량-매트릭스.md)
- 최종 프로젝트 기획 1장 [최종-기획.md](최종-기획.md)
- 위임 로그 [임종찬.md](docs/위임로그/임종찬.md)
- AI 작업 규칙 [CLAUDE.md](CLAUDE.md), 지시 원문 [prompts/](prompts/)
