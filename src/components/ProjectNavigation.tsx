'use client';

import React from 'react';
import type { ProjectItem } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';

interface ProjectNavigationProps {
  project: ProjectItem;
}

export function ProjectNavigation({ project }: ProjectNavigationProps) {
  const { returnToProjectList } = useProjectTransition();

  return (
    <section
      data-snap-section="true"
      className="case-nav-section"
      aria-label="프로젝트 목록 복귀"
    >
      <div className="container container--narrow">
        <div className="case-back-wrap">
          <button
            type="button"
            onClick={() => returnToProjectList(project)}
            className="case-back-btn"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="case-back-btn__icon"
              aria-hidden="true"
            >
              <path
                d="M12.5 8H3.5M7 4.5L3.5 8L7 11.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>전체 프로젝트 목록으로 돌아가기</span>
          </button>
        </div>
      </div>
    </section>
  );
}
