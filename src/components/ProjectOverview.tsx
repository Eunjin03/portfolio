import React from 'react';
import type { ProjectItem } from '@/lib/content';

interface ProjectOverviewProps {
  project: ProjectItem;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <section
      id="case-study-overview"
      className="case-section case-overview"
      aria-labelledby="overview-heading"
    >
      <div className="container container--narrow">
        <div className="case-overview__header">
          <div className="case-overview__eyebrow-row">
            <span
              className="case-overview__brand-dot"
              style={{ backgroundColor: project.brandColor }}
              aria-hidden="true"
            />
            <span className="en-label">Project Overview</span>
          </div>

          <h2
            id="overview-heading"
            className="case-overview__title"
            style={{ fontFamily: project.brandFont }}
          >
            {project.title}
          </h2>
          <p className="case-overview__subtitle">{project.overview ?? project.summary}</p>
        </div>

        <dl className="case-meta-grid">
          <div className="case-meta-item">
            <dt>진행 기간</dt>
            <dd>{project.period}</dd>
          </div>
          <div className="case-meta-item">
            <dt>팀 구성</dt>
            <dd>{project.team}</dd>
          </div>
          <div className="case-meta-item">
            <dt>담당 역할</dt>
            <dd>{project.roleDisplay}</dd>
          </div>
          <div className="case-meta-item">
            <dt>주요 기술</dt>
            <dd>{project.techStack.join(' · ')}</dd>
          </div>
        </dl>

        <div className="case-overview__links">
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
              <span>운영 서비스 보기</span>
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
        </div>
      </div>
    </section>
  );
}
