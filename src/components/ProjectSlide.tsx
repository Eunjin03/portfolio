'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ReelProject } from '@/lib/content';
import { loadServiceFont } from '@/lib/serviceFonts';
import { dispatchSelectFeaturedProject } from '@/lib/projectNavigation';

interface ProjectSlideProps {
  project: ReelProject;
  index: number;
  total: number;
  isActive: boolean;
  shouldLoad?: boolean;
  reducedMotion: boolean;
  nextProject?: ReelProject | null;
  showMobilePeek?: boolean;
  mediaWrapRef?: React.Ref<HTMLDivElement>;
  hudRef?: React.Ref<HTMLDivElement>;
}

export function ProjectSlide({
  project,
  index,
  total,
  isActive,
  shouldLoad = false,
  reducedMotion,
  nextProject = null,
  showMobilePeek = false,
  mediaWrapRef,
  hudRef,
}: ProjectSlideProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasLoadedVideo, setHasLoadedVideo] = useState(false);

  // Lazy-load project's dedicated webfont & video only when slide is active or adjacent
  useEffect(() => {
    if (isActive || shouldLoad) {
      loadServiceFont(project.theme.fontKey);
      if (project.video && !reducedMotion) {
        setHasLoadedVideo(true);
      }
    }
  }, [isActive, shouldLoad, project.video, project.theme.fontKey, reducedMotion]);

  // Play only when visible/active; pause immediately when hidden
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !project.video || reducedMotion) return;

    if (isActive) {
      video.play().catch(() => {
        // Ignore browser autoplay interruption
      });
    } else {
      video.pause();
    }
  }, [isActive, project.video, reducedMotion, hasLoadedVideo]);

  const staticImage = project.image ?? (reducedMotion ? project.poster : null);
  const portraitClass = project.portrait ? ' project-slide--portrait' : '';
  const trimClass = project.trimLetterbox ? ' project-slide--trim' : '';

  return (
    <article
      className={`project-slide${portraitClass}${trimClass}`}
      style={{ backgroundColor: project.placeholderTone }}
      data-cursor-theme="dark"
      aria-label={`${project.title} (${index + 1} / ${total})`}
    >
      <div className="project-slide__media-wrap" ref={mediaWrapRef}>
        {project.video && !reducedMotion ? (
          <video
            ref={videoRef}
            className="project-slide__video"
            src={hasLoadedVideo ? project.video : undefined}
            poster={project.poster ?? undefined}
            muted
            loop
            playsInline
            preload="none"
            aria-label={`${project.title} 시연 영상`}
          />
        ) : staticImage ? (
          <img
            className="project-slide__image"
            src={staticImage}
            alt={`${project.title} 대표 화면`}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        ) : (
          <div
            className="project-slide__placeholder"
            style={{ backgroundColor: project.placeholderTone }}
            data-media-slot="video-placeholder"
            aria-hidden="true"
          >
            <span className="project-slide__placeholder-mark">{project.title}</span>
          </div>
        )}
      </div>

      {/* 검정 반투명 레이어 (단색, opacity 0.60) */}
      <div className="project-slide__scrim" aria-hidden="true" />

      <div className="project-slide__hud" ref={hudRef}>
        <div className="project-slide__info">
          <h2
            className="project-slide__title"
            style={{ fontFamily: project.theme.fontFamily }}
          >
            {project.title}
          </h2>
          <p
            className="project-slide__desc"
            style={{ fontFamily: project.theme.fontFamily }}
          >
            {project.description}
          </p>

          <p className="project-slide__tags" aria-label="사용 기술">
            {project.tags.map((tag, tagIdx) => (
              <React.Fragment key={tag}>
                {tagIdx > 0 && (
                  <span className="project-slide__tag-sep" aria-hidden="true">
                    |
                  </span>
                )}
                <span>{tag}</span>
              </React.Fragment>
            ))}
          </p>

          <button
            type="button"
            onClick={() => dispatchSelectFeaturedProject(project.id)}
            className={`service-btn project-slide__cta${
              project.theme.darkOnVideo ? ' service-btn--dark-bordered' : ''
            }`}
            style={{
              backgroundColor: project.theme.color,
              color: project.theme.buttonText,
            }}
          >
            <span>프로젝트 보기</span>
            <span aria-hidden="true">↓</span>
          </button>
        </div>

        <div
          className="project-slide__counter"
          aria-label={`${total}개 중 ${index + 1}번째 프로젝트`}
        >
          <strong>{index + 1}</strong> / {total}
        </div>
      </div>

      {/* prefers-reduced-motion: peek 대신 정지 상태의 작은 화살표 (마지막 슬라이드 제외) */}
      {reducedMotion && index < total - 1 && (
        <div className="project-slide__reduced-arrow" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.5 6L8 10.5L12.5 6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* 모바일 선형 슬라이드용 하단 peek 스트립 (마지막 슬라이드 제외) */}
      {!reducedMotion && showMobilePeek && nextProject && index < total - 1 && (
        <div
          className="project-slide__mobile-peek"
          style={{ backgroundColor: nextProject.placeholderTone }}
          aria-hidden="true"
        >
          {(nextProject.poster ?? nextProject.image) && (
            <img
              src={nextProject.poster ?? nextProject.image ?? undefined}
              alt=""
              className="project-slide__mobile-peek-img"
            />
          )}
          <div className="project-slide__mobile-peek-scrim" />
        </div>
      )}
    </article>
  );
}
