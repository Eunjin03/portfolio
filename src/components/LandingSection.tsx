'use client';

import React from 'react';
import type { ProjectItem, SiteContent } from '@/lib/content';
import { ProfileOverview } from './ProfileOverview';
import { KeyExperience } from './KeyExperience';

interface LandingSectionProps {
  site: SiteContent;
  featuredProjects: ProjectItem[];
}

export function LandingSection({ site, featuredProjects }: LandingSectionProps) {
  const { landing, owner, keyExperiences } = site;

  const projectsBySlug = featuredProjects.reduce<Record<string, ProjectItem>>(
    (acc, p) => {
      acc[p.slug] = p;
      return acc;
    },
    {}
  );

  const handleScrollToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('projects');
    if (!target) return;
    e.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section id="about" className="landing-section" aria-labelledby="landing-heading">
      <div className="container">
        <div className="landing-bento">
          {/* 좌측 7열: 정체성 + 확정 슬로건 + 핵심 자기소개 + CTA */}
          <div className="landing-main">
            <p className="landing-eyebrow">{landing.eyebrow}</p>

            <h1 id="landing-heading" className="landing-slogan">
              <span className="landing-slogan__line">
                <em className="landing-slogan__accent">기획자</em>처럼 고민하고,
              </span>
              <span className="landing-slogan__line">
                <em className="landing-slogan__accent">개발자의 기술</em>로 구현합니다.
              </span>
            </h1>

            <p className="landing-intro">{landing.intro}</p>

            <ul className="landing-principles">
              {landing.subPrinciples.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>

            <div className="landing-actions">
              <a
                href="#projects"
                className="btn btn--primary"
                onClick={handleScrollToProjects}
              >
                <span>{landing.primaryCta}</span>
                <span aria-hidden="true">↓</span>
              </a>

              <a
                href={owner.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--secondary"
              >
                <span>{landing.secondaryCta}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          {/* 우측 5열: 프로필 · 주요 경력 · 주력 기술 · 즉시 연락처 */}
          <ProfileOverview owner={owner} />
        </div>

        {/* 하단 전체 너비: 실제 경험 기반 역량 증명 3건 */}
        <KeyExperience items={keyExperiences} projectsBySlug={projectsBySlug} />
      </div>
    </section>
  );
}
