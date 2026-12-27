'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { projectMatchesSkill, type ProjectItem } from '@/lib/content';
import { useProjectTransition } from '@/lib/projectTransition';
import { ProjectFilter } from './ProjectFilter';
import { ProjectCard } from './ProjectCard';

gsap.registerPlugin(Flip);

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

const MOBILE_INITIAL_COUNT = 3;
const DESKTOP_INITIAL_COUNT = 9;
const STORAGE_EXPANDED_KEY = 'eunjin:portfolio:expanded';

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { filters, setFilters, resetFilters } = useProjectTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const prevFilterSigRef = useRef<string | null>(null);

  const [activePreviewSlug, setActivePreviewSlug] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Restore expanded state when returning from detail page
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_EXPANDED_KEY);
      if (saved === 'true') {
        setIsExpanded(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const captureFlipState = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll('.project-card');
    if (cards.length > 0) {
      flipStateRef.current = Flip.getState(cards);
    }
  };

  const filterSig = `${filters.category}|${filters.role}|${filters.skill ?? ''}`;

  useEffect(() => {
    if (prevFilterSigRef.current === null) {
      prevFilterSigRef.current = filterSig;
      return;
    }
    if (prevFilterSigRef.current !== filterSig) {
      prevFilterSigRef.current = filterSig;
      setIsExpanded(false);
      try {
        window.sessionStorage.setItem(STORAGE_EXPANDED_KEY, 'false');
      } catch {}
    }
  }, [filterSig]);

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

  const visibleKey = visibleProjects.map((p) => p.slug).join(',');

  // GSAP Flip layout animation + smooth enter fade on filter/expand change
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const grid = gridRef.current;
    if (!grid) return;

    const anim = Flip.from(state, {
      targets: grid.querySelectorAll('.project-card'),
      duration: 0.34,
      ease: 'power2.out',
      stagger: 0.015,
      simple: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', stagger: 0.02, clearProps: 'transform,opacity' }
        ),
    });

    return () => {
      anim.kill();
    };
  }, [visibleKey]);

  const handleToggleExpand = () => {
    captureFlipState();
    if (isExpanded) {
      setIsExpanded(false);
      try {
        window.sessionStorage.setItem(STORAGE_EXPANDED_KEY, 'false');
      } catch {}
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
      try {
        window.sessionStorage.setItem(STORAGE_EXPANDED_KEY, 'true');
      } catch {}
    }
  };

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
          onChangeCategory={(category) => {
            captureFlipState();
            setFilters((prev) => ({ ...prev, category }));
          }}
          onChangeRole={(role) => {
            captureFlipState();
            setFilters((prev) => ({ ...prev, role }));
          }}
          onClearSkill={() => {
            captureFlipState();
            setFilters((prev) => ({ ...prev, skill: null }));
          }}
          onReset={() => {
            captureFlipState();
            resetFilters();
          }}
        />

        <div>
          {filteredProjects.length === 0 ? (
            <div className="project-empty" role="status">
              <p className="project-empty__text">
                선택한 조건에 해당하는 프로젝트가 없습니다.
              </p>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  captureFlipState();
                  resetFilters();
                }}
              >
                필터 초기화
              </button>
            </div>
          ) : (
            <>
              <div ref={gridRef} className="project-grid">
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
