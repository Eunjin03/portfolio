'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ReelProject, SiteContent } from '@/lib/content';
import { useSmoothScroll } from './SmoothScrollProvider';
import { ProjectSlide } from './ProjectSlide';

gsap.registerPlugin(ScrollTrigger);

interface HeroReelStageProps {
  hero: SiteContent['hero'];
  owner: SiteContent['owner'];
  projects: ReelProject[];
}

interface CharToken {
  char: string;
  globalIndex: number;
  isHighlight: boolean;
  highlightIndex: number;
}

interface WordGroup {
  chars: CharToken[];
  hasTrailingSpace: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(x: number) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

const HERO_SCROLL_MULTIPLIER = 1.35; // <= 1.5x viewport height
const PEEK_IDLE_MS = 4000;
const SETTLED_NONE = -2;
const SETTLED_HERO = -1;

export function HeroReelStage({ hero, owner, projects }: HeroReelStageProps) {
  const { scrollTo, isNavScrolling } = useSmoothScroll();

  const stageRef = useRef<HTMLElement | null>(null);
  const quoteShellRef = useRef<HTMLDivElement | null>(null);
  const citationRef = useRef<HTMLParagraphElement | null>(null);
  const identityRef = useRef<HTMLDivElement | null>(null);
  const feTurbRef = useRef<SVGFETurbulenceElement | null>(null);
  const feDispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const charElsRef = useRef<(HTMLSpanElement | null)[]>([]);

  const slideLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const peekInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slideMediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slideHudRefs = useRef<(HTMLDivElement | null)[]>([]);
  const linearSlideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [typedCount, setTypedCount] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(-1);
  const [stageInView, setStageInView] = useState(true);
  const [peekNextIndex, setPeekNextIndex] = useState(-1);

  const typingCompletedRef = useRef(false);
  const activeSlideIndexRef = useRef(-1);
  const settledSlideRef = useRef(SETTLED_HERO);
  const stageInViewRef = useRef(true);
  const peekTimerRef = useRef<number>(0);

  activeSlideIndexRef.current = activeSlideIndex;
  stageInViewRef.current = stageInView;

  const totalProjects = projects.length;
  const firstProject = projects[0];
  const restProjects = useMemo(() => projects.slice(1), [projects]);

  const { words, totalChars } = useMemo(() => {
    const quote = hero.quote;
    const hlStart = quote.indexOf(hero.highlight);
    const hlLen = hero.highlight.length;
    const hlEnd = hlStart >= 0 ? hlStart + hlLen : -1;

    const groups: WordGroup[] = [];
    let currentChars: CharToken[] = [];

    for (let i = 0; i < quote.length; i += 1) {
      const ch = quote[i];
      if (ch === ' ') {
        if (currentChars.length > 0) {
          groups.push({ chars: currentChars, hasTrailingSpace: true });
          currentChars = [];
        }
      } else {
        const isHighlight = hlStart >= 0 && i >= hlStart && i < hlEnd;
        currentChars.push({
          char: ch,
          globalIndex: i,
          isHighlight,
          highlightIndex: isHighlight ? i - hlStart : -1,
        });
      }
    }

    if (currentChars.length > 0) {
      groups.push({ chars: currentChars, hasTrailingSpace: false });
    }

    return { words: groups, totalChars: quote.length };
  }, [hero.quote, hero.highlight]);

  // Detect prefers-reduced-motion & mobile viewport/pointer
  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqWidth = window.matchMedia('(max-width: 768px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');

    const sync = () => {
      const reduced = mqReduced.matches;
      const mobile = mqWidth.matches || mqCoarse.matches;
      setReducedMotion(reduced);
      setIsMobile(mobile);

      if (reduced) {
        typingCompletedRef.current = true;
        setTypedCount(totalChars);
        setTypingDone(true);
        setCursorVisible(false);
        setActiveSlideIndex(0);
      }
    };

    sync();
    mqReduced.addEventListener('change', sync);
    mqWidth.addEventListener('change', sync);
    mqCoarse.addEventListener('change', sync);

    return () => {
      mqReduced.removeEventListener('change', sync);
      mqWidth.removeEventListener('change', sync);
      mqCoarse.removeEventListener('change', sync);
    };
  }, [totalChars]);

  // Typing animation (never blocks scrolling)
  useEffect(() => {
    if (reducedMotion || typingCompletedRef.current) return;

    let cancelled = false;
    let timerId = 0;
    let cursorTimerId = 0;
    let current = 0;

    const step = () => {
      if (cancelled || typingCompletedRef.current) return;
      current += 1;
      setTypedCount(current);

      if (current >= totalChars) {
        typingCompletedRef.current = true;
        timerId = window.setTimeout(() => {
          if (!cancelled) setTypingDone(true);
        }, 160);
        cursorTimerId = window.setTimeout(() => {
          if (!cancelled) setCursorVisible(false);
        }, 520);
        return;
      }

      const prevChar = hero.quote[current - 1];
      const delay = prevChar === ' ' ? 86 : 48;
      timerId = window.setTimeout(step, delay);
    };

    timerId = window.setTimeout(step, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      window.clearTimeout(cursorTimerId);
    };
  }, [hero.quote, totalChars, reducedMotion]);

  // Continuous scrubbed cover + 30% auto-complete scroll optimization
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    const desktopReelMode = !isMobile && totalProjects > 1;
    let snapTimer = 0;
    let prevScrolled = 0;
    let lastDir = 1;
    let lastUserInputAt = 0;
    let isAutoSnapping = false;
    let autoSnapResetTimer = 0;

    const triggerSmoothAutoScroll = (targetY: number, duration = 0.78) => {
      if (Math.abs(window.scrollY - targetY) <= 8) return;
      isAutoSnapping = true;
      scrollTo(targetY, { duration, lockAutoScroll: false });
      window.clearTimeout(autoSnapResetTimer);
      autoSnapResetTimer = window.setTimeout(() => {
        isAutoSnapping = false;
      }, Math.round(duration * 1000) + 90);
    };

    const onWheelInput = (e: WheelEvent) => {
      lastUserInputAt = performance.now();
      if (isAutoSnapping && Math.sign(e.deltaY) !== 0 && Math.sign(e.deltaY) !== lastDir) {
        isAutoSnapping = false;
        window.clearTimeout(autoSnapResetTimer);
      }
    };

    const onKeyInput = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        lastUserInputAt = performance.now();
      }
    };

    window.addEventListener('wheel', onWheelInput, { passive: true });
    window.addEventListener('keydown', onKeyInput, { passive: true });

    const applyHeroProgress = (p: number, slide1CoverP = 0) => {
      if (p > 0.015 && !typingCompletedRef.current) {
        typingCompletedRef.current = true;
        setTypedCount(totalChars);
        setTypingDone(true);
        setCursorVisible(false);
      }

      const w = clamp(p / 0.86, 0, 1);
      const amp = 13 * Math.pow(w, 0.72);
      const blurPx = 20 * Math.pow(w, 1.4);
      const textOpacity = 1 - smoothstep(0.16, 0.94, w);

      const chars = charElsRef.current;
      for (let i = 0; i < chars.length; i += 1) {
        const el = chars[i];
        if (!el) continue;
        if (w <= 0.001) {
          el.style.transform = 'translate3d(0, 0, 0)';
        } else {
          const y = Math.sin(i * 0.42 - w * Math.PI * 3.6) * amp;
          el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
      }

      if (citationRef.current) {
        if (w <= 0.001) {
          citationRef.current.style.transform = '';
        } else {
          const cy = Math.sin(2.4 - w * Math.PI * 2.8) * (amp * 0.55);
          citationRef.current.style.transform = `translate3d(0, ${cy.toFixed(2)}px, 0)`;
        }
      }

      if (identityRef.current) {
        if (w <= 0.001) {
          identityRef.current.style.transform = 'translate3d(0, 0, 0)';
        } else {
          const iy = Math.sin(1.1 - w * Math.PI * 2.4) * (amp * 0.45);
          identityRef.current.style.transform = `translate3d(0, ${iy.toFixed(2)}px, 0)`;
        }
      }

      if (quoteShellRef.current) {
        quoteShellRef.current.style.opacity = textOpacity.toFixed(3);
        quoteShellRef.current.style.visibility = textOpacity <= 0.005 ? 'hidden' : 'visible';
        if (w <= 0.01) {
          quoteShellRef.current.style.filter = 'none';
          if (feDispRef.current) feDispRef.current.setAttribute('scale', '0');
        } else if (!isMobile && feDispRef.current && feTurbRef.current) {
          const dispScale = 28 * Math.pow(w, 1.15);
          const freqY = 0.036 + w * 0.028;
          feDispRef.current.setAttribute('scale', dispScale.toFixed(1));
          feTurbRef.current.setAttribute('baseFrequency', `0.012 ${freqY.toFixed(4)}`);
          quoteShellRef.current.style.filter = `url(#hero-water-ripple) blur(${blurPx.toFixed(2)}px)`;
        } else {
          quoteShellRef.current.style.filter = `blur(${blurPx.toFixed(2)}px)`;
        }
      }

      // Slide 0 (BTMS) rises & crossfades with dissolving quote
      const r = clamp((p - 0.26) / 0.7, 0, 1);
      const easedR = easeOutCubic(r);
      const projOpacity = clamp(r * 1.45, 0, 1);
      const projTranslateY = (1 - easedR) * 100;

      const slide0 = slideLayerRefs.current[0];
      const media0 = slideMediaRefs.current[0];
      const hud0 = slideHudRefs.current[0];

      if (slide0) {
        slide0.style.transform = `translate3d(0, ${projTranslateY.toFixed(2)}%, 0)`;
        slide0.style.opacity = projOpacity.toFixed(3);
      }

      if (media0) {
        const enterScale = 1.05 - easedR * 0.05;
        media0.style.transform = `scale(${enterScale.toFixed(4)})`;
      }

      if (hud0) {
        const enterHud = smoothstep(0.58, 0.96, p);
        const exitHud = 1 - smoothstep(0.05, 0.45, slide1CoverP);
        const finalOpacity = enterHud * exitHud;
        hud0.style.opacity = finalOpacity.toFixed(3);
        hud0.style.transform = `translate3d(0, ${((1 - enterHud) * 20).toFixed(2)}px, 0)`;
      }

      return easedR;
    };

    const handleUpdate = (self: ScrollTrigger, immediate = false) => {
      const vh = window.innerHeight || 1;
      const heroDist = vh * HERO_SCROLL_MULTIPLIER;
      const reelStep = vh;
      const totalTravel = Math.max(1, self.end - self.start);
      const scrolledPx = self.progress * totalTravel;

      const delta = scrolledPx - prevScrolled;
      if (!isAutoSnapping && Math.abs(delta) > 0.5) {
        lastDir = delta > 0 ? 1 : -1;
      }
      prevScrolled = scrolledPx;

      if (!desktopReelMode) {
        const heroP = clamp(scrolledPx / heroDist, 0, 1);
        applyHeroProgress(heroP, 0);
        settledSlideRef.current = heroP <= 0.02 ? SETTLED_HERO : SETTLED_NONE;
        if (heroP > 0.35 && scrolledPx < totalTravel + vh * 0.4) {
          setActiveSlideIndex((prev) => (prev <= 0 ? 0 : prev));
        } else if (heroP <= 0.35) {
          setActiveSlideIndex(-1);
        }
        return;
      }

      const heroP = clamp(scrolledPx / heroDist, 0, 1);
      const reelTravel = Math.max(0, scrolledPx - heroDist);
      const maxReelTravel = (totalProjects - 1) * reelStep;

      const segProgresses: number[] = [1];
      for (let k = 1; k < totalProjects; k += 1) {
        const segStart = (k - 1) * reelStep;
        const segP = clamp((reelTravel - segStart) / reelStep, 0, 1);
        segProgresses[k] = segP;
      }

      const btmsVisibleFraction = applyHeroProgress(heroP, segProgresses[1] ?? 0);

      for (let k = 1; k < totalProjects; k += 1) {
        const segP = segProgresses[k];
        const nextSegP = segProgresses[k + 1] ?? 0;
        const eased = easeOutCubic(segP);
        const layer = slideLayerRefs.current[k];
        const media = slideMediaRefs.current[k];
        const hud = slideHudRefs.current[k];

        if (layer) {
          const yPct = (1 - eased) * 100;
          layer.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
        }

        if (media) {
          const enterScale = 1.04 - eased * 0.04;
          media.style.transform = `scale(${enterScale.toFixed(4)})`;
        }

        if (hud) {
          const enterHud = smoothstep(0.42, 0.92, segP);
          const exitHud = 1 - smoothstep(0.05, 0.45, nextSegP);
          const hudOpacity = enterHud * exitHud;
          hud.style.opacity = hudOpacity.toFixed(3);
          hud.style.transform = `translate3d(0, ${((1 - enterHud) * 18).toFixed(2)}px, 0)`;
        }
      }

      if (scrolledPx < heroDist) {
        setActiveSlideIndex(heroP > 0.35 ? 0 : -1);
      } else {
        const rawIdx = reelTravel / reelStep;
        setActiveSlideIndex(clamp(Math.round(rawIdx), 0, totalProjects - 1));
      }

      // 현재 어떤 화면(메인 표지 -1 또는 릴 0..N-2)에 정착했는지 기록 (마지막 슬라이드는 peek 제외)
      let settled = SETTLED_NONE;
      if (heroP <= 0.02) {
        settled = SETTLED_HERO;
      } else if (heroP >= 0.97 && (segProgresses[1] ?? 0) <= 0.02) {
        settled = 0;
      } else {
        for (let k = 1; k < totalProjects - 1; k += 1) {
          if (segProgresses[k] >= 0.97 && (segProgresses[k + 1] ?? 0) <= 0.02) {
            settled = k;
            break;
          }
        }
      }
      settledSlideRef.current = settled;

      // 30% 자동 완성 스크롤 (실제 사용자 휠/키보드 스크롤 시에만 동작 — 헤더 네비게이션 이동은 방해하지 않음)
      window.clearTimeout(snapTimer);
      const isRecentUserScroll = performance.now() - lastUserInputAt < 500;
      if (immediate || isAutoSnapping || isNavScrolling() || !isRecentUserScroll) return;

      if (scrolledPx > 12 && scrolledPx < heroDist - 10) {
        if (lastDir > 0 && btmsVisibleFraction >= 0.3) {
          triggerSmoothAutoScroll(self.start + heroDist, 0.78);
        } else if (lastDir < 0 && btmsVisibleFraction > 0.02 && btmsVisibleFraction <= 0.7) {
          snapTimer = window.setTimeout(() => {
            if (!isAutoSnapping) triggerSmoothAutoScroll(self.start, 0.78);
          }, 90);
        }
      } else if (reelTravel > 10 && reelTravel < maxReelTravel - 10) {
        const rawIdx = reelTravel / reelStep;
        const base = Math.floor(rawIdx);
        const frac = rawIdx - base;
        const visibleRise = easeOutCubic(frac); // 실제 화면에 올라온 비율 (0..1)

        if (lastDir > 0 && visibleRise >= 0.3 && frac < 0.96) {
          const nextIdx = Math.min(totalProjects - 1, base + 1);
          triggerSmoothAutoScroll(self.start + heroDist + nextIdx * reelStep, 0.78);
        } else if (lastDir < 0 && 1 - visibleRise >= 0.3 && frac > 0.04) {
          triggerSmoothAutoScroll(self.start + heroDist + base * reelStep, 0.78);
        } else if (frac > 0.04 && frac < 0.96) {
          snapTimer = window.setTimeout(() => {
            if (isAutoSnapping) return;
            const settleIdx = lastDir > 0 && visibleRise >= 0.25 ? Math.min(totalProjects - 1, base + 1) : base;
            triggerSmoothAutoScroll(self.start + heroDist + settleIdx * reelStep, 0.72);
          }, 140);
        }
      }
    };

    const st = ScrollTrigger.create({
      trigger: stage,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => handleUpdate(self, false),
      onLeave: () => {
        window.clearTimeout(snapTimer);
      },
    });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      handleUpdate(st, true);
    });

    return () => {
      window.removeEventListener('wheel', onWheelInput);
      window.removeEventListener('keydown', onKeyInput);
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimer);
      window.clearTimeout(autoSnapResetTimer);
      st.kill();
    };
  }, [isMobile, reducedMotion, totalChars, totalProjects, scrollTo, isNavScrolling]);

  // Pause reel videos once the stage scrolls out of view
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => setStageInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // Mobile simple sequential slide playback observer
  useEffect(() => {
    if (!isMobile || reducedMotion) return;

    const nodes = linearSlideRefs.current.filter(
      (node): node is HTMLDivElement => node !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idxAttr = entry.target.getAttribute('data-slide-index');
          if (!idxAttr) continue;
          const idx = Number(idxAttr);
          if (entry.isIntersecting) {
            setActiveSlideIndex(idx);
          } else {
            setActiveSlideIndex((prev) => (prev === idx ? -1 : prev));
          }
        }
      },
      { threshold: 0.55 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [isMobile, reducedMotion, totalProjects]);

  // 4초간 스크롤이 없을 때만 하단 peek 애니메이션 시작, 스크롤 시작 시 즉시 정지 (메인 표지 포함, 마지막 화면 제외)
  useEffect(() => {
    const clearPeekDomNow = () => {
      slideLayerRefs.current[0]?.classList.remove('reel-layer--peeking');
      peekInnerRefs.current.forEach((el) => {
        el?.classList.remove('reel-layer__peek-inner--active');
      });
    };

    const stopPeekNow = () => {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = 0;
      clearPeekDomNow();
      setPeekNextIndex((prev) => (prev === -1 ? prev : -1));
    };

    if (reducedMotion || totalProjects <= 0) {
      stopPeekNow();
      return;
    }

    const resolvePeekTarget = () => {
      if (!stageInViewRef.current || isNavScrolling()) return -1;
      const currentSlide = isMobile
        ? settledSlideRef.current === SETTLED_HERO
          ? SETTLED_HERO
          : activeSlideIndexRef.current
        : settledSlideRef.current;

      if (currentSlide >= SETTLED_HERO && currentSlide < totalProjects - 1) {
        return currentSlide + 1;
      }
      return -1;
    };

    const schedulePeek = () => {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = window.setTimeout(() => {
        const target = resolvePeekTarget();
        if (target >= 0) {
          setPeekNextIndex(target);
        }
      }, PEEK_IDLE_MS);
    };

    const onScrollActivity = () => {
      stopPeekNow();
      schedulePeek();
    };

    const onKeyActivity = (e: KeyboardEvent) => {
      if (
        [
          'ArrowDown',
          'ArrowUp',
          'PageDown',
          'PageUp',
          'Space',
          ' ',
          'Home',
          'End',
        ].includes(e.key)
      ) {
        onScrollActivity();
      }
    };

    window.addEventListener('scroll', onScrollActivity, { passive: true });
    window.addEventListener('wheel', onScrollActivity, { passive: true });
    window.addEventListener('touchstart', onScrollActivity, { passive: true });
    window.addEventListener('touchmove', onScrollActivity, { passive: true });
    window.addEventListener('keydown', onKeyActivity, { passive: true });

    // 초기 정착 상태(메인 표지 포함)에서도 4초 대기 타이머 시작
    schedulePeek();

    return () => {
      window.removeEventListener('scroll', onScrollActivity);
      window.removeEventListener('wheel', onScrollActivity);
      window.removeEventListener('touchstart', onScrollActivity);
      window.removeEventListener('touchmove', onScrollActivity);
      window.removeEventListener('keydown', onKeyActivity);
      stopPeekNow();
    };
  }, [isMobile, reducedMotion, totalProjects, isNavScrolling]);

  // 슬라이드 전환 또는 스테이지 이탈 시 peek 상태 동기화
  useEffect(() => {
    window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = 0;
    slideLayerRefs.current[0]?.classList.remove('reel-layer--peeking');
    peekInnerRefs.current.forEach((el) => {
      el?.classList.remove('reel-layer__peek-inner--active');
    });
    setPeekNextIndex(-1);

    if (
      reducedMotion ||
      !stageInView ||
      activeSlideIndex >= totalProjects - 1
    ) {
      return;
    }

    peekTimerRef.current = window.setTimeout(() => {
      if (!stageInViewRef.current || isNavScrolling()) return;
      const currentSlide = isMobile
        ? settledSlideRef.current === SETTLED_HERO
          ? SETTLED_HERO
          : activeSlideIndexRef.current
        : settledSlideRef.current;

      if (currentSlide >= SETTLED_HERO && currentSlide < totalProjects - 1) {
        setPeekNextIndex(currentSlide + 1);
      }
    }, PEEK_IDLE_MS);

    return () => {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = 0;
    };
  }, [activeSlideIndex, stageInView, isMobile, reducedMotion, totalProjects, isNavScrolling]);

  const handleJumpToSlide = (targetIdx: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    window.clearTimeout(peekTimerRef.current);
    slideLayerRefs.current[0]?.classList.remove('reel-layer--peeking');
    peekInnerRefs.current.forEach((el) => {
      el?.classList.remove('reel-layer__peek-inner--active');
    });
    setPeekNextIndex(-1);
    const vh = window.innerHeight || 1;
    const stageTop = stage.getBoundingClientRect().top + window.scrollY;
    const targetY = stageTop + vh * HERO_SCROLL_MULTIPLIER + targetIdx * vh;
    scrollTo(targetY, { duration: 0.8, lockAutoScroll: true });
  };

  const lastVisibleCharIndex = useMemo(() => {
    if (typedCount <= 0) return -1;
    let idx = typedCount - 1;
    while (idx >= 0 && hero.quote[idx] === ' ') {
      idx -= 1;
    }
    return idx;
  }, [typedCount, hero.quote]);

  const desktopReelSteps = !isMobile && !reducedMotion ? Math.max(0, totalProjects - 1) : 0;

  return (
    <>
      <section
        id="top"
        ref={stageRef}
        className="hero-stage"
        style={{ '--reel-steps': desktopReelSteps } as React.CSSProperties}
        aria-label="인트로 인용문 및 프로젝트 영상 릴"
      >
        <svg className="hero-svg-filters" aria-hidden="true">
          <defs>
            <filter
              id="hero-water-ripple"
              x="-15%"
              y="-35%"
              width="130%"
              height="170%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                ref={feTurbRef}
                type="fractalNoise"
                baseFrequency="0.012 0.036"
                numOctaves={2}
                seed={3}
                result="noise"
              />
              <feDisplacementMap
                ref={feDispRef}
                in="SourceGraphic"
                in2="noise"
                scale={0}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <div
          id={reducedMotion ? undefined : 'projects'}
          className="hero-projects-anchor"
          aria-hidden="true"
        />

        <div className="hero-sticky">
          {/* Section 1 & 2: Quote typing + Name Signature + Wave dissolve */}
          <div className="hero-content">
            <div className="hero-quote-shell" ref={quoteShellRef}>
              <h1 className="hero-quote" aria-label={hero.quote}>
                <span className="sr-only">{hero.quote}</span>
                <span className="quote-visual" aria-hidden="true">
                  {words.map((word, wIdx) => (
                    <React.Fragment key={`word-${wIdx}`}>
                      <span className="quote-word">
                        {word.chars.map((token) => {
                          const isVisible = token.globalIndex < typedCount;
                          const showCursorAfter =
                            cursorVisible &&
                            !reducedMotion &&
                            lastVisibleCharIndex === token.globalIndex;
                          const showCursorBefore =
                            cursorVisible &&
                            !reducedMotion &&
                            typedCount === 0 &&
                            token.globalIndex === 0;

                          const classNames = [
                            'quote-char',
                            isVisible ? 'quote-char--visible' : '',
                            token.isHighlight ? 'quote-char--highlight' : '',
                            showCursorAfter ? 'quote-char--cursor-after' : '',
                            showCursorBefore ? 'quote-char--cursor-before' : '',
                          ]
                            .filter(Boolean)
                            .join(' ');

                          return (
                            <span
                              key={`char-${token.globalIndex}`}
                              ref={(el) => {
                                charElsRef.current[token.globalIndex] = el;
                              }}
                              className={classNames}
                            >
                              {token.char}
                            </span>
                          );
                        })}
                      </span>
                      {word.hasTrailingSpace && (
                        <span className="quote-space" aria-hidden="true">
                          {' '}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </span>
              </h1>

              <p
                ref={citationRef}
                className={`hero-citation${typingDone ? ' hero-citation--visible' : ''}`}
              >
                {hero.citation}
              </p>

              <div ref={identityRef} className="hero-identity">
                <strong className="hero-identity__name">{owner.name}</strong>
                <span className="meta-sep" aria-hidden="true">
                  |
                </span>
                <span className="hero-identity__meta">
                  {owner.nameEn} · {owner.role}
                </span>
              </div>
            </div>

            {reducedMotion && (
              <div className="hero-reduced-arrow" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3.5 6L8 10.5L12.5 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Slide 0 (BTMS): Crossfades from below during Hero wave + peeks up on Hero Cover */}
          <div
            id={reducedMotion ? 'projects' : undefined}
            ref={(el) => {
              slideLayerRefs.current[0] = el;
            }}
            className={`reel-layer reel-layer--first${
              activeSlideIndex === 0 ? ' reel-layer--active' : ''
            }${peekNextIndex === 0 ? ' reel-layer--peeking' : ''}`}
          >
            <div
              ref={(el) => {
                peekInnerRefs.current[0] = el;
              }}
              className={`reel-layer__peek-inner${
                peekNextIndex === 0 ? ' reel-layer__peek-inner--active' : ''
              }`}
            >
              <ProjectSlide
                project={firstProject}
                index={0}
                total={totalProjects}
                isActive={stageInView && activeSlideIndex === 0}
                shouldLoad={activeSlideIndex >= 0 || peekNextIndex === 0}
                reducedMotion={reducedMotion}
                nextProject={projects[1] ?? null}
                showMobilePeek={isMobile && peekNextIndex === 1}
                mediaWrapRef={(el) => {
                  slideMediaRefs.current[0] = el;
                }}
                hudRef={(el) => {
                  slideHudRefs.current[0] = el;
                }}
              />
            </div>
          </div>

          {/* Desktop Covering Reel Slides (2/6..6/6) */}
          {!isMobile &&
            !reducedMotion &&
            restProjects.map((project, offset) => {
              const idx = offset + 1;
              const isActive = stageInView && activeSlideIndex === idx;
              const shouldLoad =
                activeSlideIndex >= 0 && Math.abs(activeSlideIndex - idx) <= 1;
              const isPeeking = peekNextIndex === idx;

              return (
                <div
                  key={project.id}
                  ref={(el) => {
                    slideLayerRefs.current[idx] = el;
                  }}
                  className={`reel-layer reel-layer--cover${
                    isActive ? ' reel-layer--active' : ''
                  }`}
                  style={{ zIndex: 4 + idx }}
                >
                  <div
                    ref={(el) => {
                      peekInnerRefs.current[idx] = el;
                    }}
                    className={`reel-layer__peek-inner${
                      isPeeking ? ' reel-layer__peek-inner--active' : ''
                    }`}
                  >
                    <ProjectSlide
                      project={project}
                      index={idx}
                      total={totalProjects}
                      isActive={isActive}
                      shouldLoad={shouldLoad}
                      reducedMotion={reducedMotion}
                      mediaWrapRef={(el) => {
                        slideMediaRefs.current[idx] = el;
                      }}
                      hudRef={(el) => {
                        slideHudRefs.current[idx] = el;
                      }}
                    />
                  </div>
                </div>
              );
            })}

          {!isMobile && !reducedMotion && (
            <div
              className={`reel-thumbs${
                activeSlideIndex >= 0 ? ' reel-thumbs--visible' : ''
              }`}
              role="tablist"
              aria-label="프로젝트 대표사진 미리보기 및 이동"
              aria-hidden={activeSlideIndex < 0}
              data-cursor-theme="dark"
            >
              {projects.map((project, idx) => {
                const thumbSrc = project.poster ?? project.image;
                const isSelected = activeSlideIndex === idx;
                const imgClass = [
                  'reel-thumbs__img',
                  project.portrait ? 'reel-thumbs__img--portrait' : '',
                  project.trimLetterbox ? 'reel-thumbs__img--trim' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    tabIndex={activeSlideIndex >= 0 ? 0 : -1}
                    aria-selected={isSelected}
                    aria-label={`${idx + 1}번째 프로젝트: ${project.title}`}
                    className={`reel-thumbs__item${
                      isSelected ? ' reel-thumbs__item--active' : ''
                    }`}
                    onClick={() => handleJumpToSlide(idx)}
                  >
                    <span className="reel-thumbs__label">{project.title}</span>
                    <span
                      className="reel-thumbs__frame"
                      style={{ backgroundColor: project.placeholderTone }}
                    >
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt=""
                          className={imgClass}
                          loading="lazy"
                        />
                      ) : (
                        <span className="reel-thumbs__fallback">
                          {project.title}
                        </span>
                      )}
                      <span className="reel-thumbs__veil" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Mobile & Reduced-Motion simple sequential slides */}
      {(isMobile || reducedMotion) && restProjects.length > 0 && (
        <section className="reel-linear" aria-label="추가 프로젝트">
          {restProjects.map((project, offset) => {
            const idx = offset + 1;
            return (
              <div
                key={project.id}
                ref={(el) => {
                  linearSlideRefs.current[offset] = el;
                }}
                data-slide-index={idx}
                className="reel-linear__item"
              >
                <ProjectSlide
                  project={project}
                  index={idx}
                  total={totalProjects}
                  isActive={activeSlideIndex === idx}
                  shouldLoad={true}
                  reducedMotion={reducedMotion}
                  nextProject={projects[idx + 1] ?? null}
                  showMobilePeek={isMobile && peekNextIndex === idx + 1}
                />
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
