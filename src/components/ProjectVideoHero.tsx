'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectItem } from '@/lib/content';
import { loadServiceFont } from '@/lib/serviceFonts';
import { useProjectTransition } from '@/lib/projectTransition';

gsap.registerPlugin(ScrollTrigger);

interface ProjectVideoHeroProps {
  project: ProjectItem;
}

export function ProjectVideoHero({ project }: ProjectVideoHeroProps) {
  const { notifyDetailReady, returnToProjectList } = useProjectTransition();

  const heroWrapRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showInfo, setShowInfo] = useState(true);

  // ESC key: exit fullscreen first if active, otherwise return to previous list state
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== 'Escape' ||
        e.repeat ||
        e.defaultPrevented ||
        e.isComposing
      ) {
        return;
      }

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
        return;
      }

      if (document.querySelector('dialog[open], [aria-modal="true"]')) {
        return;
      }

      e.preventDefault();
      returnToProjectList();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [returnToProjectList]);

  useEffect(() => {
    loadServiceFont(project.fontKey);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const rafId = window.requestAnimationFrame(() => {
      notifyDetailReady(project.slug);
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [project.slug, project.fontKey, notifyDetailReady]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const hero = heroWrapRef.current;
    if (!video || !hero || !project.video || videoFailed) return;

    let visible = true;

    const syncPlayback = () => {
      if (reducedMotion || document.hidden || !visible) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.25 }
    );

    observer.observe(hero);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [project.video, videoFailed, reducedMotion]);

  useEffect(() => {
    const hero = heroWrapRef.current;
    const frame = frameRef.current;
    const hud = hudRef.current;
    if (!hero || !frame || !hud || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=40%',
          scrub: true,
        },
      });

      tl.to(
        frame,
        {
          scale: 0.94,
          borderRadius: 10,
          ease: 'none',
        },
        0
      )
        .to(
          hud,
          {
            opacity: 0,
            y: -14,
            ease: 'none',
          },
          0
        )
        .to(
          hero,
          {
            backgroundColor: '#FFFFFF',
            ease: 'none',
          },
          0.1
        );
    }, hero);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSkipToDetails = () => {
    const target = document.getElementById('case-study-overview');
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const activeStaticSrc = project.poster ?? project.thumbnail;

  const isSide = project.category === 'side';
  const heroBg = isSide
    ? '#EEF2F2'
    : project.portrait
      ? project.brandColor
      : '#141717';

  return (
    <section
      ref={heroWrapRef}
      data-snap-section="true"
      data-kind={project.category}
      className="detail-hero"
      style={{ backgroundColor: heroBg }}
      aria-label={`${project.title} 시연 화면`}
    >
      <div
        ref={frameRef}
        className={`detail-hero__frame${
          project.portrait && !isSide ? ' detail-hero__frame--portrait' : ''
        }${project.trimLetterbox ? ' detail-hero__frame--trim' : ''}`}
        style={{ backgroundColor: heroBg }}
      >
        {project.video && !videoFailed ? (
          project.portrait ? (
            <div className="detail-hero__portrait-stage">
              <div className="detail-hero__phone-shell">
                <video
                  ref={videoRef}
                  className="detail-hero__portrait-video"
                  src={project.video}
                  poster={project.poster ?? undefined}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onError={() => setVideoFailed(true)}
                  aria-label={`${project.title} 모바일 시연 영상`}
                />
              </div>
            </div>
          ) : (
            <video
              ref={videoRef}
              className="detail-hero__video"
              src={project.video}
              poster={project.poster ?? undefined}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              aria-label={`${project.title} 시연 영상`}
            />
          )
        ) : (
          <div className="detail-hero__image-stage">
            {activeStaticSrc && (
              <img
                src={activeStaticSrc}
                alt={`${project.title} 실제 서비스 화면`}
                className="detail-hero__image"
              />
            )}
          </div>
        )}

        {/* 정보 표시 중일 때만 영상/커버 전체를 덮는 검정 반투명 오버레이 */}
        <div
          className={`detail-hero__scrim${
            !showInfo ? ' detail-hero__scrim--hidden' : ''
          }`}
          aria-hidden="true"
        />

        <div ref={hudRef} className="detail-hero__hud">
          <div className="detail-hero__top-bar">
            <button
              type="button"
              onClick={returnToProjectList}
              className={`hero-back-icon-btn${
                !showInfo ? ' hero-back-icon-btn--unveiled' : ''
              }`}
              aria-label="프로젝트 목록으로 돌아가기"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 5L8 12L15 19"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="detail-hero__top-actions">
              <button
                type="button"
                className="hero-ctrl-btn"
                aria-controls="hero-info"
                aria-expanded={showInfo}
                onClick={() => setShowInfo((prev) => !prev)}
              >
                {showInfo ? '정보 숨기기' : '정보 보기'}
              </button>
            </div>
          </div>

          <div
            id="hero-info"
            hidden={!showInfo}
            className="detail-hero__center"
          >
            <div className="detail-hero__info">
              <p className="detail-hero__role">
                <span>{project.roleDisplay}</span>
                <span aria-hidden="true"> · </span>
                <span>{project.techStack.slice(0, 3).join(', ')}</span>
              </p>

              <h1
                className="detail-hero__title"
                style={{ fontFamily: project.brandFont }}
              >
                {project.title}
              </h1>

              <p className="detail-hero__summary">{project.summary}</p>

              <div className="detail-hero__cta-row">
                <button
                  type="button"
                  onClick={handleSkipToDetails}
                  className="detail-hero__skip-btn"
                  style={{
                    backgroundColor: project.brandColor,
                    color: project.buttonText,
                  }}
                >
                  <span>프로젝트 상세 보기</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M8 3.5V12.5M4 8.5L8 12.5L12 8.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {project.links.service && (
                  <a
                    href={project.links.service}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-ctrl-btn"
                  >
                    서비스 바로가기
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
