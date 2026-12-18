import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { projects, type Project, type Media } from './projects';
import './styles.css';

const mediaUrl = (file: string) => import.meta.env.BASE_URL + 'media/' + file;
const filters = ['All', 'Development', 'Product', 'Work'] as const;
type Filter = typeof filters[number];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>;
}

function Demo({ media, controls = false }: { media: Media; controls?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = videoRef.current;
    if (!node || controls) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {rootMargin:'100px',threshold:0.1});
    observer.observe(node);
    return () => observer.disconnect();
  }, [controls]);
  useEffect(() => {
    const node = videoRef.current;
    if (!node || controls) return;
    if (visible) node.play().catch(() => {});
    else node.pause();
  }, [visible, controls]);
  return media.video
    ? <video ref={videoRef} aria-label={media.title} muted playsInline loop={!controls} controls={controls}
        poster={mediaUrl(media.poster)} preload={controls ? 'metadata' : visible ? 'metadata' : 'none'}
        src={controls || visible ? mediaUrl(media.video) : undefined}/>
    : <img src={mediaUrl(media.poster)} alt={media.title} loading="lazy" />;
}

function Hero() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!section.current) return;
      const rect = section.current.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)));
      setProgress(p);
      const v = video.current;
      if (v && Number.isFinite(v.duration) && Math.abs(v.currentTime - p*v.duration) > .08) {
        v.currentTime = p * Math.max(0, v.duration - 0.15);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule);
    video.current?.addEventListener('loadedmetadata', schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      video.current?.removeEventListener('loadedmetadata', schedule);
    };
  }, []);
  return <section className="hero" ref={section} id="top">
    <div className="hero-sticky">
      <div className="hero-layout container">
        <div className="hero-copy">
          <p className="eyebrow"><span className="signal"/> FRONTEND DEVELOPER & PRODUCT THINKER</p>
          <h1>Build with<br/>purpose<span className="lime">.</span></h1>
          <p className="hero-ko">기술로 사용자의 경험을 설계하는<br/>프론트엔드 개발자, 은진입니다.</p>
          <a className="primary-button" href="#projects">프로젝트 보기 <Arrow diagonal/></a>
        </div>
        <div className="hero-visual" style={{transform: `translateY(${progress * -26}px) scale(${1 + progress * .045})`}}>
          <div className="hero-frame">
            <div className="frame-top"><span className="frame-dot"/><span className="frame-dot"/><span className="frame-dot"/><span className="frame-name">MOABA — Live meeting</span></div>
            <video ref={video} src={mediaUrl('moaba-map.mp4')} poster={mediaUrl('moaba-map.webp')} preload="metadata" muted playsInline aria-label="MOABA 실시간 회의 마인드맵 시연"/>
          </div>
          <div className="visual-caption"><span>실제 구현 화면</span><span>MOABA · WebSocket</span></div>
          <div className="hero-progress" aria-hidden="true"><span style={{width: `${progress * 100}%`}}/></div>
        </div>
      </div>
      <a className="scroll-hint" href="#projects"><span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span></a>
    </div>
  </section>;
}

function ProjectCard({project, onOpen}: {project: Project; onOpen: () => void}) {
  const media = project.media[0];
  return <article className="project-card reveal">
    <button className="project-link" onClick={onOpen} aria-label={project.title+' 프로젝트 상세 보기'}>
      <div className={'project-media'+(media?.portrait?' portrait':'')+(!media?' no-media':'')} style={{'--accent':project.accent} as React.CSSProperties}>
        {media ? <Demo media={media}/> : <div className="typographic-cover"><span>{project.category}</span><strong>{project.title}<span>.</span></strong><span>{project.role}</span></div>}
        <span className="open-project"><Arrow diagonal/></span>
      </div>
      <div className="project-meta">
        <div><p className="project-kicker">{project.role}</p><h3>{project.title}</h3><p className="project-subtitle">{project.subtitle}</p></div>
        <span className="project-action"><Arrow diagonal/></span>
      </div>
    </button>
  </article>;
}

function ProjectDialog({ project, onClose }: {project: Project | null; onClose: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mediaIndex,setMediaIndex] = useState(0);
  useEffect(() => {
    const dialog=ref.current;
    if (!dialog) return;
    if(project){
      setMediaIndex(0);
      if(!dialog.open) dialog.showModal();
      dialog.scrollTop=0;
      const old=document.body.style.overflow;
      document.body.style.overflow='hidden';
      return () => {document.body.style.overflow=old; if(dialog.open) dialog.close();};
    }
  }, [project]);
  if (!project) return <dialog ref={ref} />;
  const active=project.media[mediaIndex] ?? project.media[0];
  return <dialog ref={ref} className="project-dialog" onCancel={e => {e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}} aria-labelledby="detail-title">
    <div className="detail-shell">
      <div className="detail-toolbar"><span>PROJECT DETAILS</span><button type="button" className="close-button" onClick={onClose} autoFocus aria-label="상세 닫기">×</button></div>
      <div className="detail-body">
        <p className="eyebrow">{project.category} / {project.role}</p>
        <h2 id="detail-title">{project.title}<span className="lime">.</span></h2>
        <p className="detail-subtitle">{project.subtitle}</p>
        <p className="detail-description">{project.description}</p>
        <dl className="detail-facts">
          {project.period&&<div><dt>기간</dt><dd>{project.period}</dd></div>}
          {project.team&&<div><dt>팀 구성</dt><dd>{project.team}</dd></div>}
          <div><dt>담당 역할</dt><dd>{project.role}</dd></div>
          <div><dt>결과</dt><dd>{project.result}</dd></div>
        </dl>
        {active&&<section className="detail-gallery" aria-label="프로젝트 시연">
          <div className={'detail-media'+(active.portrait?' portrait':'')}><Demo key={active.poster} media={active} controls/></div>
          <div className="gallery-tabs" role="group" aria-label="시연 화면 선택">
            {project.media.map((item,i)=><button key={item.poster} onClick={()=>setMediaIndex(i)} aria-pressed={mediaIndex===i}>{item.title}</button>)}
          </div>
        </section>}
        <section className="detail-section"><h3>What I built</h3>
          {project.contributions.map(item=><div className="contribution" key={item.title}><h4>{item.title}</h4><p>{item.body}</p></div>)}
        </section>
        <section className="detail-section"><h3>Tech & tools</h3><p className="tech-string">{project.stack.join(' / ')}</p></section>
        {project.link && <a className="text-link" href={project.link} target="_blank" rel="noreferrer">자세히 보기 <Arrow diagonal/></a>}
      </div>
    </div>
  </dialog>;
}

