'use client';

import React from 'react';
import Link from 'next/link';
import type { ProjectItem } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';

interface ProjectNavigationProps {
  project: ProjectItem;
  prevProject: ProjectItem | null;
  nextProject: ProjectItem | null;
}

export function ProjectNavigation({
  project,
  prevProject,
  nextProject,
}: ProjectNavigationProps) {
  const { returnToProjectList } = useProjectTransition();

  return (
    <section className="case-nav-section" aria-label="관련 링크 및 프로젝트 이동">
      <div className="container container--narrow">
        {/* 관련 외부 링크 */}
        <div className="case-nav-links">
          <span className="en-label">Related Links</span>
          <div className="case-nav-links__row">
            {project.links.notion && (
              <a
                href={project.links.notion}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--secondary"
              >
                <span>Notion 상세 문서</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--secondary"
              >
                <span>GitHub 저장소</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.links.service && (
              <a
                href={project.links.service}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
                style={{
                  backgroundColor: project.brandColor,
                  color: project.buttonText,
                }}
              >
                <span>실제 운영 서비스</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        {/* 이전 / 다음 프로젝트 탐색 카드 */}
        <div className="case-adj-grid">
          {prevProject && (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="case-adj-card"
            >
              <span className="case-adj-card__dir">← 이전 프로젝트</span>
              <div className="case-adj-card__body">
                <strong
                  className="case-adj-card__title"
                  style={{ fontFamily: prevProject.brandFont }}
                >
                  {prevProject.title}
                </strong>
                <span className="case-adj-card__sub">{prevProject.subtitle}</span>
              </div>
            </Link>
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="case-adj-card case-adj-card--next"
            >
              <div className="case-adj-card__next-text">
                <span className="case-adj-card__dir">다음 프로젝트 →</span>
                <strong
                  className="case-adj-card__title"
                  style={{ fontFamily: nextProject.brandFont }}
                >
                  {nextProject.title}
                </strong>
                <span className="case-adj-card__sub">{nextProject.subtitle}</span>
              </div>
              {nextProject.thumbnail && (
                <div
                  className={`case-adj-card__thumb${
                    nextProject.portrait ? ' case-adj-card__thumb--portrait' : ''
                  }`}
                  style={{
                    backgroundColor: nextProject.portrait
                      ? nextProject.brandColor
                      : '#141919',
                  }}
                >
                  <img
                    src={nextProject.thumbnail}
                    alt={`${nextProject.title} 미리보기`}
                    loading="lazy"
                  />
                </div>
              )}
            </Link>
          )}
        </div>

        <div className="case-back-wrap">
          <button
            type="button"
            onClick={returnToProjectList}
            className="btn btn--secondary"
          >
            <span aria-hidden="true">←</span>
            <span>전체 프로젝트 목록으로 돌아가기</span>
          </button>
        </div>
      </div>
    </section>
  );
}
