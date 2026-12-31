'use client';

import React, { useMemo } from 'react';
import {
  projectMatchesSkill,
  type ProjectItem,
  type SkillGroup,
} from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';

interface SkillsSectionProps {
  skills: SkillGroup[];
  projects: ProjectItem[];
}

export function SkillsSection({ skills, projects }: SkillsSectionProps) {
  const { filters, selectSkillAndScroll } = useProjectTransition();

  const filterableKeys = useMemo(() => {
    const valid = new Set<string>();
    for (const group of skills) {
      for (const item of group.items) {
        if (projects.some((p) => projectMatchesSkill(p, item.filterKey))) {
          valid.add(item.filterKey);
        }
      }
    }
    return valid;
  }, [skills, projects]);

  return (
    <section
      id="skills"
      data-snap-section="true"
      data-reveal=""
      className="section"
      aria-labelledby="skills-heading"
    >
      <div className="container">
        <h2 id="skills-heading" className="section-heading">
          기술
        </h2>

        <dl className="skills-groups">
          {skills.map((group) => {
            const isCore = group.tier === 'core';
            return (
              <div
                key={group.category}
                className={`skills-row${isCore ? ' skills-row--core' : ''}`}
              >
                <dt className="skills-row__cat">{group.category}</dt>
                <dd className="skills-row__items">
                  {group.items.map((item) => {
                    const canFilter = filterableKeys.has(item.filterKey);
                    const isActive = filters.skill === item.filterKey;

                    const badgeNode = item.badgeUrl ? (
                      <img
                        src={item.badgeUrl}
                        alt={item.name}
                        height={isCore ? 28 : 26}
                        className={`landing__badge-img${
                          isCore ? ' landing__badge-img--core' : ''
                        }`}
                      />
                    ) : (
                      <span>{item.name}</span>
                    );

                    if (canFilter) {
                      return (
                        <button
                          key={item.name}
                          type="button"
                          className={`landing__badge-btn${
                            isActive ? ' landing__badge-btn--active' : ''
                          }`}
                          onClick={() => selectSkillAndScroll(item.filterKey)}
                          title={`${item.name} 프로젝트 보기`}
                          aria-label={`${item.name} 프로젝트 필터링`}
                        >
                          {badgeNode}
                        </button>
                      );
                    }

                    return (
                      <span key={item.name} className="landing__badge-static">
                        {badgeNode}
                      </span>
                    );
                  })}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
