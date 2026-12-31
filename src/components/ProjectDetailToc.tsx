'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { ProjectItem } from '@/lib/content';
import { scrollToSectionWithHighlight } from '@/lib/sectionHighlight';
import { ScrollSpyRail, type ScrollSpySection } from './ScrollSpyRail';

interface ProjectDetailTocProps {
  project: ProjectItem;
}

export function ProjectDetailToc({ project }: ProjectDetailTocProps) {
  const sections = useMemo<ScrollSpySection[]>(() => {
    const list: ScrollSpySection[] = [
      { id: 'case-study-overview', label: 'Overview' },
    ];
    if (project.gallery && project.gallery.length > 0) {
      list.push({ id: 'case-gallery', label: 'Service Gallery' });
    }
    if (
      (project.features && project.features.length > 0) ||
      (project.contributions && project.contributions.length > 0)
    ) {
      list.push({
        id: 'case-features',
        label:
          project.features && project.features.length > 0
            ? 'Key Features'
            : '담당 역할',
      });
    }
    if (project.caseStudies && project.caseStudies.length > 0) {
      const psLabel =
        project.problemSolvingHeading ??
        (project.roles.includes('PM') &&
        !project.roles.includes('Frontend') &&
        !project.roles.includes('Full Stack')
          ? 'Problem Solving'
          : 'Troubleshooting');
      list.push({ id: 'case-problem-solving', label: psLabel });
    }
    if (
      (project.results && project.results.length > 0) ||
      project.retrospective
    ) {
      list.push({ id: 'case-results', label: 'Results & Retrospective' });
    }
    if (
      project.links.service ||
      project.links.github ||
      project.links.notion
    ) {
      list.push({ id: 'case-links', label: 'Links' });
    }
    return list;
  }, [project]);

  const [activeId, setActiveId] = useState<string>('case-study-overview');
  const [tocVisible, setTocVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const overviewEl = document.getElementById('case-study-overview');
      if (overviewEl) {
        const rect = overviewEl.getBoundingClientRect();
        setTocVisible(rect.top <= 72);
      } else {
        setTocVisible(scrollY > window.innerHeight * 0.85);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: 0 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const handleSelectSection = (id: string) => {
    setActiveId(id);
    scrollToSectionWithHighlight(`#${id}`);
  };

  return (
    <>
      {/* 모바일 프로젝트 상세 상단 2px 스크롤 진행률 바 */}
      <div className="detail-progress" aria-hidden="true">
        <div
          className="detail-progress__fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* 데스크톱 우측 Scroll Spy 목차 (공통 Tooltip 컴포넌트 재사용) */}
      <ScrollSpyRail
        sections={sections}
        ariaLabel="프로젝트 상세 섹션 목차"
        visible={tocVisible}
        activeIdOverride={activeId}
        onSelect={handleSelectSection}
      />

      {/* 메인 영상 이후 프로젝트 소개 파트 진입 시 상단 가로 목차 바 */}
      <nav
        className={`detail-toc${tocVisible ? ' detail-toc--visible' : ''}`}
        aria-label="프로젝트 상세 목차"
        aria-hidden={!tocVisible}
      >
        <div className="container container--narrow detail-toc__inner">
          <ul className="detail-toc__list">
            {sections.map((item) => {
              const active = activeId === item.id;
              return (
                <li key={item.id} className="detail-toc__item">
                  <a
                    href={`#${item.id}`}
                    tabIndex={tocVisible ? 0 : -1}
                    className={`detail-toc__link${
                      active ? ' detail-toc__link--active' : ''
                    }`}
                    aria-current={active ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectSection(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
