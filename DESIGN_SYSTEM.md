# 오은진 프론트엔드 개발자 포트폴리오 — 디자인 시스템 & 아키텍처 문서

**"기획자처럼 고민하고, 개발자의 기술로 구현합니다." (From Planning to Product)**

채용 담당자와 기술 면접관이 첫 5초 안에 지원자의 정체성·강점을 파악하고, 30초 안에 주요 경험과 프로젝트를 탐색·검증할 수 있도록 전면 리디자인된 포트폴리오 기준 문서입니다.

---

## 1. 디자인 컨셉 & 원칙
- **키워드**: Clear · Professional · Thoughtful · Interactive · Personal
- **방향성**: 잘 편집된 디지털 매거진의 정보 전달력 + 현대적인 프로덕트 웹사이트의 인터랙션
- **제거된 레거시**: 기존 유채꽃 비주얼·인용문·`PixelFull13`·커스텀 커서·꽃잎/빛 번짐/하단 더미·강제 스크롤(`ChapterScrollManager`, `Lenis`)·독립 영상 릴·Shields.io 배지 나열 전면 제거

---

## 2. 디자인 시스템 (`src/styles/tokens.css`, `src/app/globals.css`)

### 2.1 Color System
| 토큰 | 값 | 용도 |
|---|---|---|
| `--bg-base` | `#FAFBFB` | 페이지 기본 배경 |
| `--surface` | `#FFFFFF` | 주요 카드·표면 |
| `--surface-secondary` | `#F1F4F4` | 보조 표면 (Core Stack / Experienced Skills) |
| `--text-primary` | `#171C1C` | 제목 및 강조 본문 |
| `--text-secondary` | `#505B5B` | 일반 본문 및 설명 |
| `--text-muted` | `#667373` | 메타 정보·보조 라벨 |
| `--border` | `#E2E7E7` | 얇은 구분선 및 테두리 |
| `--accent` | `#006B61` | Deep Teal 포인트 (CTA, 활성 탭, 핵심 강조 — 5~10% 이내) |
| `--accent-hover` | `#00554D` | 포인트 호버 |
| `--accent-light` | `#E4F3F0` | 포인트 연한 배경 |
| `--dark` | `#101515` | 영상 히어로·연락처 카드·다크 푸터 |

### 2.2 Typography & Service Brand Themes
- **기본 서체**: `Pretendard Variable` (한글 `word-break: keep-all`, 본문 행간 `1.72`, 제목 자간 `-0.03em`)
- **영문/숫자**: `Inter` / `ui-monospace` (`tabular-nums`)
- **프로젝트별 전용 브랜드 컬러 & 지연 로딩 서체 (`src/lib/serviceFonts.ts`)**:
  - BTMS (`#20356E`, `KoPub World Dotum`), MOABA (`#5E35F0`, `Fredoka`), NOOK (`#0E1430`, `SUIT`), TAMINGO! (`#22C7A9`, `Paperlogy`), 빵범대 (`#C68B59`, `NanumSquareNeo`), XRPedia (`#465AF2`, `Pretendard`)

### 2.3 Layout & Motion
- 최대 너비 `1200px` (Case Study 본문 `920px`), Desktop 12열 비대칭 그리드, Gap `24px`, Section Gap `80~120px`
- 기본 이징 `cubic-bezier(0.22, 1, 0.36, 1)`, Hover `200ms`, UI `300ms`, Reveal `450ms`, 프로젝트 전환 `700ms`

---

## 3. 정보 구조 (Information Architecture)

### Main Page (`/`)
1. **Header (`SiteHeader`)**: 68px 고정형, 스크롤 시 반투명 화이트 전환, 활성 섹션 표시, 모바일 드로어 메뉴
2. **Landing & About (`LandingSection` + `ProfileOverview` + `KeyExperience`)**: 12열 비대칭 Bento(좌 7열 슬로건·소개·CTA / 우 5열 프로필·경력요약·주력기술·즉시 연락처) + 하단 전체 폭 핵심 경험 3건(BTMS·MOABA·TAMINGO!)
3. **Projects (`ProjectsSection` + `ProjectFilter` + `ProjectCard`)**: 대표 6 + 사이드 8 총 14개 통합 탐색, 구분+역할+기술 조합 필터, Desktop 3열/Tablet 2열/Mobile 1열, 호버 시 단일 무음 영상 미리보기
4. **Experience & Education (`ExperienceSection`)**: 경력과 학력 분리, 펼쳐보기, 관련 프로젝트 상세 연결
5. **Skills (`SkillsSection`)**: Core vs Experienced 위계 분리, 통일된 SVG 아이콘+텍스트, 클릭 시 `#projects` 해당 기술 필터링
6. **Awards, Certifications & Activities (`ActivitiesSection`)**: 수상내역·자격증·대외활동 리스트 및 수상 프로젝트 연결
7. **Contact & Footer (`ContactSection`)**: Charcoal `#101515` 다크 앵커 푸터, 이메일 보내기·복사, 외부 채널, Back to Top

### Project Detail Page (`/projects/[slug]`)
1. **Shared Element Transition (`ProjectTransitionProvider`)**: 선택한 썸네일이 현재 좌표에서 전체 화면으로 확장(GSAP)되며 `/projects/[slug]`로 매끄럽게 전환, 복귀 시 필터·스크롤 위치 복원
2. **Fullscreen Project Video (`ProjectVideoHero`)**: `100svh`/`100dvh`, 전면 60% 오버레이 제거(상하 텍스트 영역만 최소 그라데이션), 재생·음소거·전체화면 컨트롤, NOOK 세로 모바일 프레임 보존, BTMS 2화면 전환, 스크롤 시 짧은 축소 전환(GSAP ScrollTrigger)
3. **Case Study (`ProjectOverview` + `ProjectCaseStudy` + `ProjectNavigation`)**: Overview → Background → My Contribution → Problem Solving(Problem/Analysis/Solution/Result) → 추가 기능 화면 갤러리 → Results & Takeaways → 이전/다음 프로젝트 카드 및 목록 복귀
