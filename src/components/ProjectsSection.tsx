"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { FeaturedProject, SideProject } from "@/lib/content";
import { loadServiceFont } from "@/lib/serviceFonts";
import {
  SELECT_PROJECT_EVENT,
  type SelectProjectDetail,
} from "@/lib/projectNavigation";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { Reveal } from "./Reveal";

interface ProjectsSectionProps {
  featured: FeaturedProject[];
  side: SideProject[];
}

export function ProjectsSection({ featured, side }: ProjectsSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasInteractedRef = useRef(false);

  // 기본값: BTMS 사내 인사관리 시스템 (index 0)
  const [activeId, setActiveId] = useState<string>(featured[0]?.id ?? "btms");
  const [sectionInView, setSectionInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeProject = featured.find((p) => p.id === activeId) ?? featured[0];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 외부(히어로 버튼 / 소개 링크)에서 특정 대표 프로젝트로 이동 요청 시 탭 선택 + 스크롤 이동
  useEffect(() => {
    const onSelectEvent = (ev: Event) => {
      const custom = ev as CustomEvent<SelectProjectDetail>;
      const targetId = custom.detail?.projectId;
      if (!targetId) return;

      const target = featured.find((p) => p.id === targetId);
      if (target) {
        hasInteractedRef.current = true;
        loadServiceFont(target.theme.fontKey);
        setActiveId(target.id);
      }

      scrollTo("#featured-projects", { duration: 0.9, lockAutoScroll: true });
    };

    window.addEventListener(SELECT_PROJECT_EVENT, onSelectEvent);
    return () =>
      window.removeEventListener(SELECT_PROJECT_EVENT, onSelectEvent);
  }, [featured, scrollTo]);

  // Lazy-load project fonts & control detail video play/pause when section enters/leaves viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    let fontsLoaded = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSectionInView(entry.isIntersecting);
        if (entry.isIntersecting && !fontsLoaded) {
          fontsLoaded = true;
          featured.forEach((p) => loadServiceFont(p.theme.fontKey));
          side.forEach((p) => {
            if (p.fontKey) loadServiceFont(p.fontKey);
          });
        }
      },
      { rootMargin: "220px 0px", threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [featured, side]);

  // Play detail video only when section is visible
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeProject?.video || reducedMotion) return;

    if (sectionInView) {
      video.play().catch(() => {
        // Ignore browser autoplay interruption
      });
    } else {
      video.pause();
    }
  }, [sectionInView, activeProject?.id, activeProject?.video, reducedMotion]);

  // 탭 전환 시 요소가 아래로 내려오며 부드럽게 확장되는 인터랙션
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !hasInteractedRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const tween = gsap.fromTo(
      panel,
      {
        clipPath: "inset(0% 0% 100% 0%)",
        y: -16,
        opacity: 0.25,
      },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        y: 0,
        opacity: 1,
        duration: 0.48,
        ease: "power3.out",
        clearProps: "clipPath,transform",
      },
    );

    return () => {
      tween.kill();
    };
  }, [activeId]);

  const handleSelectProject = (id: string) => {
    if (id === activeId) return;
    hasInteractedRef.current = true;
    const target = featured.find((p) => p.id === id);
    if (target) loadServiceFont(target.theme.fontKey);
    setActiveId(id);
  };

  return (
    <section
      id="featured-projects"
      ref={sectionRef}
      className="content-section"
      aria-labelledby="featured-projects-heading"
    >
      <div className="section-container">
        <Reveal>
          <h2 id="featured-projects-heading" className="section-heading">
            대표 프로젝트
          </h2>

          {/* 가로 일렬 썸네일 탭 인디케이터 (NOOK 제외 사진 꽉 채움) */}
          <div
            className="project-tabs"
            role="tablist"
            aria-label="대표 프로젝트 선택"
          >
            {featured.map((project) => {
              const isSelected = project.id === activeProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  id={`project-tab-${project.id}`}
                  aria-selected={isSelected}
                  aria-controls={`project-panel-${project.id}`}
                  className={`project-tab${isSelected ? " project-tab--active" : ""}`}
                  onClick={() => handleSelectProject(project.id)}
                >
                  <span
                    className={`project-tab__thumb${
                      project.portrait ? " project-tab__thumb--portrait" : ""
                    }${project.trimLetterbox ? " project-tab__thumb--trim" : ""}`}
                  >
                    <img
                      src={project.thumbnail}
                      alt={`${project.title} 대표 이미지`}
                      loading="lazy"
                    />
                  </span>
                  <span
                    className="project-tab__label"
                    style={{ fontFamily: project.theme.fontFamily }}
                  >
                    {project.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 선택된 프로젝트 상세 뷰 (실제 영상 재생 + 노션·운영 서비스 링크) */}
          {activeProject && (
            <div
              key={activeProject.id}
              ref={panelRef}
              id={`project-panel-${activeProject.id}`}
              role="tabpanel"
              aria-labelledby={`project-tab-${activeProject.id}`}
              className="project-detail"
            >
              <div className="project-detail__top">
                <div className="project-detail__header">
                  <h3
                    className="project-detail__title"
                    style={{ fontFamily: activeProject.theme.fontFamily }}
                  >
                    {activeProject.title}
                  </h3>
                  <p className="project-detail__summary">
                    {activeProject.description}
                  </p>

                  <p className="project-detail__meta">
                    <span>{activeProject.period}</span>
                    <span className="meta-sep" aria-hidden="true">
                      |
                    </span>
                    <span>{activeProject.team}</span>
                    <span className="meta-sep" aria-hidden="true">
                      |
                    </span>
                    <span>{activeProject.role}</span>
                  </p>
                </div>

                <div
                  className={`project-detail__media${
                    activeProject.portrait
                      ? " project-detail__media--portrait"
                      : ""
                  }${activeProject.trimLetterbox ? " project-detail__media--trim" : ""}`}
                >
                  {activeProject.video && !reducedMotion ? (
                    <video
                      key={activeProject.video}
                      ref={videoRef}
                      src={sectionInView ? activeProject.video : undefined}
                      poster={activeProject.thumbnail}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                      aria-label={`${activeProject.title} 시연 영상`}
                    />
                  ) : (
                    <img
                      src={activeProject.thumbnail}
                      alt={`${activeProject.title} 화면`}
                      loading="lazy"
                    />
                  )}
                </div>
              </div>

              <div className="project-detail__prose">
                <p className="project-detail__overview">
                  {activeProject.overview}
                </p>

                <ul className="project-detail__highlights">
                  {activeProject.highlights.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>

                <p className="project-detail__stack" aria-label="사용 기술">
                  {activeProject.tags.join(" | ")}
                </p>

                <div className="project-detail__actions">
                  <a
                    href={activeProject.notionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="service-btn project-detail__btn"
                    style={{
                      backgroundColor: activeProject.theme.color,
                      color: activeProject.theme.buttonText,
                    }}
                  >
                    <span>Notion</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  {activeProject.serviceUrl && (
                    <a
                      href={activeProject.serviceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="live-service-btn"
                    >
                      <span
                        className="live-service-btn__dot"
                        aria-hidden="true"
                      />
                      <span>서비스 바로가기</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}

                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link project-detail__gh"
                    >
                      GitHub 저장소 ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal className="side-projects-wrap">
          <h3 className="subsection-heading">사이드 프로젝트</h3>

          <ul className="side-list">
            {side.map((project) => (
              <li key={project.id} className="side-list__item">
                <div className="side-list__row">
                  <div className="side-list__text">
                    <strong
                      className="side-list__title"
                      style={
                        project.fontFamily
                          ? { fontFamily: project.fontFamily }
                          : undefined
                      }
                    >
                      {project.title}
                    </strong>
                    <p className="side-list__desc">{project.description}</p>
                  </div>
                  <a
                    href={project.notionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link side-list__cta"
                  >
                    Notion ↗
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
