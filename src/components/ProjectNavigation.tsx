'use client';

import React from 'react';
import { useProjectTransition } from '@/lib/projectTransition';

export function ProjectNavigation() {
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
            onClick={returnToProjectList}
            className="text-link"
          >
            전체 프로젝트 목록으로 돌아가기
          </button>
        </div>
      </div>
    </section>
  );
}
