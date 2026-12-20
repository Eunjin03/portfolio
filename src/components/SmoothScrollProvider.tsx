'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollToOptions {
  duration?: number;
  immediate?: boolean;
  lockAutoScroll?: boolean;
}

interface SmoothScrollContextValue {
  scrollTo: (target: string | number, options?: ScrollToOptions) => void;
  isNavScrolling: () => boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  isNavScrolling: () => false,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const navLockUntilRef = useRef<number>(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const isNavScrolling = useCallback(() => {
    return performance.now() < navLockUntilRef.current;
  }, []);

  const scrollTo = useCallback((target: string | number, options?: ScrollToOptions) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = options?.duration ?? 0.85;
    const immediate = options?.immediate ?? false;
    const lockAutoScroll = options?.lockAutoScroll ?? typeof target === 'string';

    if (lockAutoScroll) {
      navLockUntilRef.current = performance.now() + (immediate ? 200 : Math.round(duration * 1000) + 220);
    }

    if (typeof target === 'number') {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { duration, immediate });
      } else {
        window.scrollTo({
          top: target,
          behavior: reducedMotion || immediate ? 'auto' : 'smooth',
        });
      }
      return;
    }

    if (target === '#top') {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(0, { duration, immediate });
      } else {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion || immediate ? 'auto' : 'smooth',
        });
      }
      return;
    }

    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;

    if (lenisRef.current && !reducedMotion) {
      lenisRef.current.scrollTo(el, { duration, immediate });
    } else {
      el.scrollIntoView({ behavior: reducedMotion || immediate ? 'auto' : 'smooth' });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, isNavScrolling }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
