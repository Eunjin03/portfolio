import React from 'react';
import type { ProjectItem } from '@/lib/content';
import { HighlightText } from './HighlightText';

interface ProjectOverviewProps {
  project: ProjectItem;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <section
      id="case-study-overview"
      data-snap-section="true"
      className="case-section case-overview"
      aria-labelledby="overview-heading"
    >
      <div className="container container--narrow">
        <h2 id="overview-heading" className="case-heading">
          Overview
        </h2>

        <p className="case-overview__lead">{project.overview ?? project.summary}</p>

        {project.keyMetricsSummary && (
          <div
            className="case-overview__summary-block"
            aria-label="핵심 성과 요약"
          >
            <p className="case-overview__summary-text">
              <HighlightText
                text={project.keyMetricsSummary.text}
                highlights={project.keyMetricsSummary.highlights}
              />
            </p>
          </div>
        )}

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
      </div>
    </section>
  );
}
