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
  const [videoReady, setVideoReady] = useState(false);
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

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !project.video || videoFailed) return;

    if (isPreviewActive && canHoverPreview) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
      setVideoReady(false);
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
    setVideoReady(false);
    if (isPreviewActive) {
      onRequestPreview(null);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onRequestPreview(null);
    openProjectWithTransition(project, thumbWrapRef.current);
  };

  const showVideo = Boolean(
    project.video && isPreviewActive && canHoverPreview && !videoFailed
  );
  const revealVideoStage = showVideo && (videoReady || project.portrait);

  const scale = project.thumbnailStyle?.scale ?? 1;
  const position = project.thumbnailStyle?.position ?? '50% 0%';
  const imgStyle: React.CSSProperties = {
    objectPosition: position,
    transformOrigin: position,
    transform: scale !== 1 ? `scale(${scale})` : undefined,
  };

  const roleText = project.roles.join(', ');
  const stackText = project.techStack.slice(0, 3).join(', ');

  return (
    <article
      className="project-card"
      data-project-slug={project.slug}
      data-kind={project.category}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={`/projects/${project.slug}`}
        prefetch={false}
        className="project-card__link"
        onClick={handleClick}
      >
        <div
          ref={thumbWrapRef}
          className="project-card__media"
          style={{ backgroundColor: 'var(--surface-subtle)' }}
        >
          {project.thumbnail && (
            <img
              src={project.thumbnail}
              alt={`${project.title} 서비스 화면`}
              className={`project-card__img${
                revealVideoStage ? ' project-card__img--hidden' : ''
              }`}
              style={imgStyle}
              loading="lazy"
            />
          )}

          {showVideo && project.video && (
            <div
              className={`project-card__video-stage${
                project.portrait ? ' project-card__video-stage--portrait' : ''
              }${
                revealVideoStage ? ' project-card__video-stage--visible' : ''
              }`}
              style={{
                backgroundColor: project.portrait
                  ? project.brandColor
                  : '#141717',
              }}
            >
              <video
                ref={videoRef}
                className="project-card__video"
                src={project.video}
                poster={project.poster ?? project.thumbnail ?? undefined}
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                onPlaying={() => setVideoReady(true)}
                onError={() => setVideoFailed(true)}
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        <div className="project-card__body">
          <h3 className="project-card__title">{project.title}</h3>
          <p className="project-card__summary">{project.summary}</p>
          <p className="project-card__meta">
            {roleText} · {stackText}
          </p>
        </div>
      </Link>
    </article>
  );
}
