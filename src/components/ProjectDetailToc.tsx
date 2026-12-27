'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { ProjectItem } from '@/lib/content';
import { scrollToSectionWithHighlight } from '@/lib/sectionHighlight';

interface ProjectDetailTocProps {
  project: ProjectItem;
}

interface TocItem {
  id: string;
  label: string;
}

export function ProjectDetailToc({ project }: ProjectDetailTocProps) {
  const sections = useMemo<TocItem[]>(() => {
    const list: TocItem[] = [{ id: 'case-study-overview', label: '개요' }];
    if (project.featured && project.background) {
      list.push({ id: 'case-background', label: '배경' });
    }
    if (project.contributions && project.contributions.length > 0) {
      list.push({ id: 'case-contributions', label: '담당 역할' });
    }
    if (project.caseStudies && project.caseStudies.length > 0) {
      list.push({ id: 'case-problem-solving', label: '문제 해결' });
    }
    if (project.gallery && project.gallery.length > 0) {
      list.push({ id: 'case-gallery', label: '주요 기능' });
    }
    if (project.results && project.results.length > 0) {
      list.push({ id: 'case-results', label: '성과 및 회고' });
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

  const handleTocClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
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

      {/* 메인 영상 이후 프로젝트 소개 파트 진입 시 상단에 가로 일렬로 표시되는 목차 바 */}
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
                    onClick={(e) => handleTocClick(e, item.id)}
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
