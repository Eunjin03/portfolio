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
            className="text-link"
          >
            전체 프로젝트 목록으로 돌아가기
          </button>
        </div>
      </div>
    </section>
  );
}
