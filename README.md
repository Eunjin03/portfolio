# Eunjin Portfolio

은진의 프론트엔드 개발 및 제품 기획 포트폴리오입니다.
React + TypeScript + Vite로 구성했습니다.

## 시작하기

Node.js 20.19+ 또는 22.12+ 권장.

```bash
npm ci
npm run dev
```

프로덕션 빌드 및 미리보기:

```bash
npm run build
npm run preview
```

## 프로젝트 구조

- `src/projects.ts`: 프로젝트 설명, 역할, 기술, 시연 미디어 설정
- `src/main.tsx`: 히어로, 프로젝트 필터·상세 갤러리, 소개, 연락처
- `src/styles.css`: 반응형 레이아웃, 다크 테마, 스크롤 및 포인터 인터랙션
- `public/media/`: 실제 제공된 시연 영상과 스크린샷의 웹용 미디어

영상은 지연 로딩하며 공개용으로 선별·최적화한 버전입니다. 원본 첨부파일을 저장소에 포함하지 않습니다.
BTMS 등 업무용 시스템은 공개 가능한 화면과 설명만 포함합니다.

## GitHub 작업 흐름

변경할 때마다 `npm run build`로 검사하고 의미 있는 단위로 커밋한 뒤 `Eunjin03/portfolio`에 Push합니다.
기존 변경사항을 덮어쓰거나 강제 Push하지 않습니다.

이 저장소는 소스 코드이며, 실제 배포는 별도 설정이 필요합니다.
