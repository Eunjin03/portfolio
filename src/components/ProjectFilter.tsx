'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ProjectCategory, ProjectRole } from '@/lib/content';
import type { ProjectFilterState } from '@/lib/projectTransition';

interface ProjectFilterProps {
  filters: ProjectFilterState;
  onChangeCategory: (category: 'all' | ProjectCategory) => void;
  onChangeRole: (role: 'all' | ProjectRole) => void;
  onClearSkill: () => void;
  onReset: () => void;
}

const CATEGORY_OPTIONS: { value: 'all' | ProjectCategory; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'featured', label: '대표 프로젝트' },
  { value: 'side', label: '사이드 프로젝트' },
];

const ROLE_OPTIONS: { value: 'all' | ProjectRole; label: string }[] = [
  { value: 'all', label: '전체 역할' },
  { value: 'Frontend', label: 'Frontend' },
  { value: 'Full Stack', label: 'Full Stack' },
  { value: 'PM', label: 'PM' },
  { value: 'Design', label: 'Design' },
];

export function ProjectFilter({
  filters,
  onChangeCategory,
  onChangeRole,
  onClearSkill,
  onReset,
}: ProjectFilterProps) {
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const syncIndicator = useCallback(() => {
    const activeBtn = tabBtnRefs.current[filters.category];
    if (!activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [filters.category]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator]);

  useEffect(() => {
    const tabsEl = tabsRef.current;
    if (!tabsEl) return;
    const ro = new ResizeObserver(syncIndicator);
    ro.observe(tabsEl);
    window.addEventListener('resize', syncIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncIndicator);
    };
  }, [syncIndicator]);

  return (
    <div className="project-filters" aria-label="프로젝트 필터">
      <div className="project-filters__bar">
        <div
          ref={tabsRef}
          className="filter-tabs"
          role="tablist"
          aria-label="프로젝트 구분"
        >
          {CATEGORY_OPTIONS.map((opt) => {
            const active = filters.category === opt.value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  tabBtnRefs.current[opt.value] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-tab${active ? ' filter-tab--active' : ''}`}
                onClick={() => onChangeCategory(opt.value)}
              >
                {opt.label}
              </button>
            );
          })}
          <span
            className={`filter-tabs__indicator${
              indicator.ready ? ' filter-tabs__indicator--ready' : ''
            }`}
            style={{
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              width: `${indicator.width}px`,
            }}
            aria-hidden="true"
          />
        </div>

        <div className="filter-controls">
          {filters.skill && (
            <button
              type="button"
              className="filter-skill-active"
              onClick={onClearSkill}
              aria-label={`${filters.skill} 기술 필터 해제`}
            >
              <span>기술: {filters.skill}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}

          <div className="role-select-wrap">
            <label htmlFor="project-role-select" className="sr-only">
              역할별 보기
            </label>
            <select
              id="project-role-select"
              className="role-select"
              value={filters.role}
              onChange={(e) =>
                onChangeRole(e.target.value as 'all' | ProjectRole)
              }
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <svg
              className="role-select__chevron"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {(filters.category !== 'all' ||
            filters.role !== 'all' ||
            filters.skill !== null) && (
            <button
              type="button"
              className="text-link filter-reset"
              onClick={onReset}
            >
              초기화
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