const skillGroups = [
  {name:'Frontend & Mobile',list:['React','JavaScript','TypeScript','HTML / CSS','Tailwind CSS','SASS','C# / .NET','Flutter']},
  {name:'Backend & Database',list:['Python','Node.js','MySQL','SQLite']},
  {name:'Infrastructure & Fundamentals',list:['Linux','C / C++']},
  {name:'Collaboration & Design',list:['GitHub','Figma','Notion']},
];

function App() {
  const [filter,setFilter]=useState<Filter>('All');
  const [selected,setSelected]=useState<Project|null>(null);
  const root=useRef<HTMLDivElement>(null);
  const primaryTrigger=useRef<HTMLElement|null>(null);
  useEffect(() => {
    const el=root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove=(e:PointerEvent)=>{el.style.setProperty('--mx', e.clientX+'px');el.style.setProperty('--my',e.clientY+'px');};
    window.addEventListener('pointermove',onMove,{passive:true});
    return ()=>window.removeEventListener('pointermove',onMove);
  },[]);
  useEffect(()=>{
    const items=document.querySelectorAll<HTMLElement>('.reveal');
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}
    }),{threshold:.08});
    items.forEach(item=>observer.observe(item));
    return()=>observer.disconnect();
  },[filter]);
  const openProject=(p:Project)=>{
    primaryTrigger.current=document.activeElement as HTMLElement;
    setSelected(p);
  };
  const closeProject=()=>{
    setSelected(null);
    requestAnimationFrame(()=>primaryTrigger.current?.focus());
  };
  return <div className="site" ref={root}>
    <div className="ambient" aria-hidden="true"/>
    <header className="nav">
      <div className="nav-inner container">
        <a className="wordmark" href="#top">eunjin<span>.</span></a>
        <nav aria-label="주 내비게이션"><a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
        <a className="github-nav" href="https://github.com/Eunjin03" target="_blank" rel="noreferrer">GitHub <Arrow diagonal/></a>
      </div>
    </header>
    <main>
      <Hero/>
      <section className="section projects-section container" id="projects">
        <div className="section-head reveal"><div><p className="eyebrow">SELECTED WORK</p><h2>Projects<span className="lime">.</span></h2><p>기획부터 구현, 협업과 배포까지.</p></div>
          <div className="filters" role="group" aria-label="프로젝트 필터">{filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        </div>
        <div className="project-grid">
          {projects.filter(p=>filter==='All'||p.category===filter).map(p=><ProjectCard key={p.id} project={p} onOpen={()=>openProject(p)}/>)}
        </div>
      </section>
      <section className="section about-section container" id="about">
        <div className="section-head reveal"><div><p className="eyebrow">ABOUT ME</p><h2>Beyond code<span className="lime">.</span></h2></div></div>
        <div className="about-grid reveal">
          <div className="about-statement"><h3>사용자의 문제를<br/>기술로 풀어갑니다.</h3>
            <p>프론트엔드 개발과 제품 기획 경험을 바탕으로, 기능 구현뿐 아니라 서비스가 사용되는 맥락과 팀의 협업 방식까지 고민합니다.</p>
            <p>디자인 시스템, 서버 상태 관리, 실시간 인터랙션부터 행사 현장의 프로덕트 운영까지 다양한 형태의 프로젝트를 경험했습니다.</p>
          </div>
          <div className="experience-list">
            <div><div><h4>Frontend Development</h4><p>팀 프로젝트 · UI 구현 · 공통 개발 환경</p></div></div>
            <div><div><h4>Product Planning</h4><p>서비스 아이디어 · 정책 · 디자인 협업 · QA</p></div></div>
            <div><div><h4>Hackathon & Delivery</h4><p>해커톤 수상 · 데모데이 · 배포 경험</p></div></div>
          </div>
        </div>
        <div className="skills reveal">
          <div className="skills-heading"><h3>Tools I’ve worked with</h3><p>프로젝트 및 학습을 통해 사용한 기술과 도구</p></div>
          <div className="skills-grid">{skillGroups.map(g=><div key={g.name}><h4>{g.name}</h4><p>{g.list.join(' · ')}</p></div>)}</div>
        </div>
      </section>
      <footer className="footer section" id="contact"><div className="container reveal">
        <p className="eyebrow">CONTACT</p><h2>Let’s build<br/>something<span className="lime">.</span></h2>
        <p>새로운 문제를 함께 해결하고, 더 나은 경험을 만들어가고 싶습니다.</p>
        <a className="primary-button" href="https://github.com/Eunjin03" target="_blank" rel="noreferrer">GitHub <Arrow diagonal/></a>
        <div className="footer-bottom"><a className="wordmark" href="#top">eunjin<span>.</span></a><span>© 2026 Eunjin</span><a href="#top">Back to top ↑</a></div>
      </div></footer>
    </main>
    <ProjectDialog project={selected} onClose={closeProject}/>
  </div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
