'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { ProjectItem } from '@/lib/content';
import { loadServiceFont } from '@/lib/serviceFonts';
import { useProjectTransition } from '@/lib/projectTransition';
import { ProjectFilter } from './ProjectFilter';
import { ProjectCard } from './ProjectCard';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

function matchesSkillFilter(project: ProjectItem, skillKey: string): boolean {
  const needle = skillKey.toLowerCase();
  return project.techStack.some((tech) => {
    const t = tech.toLowerCase();
    return t === needle || t.includes(needle) || needle.includes(t);
  });
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { filters, setFilters, resetFilters } = useProjectTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [activePreviewSlug, setActivePreviewSlug] = useState<string | null>(null);
  const isFirstRenderRef = useRef(true);

  // Lazy-load project fonts only when Projects section approaches viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          projects.forEach((p) => loadServiceFont(p.fontKey));
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [projects]);

  const counts = useMemo(() => {
    const featured = projects.filter((p) => p.featured).length;
    const side = projects.length - featured;
    return { all: projects.length, featured, side };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (filters.category !== 'all' && project.category !== filters.category) {
        return false;
      }
      if (filters.role !== 'all' && !project.roles.includes(filters.role)) {
        return false;
      }
      if (filters.skill && !matchesSkillFilter(project, filters.skill)) {
        return false;
      }
      return true;
    });
  }, [projects, filters]);

  // Smooth reorder transition on filter changes
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const grid = gridRef.current;
    if (!grid) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = grid.querySelectorAll('.project-card');
    if (cards.length === 0) return;

    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
      }
    );

    return () => {
      tween.kill();
    };
  }, [filters.category, filters.role, filters.skill]);

  // Pause preview when section scrolls away or tab becomes hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setActivePreviewSlug(null);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section section--projects"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <div className="section-head">
          <div>
            <span className="en-label">Projects</span>
            <h2 id="projects-heading" className="section-heading">
              프로젝트
              <span className="section-count" aria-label={`총 ${projects.length}개`}>
                {filteredProjects.length}
              </span>
            </h2>
          </div>
          <p className="section-lead">
            대표 프로젝트를 선택하면 실제 서비스 시연 영상과 문제 해결 과정을 자세히 확인할 수 있습니다.
          </p>
        </div>

        <ProjectFilter
          filters={filters}
          counts={{ ...counts, filtered: filteredProjects.length }}
          onChangeCategory={(category) =>
            setFilters((prev) => ({ ...prev, category }))
          }
          onChangeRole={(role) => setFilters((prev) => ({ ...prev, role }))}
          onClearSkill={() => setFilters((prev) => ({ ...prev, skill: null }))}
          onReset={resetFilters}
        />

        {filteredProjects.length > 0 ? (
          <div ref={gridRef} className="project-grid">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                isPreviewActive={activePreviewSlug === project.slug}
                onRequestPreview={setActivePreviewSlug}
              />
            ))}
          </div>
        ) : (
          <div className="project-empty" role="status">
            <p className="project-empty__text">
              선택한 조건에 해당하는 프로젝트가 없습니다.
            </p>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={resetFilters}
            >
              필터 초기화
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
