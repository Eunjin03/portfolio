'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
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
const STORAGE_EXPANDED_KEY = 'eunjin:portfolio:expanded';

const VALID_CATEGORIES = new Set(['all', 'featured', 'side']);
const VALID_ROLES = new Set(['all', 'Frontend', 'Full Stack', 'PM', 'Design']);

interface ActiveTransition {
  phase: 'opening';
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
  isProjectsExpanded: boolean;
  setProjectsExpanded: (expanded: boolean) => void;
  selectSkillAndScroll: (skillKey: string) => void;
  openProjectWithTransition: (
    project: ProjectItem,
    sourceEl: HTMLElement | null
  ) => void;
  returnToProjectList: (project?: ProjectItem) => void;
  notifyDetailReady: (slug: string, project?: ProjectItem) => void;
  isTransitioning: boolean;
}

const ProjectTransitionContext = createContext<ProjectTransitionContextValue>({
  filters: DEFAULT_FILTERS,
  setFilters: () => {},
  resetFilters: () => {},
  isProjectsExpanded: false,
  setProjectsExpanded: () => {},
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
  const [isProjectsExpanded, setIsProjectsExpandedState] = useState(false);
  const [transition, setTransition] = useState<ActiveTransition | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const transitionRef = useRef<ActiveTransition | null>(null);
  const isClosingRef = useRef(false);
  const shouldAnimateHomeEnterRef = useRef(false);
  const pathnameRef = useRef<string>(pathname);
  const prevPathnameRef = useRef<string>(pathname);
  const activeProjectRef = useRef<ProjectItem | null>(null);
  const detailReadyRef = useRef<string | null>(null);
  const pendingScrollYRef = useRef<number | null>(null);
  const closingTweenRef = useRef<gsap.core.Timeline | null>(null);
  const safetyTimerRef = useRef<number>(0);
  const navTimerRef = useRef<number>(0);

  transitionRef.current = transition;
  pathnameRef.current = pathname;

  const setProjectsExpanded = useCallback((expanded: boolean) => {
    setIsProjectsExpandedState(expanded);
    try {
      window.sessionStorage.setItem(
        STORAGE_EXPANDED_KEY,
        expanded ? 'true' : 'false'
      );
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Prefetch home route while viewing a project detail page so returning is instant
  useEffect(() => {
    if (pathname.startsWith('/projects/')) {
      router.prefetch('/');
    }
  }, [pathname, router]);

  // Hydrate filters & expanded state from URL query params first, then sessionStorage fallback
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

      const savedExpanded = window.sessionStorage.getItem(STORAGE_EXPANDED_KEY);
      if (savedExpanded === 'true') {
        setIsProjectsExpandedState(true);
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

  // Mark smooth home settle when returning via browser Back button
  useEffect(() => {
    const onPopState = () => {
      if (
        pathnameRef.current.startsWith('/projects/') &&
        window.location.pathname === '/'
      ) {
        shouldAnimateHomeEnterRef.current = true;
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Restore saved scroll position & gently settle home page ONLY when returning to '/' from another route
  useIsomorphicLayoutEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (pathname !== '/') {
      return;
    }

    // Reset closing state once home has mounted
    closingTweenRef.current?.kill();
    closingTweenRef.current = null;
    isClosingRef.current = false;
    setIsClosing(false);

    if (prevPath === '/') return;

    let targetY: number | null = pendingScrollYRef.current;
    pendingScrollYRef.current = null;

    try {
      const savedY = window.sessionStorage.getItem(STORAGE_SCROLL_KEY);
      if (savedY !== null) {
        window.sessionStorage.removeItem(STORAGE_SCROLL_KEY);
        const parsed = Number(savedY);
        if (targetY === null && !Number.isNaN(parsed) && parsed >= 0) {
          targetY = parsed;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    let raf1 = 0;
    let raf2 = 0;
    let enterTween: gsap.core.Tween | null = null;

    if (targetY !== null) {
      const y = targetY;
      window.scrollTo({ top: y, behavior: 'auto' });
      raf1 = window.requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'auto' });
        raf2 = window.requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: 'auto' });
        });
      });
    } else {
      const slug = activeProjectRef.current?.slug;
      const card = slug
        ? document.querySelector<HTMLElement>(`[data-project-slug="${slug}"]`)
        : null;
      if (card) {
        card.scrollIntoView({ behavior: 'auto', block: 'center' });
      } else {
        document
          .getElementById('projects')
          ?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }

    const shouldAnimate = shouldAnimateHomeEnterRef.current;
    shouldAnimateHomeEnterRef.current = false;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (shouldAnimate && !reducedMotion) {
      const mainEl = document.querySelector<HTMLElement>('.main-page');
      if (mainEl) {
        const scrollTop = targetY ?? window.scrollY;
        const originY = scrollTop + window.innerHeight / 2;
        enterTween = gsap.fromTo(
          mainEl,
          {
            opacity: 0,
            scale: 1.02,
            transformOrigin: `50% ${originY}px`,
          },
          {
            opacity: 1,
            scale: 1,
            duration: 0.24,
            ease: 'power2.out',
            clearProps: 'transform,opacity,transformOrigin',
          }
        );
      }
    }

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      enterTween?.kill();
    };
  }, [pathname]);

  // Forward opening animation (card rect -> fullscreen, radius 8 -> 0)
  useIsomorphicLayoutEffect(() => {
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
      scale: 1,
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

  const notifyDetailReady = useCallback(
    (slug: string, project?: ProjectItem) => {
      if (project) {
        activeProjectRef.current = project;
      }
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
      if (transitionRef.current || isClosingRef.current) return;

      activeProjectRef.current = project;

      if (pathname === '/') {
        const y = Math.round(window.scrollY);
        pendingScrollYRef.current = y;
        try {
          window.sessionStorage.setItem(STORAGE_SCROLL_KEY, String(y));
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
      if (isClosingRef.current) return;

      const targetProject = project ?? activeProjectRef.current;
      if (targetProject) {
        activeProjectRef.current = targetProject;
      }

      // If still in an opening overlay, clear it immediately before exiting
      if (transitionRef.current) {
        clearOverlay();
      }

      const params = new URLSearchParams();
      if (filters.category !== 'all') params.set('category', filters.category);
      if (filters.role !== 'all') params.set('role', filters.role);
      if (filters.skill) params.set('skill', filters.skill);
      const query = params.toString();
      const targetUrl = query ? `/?${query}` : '/';

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const detailPage = document.querySelector<HTMLElement>('.detail-page');

      if (reducedMotion || !detailPage) {
        router.push(targetUrl, { scroll: false });
        return;
      }

      isClosingRef.current = true;
      setIsClosing(true);
      shouldAnimateHomeEnterRef.current = true;

      const originY = window.scrollY + window.innerHeight / 2;
      const chromeEls = document.querySelectorAll<HTMLElement>(
        '.detail-toc, .detail-progress'
      );

      closingTweenRef.current?.kill();
      const tl = gsap.timeline({
        onComplete: () => {
          router.push(targetUrl, { scroll: false });
        },
      });
      closingTweenRef.current = tl;

      if (chromeEls.length > 0) {
        tl.to(
          chromeEls,
          {
            opacity: 0,
            duration: 0.14,
            ease: 'power2.out',
          },
          0
        );
      }

      tl.to(
        detailPage,
        {
          scale: 0.93,
          opacity: 0,
          transformOrigin: `50% ${originY}px`,
          duration: 0.24,
          ease: 'power2.out',
        },
        0
      );

      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = window.setTimeout(() => {
        isClosingRef.current = false;
        setIsClosing(false);
      }, 1500);
    },
    [router, filters, clearOverlay]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setProjectsExpanded(false);
  }, [setProjectsExpanded]);

  const selectSkillAndScroll = useCallback(
    (skillKey: string) => {
      setFilters({
        category: 'all',
        role: 'all',
        skill: skillKey,
      });
      setProjectsExpanded(false);
      scrollToSectionWithHighlight('#projects');
    },
    [setProjectsExpanded]
  );

  const previewSrc = transition
    ? transition.project.poster ?? transition.project.thumbnail
    : null;

  const transitionScale = transition?.project.thumbnailStyle?.scale ?? 1;
  const transitionPosition = transition?.project.thumbnailStyle?.position ?? '50% 0%';
  const isSide = transition?.project.category === 'side';
  const backdropBg = transition
    ? isSide
      ? '#EEF2F2'
      : transition.project.portrait
        ? transition.project.brandColor
        : '#141717'
    : '#141717';
  const cardBg = transition
    ? isSide
      ? '#F6F7F7'
      : transition.project.portrait
        ? transition.project.brandColor
        : '#141717'
    : '#141717';

  return (
    <ProjectTransitionContext.Provider
      value={{
        filters,
        setFilters,
        resetFilters,
        isProjectsExpanded,
        setProjectsExpanded,
        selectSkillAndScroll,
        openProjectWithTransition,
        returnToProjectList,
        notifyDetailReady,
        isTransitioning: Boolean(transition) || isClosing,
      }}
    >
      {children}

      {transition && (
        <div className="project-transition-layer" aria-hidden="true">
          <div
            ref={backdropRef}
            className="project-transition-layer__backdrop"
            style={{ backgroundColor: backdropBg }}
          />
          <div
            ref={cardRef}
            className="project-transition-layer__card"
            style={{ backgroundColor: cardBg }}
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
