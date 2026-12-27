'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * 전체 페이지(메인 + 프로젝트 상세) 톡-스크롤 섹션 자동 이동
 * - 데스크톱 마우스/트랙패드에서 한 번 톡 스크롤하면 다음/이전 섹션으로 부드럽게 스르륵 이동
 * - 한 화면보다 긴 섹션(예: 프로젝트 목록, 문제 해결)은 내부 콘텐츠를 놓치지 않도록
 *   먼저 섹션 내부를 1스텝씩 부드럽게 내려간 뒤 끝부분에서 다음 섹션으로 자연스럽게 전환
 * - 트랙패드 관성 이벤트 중복 방지, prefers-reduced-motion 및 터치 기기 자동 비활성화
 */
export function SectionSnapScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqMobile = window.matchMedia('(max-width: 768px)');

    if (mqReduced.matches || mqCoarse.matches || mqMobile.matches) {
      return;
    }

    let isAnimating = false;
    let rafId = 0;
    let cooldownUntil = 0;
    let lastDir = 0;
    let lastWheelAt = 0;
    let gestureConsumed = false;

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 3.5);

    const cancelAnimation = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isAnimating = false;
    };

    const smoothScrollTo = (targetY: number, durationMs = 680) => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const clampedTarget = Math.max(0, Math.min(maxScroll, Math.round(targetY)));
      const startY = window.scrollY;
      const distance = clampedTarget - startY;

      if (Math.abs(distance) < 4) return;

      cancelAnimation();
      isAnimating = true;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeOutQuart(progress);
        window.scrollTo(0, startY + distance * eased);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = 0;
          isAnimating = false;
          cooldownUntil = performance.now() + 180;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const getHeaderOffset = () => {
      const header = document.querySelector<HTMLElement>('.site-header');
      return header ? header.getBoundingClientRect().height : 0;
    };

    const getSections = () => {
      return Array.from(
        document.querySelectorAll<HTMLElement>('[data-snap-section="true"]')
      ).filter((el) => el.offsetHeight > 0);
    };

    const computeNextTarget = (dir: 1 | -1): number | null => {
      const sections = getSections();
      if (sections.length === 0) return null;

      const headerH = getHeaderOffset();
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - vh
      );

      const metas = sections.map((el, idx) => {
        const rect = el.getBoundingClientRect();
        const rawTop = rect.top + scrollY;
        const snapTop = idx === 0 ? 0 : Math.max(0, Math.round(rawTop - headerH));
        const bottom = Math.round(rawTop + rect.height);
        return { el, idx, snapTop, bottom, height: rect.height };
      });

      // Find current section index (last section whose snapTop <= scrollY + 32)
      let currIdx = 0;
      for (let i = 0; i < metas.length; i += 1) {
        if (metas[i].snapTop <= scrollY + 36) {
          currIdx = i;
        }
      }

      const curr = metas[currIdx];
      const next = metas[currIdx + 1] ?? null;
      const prev = metas[currIdx - 1] ?? null;

      if (dir === 1) {
        if (scrollY >= maxScroll - 4) return null;

        // If current section is taller than viewport and still has meaningful content below fold,
        // glide one smooth step inside it before advancing to the next section
        const remainingInSection = curr.bottom - (scrollY + vh);
        if (curr.height > vh + 80 && remainingInSection > 60) {
          const nextStep = Math.min(
            curr.bottom - vh + 24,
            scrollY + Math.round(vh * 0.8)
          );
          // If the next section starts before or right near nextStep, go straight to next section
          if (next && next.snapTop <= nextStep + 120) {
            return next.snapTop;
          }
          return nextStep;
        }

        if (next) {
          return Math.min(maxScroll, next.snapTop);
        }
        return maxScroll;
      } else {
        if (scrollY <= 4) return null;

        // If scrolled deep inside a tall section, glide smoothly up within it (or back to its top)
        const distFromCurrTop = scrollY - curr.snapTop;
        if (distFromCurrTop > 80) {
          if (distFromCurrTop <= vh * 0.95) {
            return curr.snapTop;
          }
          return Math.max(curr.snapTop, scrollY - Math.round(vh * 0.8));
        }

        if (prev) {
          // When entering a tall previous section from below, land near its lower area or top cleanly
          if (prev.height > vh + 120) {
            const lowerAnchor = Math.max(prev.snapTop, prev.bottom - vh);
            if (scrollY - lowerAnchor > 60) {
              return lowerAnchor;
            }
          }
          return prev.snapTop;
        }
        return 0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Allow browser zoom (Ctrl+wheel) or horizontal trackpad swipe
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      // Ignore wheel inside native dropdowns or inputs
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('select, textarea, input, [data-native-scroll]')) {
        return;
      }

      if (Math.abs(e.deltaY) < 4) return;

      const now = performance.now();
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1;

      // Always prevent native choppy wheel while our snap scroll handles vertical movement
      e.preventDefault();

      // Detect fresh flick vs trailing touchpad inertia tail
      const gap = now - lastWheelAt;
      lastWheelAt = now;

      if (gap > 140 || dir !== lastDir) {
        gestureConsumed = false;
      }

      if (isAnimating) {
        // If user intentionally reverses direction mid-glide, immediately pivot
        if (dir !== lastDir && Math.abs(e.deltaY) > 12) {
          gestureConsumed = true;
          lastDir = dir;
          const nextY = computeNextTarget(dir);
          if (nextY !== null) smoothScrollTo(nextY, 640);
        }
        return;
      }

      if (now < cooldownUntil && dir === lastDir) {
        return;
      }

      if (gestureConsumed && dir === lastDir) {
        return;
      }

      const nextY = computeNextTarget(dir);
      if (nextY === null) return;

      gestureConsumed = true;
      lastDir = dir;
      smoothScrollTo(nextY, 680);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }

      if (e.key === 'PageDown' || e.key === 'PageUp') {
        const dir: 1 | -1 = e.key === 'PageDown' ? 1 : -1;
        const nextY = computeNextTarget(dir);
        if (nextY !== null) {
          e.preventDefault();
          smoothScrollTo(nextY, 640);
        }
      }
    };

    // Cancel glide if user clicks a nav link / anchor / scrollbar
    const onPointerDown = () => {
      if (isAnimating) cancelAnimation();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      cancelAnimation();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [pathname]);

  return null;
}
