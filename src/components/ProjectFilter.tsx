'use client';

import React from 'react';
import type { ProjectCategory, ProjectRole } from '@/lib/content';
import type { ProjectFilterState } from '@/lib/projectTransition';

interface ProjectFilterProps {
  filters: ProjectFilterState;
  counts: {
    all: number;
    featured: number;
    side: number;
    filtered: number;
  };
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
  counts,
  onChangeCategory,
  onChangeRole,
  onClearSkill,
  onReset,
}: ProjectFilterProps) {
  const hasActiveFilter =
    filters.category !== 'all' || filters.role !== 'all' || filters.skill !== null;

  return (
    <div className="project-filters" aria-label="프로젝트 필터">
      <div className="project-filters__row">
        <div
          className="filter-tabs"
          role="tablist"
          aria-label="프로젝트 구분 필터"
        >
          {CATEGORY_OPTIONS.map((opt) => {
            const active = filters.category === opt.value;
            const num =
              opt.value === 'all'
                ? counts.all
                : opt.value === 'featured'
                  ? counts.featured
                  : counts.side;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-tab${active ? ' filter-tab--active' : ''}`}
                onClick={() => onChangeCategory(opt.value)}
              >
                <span>{opt.label}</span>
                <span className="filter-tab__count">{num}</span>
              </button>
            );
          })}
        </div>

        <div
          className="filter-roles"
          role="tablist"
          aria-label="담당 역할 필터"
        >
          {ROLE_OPTIONS.map((opt) => {
            const active = filters.role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-role${active ? ' filter-role--active' : ''}`}
                onClick={() => onChangeRole(opt.value)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilter && (
        <div className="project-filters__status">
          <div className="project-filters__active-info">
            <span className="project-filters__result-count">
              <strong>{counts.filtered}</strong>개의 프로젝트 표시 중
            </span>
            {filters.skill && (
              <button
                type="button"
                className="skill-filter-tag"
                onClick={onClearSkill}
                aria-label={`${filters.skill} 기술 필터 해제`}
              >
                <span>기술: {filters.skill}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>

          <button
            type="button"
            className="filter-reset-btn"
            onClick={onReset}
          >
            필터 초기화
          </button>
        </div>
      )}
    </div>
  );
}
