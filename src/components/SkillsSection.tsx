'use client';

import React from 'react';
import type { SiteContent } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';
import { Reveal } from './Reveal';

interface SkillsSectionProps {
  skills: SiteContent['skills'];
}

function SkillIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'react':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="1.8" fill="currentColor" />
          <ellipse cx="10" cy="10" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.3" />
          <ellipse cx="10" cy="10" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.3" transform="rotate(60 10 10)" />
          <ellipse cx="10" cy="10" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.3" transform="rotate(120 10 10)" />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M5.5 8.5H10.5M8 8.5V14.5M14.5 9.2C14 8.6 12.6 8.5 12.1 9.3C11.6 10.1 12.5 10.7 13.4 11.1C14.3 11.5 15 12.1 14.6 13.3C14.2 14.3 12.4 14.6 11.5 13.7" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8.6 8V13C8.6 14 7.8 14.6 6.8 14.4C6.2 14.3 5.8 13.9 5.6 13.4M14.4 9.1C13.9 8.5 12.5 8.4 12 9.2C11.5 10 12.4 10.6 13.3 11C14.2 11.4 14.9 12 14.5 13.2C14.1 14.2 12.3 14.5 11.4 13.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <path d="M5.5 8.5C6.2 6.3 7.6 5.5 9.5 6C10.5 6.2 11.1 7 11.9 7.6C12.9 8.4 14.1 8.5 15 7.2M5 13.2C5.7 11 7.1 10.2 9 10.7C10 10.9 10.6 11.7 11.4 12.3C12.4 13.1 13.6 13.2 14.5 11.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <path d="M10 3H7.5C6.4 3 5.5 3.9 5.5 5C5.5 6.1 6.4 7 7.5 7H10V3ZM10 3H12.5C13.6 3 14.5 3.9 14.5 5C14.5 6.1 13.6 7 12.5 7H10M10 7H7.5C6.4 7 5.5 7.9 5.5 9C5.5 10.1 6.4 11 7.5 11H10V7ZM10 11H7.5C6.4 11 5.5 11.9 5.5 13C5.5 14.1 6.4 15 7.5 15C8.6 15 10 14.1 10 13V11Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          <circle cx="12.5" cy="9" r="2" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );
    case 'github':
    case 'git':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <circle cx="6.5" cy="5.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="13.5" cy="7.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="6.5" cy="14.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6.5 7.3V12.7M13.5 9.3C13.5 11.5 11.5 12 6.5 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'mysql':
    case 'sqlite':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <ellipse cx="10" cy="5.5" rx="6" ry="2.3" stroke="currentColor" strokeWidth="1.35" />
          <path d="M4 5.5V14.5C4 15.8 6.7 16.8 10 16.8C13.3 16.8 16 15.8 16 14.5V5.5" stroke="currentColor" strokeWidth="1.35" />
          <path d="M4 10C4 11.3 6.7 12.3 10 12.3C13.3 12.3 16 11.3 16 10" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );
    case 'aws':
    case 'vercel':
    case 'linux':
    case 'actions':
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="14" height="12" rx="2.2" stroke="currentColor" strokeWidth="1.35" />
          <path d="M6.5 8.5L9 10.5L6.5 12.5M10.5 12.5H13.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <path d="M7 6L3.5 10L7 14M13 6L16.5 10L13 14M11 4.5L9 15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const { filters, selectSkillAndScroll } = useProjectTransition();

  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      <div className="container">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="en-label">Skills</span>
              <h2 id="skills-heading" className="section-heading">
                기술 스택
              </h2>
            </div>
            <p className="section-lead">
              기술을 클릭하면 해당 기술을 실제 사용한 프로젝트로 바로 필터링하여 확인할 수 있습니다.
            </p>
          </div>

          <div className="skills-layout">
            {/* Core Skills */}
            <div className="skills-tier skills-tier--core">
              <div className="skills-tier__head">
                <h3 className="skills-tier__title">Core Skills</h3>
                <p className="skills-tier__desc">
                  실무 및 프로젝트에서 주도적으로 설계하고 구현하는 주력 기술
                </p>
              </div>

              <div className="skills-groups">
                {skills.core.map((group) => (
                  <div key={group.category} className="skills-group">
                    <h4 className="skills-group__cat">{group.category}</h4>
                    <div className="skills-items">
                      {group.items.map((item) => {
                        const isActive = filters.skill === item.filterKey;
                        return (
                          <button
                            key={item.name}
                            type="button"
                            className={`skill-chip skill-chip--core${
                              isActive ? ' skill-chip--active' : ''
                            }`}
                            onClick={() => selectSkillAndScroll(item.filterKey)}
                            title={`${item.name} 사용 프로젝트 보기`}
                          >
                            <SkillIcon icon={item.icon} />
                            <span>{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Experienced Skills */}
            <div className="skills-tier skills-tier--exp">
              <div className="skills-tier__head">
                <h3 className="skills-tier__title">Experienced Skills</h3>
                <p className="skills-tier__desc">
                  백엔드 연동, 배포 환경 구축, 앱·데스크톱 구현 경험이 있는 기술
                </p>
              </div>

              <div className="skills-groups skills-groups--exp">
                {skills.experienced.map((group) => (
                  <div key={group.category} className="skills-group">
                    <h4 className="skills-group__cat">{group.category}</h4>
                    <div className="skills-items">
                      {group.items.map((item) => {
                        const isActive = filters.skill === item.filterKey;
                        return (
                          <button
                            key={item.name}
                            type="button"
                            className={`skill-chip skill-chip--exp${
                              isActive ? ' skill-chip--active' : ''
                            }`}
                            onClick={() => selectSkillAndScroll(item.filterKey)}
                            title={`${item.name} 사용 프로젝트 보기`}
                          >
                            <SkillIcon icon={item.icon} />
                            <span>{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
