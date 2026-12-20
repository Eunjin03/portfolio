'use client';

import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [role="tab"], summary';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

export function CanolaCursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const stemRef = useRef<SVGGElement | null>(null);

  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mqFine = window.matchMedia('(pointer: fine)');
    const mqHover = window.matchMedia('(hover: hover)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      const active = mqFine.matches && mqHover.matches && !mqReduced.matches;
      setEnabled(active);
      document.documentElement.classList.toggle('has-canola-cursor', active);
    };

    updateEnabled();
    mqFine.addEventListener('change', updateEnabled);
    mqHover.addEventListener('change', updateEnabled);
    mqReduced.addEventListener('change', updateEnabled);

    return () => {
      document.documentElement.classList.remove('has-canola-cursor');
      mqFine.removeEventListener('change', updateEnabled);
      mqHover.removeEventListener('change', updateEnabled);
      mqReduced.removeEventListener('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    const head = headRef.current;
    const stem = stemRef.current;
    if (!root || !head || !stem) return;

    let targetX = -120;
    let targetY = -120;
    let currX = -120;
    let currY = -120;
    let hasPointer = false;
    let visible = false;
    let isHovering = false;
    let isPressed = false;
    let isDarkZone = false;
    let isTextInput = false;

    // Spring state for stem bend opposite movement
    let stemBend = 0;
    let stemVel = 0;
    let tiltOffset = 0;
    let currScale = 1;
    let rafId = 0;
    let hidden = document.hidden;

    const syncClasses = () => {
      root.classList.toggle('canola-cursor--visible', visible && !isTextInput);
      root.classList.toggle('canola-cursor--hover', isHovering);
      root.classList.toggle('canola-cursor--pressed', isPressed);
      root.classList.toggle('canola-cursor--dark', isDarkZone);
    };

    const inspectTarget = (el: Element | null) => {
      if (!el) return;
      isTextInput = Boolean(el.closest(TEXT_INPUT_SELECTOR));
      isHovering = !isTextInput && Boolean(el.closest(INTERACTIVE_SELECTOR));
      isDarkZone = Boolean(el.closest('[data-cursor-theme="dark"]'));
      syncClasses();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasPointer) {
        hasPointer = true;
        currX = targetX;
        currY = targetY;
      }
      visible = true;
      inspectTarget(e.target as Element | null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isPressed = true;
      syncClasses();
    };

    const onPointerUp = () => {
      isPressed = false;
      syncClasses();
    };

    const onMouseLeave = () => {
      visible = false;
      syncClasses();
    };

    const onScroll = () => {
      if (!hasPointer || !visible) return;
      const el = document.elementFromPoint(targetX, targetY);
      inspectTarget(el);
    };

    const tick = () => {
      if (hidden) return;

      const prevX = currX;
      const prevY = currY;
      currX += (targetX - currX) * 0.25;
      currY += (targetY - currY) * 0.25;

      const vx = currX - prevX;
      const vy = currY - prevY;

      // Tilt ±8deg based on movement velocity
      const desiredTilt = Math.max(-8, Math.min(8, vx * 0.65));
      tiltOffset += (desiredTilt - tiltOffset) * 0.2;

      // Spring-bend stem opposite movement direction
      const impulse = Math.max(-18, Math.min(18, -vx * 1.15 - vy * 0.35));
      const force = -0.14 * stemBend + impulse * 0.12;
      stemVel = (stemVel + force) * 0.78;
      stemBend += stemVel;
      const clampedBend = Math.max(-24, Math.min(24, stemBend));

      const targetScale = isPressed ? 0.85 : isHovering ? 1.35 : 1;
      currScale += (targetScale - currScale) * 0.24;

      // Hotspot is exact flower center (32, 24) inside the 64x64 viewBox
      root.style.transform = `translate3d(${(currX - 32).toFixed(2)}px, ${(currY - 24).toFixed(2)}px, 0)`;
      head.style.transform = `rotate(${(-20 + tiltOffset).toFixed(2)}deg) scale(${currScale.toFixed(3)})`;
      stem.style.transform = `rotate(${clampedBend.toFixed(2)}deg)`;

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="canola-cursor" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
        {/* Flower & stem group pivoted at exact flower center (32, 24) */}
        <g ref={headRef} className="canola-cursor__head">
          {/* Curved stem (~18px trailing bottom-left) + small leaf */}
          <g ref={stemRef} className="canola-cursor__stem">
            <path
              d="M32 27 C29.5 34.5 25.5 39.5 21.5 44.5"
              className="canola-cursor__stem-halo"
              strokeLinecap="round"
            />
            <path
              d="M32 27 C29.5 34.5 25.5 39.5 21.5 44.5"
              stroke="var(--leaf-600)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M27.2 37.5 C23.5 35.8 20.4 36.8 19.6 39.2 C22.4 40.3 25.6 39.6 27.2 37.5 Z"
              className="canola-cursor__leaf"
            />
          </g>

          {/* 4-petal canola flower (diameter ~28px) */}
          <g className="canola-cursor__petals">
            <ellipse
              cx="32"
              cy="16.4"
              rx="4.3"
              ry="6.4"
              className="canola-cursor__petal canola-cursor__petal--n"
            />
            <ellipse
              cx="32"
              cy="31.6"
              rx="4.3"
              ry="6.4"
              className="canola-cursor__petal canola-cursor__petal--s"
            />
            <ellipse
              cx="24.4"
              cy="24"
              rx="6.4"
              ry="4.3"
              className="canola-cursor__petal canola-cursor__petal--w"
            />
            <ellipse
              cx="39.6"
              cy="24"
              rx="6.4"
              ry="4.3"
              className="canola-cursor__petal canola-cursor__petal--e"
            />
          </g>

          {/* Flower center dot (exact click hotspot at 32, 24) */}
          <circle cx="32" cy="24" r="3" fill="var(--canola-ink)" />
        </g>
      </svg>
    </div>
  );
}

