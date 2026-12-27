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
import { scrollToSectionWithHighlight } from './sectionHighlight';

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

const VALID_CATEGORIES = new Set(['all', 'featured', 'side']);
const VALID_ROLES = new Set(['all', 'Frontend', 'Full Stack', 'PM', 'Design']);

interface ActiveTransition {
  phase: 'opening' | 'closing';
  project: ProjectItem;
  sourceRect?: {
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
  returnToProjectList: (project?: ProjectItem) => void;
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
  const closingAnimatedRef = useRef(false);
  const safetyTimerRef = useRef<number>(0);
  const navTimerRef = useRef<number>(0);

  // Hydrate filters from URL query params first, then sessionStorage fallback
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qCat = params.get('category');
      const qRole = params.get('role');
      const qSkill = params.get('skill');

      if (qCat || qRole || qSkill) {
        setFilters({
          category:
            qCat && VALID_CATEGORIES.has(qCat)
              ? (qCat as 'all' | ProjectCategory)
              : 'all',
          role:
            qRole && VALID_ROLES.has(qRole)
              ? (qRole as 'all' | ProjectRole)
              : 'all',
          skill: qSkill || null,
        });
      } else {
        const raw = window.sessionStorage.getItem(STORAGE_FILTERS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ProjectFilterState>;
          setFilters({
            category:
              parsed.category && VALID_CATEGORIES.has(parsed.category)
                ? parsed.category
                : 'all',
            role:
              parsed.role && VALID_ROLES.has(parsed.role)
                ? parsed.role
                : 'all',
            skill: parsed.skill ?? null,
          });
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setFiltersHydrated(true);
    }
  }, []);

  // Persist filters in sessionStorage & sync URL query params on home page
  useEffect(() => {
    if (!filtersHydrated) return;
    try {
      window.sessionStorage.setItem(STORAGE_FILTERS_KEY, JSON.stringify(filters));
      if (pathname === '/') {
        const params = new URLSearchParams();
        if (filters.category !== 'all') params.set('category', filters.category);
        if (filters.role !== 'all') params.set('role', filters.role);
        if (filters.skill) params.set('skill', filters.skill);
        const query = params.toString();
        const hash = window.location.hash;
        const nextUrl = query ? `/?${query}${hash}` : `/${hash}`;
        const currUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (nextUrl !== currUrl) {
          window.history.replaceState(null, '', nextUrl);
        }
      }
    } catch {
      // Ignore storage/history errors
    }
  }, [filters, filtersHydrated, pathname]);

