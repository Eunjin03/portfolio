'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectItem } from '@/lib/content';
import { loadServiceFont } from '@/lib/serviceFonts';
import { useProjectTransition } from '@/lib/projectTransition';

gsap.registerPlugin(ScrollTrigger);

interface ProjectVideoHeroProps {
  project: ProjectItem;
  index: number;
  total: number;
  nextProject: ProjectItem | null;
}

export function ProjectVideoHero({
  project,
  index,
  total,
  nextProject,
}: ProjectVideoHeroProps) {
  const { notifyDetailReady, returnToProjectList } = useProjectTransition();

  const heroWrapRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const imageScreens =
    !project.video && project.gallery && project.gallery.length > 0
      ? project.gallery.filter((item) => item.type === 'image')
      : [];

  // Load brand font, scroll to top on detail entry, and notify shared transition ready
  useEffect(() => {
    loadServiceFont(project.fontKey);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const rafId = window.requestAnimationFrame(() => {
      notifyDetailReady(project.slug);
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [project.slug, project.fontKey, notifyDetailReady]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Autoplay muted video when visible, pause when scrolled away or tab hidden
  useEffect(() => {
    const video = videoRef.current;
    const hero = heroWrapRef.current;
    if (!video || !hero || !project.video || videoFailed) return;

    let visible = true;

    const syncPlayback = () => {
      if (reducedMotion || document.hidden || !visible) {
        video.pause();
        setIsPlaying(false);
      } else {
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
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

  // Short non-blocking scroll-shrink transition from fullscreen video -> editorial case study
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
          end: '+=42%',
          scrub: true,
        },
      });

      tl.to(
        frame,
        {
          scale: 0.94,
          borderRadius: 20,
          ease: 'none',
        },
        0
      )
        .to(
          hud,
          {
            opacity: 0,
            y: -18,
            ease: 'none',
          },
          0
        )
        .to(
          hero,
          {
            backgroundColor: '#FAFBFB',
            ease: 'none',
          },
          0.1
        );
    }, hero);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleFullscreen = () => {
    const target = videoRef.current ?? frameRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  const handleSkipToDetails = () => {
    const target = document.getElementById('case-study-overview');
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const activeStaticSrc =
    imageScreens[activeImageIdx]?.src ?? project.poster ?? project.thumbnail;

  const formattedIdx = String(index).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <section
      ref={heroWrapRef}
      className="detail-hero"
      style={{
        backgroundColor: project.portrait ? project.brandColor : '#101515',
      }}
      aria-label={`${project.title} 시연 영상`}
    >
      <div
        ref={frameRef}
        className={`detail-hero__frame${
          project.portrait ? ' detail-hero__frame--portrait' : ''
        }${project.trimLetterbox ? ' detail-hero__frame--trim' : ''}`}
        style={{
          backgroundColor: project.portrait ? project.brandColor : '#101515',
        }}
      >
        {/* 실제 서비스 영상 또는 이미지 */}
        {project.video && !videoFailed ? (
          project.portrait ? (
            <div className="detail-hero__portrait-stage">
              <div className="detail-hero__phone-shell">
                <video
                  ref={videoRef}
                  className="detail-hero__portrait-video"
                  src={project.video}
                  poster={project.poster ?? undefined}
                  muted={isMuted}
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
              muted={isMuted}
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

        {/* 텍스트 영역에만 최소 가독성 그라데이션 (기존 60% 전면 오버레이 제거) */}
        <div className="detail-hero__grad-top" aria-hidden="true" />
        <div className="detail-hero__grad-bottom" aria-hidden="true" />

        {/* HUD 컨트롤 및 오버레이 정보 */}
        <div ref={hudRef} className="detail-hero__hud">
          <div className="detail-hero__top-bar">
            <button
              type="button"
              onClick={returnToProjectList}
              className="hero-ctrl-btn hero-ctrl-btn--back"
            >
              <span aria-hidden="true">←</span>
              <span>프로젝트 목록</span>
            </button>

            <div className="detail-hero__controls">
              {project.video && !videoFailed ? (
                <>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="hero-ctrl-btn"
                    aria-label={isPlaying ? '영상 일시정지' : '영상 재생'}
                  >
                    {isPlaying ? '일시정지' : '재생'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className="hero-ctrl-btn"
                    aria-label={isMuted ? '음소거 해제' : '음소거'}
                  >
                    {isMuted ? '음소거됨' : '소리 켜짐'}
                  </button>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="hero-ctrl-btn"
                    aria-label="전체화면"
                  >
                    전체화면
                  </button>
                </>
              ) : imageScreens.length > 1 ? (
                <div className="hero-screen-switch" role="tablist" aria-label="화면 전환">
                  {imageScreens.map((screen, sIdx) => (
                    <button
                      key={screen.src}
                      type="button"
                      role="tab"
                      aria-selected={activeImageIdx === sIdx}
                      className={`hero-ctrl-btn${
                        activeImageIdx === sIdx ? ' hero-ctrl-btn--active' : ''
                      }`}
                      onClick={() => setActiveImageIdx(sIdx)}
                    >
                      화면 {sIdx + 1}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="detail-hero__bottom-bar">
            <div className="detail-hero__info">
              <p className="detail-hero__role">
                <span>{project.roleDisplay}</span>
                <span aria-hidden="true">·</span>
                <span>{project.techStack.slice(0, 3).join(' · ')}</span>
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
                  <span aria-hidden="true">↓</span>
                </button>

                {project.links.service && (
                  <a
                    href={project.links.service}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-ctrl-btn"
                  >
                    <span>서비스 바로가기</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>

            <div className="detail-hero__pager">
              <span className="detail-hero__counter">
                <strong>{formattedIdx}</strong> / {formattedTotal}
              </span>
              {nextProject && (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="hero-ctrl-btn"
                >
                  <span>다음: {nextProject.shortTitle}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
