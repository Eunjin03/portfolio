'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import type { KeyExperienceItem, ProjectItem } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';

interface KeyExperienceProps {
  items: KeyExperienceItem[];
  projectsBySlug: Record<string, ProjectItem>;
}

export function KeyExperience({ items, projectsBySlug }: KeyExperienceProps) {
  const { openProjectWithTransition } = useProjectTransition();
  const previewRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const handleOpen = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string,
    idx: number
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const project = projectsBySlug[slug];
    if (!project) return;
    e.preventDefault();
    openProjectWithTransition(project, previewRefs.current[idx] ?? e.currentTarget);
  };

  return (
    <div className="key-exp" aria-label="주요 경험 하이라이트">
      <div className="key-exp__header">
        <span className="en-label">Key Experience</span>
        <span className="key-exp__hint">카드를 선택하면 프로젝트 시연 영상과 문제 해결 사례로 이동합니다</span>
      </div>

      <div className="key-exp__grid">
        {items.map((item, idx) => (
          <Link
            key={item.number}
            href={`/projects/${item.projectSlug}`}
            className="key-exp-card"
            onClick={(e) => handleOpen(e, item.projectSlug, idx)}
          >
            <div className="key-exp-card__top">
              <span className="key-exp-card__num">{item.number}</span>
              <span className="key-exp-card__cat">{item.category}</span>
            </div>

            <h2 className="key-exp-card__title">{item.title}</h2>
            <p className="key-exp-card__desc">{item.description}</p>

            <div className="key-exp-card__footer">
              <span className="key-exp-card__project">
                <span>{item.projectLabel}</span>
                <span className="arrow-diag" aria-hidden="true">
                  ↗
                </span>
              </span>

              <span
                ref={(el) => {
                  previewRefs.current[idx] = el;
                }}
                className="key-exp-card__preview"
                style={{ backgroundColor: item.brandColor }}
                aria-hidden="true"
              >
                <img src={item.previewImage} alt="" loading="lazy" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
