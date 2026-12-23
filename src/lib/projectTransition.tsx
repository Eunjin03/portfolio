'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import type { ProjectCategory, ProjectItem, ProjectRole } from './content';

export interface ProjectFilterState {
  category: 'all' | ProjectCategory;
  role: 'all' | ProjectRole;
  skill: string | null;
}

const DEFAULT_FILTERS: ProjectFilterState = {
  category: 'all',
  role: 'all',
  skill: null,
};

const STORAGE_FILTERS_KEY = 'eunjin:portfolio:filters';
const STORAGE_SCROLL_KEY = 'eunjin:portfolio:returnScrollY';

interface ActiveTransition {
  project: ProjectItem;
  sourceRect: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  expanded: boolean;
}

interface ProjectTransitionContextValue {
  filters: ProjectFilterState;
  setFilters: React.Dispatch<React.SetStateAction<ProjectFilterState>>;
  resetFilters: () => void;
  selectSkillAndScroll: (skillKey: string) => void;
  openProjectWithTransition: (
    project: ProjectItem,
    sourceEl: HTMLElement | null
  ) => void;
  returnToProjectList: () => void;
  notifyDetailReady: (slug: string) => void;
  isTransitioning: boolean;
}

const ProjectTransitionContext = createContext<ProjectTransitionContextValue>({
  filters: DEFAULT_FILTERS,
  setFilters: () => {},
  resetFilters: () => {},
  selectSkillAndScroll: () => {},
  openProjectWithTransition: () => {},
  returnToProjectList: () => {},
  notifyDetailReady: () => {},
  isTransitioning: false,
});

export function useProjectTransition() {
  return useContext(ProjectTransitionContext);
}

