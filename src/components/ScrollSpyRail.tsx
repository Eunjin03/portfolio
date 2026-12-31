'use client';

import React, { useEffect, useState } from 'react';
import { scrollToSectionWithHighlight } from '@/lib/sectionHighlight';
import { Tooltip } from './Tooltip';

export interface ScrollSpySection {
  id: string;
  label: string;
}

interface ScrollSpyRailProps {
  sections: ScrollSpySection[];
  ariaLabel?: string;
  visible?: boolean;
  activeIdOverride?: string;
  onSelect?: (id: string) => void;
}

/**
 * Desktop right-side Scroll Spy indicator reusing the shared Tooltip component.
 */
export function ScrollSpyRail({
  sections,
  ariaLabel = '섹션 목차',
  visible = true,
  activeIdOverride,
  onSelect,
}: ScrollSpyRailProps) {
  const [internalActive, setInternalActive] = useState<string>(
    sections[0]?.id ?? ''
  );

  const activeId = activeIdOverride ?? internalActive;

  useEffect(() => {
    if (activeIdOverride !== undefined) return;
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (intersecting.length > 0) {
          setInternalActive(intersecting[0].target.id);
        }
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: 0 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections, activeIdOverride]);

  if (sections.length === 0) return null;

  const handleClick = (id: string) => {
    if (onSelect) {
      onSelect(id);
      return;
    }
    setInternalActive(id);
    if (id === 'hero') {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    } else {
      scrollToSectionWithHighlight(`#${id}`);
    }
  };

  return (
    <nav
      className={`scroll-spy-rail${visible ? ' scroll-spy-rail--visible' : ''}`}
      aria-label={ariaLabel}
      aria-hidden={!visible}
    >
      {sections.map((section) => {
        const isActive = activeId === section.id;
        return (
          <div key={section.id} className="scroll-spy-rail__item">
            <button
              type="button"
              tabIndex={visible ? 0 : -1}
              className={`scroll-spy-rail__btn ui-tooltip-trigger${
                isActive ? ' scroll-spy-rail__btn--active' : ''
              }`}
              aria-label={`${section.label} 섹션으로 이동`}
              aria-current={isActive ? 'location' : undefined}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                handleClick(section.id);
              }}
            >
              <span className="scroll-spy-rail__dot" aria-hidden="true" />
              <Tooltip content={section.label} placement="left" />
            </button>
          </div>
        );
      })}
    </nav>
  );
}
