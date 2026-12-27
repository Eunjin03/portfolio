import React from 'react';
import type { ProjectItem } from '@/lib/content';

interface ProjectOverviewProps {
  project: ProjectItem;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  const hasLinks = Boolean(
    project.links.service || project.links.github || project.links.notion
  );

  return (
    <section
      id="case-study-overview"
      data-snap-section="true"
      className="case-section case-overview"
      aria-labelledby="overview-heading"
    >
      <div className="container container--narrow">
        <h2 id="overview-heading" className="sr-only">
          프로젝트 개요
        </h2>

        <p className="case-overview__lead">{project.overview ?? project.summary}</p>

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
            <dd>{project.techStack.join(', ')}</dd>
          </div>
        </dl>

        {hasLinks && (
          <div className="case-overview__links" aria-label="프로젝트 관련 링크">
            {project.links.service && (
              <a
                href={project.links.service}
                target="_blank"
                rel="noopener noreferrer"
                className="case-service-link"
              >
                <span>운영 서비스</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="case-service-link__arrow"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            )}

            {(project.links.github || project.links.notion) && (
              <div className="landing__favicons">
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="landing__favicon-link"
                    title="GitHub 저장소로 이동"
                    aria-label="GitHub 저장소로 이동"
                  >
                    <img
                      src="https://github.githubassets.com/favicons/favicon.svg"
                      alt="GitHub 저장소로 이동"
                      width={20}
                      height={20}
                      className="landing__favicon-img"
                    />
                    <span className="landing__favicon-tooltip" role="tooltip">
                      GitHub 저장소로 이동
                    </span>
                  </a>
                )}

                {project.links.notion && (
                  <a
                    href={project.links.notion}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="landing__favicon-link"
                    title="Notion 상세 문서로 이동"
                    aria-label="Notion 상세 문서로 이동"
                  >
                    <img
                      src="https://www.notion.so/images/favicon.ico"
                      alt="Notion 상세 문서로 이동"
                      width={20}
                      height={20}
                      className="landing__favicon-img"
                    />
                    <span className="landing__favicon-tooltip" role="tooltip">
                      Notion 상세 문서로 이동
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
