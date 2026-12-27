'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { projectMatchesSkill, type ProjectItem } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';
import { ProjectFilter } from './ProjectFilter';
import { ProjectCard } from './ProjectCard';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

const MOBILE_INITIAL_COUNT = 3;
const DESKTOP_INITIAL_COUNT = 9;

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { filters, setFilters, resetFilters } = useProjectTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const listWrapRef = useRef<HTMLDivElement | null>(null);
  const [activePreviewSlug, setActivePreviewSlug] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setIsExpanded(false);
  }, [filters.category, filters.role, filters.skill]);

  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        if (filters.category !== 'all' && project.category !== filters.category) {
          return false;
        }
        if (filters.role !== 'all' && !project.roles.includes(filters.role)) {
          return false;
        }
        if (filters.skill && !projectMatchesSkill(project, filters.skill)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [projects, filters]);

  const initialCount = isMobile ? MOBILE_INITIAL_COUNT : DESKTOP_INITIAL_COUNT;
  const hasOverflow = filteredProjects.length > initialCount;
  const visibleProjects =
    hasOverflow && !isExpanded
      ? filteredProjects.slice(0, initialCount)
      : filteredProjects;

  const handleToggleExpand = () => {
    if (isExpanded) {
      setIsExpanded(false);
      const section = sectionRef.current;
      if (section && section.getBoundingClientRect().top < 0) {
        const reduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        section.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    } else {
      setIsExpanded(true);
    }
  };

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const wrap = listWrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tween = gsap.fromTo(
      wrap,
      { opacity: 0.4 },
      { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' }
    );

    return () => {
      tween.kill();
    };
  }, [filters.category, filters.role, filters.skill]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setActivePreviewSlug(null);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-snap-section="true"
      className="section section--projects"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <h2 id="projects-heading" className="section-heading">
          프로젝트
        </h2>

        <ProjectFilter
          filters={filters}
          onChangeCategory={(category) =>
            setFilters((prev) => ({ ...prev, category }))
          }
          onChangeRole={(role) => setFilters((prev) => ({ ...prev, role }))}
          onClearSkill={() => setFilters((prev) => ({ ...prev, skill: null }))}
          onReset={resetFilters}
        />

        <div ref={listWrapRef}>
          {filteredProjects.length === 0 ? (
            <div className="project-empty" role="status">
              <p className="project-empty__text">
                선택한 조건에 해당하는 프로젝트가 없습니다.
              </p>
              <button
                type="button"
                className="text-link"
                onClick={resetFilters}
              >
                필터 초기화
              </button>
            </div>
          ) : (
            <>
              <div className="project-grid">
                {visibleProjects.map((project) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    isPreviewActive={activePreviewSlug === project.slug}
                    onRequestPreview={setActivePreviewSlug}
                  />
                ))}
              </div>

              {hasOverflow && (
                <div className="project-more-wrap">
                  <button
                    type="button"
                    className="project-more-btn"
                    onClick={handleToggleExpand}
                    aria-expanded={isExpanded}
                  >
                    <span>
                      {isExpanded
                        ? '프로젝트 접기'
                        : `프로젝트 더보기 (${filteredProjects.length - initialCount})`}
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d={isExpanded ? 'M4 10L8 6L12 10' : 'M4 6L8 10L12 6'}
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
