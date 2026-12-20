'use client';

import { useEffect } from 'react';
import { useSmoothScroll } from './SmoothScrollProvider';

const CHAPTER_SELECTORS = [
  '#about',
  '#career',
  '#featured-projects',
  '#activities',
  '#contact',
];

/**
 * XRPedia 종료 -> 소개(#about) 부드러운 진입 및
 * 소개 -> 경력 -> 대표 프로젝트 -> 대외활동 -> 연락처 챕터 경계 자연스러운 안착
 * (데스크톱 사용자 휠/키보드 스크롤 시에만 작동, 헤더 메뉴 이동 및 긴 섹션 내부 읽기는 방해하지 않음)
 */
export function ChapterScrollManager() {
  const { scrollTo, isNavScrolling } = useSmoothScroll();

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 768px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');

    if (mqReduced.matches || mqMobile.matches || mqCoarse.matches) {
      return;
    }

    let lastY = window.scrollY;
    let lastDir = 1;
    let lastUserInputAt = 0;
    let settleTimer = 0;
    let lockTimer = 0;
    let isSettling = false;

    const settleTo = (targetY: number, duration = 0.72) => {
      if (Math.abs(window.scrollY - targetY) <= 12) return;
      isSettling = true;
      scrollTo(targetY, { duration, lockAutoScroll: false });
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(() => {
        isSettling = false;
      }, Math.round(duration * 1000) + 100);
    };

    const onWheel = (e: WheelEvent) => {
      lastUserInputAt = performance.now();
      if (isSettling && Math.sign(e.deltaY) !== 0 && Math.sign(e.deltaY) !== lastDir) {
        isSettling = false;
        window.clearTimeout(lockTimer);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        lastUserInputAt = performance.now();
      }
    };

    const onScroll = () => {
      const currY = window.scrollY;
      const delta = currY - lastY;
      if (!isSettling && Math.abs(delta) > 1) {
        lastDir = delta > 0 ? 1 : -1;
      }
      lastY = currY;

      const isRecentUserScroll = performance.now() - lastUserInputAt < 500;
      if (isSettling || isNavScrolling() || !isRecentUserScroll) return;

      const aboutEl = document.getElementById('about');
      if (!aboutEl) return;

      const vh = window.innerHeight || 1;
      const headerH = 68;
      const aboutTop = aboutEl.getBoundingClientRect().top;

      // 1. XRPedia 마지막 슬라이드에서 아래로 내릴 때 #about이 20~80% 지점에 나타나면 바로 소개로 부드럽게 안착
      if (lastDir > 0 && aboutTop > headerH + 14 && aboutTop <= vh * 0.8) {
        window.clearTimeout(settleTimer);
        settleTo(window.scrollY + aboutTop - headerH, 0.76);
        return;
      }

      // 2. 아래 콘텐츠 챕터 경계선 근처에서 멈췄을 때만 자연스럽게 안착
      window.clearTimeout(settleTimer);
      if (aboutTop > vh * 0.85) return;

      settleTimer = window.setTimeout(() => {
        if (isSettling || isNavScrolling()) return;

        for (const selector of CHAPTER_SELECTORS) {
          const el = document.querySelector<HTMLElement>(selector);
          if (!el) continue;
          const top = el.getBoundingClientRect().top;
          const targetY = Math.max(0, window.scrollY + top - headerH);

          if (lastDir > 0 && top > headerH + 16 && top <= vh * 0.58) {
            settleTo(targetY, 0.68);
            return;
          }

          if (lastDir < 0 && top < headerH - 16 && top >= -vh * 0.28) {
            settleTo(targetY, 0.68);
            return;
          }
        }
      }, 150);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settleTimer);
      window.clearTimeout(lockTimer);
    };
  }, [scrollTo, isNavScrolling]);

  return null;
}
