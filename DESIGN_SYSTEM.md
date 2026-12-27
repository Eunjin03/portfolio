# 오은진 포트폴리오 — 2차 에디토리얼 디자인 시스템 문서

**"기획자처럼 고민하고, 개발자의 기술로 구현합니다."**

Editorial · Minimal · Refined · Typography-driven · Content-first · Flat UI 원칙으로 정제된 오은진(Eunjin Oh) 포트폴리오의 디자인 기준 문서입니다.

---

## 1. 절대 준수 규칙
- **타이포그래피 최소 크기**: 모든 한글 텍스트(메뉴, 버튼, 날짜, 역할, 기술명, 상세 메타, 토스트 포함) **최소 `15px`**, 일반 한글 본문 **데스크톱·모바일 모두 `16px` 이상**.
- **그림자 전면 금지**: `box-shadow`, `text-shadow`, `filter: drop-shadow`를 기본·호버·포커스·토스트·헤더·상세 페이지 전 구간에서 미사용 (키보드 접근성은 `outline` 유지).
- **단일 섹션 제목**: 영문 소타이틀 + 한글 제목 + 설명 반복 구조 전면 제거 (`프로젝트`, `경력 및 학력`, `기술`, `수상 및 활동`).
- **플랫 & 노-클러터**: Bento Grid, 검은 연락처 박스, Key Experience 3열 카드, 장식용 아이콘·이모지·컬러 점·알약 배지·반복 Reveal 제거.

---

## 2. 디자인 토큰 (`src/styles/tokens.css`)

### Color System
| 토큰 | 값 | 용도 |
|---|---|---|
| `--bg-base` | `#FFFFFF` | 전체 기본 화이트 배경 |
| `--surface-subtle` | `#F6F7F7` | 썸네일 기본 표면 |
| `--text-primary` | `#191B1B` | 제목, 슬로건(단일 차콜), 활성 항목 |
| `--text-secondary` | `#454B4B` | 본문, 설명 |
| `--text-muted` | `#626969` | 날짜, 메타, 비활성 탭 |
| `--border` | `#E5E8E8` | 얇은 구분선, 입력·썸네일 경계 |
| `--accent` | `#006B61` | 링크 호버·활성 필터·포커스 등 기능적 강조 |

### Typography Scale (`Pretendard Variable`)
| 토큰 | 크기 (Desktop / Mobile) | 굵기 | 행간 | 용도 |
|---|---|---|---|---|
| `--text-display` | `48px` / `32px` (`clamp`) | `700` | `1.3` | 메인 슬로건 |
| `--text-h1` | `32px` / `26px` (`clamp`) | `700` | `1.35` | 섹션 제목 |
| `--text-h2` | `24px` / `22px` (`clamp`) | `600` | `1.4` | 프로젝트명, 문제 해결 제목 |
| `--text-h3` | `20px` / `18px` (`clamp`) | `600` | `1.45` | 하위 제목, 회사명, 사이드 프로젝트명 |
| `--text-body-lg` | `18px` / `17px` (`clamp`) | `400` | `1.7` | 메인 소개, 프로젝트 개요 리드 |
| `--text-body` | `16px` / `16px` | `400` | `1.7` | 본문, 프로젝트 설명, 리스트 |
| `--text-label` | `15px` / `15px` | `500` | `1.5` | 메뉴, 필터, 버튼, 날짜, 역할, 메타 |

---

## 3. 정보 구조 및 섹션 구성

### Main Page (`/`)
1. **Header (`SiteHeader`)**: 68px 플랫 화이트, 그림자·블러 없음, `소개 · 프로젝트 · 경력 · 기술 · 활동 · 연락처` (`15px`).
2. **Landing (`LandingSection`)**: 타이포그래피 중심 간결한 자기소개(실제 프로필 사진 제공 시 65:35 2열 4:5 자동 지원), 정렬된 텍스트 링크(`ibsuny3214@naver.com` 복사 / GitHub / Velog / Notion). `1440×900` 첫 화면에서 바로 아래 `프로젝트` 섹션과 첫 행 썸네일 노출.
3. **Projects (`ProjectsSection` + `ProjectFilter` + `ProjectCard`)**:
   - 좌측 구분 탭(`전체`, `대표 프로젝트`, `사이드 프로젝트`) + 우측 `역할별 보기` 드롭다운, URL 쿼리 + `sessionStorage` 상태·스크롤 복원.
   - 대표 프로젝트 6개: 3열/2열/1열 플랫 그리드, 핵심 영역 중심 썸네일 프레이밍, 호버 시 단일 무음 영상 미리보기, 클릭 시 **Shared Element Transition**.
   - 사이드 프로젝트 8개: 가상 썸네일 없이 간결한 에디토리얼 리스트(`프로젝트명 · 한 줄 설명 · 역할 · 문서 링크`).
4. **Experience & Education (`ExperienceSection`)**: `(주)비티엠써비스` 1개 회사 단위 그룹화(시스템사업부 정규직 → 시스템사업부 인턴 → 경영지원부 인턴) + 학력(광운대학교 + 졸업작품 MOABA 링크).
5. **Skills (`SkillsSection`)**: 박스·아이콘 없는 타이포그래피 리스트, 실제 프로젝트가 존재하는 기술만 필터 버튼으로 동작.
6. **Awards & Activities (`ActivitiesSection`)**: 수상내역·자격증·대외활동(`UMC 7~10기` 단일 그룹 + 개별 4개 활동), 실제 프로젝트명 직접 링크.
7. **Contact & Footer (`ContactSection`)**: 화이트 배경, 한 줄 마무리 문구, 이메일·복사·외부 채널·저작권·맨 위로.

### Project Detail Page (`/projects/[slug]`)
- **Shared Element Transition (`ProjectTransitionProvider`)** → **Fullscreen Project Video (`ProjectVideoHero`, `100svh`/`100dvh`)** → **GSAP ScrollTrigger 스크롤 축소** → **개요 · 배경 · 담당 역할 · 문제 해결 · 주요 기능 · 성과 및 회고 · 이전/다음 프로젝트 탐색**.
