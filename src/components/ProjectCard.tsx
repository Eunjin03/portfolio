'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ProjectItem } from '@/lib/content';
import { loadServiceFont } from '@/lib/serviceFonts';
import { useProjectTransition } from '@/lib/projectTransition';

interface ProjectCardProps {
  project: ProjectItem;
  isPreviewActive: boolean;
  onRequestPreview: (slug: string | null) => void;
}

export function ProjectCard({
  project,
  isPreviewActive,
  onRequestPreview,
}: ProjectCardProps) {
  const { openProjectWithTransition } = useProjectTransition();
  const thumbWrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [canHoverPreview, setCanHoverPreview] = useState(false);

  useEffect(() => {
    const mqHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setCanHoverPreview(mqHover.matches && !mqReduced.matches);
    sync();
    mqHover.addEventListener('change', sync);
    mqReduced.addEventListener('change', sync);
    return () => {
      mqHover.removeEventListener('change', sync);
      mqReduced.removeEventListener('change', sync);
    };
  }, []);

  // Play muted hover preview ONLY for the single currently hovered card
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !project.video || videoFailed) return;

    if (isPreviewActive && canHoverPreview) {
      video.currentTime = 0;
      video.play().catch(() => {
        // Ignore browser autoplay interruption
      });
    } else {
      video.pause();
      if (video.readyState > 0) {
        video.currentTime = 0;
      }
    }
  }, [isPreviewActive, canHoverPreview, project.video, videoFailed]);

  const handleMouseEnter = () => {
    loadServiceFont(project.fontKey);
    if (project.video && canHoverPreview && !videoFailed) {
      onRequestPreview(project.slug);
    }
  };

  const handleMouseLeave = () => {
    if (isPreviewActive) {
      onRequestPreview(null);
    }
  };

  const handleFeaturedClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onRequestPreview(null);
    openProjectWithTransition(project, thumbWrapRef.current);
  };

  const visibleTech = project.techStack.slice(0, 3);
  const showVideo = Boolean(project.video && isPreviewActive && canHoverPreview && !videoFailed);

  const cardInner = (
    <>
      <div
        ref={thumbWrapRef}
        className={`project-card__media${
          project.portrait ? ' project-card__media--portrait' : ''
        }${project.trimLetterbox ? ' project-card__media--trim' : ''}${
          !project.thumbnail ? ' project-card__media--editorial' : ''
        }`}
        style={{
          backgroundColor: project.thumbnail
            ? project.portrait
              ? project.brandColor
              : '#141919'
            : undefined,
        }}
      >
        {/* 프로젝트 브랜드 컬러 얇은 상단 라인 */}
        <span
          className="project-card__brand-bar"
          style={{ backgroundColor: project.brandColor }}
          aria-hidden="true"
        />

        {project.thumbnail ? (
          <>
            <img
              src={project.thumbnail}
              alt={`${project.title} 서비스 화면`}
              className="project-card__img"
              loading="lazy"
            />
            {showVideo && project.video && (
              <video
                ref={videoRef}
                className="project-card__video"
                src={project.video}
                poster={project.poster ?? project.thumbnail}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                onError={() => setVideoFailed(true)}
                aria-hidden="true"
              />
            )}
          </>
        ) : (
          <div className="project-card__editorial-preview" aria-hidden="true">
            <span className="project-card__editorial-meta">
              {project.team}
            </span>
            <strong
              className="project-card__editorial-title"
              style={{ fontFamily: project.brandFont }}
            >
              {project.shortTitle}
            </strong>
            <span className="project-card__editorial-sub">
              {project.subtitle}
            </span>
          </div>
        )}

        <span className="project-card__type-tag">
          {project.featured ? 'Featured' : 'Side'}
        </span>
      </div>

      <div className="project-card__body">
        <div className="project-card__head">
          <h3
            className="project-card__title"
            style={{ fontFamily: project.brandFont }}
          >
            {project.title}
          </h3>
          <span className="project-card__arrow arrow-diag" aria-hidden="true">
            ↗
          </span>
        </div>

        <p className="project-card__summary">{project.summary}</p>

        <div className="project-card__meta">
          <span>{project.roles.join(' · ')}</span>
          <span className="meta-dot" aria-hidden="true">
            |
          </span>
          <span>{project.period}</span>
        </div>

        <p className="project-card__stack" aria-label="핵심 기술 스택">
          {visibleTech.join(' · ')}
        </p>
      </div>
    </>
  );

  if (project.featured) {
    return (
      <article
        className="project-card"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Link
          href={`/projects/${project.slug}`}
          prefetch={true}
          className="project-card__link"
          onClick={handleFeaturedClick}
        >
          {cardInner}
        </Link>
      </article>
    );
  }

  return (
    <article
      className="project-card project-card--side"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <a
        href={project.links.notion ?? '#projects'}
        target="_blank"
        rel="noopener noreferrer"
        className="project-card__link"
      >
        {cardInner}
      </a>
    </article>
  );
}