export function ProjectTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [filters, setFilters] = useState<ProjectFilterState>(DEFAULT_FILTERS);
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const [transition, setTransition] = useState<ActiveTransition | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const detailReadyRef = useRef<string | null>(null);
  const safetyTimerRef = useRef<number>(0);
  const navTimerRef = useRef<number>(0);

  // Hydrate saved filters from sessionStorage
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_FILTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProjectFilterState>;
        setFilters({
          category: parsed.category ?? 'all',
          role: parsed.role ?? 'all',
          skill: parsed.skill ?? null,
        });
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setFiltersHydrated(true);
    }
  }, []);

  // Persist filters whenever updated
  useEffect(() => {
    if (!filtersHydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_FILTERS_KEY, JSON.stringify(filters));
    } catch {
      // Ignore storage access errors
    }
  }, [filters, filtersHydrated]);

  // Restore scroll position when returning to home page
  useEffect(() => {
    if (pathname !== '/') return;
    try {
      const savedY = window.sessionStorage.getItem(STORAGE_SCROLL_KEY);
      if (savedY !== null) {
        window.sessionStorage.removeItem(STORAGE_SCROLL_KEY);
        const targetY = Number(savedY);
        if (!Number.isNaN(targetY) && targetY >= 0) {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, behavior: 'auto' });
          });
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [pathname]);

  const clearOverlay = useCallback(() => {
    window.clearTimeout(safetyTimerRef.current);
    window.clearTimeout(navTimerRef.current);
    detailReadyRef.current = null;
    setTransition(null);
  }, []);

  const fadeOutOverlay = useCallback(() => {
    const backdrop = backdropRef.current;
    const card = cardRef.current;
    if (!backdrop || !card) {
      clearOverlay();
      return;
    }

    gsap.to([backdrop, card], {
      opacity: 0,
      duration: 0.28,
      ease: 'power2.out',
      onComplete: clearOverlay,
    });
  }, [clearOverlay]);

  // Animate shared element expansion when transition state starts
  useEffect(() => {
    if (!transition || transition.expanded) return;

    const backdrop = backdropRef.current;
    const card = cardRef.current;
    if (!backdrop || !card) return;

    const { sourceRect, project } = transition;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    gsap.set(backdrop, { opacity: 0 });
    gsap.set(card, {
      left: sourceRect.left,
      top: sourceRect.top,
      width: sourceRect.width,
      height: sourceRect.height,
      borderRadius: 12,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        setTransition((prev) => (prev ? { ...prev, expanded: true } : null));
        if (detailReadyRef.current === project.slug) {
          fadeOutOverlay();
        }
      },
    });

    tl.to(
      backdrop,
      {
        opacity: 1,
        duration: 0.34,
        ease: 'power2.out',
      },
      0
    ).to(
      card,
      {
        left: 0,
        top: 0,
        width: vw,
        height: vh,
        borderRadius: 0,
        duration: 0.56,
        ease: 'power3.inOut',
      },
      0.04
    );

    // Start route transition immediately alongside expansion for zero perceived wait
    navTimerRef.current = window.setTimeout(() => {
      router.push(`/projects/${project.slug}`);
    }, 80);

    // Failsafe so overlay can never get stuck
    safetyTimerRef.current = window.setTimeout(() => {
      fadeOutOverlay();
    }, 1800);

    return () => {
      tl.kill();
    };
  }, [transition, router, fadeOutOverlay]);

  const notifyDetailReady = useCallback(
    (slug: string) => {
      detailReadyRef.current = slug;
      setTransition((curr) => {
        if (!curr || curr.project.slug !== slug) return curr;
        if (curr.expanded) {
          window.requestAnimationFrame(() => fadeOutOverlay());
        }
        return curr;
      });
    },
    [fadeOutOverlay]
  );

  const openProjectWithTransition = useCallback(
    (project: ProjectItem, sourceEl: HTMLElement | null) => {
      // Persist current scroll position for smooth back-to-list restoration
      if (pathname === '/') {
        try {
          window.sessionStorage.setItem(
            STORAGE_SCROLL_KEY,
            String(Math.round(window.scrollY))
          );
        } catch {
          // Ignore storage access errors
        }
      }

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (reducedMotion || !sourceEl) {
        router.push(`/projects/${project.slug}`);
        return;
      }

      const rect = sourceEl.getBoundingClientRect();
      detailReadyRef.current = null;
      setTransition({
        project,
        sourceRect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        expanded: false,
      });
    },
    [pathname, router]
  );

  const returnToProjectList = useCallback(() => {
    router.push('/');
  }, [router]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const selectSkillAndScroll = useCallback((skillKey: string) => {
    setFilters({
      category: 'all',
      role: 'all',
      skill: skillKey,
    });
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const previewSrc = transition
    ? transition.project.poster ?? transition.project.thumbnail
    : null;

  return (
    <ProjectTransitionContext.Provider
      value={{
        filters,
        setFilters,
        resetFilters,
        selectSkillAndScroll,
        openProjectWithTransition,
        returnToProjectList,
        notifyDetailReady,
        isTransitioning: Boolean(transition),
      }}
    >
      {children}

      {transition && (
        <div
          className="project-transition-layer"
          aria-hidden="true"
        >
          <div
            ref={backdropRef}
            className="project-transition-layer__backdrop"
            style={{
              backgroundColor: transition.project.portrait
                ? transition.project.brandColor
                : '#101515',
            }}
          />
          <div
            ref={cardRef}
            className={`project-transition-layer__card${
              transition.project.portrait
                ? ' project-transition-layer__card--portrait'
                : ''
            }${
              transition.project.trimLetterbox
                ? ' project-transition-layer__card--trim'
                : ''
            }`}
            style={{
              backgroundColor: transition.project.portrait
                ? transition.project.brandColor
                : '#101515',
            }}
          >
            {previewSrc && (
              <img
                src={previewSrc}
                alt=""
                className="project-transition-layer__img"
              />
            )}
          </div>
        </div>
      )}
    </ProjectTransitionContext.Provider>
  );
}
