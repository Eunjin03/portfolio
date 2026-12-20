'use client';

export const SELECT_PROJECT_EVENT = 'portfolio:select-project';

export interface SelectProjectDetail {
  projectId: string;
}

export function dispatchSelectFeaturedProject(projectId: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<SelectProjectDetail>(SELECT_PROJECT_EVENT, {
      detail: { projectId },
    })
  );
}