  const clearOverlay = useCallback(() => {
    window.clearTimeout(safetyTimerRef.current);
    window.clearTimeout(navTimerRef.current);
    detailReadyRef.current = null;
    closingAnimatedRef.current = false;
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
      duration: 0.24,
      ease: 'power2.out',
      onComplete: clearOverlay,
    });
  }, [clearOverlay]);

  // Restore scroll position & run reverse collapse animation when returning to home page
  useEffect(() => {
    if (pathname !== '/') return;

    let restoredScroll = false;
    try {
      const savedY = window.sessionStorage.getItem(STORAGE_SCROLL_KEY);
      if (savedY !== null) {
        window.sessionStorage.removeItem(STORAGE_SCROLL_KEY);
        const targetY = Number(savedY);
        if (!Number.isNaN(targetY) && targetY >= 0) {
          window.scrollTo({ top: targetY, behavior: 'auto' });
          restoredScroll = true;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    if (transition?.phase === 'closing' && !closingAnimatedRef.current) {
      closingAnimatedRef.current = true;
      const slug = transition.project.slug;

      const runCollapse = () => {
        const backdrop = backdropRef.current;
        const card = cardRef.current;
        if (!backdrop || !card) {
          clearOverlay();
          return;
        }

        const targetMedia = document.querySelector<HTMLElement>(
          `[data-project-slug="${slug}"] .project-card__media`
        );

        if (targetMedia) {
          const rect = targetMedia.getBoundingClientRect();
          const inViewport =
            rect.width > 0 &&
            rect.height > 0 &&
            rect.bottom > 0 &&
            rect.top < window.innerHeight;

          if (inViewport) {
            const tl = gsap.timeline({ onComplete: clearOverlay });
            tl.to(
              backdrop,
              {
                opacity: 0,
                duration: 0.36,
                ease: 'power2.out',
              },
              0.08
            )
              .to(
                card,
                {
                  left: rect.left,
                  top: rect.top,
                  width: rect.width,
                  height: rect.height,
                  borderRadius: 8,
                  duration: 0.46,
                  ease: 'power3.inOut',
                },
                0
              )
              .to(
                card,
                {
                  opacity: 0,
                  duration: 0.16,
                  ease: 'power2.out',
                },
                0.42
              );
            return;
          }
        }

        // Fallback if card isn't mounted or outside viewport
        if (!restoredScroll) {
          const section = document.getElementById('projects');
          section?.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        fadeOutOverlay();
      };

      // Allow restored scroll & hydrated filter/expanded cards to render first
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(runCollapse);
      });
    }
  }, [pathname, transition, clearOverlay, fadeOutOverlay]);

  // Forward opening animation (card rect -> fullscreen, radius 8 -> 0)
  useEffect(() => {
    if (!transition || transition.phase !== 'opening' || transition.expanded) return;

    const backdrop = backdropRef.current;
    const card = cardRef.current;
    const sourceRect = transition.sourceRect;
    if (!backdrop || !card || !sourceRect) return;

    const { project } = transition;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    gsap.set(backdrop, { opacity: 0 });
    gsap.set(card, {
      left: sourceRect.left,
      top: sourceRect.top,
      width: sourceRect.width,
      height: sourceRect.height,
      borderRadius: 8,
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
        duration: 0.32,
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
        duration: 0.52,
        ease: 'power3.inOut',
      },
      0.04
    );

    navTimerRef.current = window.setTimeout(() => {
      router.push(`/projects/${project.slug}`);
    }, 80);

    safetyTimerRef.current = window.setTimeout(() => {
      fadeOutOverlay();
    }, 1800);

    return () => {
      tl.kill();
    };
  }, [transition, router, fadeOutOverlay]);

  // Reverse closing overlay setup (starts fullscreen at radius 0)
  useEffect(() => {
    if (!transition || transition.phase !== 'closing') return;
    if (pathname === '/') return;

    const backdrop = backdropRef.current;
    const card = cardRef.current;
    if (!backdrop || !card) return;

    gsap.set(backdrop, { opacity: 1 });
    gsap.set(card, {
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      borderRadius: 0,
      opacity: 1,
    });
  }, [transition, pathname]);

  const notifyDetailReady = useCallback(
    (slug: string) => {
      detailReadyRef.current = slug;
      setTransition((curr) => {
        if (!curr || curr.phase !== 'opening' || curr.project.slug !== slug) {
          return curr;
        }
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
      if (pathname === '/') {
        try {
          window.sessionStorage.setItem(
            STORAGE_SCROLL_KEY,
            String(Math.round(window.scrollY))
          );
        } catch {
          // Ignore storage errors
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
        phase: 'opening',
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

  const returnToProjectList = useCallback(
    (project?: ProjectItem) => {
      const params = new URLSearchParams();
      if (filters.category !== 'all') params.set('category', filters.category);
      if (filters.role !== 'all') params.set('role', filters.role);
      if (filters.skill) params.set('skill', filters.skill);
      const query = params.toString();

      let hasSavedScroll = false;
      try {
        hasSavedScroll =
          window.sessionStorage.getItem(STORAGE_SCROLL_KEY) !== null;
      } catch {}

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (project && !reducedMotion && hasSavedScroll) {
        closingAnimatedRef.current = false;
        setTransition({
          phase: 'closing',
          project,
          expanded: true,
        });

        safetyTimerRef.current = window.setTimeout(() => {
          clearOverlay();
        }, 1800);

        navTimerRef.current = window.setTimeout(() => {
          router.push(query ? `/?${query}` : '/', { scroll: false });
        }, 30);
        return;
      }

      if (hasSavedScroll) {
        router.push(query ? `/?${query}` : '/', { scroll: false });
        return;
      }

      router.push(query ? `/?${query}#projects` : '/#projects');
    },
    [router, filters, clearOverlay]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const selectSkillAndScroll = useCallback((skillKey: string) => {
    setFilters({
      category: 'all',
      role: 'all',
      skill: skillKey,
    });
    scrollToSectionWithHighlight('#projects');
  }, []);

  const previewSrc = transition
    ? transition.phase === 'closing'
      ? transition.project.thumbnail ?? transition.project.poster
      : transition.project.poster ?? transition.project.thumbnail
    : null;

  const transitionScale = transition?.project.thumbnailStyle?.scale ?? 1;
  const transitionPosition = transition?.project.thumbnailStyle?.position ?? '50% 0%';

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
        <div className="project-transition-layer" aria-hidden="true">
          <div
            ref={backdropRef}
            className="project-transition-layer__backdrop"
            style={{
              backgroundColor: transition.project.portrait
                ? transition.project.brandColor
                : '#141717',
            }}
          />
          <div
            ref={cardRef}
            className="project-transition-layer__card"
            style={{
              backgroundColor: transition.project.portrait
                ? transition.project.brandColor
                : '#141717',
            }}
          >
            {previewSrc && (
              <img
                src={previewSrc}
                alt=""
                className="project-transition-layer__img"
                style={{
                  objectPosition: transitionPosition,
                  transformOrigin: transitionPosition,
                  transform:
                    transitionScale !== 1
                      ? `scale(${transitionScale})`
                      : undefined,
                }}
              />
            )}
          </div>
        </div>
      )}
    </ProjectTransitionContext.Provider>
  );
}
