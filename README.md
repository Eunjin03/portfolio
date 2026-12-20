# Eunjin Portfolio

스크롤에 따라 영상처럼 자연스럽게 흐르는 개발자 개인 포트폴리오 웹사이트입니다.
Next.js (App Router) + TypeScript + GSAP ScrollTrigger + Lenis로 구성했습니다.

## 시작하기

```bash
npm install
npm run dev
```

프로덕션 빌드 및 타입 검사:

```bash
npm run typecheck
npm run build
npm run start
```

## 프로젝트 구조

- `content/`: 페이지 문구 및 프로젝트 데이터 (`site.json`, `projects.json`)
- `src/styles/tokens.css`: 색상, 폰트, 유채꽃 그라데이션 등 디자인 토큰
- `src/components/`:
  - `SmoothScrollProvider.tsx`: Lenis + GSAP ScrollTrigger 동기화
  - `SiteHeader.tsx`: 상단 고정 메뉴 (모션 구간 건너뛰기 지원)
  - `HeroWaveStage.tsx`: 히어로 타이핑 인용문 + 스크롤 물결·블러 전환 + 첫 번째 프로젝트 크로스페이드
  - `ProjectSlide.tsx`: 100svh 영상/그라데이션 자리표시 슬라이드
- `public/media/`: 시연 영상(`.mp4`) 및 정지 이미지(`.webp`)
