export type Media = {
  title: string;
  poster: string;
  video?: string;
  portrait?: boolean;
};
export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: 'Development' | 'Product' | 'Work';
  role: string;
  period?: string;
  team?: string;
  result: string;
  description: string;
  stack: string[];
  contributions: { title: string; body: string }[];
  media: Media[];
  accent: string;
  link?: string;
};
const demo = (stem: string, title: string, portrait = false): Media => ({
  title, poster: stem + '.webp', video: stem + '.mp4', portrait,
});
const shot = (stem: string, title: string): Media => ({title, poster: stem + '.webp'});

export const projects: Project[] = [
  {
    id: 'moaba', title: 'MOABA', subtitle: '회의를 기록하고, 생각을 연결하다.',
    category: 'Development', role: 'Frontend Developer', period: '2025.01 — 2025.11',
    team: 'FE 2 · BE 2', result: '졸업작품 · 서비스 배포',
    description: '회의 중의 발화를 텍스트로 변환하고, 요약과 키워드를 마인드맵으로 연결하는 협업 서비스.',
    stack: ['React', 'Vite', 'Web Speech API', 'WebSocket'],
    contributions: [
      {title:'실시간 회의 기록',body:'음성 인식과 녹음 기능을 분리하고, 발화 단위로 텍스트를 서버에 전달하는 흐름을 구현함.'},
      {title:'마인드맵 및 회의 화면',body:'회의 데이터와 스크립트 상태를 회의 페이지에서 관리하여 마인드맵과 사이드바의 정보를 동기화함.'},
      {title:'협업 진입 및 서비스 구조',body:'계정·초대 수락 흐름과 공통 코드 구조를 구성하고 서비스 배포를 진행함.'},
    ],
    media: [demo('moaba-map','회의 마인드맵'),demo('moaba-invite','회의 초대')],
    accent:'#b5f2cf',
  },
  {
    id:'nook', title:'NOOK', subtitle:'독서에 몰입하는 나만의 공간.',
    category:'Development',role:'Frontend Developer',period:'2026.01 — 2026.11',team:'FE 4 · BE 2',
    result:'개발 및 QA',description:'도서를 선택하고 독서 기록을 쌓으며 자신의 독서 경험을 돌아볼 수 있는 서비스.',
    stack:['React','TypeScript','Vite','TanStack Query'],
    contributions:[
      {title:'디자인 시스템 및 개발 구조',body:'공통 UI의 코드 기반을 구축하고 개발 가이드를 제작하여 팀의 구현 일관성을 높임.'},
      {title:'서버 상태 및 API 협업',body:'TanStack Query 초기 환경을 설정하고 백엔드 개발자와 API 명세 및 응답 형식을 협의함.'},
      {title:'독서 경험 구현',body:'도서 상세와 서재, 독서 히스토리 및 기록 기능을 구현하고 QA에 참여함.'},
    ],
    media:[demo('nook-reading','도서 선택과 독서 기록',true)],accent:'#8bf5dd',
  },
  {
    id:'xrpedia',title:'XRPedia',subtitle:'Web3로 연결하는 자료 공유.',
    category:'Development',role:'Frontend Developer',period:'2025.03.22 — 03.23',team:'FE 3 · BE 3',
    result:'XRPL KOREA 해커톤 수상 · 배포',
    description:'블록체인의 결제 방식을 활용해 자료를 공유하고, 활동에 따라 포인트와 NFT를 제공하는 플랫폼.',
    stack:['React','TypeScript','Vite','styled-components','MSW'],
    contributions:[
      {title:'자료 공유 플로우',body:'검색·자료 등록과 파일 업로드를 구현하고 API 요청을 연결함.'},
      {title:'개발 환경 및 결제 연동',body:'공통 개발 환경과 인증 흐름을 구성하고 지갑 연동 API 및 자료 결제 화면 구현에 참여함.'},
    ],
    media:[demo('xrpedia-upload','자료 등록 및 업로드')],accent:'#a6a6ff',
  },
  {
    id:'bread',title:'빵범대',subtitle:'빵을 찾아 떠나는 즐거운 탐험.',
    category:'Development',role:'Frontend Developer · UI/UX Design',period:'2026.06 — 2026.09',team:'FE 2 · BE 3',
    result:'공모전 제출 · 서비스 배포',
    description:'빵집을 탐색하고 방문 경험을 수집하며 즐기는 모바일·데스크톱 서비스.',
    stack:['React','TypeScript','Figma'],
    contributions:[
      {title:'전체 UI/UX 디자인',body:'Figma에서 와이어프레임부터 최종 화면까지 구성하고 전체 시각 언어와 디자인 시스템을 제작함.'},
      {title:'반응형 개발',body:'모바일·데스크톱 공통 레이아웃, 네비게이션 및 화면 전환을 구현함.'},
      {title:'핵심 화면 및 API',body:'메인·컬렉션·내 리뷰 등의 기능을 개발하고 서버 데이터 연동을 진행함.'},
    ],
    media:[demo('bread-desktop','데스크톱 서비스'),demo('bread-map','모바일 지도',true),demo('bread-draw','모바일 뽑기',true),demo('bread-mobile','모바일 메인',true)],accent:'#efc194',
  },
  {
    id:'btms',title:'BTMS',subtitle:'인사관리 업무를 위한 관리 시스템.',
    category:'Work',role:'Developer',result:'업무용 프로그램',
    description:'사업소 및 인사 관련 업무를 관리하는 프로그램. 공개 가능한 화면과 기능 범위만 소개함.',
    stack:['Web application'],
    contributions:[
      {title:'인사관리 업무 화면',body:'사업소 관리와 실행예산서 업로드 등 업무 흐름을 지원하는 화면을 제공함.'},
      {title:'공개 범위',body:'실제 업무 시스템의 상세 데이터와 내부 구현 정보는 공개하지 않으며, 첨부된 비식별 화면만 사용함.'},
    ],
    media:[shot('btms-management','사업소 관리'),shot('btms-login','로그인 화면')],accent:'#b2c8ff',
  },
  {
    id:'tamingo',title:'TAMINGO!',subtitle:'나에게 맞춰지는 AI 개인 비서.',
    category:'Product',role:'Product Manager',team:'PM 1 · Design 1 · iOS 4 · BE 5',
    result:'PM DAY 기획 우수상 · DEMO DAY 시연',
    description:'사용자 설정과 개인화 학습을 바탕으로 일정 정리와 안내를 지원하는 AI 비서 앱.',
    stack:['Product Planning','Figma','Notion','QA'],
    contributions:[
      {title:'기획 및 팀 구성',body:'서비스 아이디어를 제안하고 기획 발표를 통해 개발자 모집·선발 및 팀 구성을 진행함.'},
      {title:'제품 정의와 데모',body:'프로토타입, 정책, Q&A 및 QA 흐름을 관리하고 DEMO DAY 시연을 진행함.'},
    ],
    media:[],accent:'#cae89a',
  },
  {
    id:'snap',title:'TAMINGO! SNAP',subtitle:'현장에서 남기는 한 장의 기억.',
    category:'Product',role:'Planning · Development',team:'개발 1 · 디자인 협업 1',
    result:'현장 약 60명 이용 · 후속 제작 요청 1건',
    description:'부스에서 촬영한 사진을 폴라로이드 형태로 합성하고 결과를 공유하는 이벤트 웹 서비스.',
    stack:['React','TypeScript','Vite','Canvas','Supabase'],
    contributions:[
      {title:'기획 및 개발',body:'이벤트 사용 흐름을 기획하고 촬영부터 프레임 합성, 결과 공유까지 구현함.'},
      {title:'현장 운영',body:'행사에서 시연·사용되었으며 후속 커스텀 제작 요청을 받음.'},
    ],
    media:[],accent:'#efc2d4',
  },
  {
    id:'in2the',title:'In2the',subtitle:'제한된 시간 안에서 함께 만든 결과.',
    category:'Development',role:'Frontend Developer',team:'PM 1 · Design 1 · FE 3 · BE 3',
    result:'무박 2일 해커톤 우수상 · 최종 발표',
    description:'약 19시간의 개발 시간 동안 팀원들과 협업하여 서비스 구현, 최종 발표 및 배포를 경험한 해커톤 프로젝트.',
    stack:['React','Vite'],
    contributions:[{title:'프론트엔드 팀 개발',body:'팀의 개발 환경에서 역할을 분담하여 프론트엔드 구현에 참여하고 최종 발표 및 배포를 함께 진행함.'}],
    media:[],accent:'#b8c6fa',
  },
  {
    id:'bulk',title:'BULK',subtitle:'일상의 식단과 영양을 관리하다.',
    category:'Development',role:'Frontend Developer',period:'2025.01.06 — 02.21',team:'FE 5 · BE 5',
    result:'UMC 데모데이 발표 · 서비스 배포',
    description:'식단 추천 및 상세 조회와 영양 기록을 제공하는 팀 프로젝트.',
    stack:['React','TypeScript','Tailwind CSS','TanStack Query','MSW'],
    contributions:[{title:'식단 및 영양 화면',body:'식단 추천·상세·조회와 영양 레포트 UI 개발에 참여함.'},{title:'팀 협업과 연동',body:'공통 컴포넌트 및 API 연동을 진행하고 데모데이 발표까지 완료함.'}],
    media:[],accent:'#d9eca4',
  },
];
