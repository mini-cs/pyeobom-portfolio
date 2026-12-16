# 펴봄 설명서

운영 중인 서비스 펴봄(https://pyeobom.help)을 가전 설명서 · 브로셔처럼 소개하는 포트폴리오 사이트예요.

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

## AI 사용 지도
