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
    <section id="skills" data-snap-section="true" className="section" aria-labelledby="skills-heading">
      <div className="container">
        <h2 id="skills-heading" className="section-heading">
          기술
        </h2>

        <dl className="skills-table">
          {skills.map((group) => (
            <div
              key={group.category}
              className={`skills-row${
                group.tier === 'core' ? ' skills-row--core' : ''
              }`}
            >
              <dt className="skills-row__cat">{group.category}</dt>
              <dd className="skills-row__items">
                {group.items.map((item, idx) => {
                  const canFilter = filterableKeys.has(item.filterKey);
                  const isActive = filters.skill === item.filterKey;

                  return (
                    <React.Fragment key={item.name}>
                      {idx > 0 && (
                        <span className="skills-sep" aria-hidden="true">
                          ·
                        </span>
                      )}
                      {canFilter ? (
                        <button
                          type="button"
                          className={`skill-btn${
                            isActive ? ' skill-btn--active' : ''
                          }`}
                          onClick={() => selectSkillAndScroll(item.filterKey)}
                        >
                          {item.name}
                        </button>
                      ) : (
                        <span className="skill-plain">{item.name}</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
