'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

interface PetalConfig {
  id: number;
  size: number;
  opacity: number;
  xPct: number;
  yPct: number;
  durationSec: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotStart: number;
  rotSpeed: number;
  blurDesktop: number;
  blurMobile: number;
}

// Deterministic configs (18 desktop, 8 mobile / reduced-motion), opacity 0.20~0.40, unified #FFE45C
const PETAL_PRESETS: PetalConfig[] = [
  { id: 0, size: 10, opacity: 0.28, xPct: 12, yPct: 14, durationSec: 20, swayAmp: 18, swayFreq: 0.7, phase: 0.2, rotStart: 12, rotSpeed: 16, blurDesktop: 0, blurMobile: 0 },
  { id: 1, size: 18, opacity: 0.24, xPct: 76, yPct: 8, durationSec: 34, swayAmp: 28, swayFreq: 0.52, phase: 1.4, rotStart: 45, rotSpeed: -11, blurDesktop: 2.2, blurMobile: 1 },
  { id: 2, size: 13, opacity: 0.34, xPct: 42, yPct: 28, durationSec: 25, swayAmp: 22, swayFreq: 0.65, phase: 2.6, rotStart: 90, rotSpeed: 13, blurDesktop: 0.6, blurMobile: 0 },
  { id: 3, size: 22, opacity: 0.21, xPct: 88, yPct: 38, durationSec: 39, swayAmp: 30, swayFreq: 0.44, phase: 3.9, rotStart: 150, rotSpeed: -9, blurDesktop: 2.8, blurMobile: 1.2 },
  { id: 4, size: 9, opacity: 0.38, xPct: 26, yPct: 62, durationSec: 19, swayAmp: 16, swayFreq: 0.78, phase: 0.9, rotStart: 20, rotSpeed: 18, blurDesktop: 0, blurMobile: 0 },
  { id: 5, size: 16, opacity: 0.29, xPct: 64, yPct: 54, durationSec: 30, swayAmp: 24, swayFreq: 0.56, phase: 4.5, rotStart: 210, rotSpeed: 11, blurDesktop: 1.8, blurMobile: 0.8 },
  { id: 6, size: 12, opacity: 0.32, xPct: 8, yPct: 82, durationSec: 23, swayAmp: 20, swayFreq: 0.68, phase: 2.1, rotStart: 115, rotSpeed: -14, blurDesktop: 0, blurMobile: 0 },
  { id: 7, size: 20, opacity: 0.22, xPct: 52, yPct: 78, durationSec: 36, swayAmp: 26, swayFreq: 0.48, phase: 5.2, rotStart: 300, rotSpeed: 10, blurDesktop: 2.5, blurMobile: 1 },
  { id: 8, size: 11, opacity: 0.36, xPct: 93, yPct: 18, durationSec: 22, swayAmp: 17, swayFreq: 0.74, phase: 1.1, rotStart: 62, rotSpeed: 15, blurDesktop: 0, blurMobile: 0 },
  { id: 9, size: 15, opacity: 0.27, xPct: 33, yPct: 10, durationSec: 28, swayAmp: 23, swayFreq: 0.58, phase: 3.2, rotStart: 180, rotSpeed: -12, blurDesktop: 1.2, blurMobile: 0 },
  { id: 10, size: 8, opacity: 0.4, xPct: 71, yPct: 26, durationSec: 18, swayAmp: 14, swayFreq: 0.82, phase: 4.1, rotStart: 240, rotSpeed: 19, blurDesktop: 0, blurMobile: 0 },
  { id: 11, size: 19, opacity: 0.23, xPct: 19, yPct: 44, durationSec: 35, swayAmp: 27, swayFreq: 0.46, phase: 0.6, rotStart: 35, rotSpeed: -10, blurDesktop: 2.4, blurMobile: 1 },
  { id: 12, size: 14, opacity: 0.31, xPct: 82, yPct: 68, durationSec: 27, swayAmp: 21, swayFreq: 0.62, phase: 2.9, rotStart: 128, rotSpeed: 12, blurDesktop: 0.8, blurMobile: 0 },
  { id: 13, size: 21, opacity: 0.2, xPct: 46, yPct: 90, durationSec: 38, swayAmp: 29, swayFreq: 0.45, phase: 5.7, rotStart: 275, rotSpeed: -8, blurDesktop: 2.8, blurMobile: 1 },
  { id: 14, size: 10, opacity: 0.35, xPct: 60, yPct: 14, durationSec: 21, swayAmp: 18, swayFreq: 0.71, phase: 1.8, rotStart: 84, rotSpeed: 17, blurDesktop: 0, blurMobile: 0 },
  { id: 15, size: 17, opacity: 0.26, xPct: 5, yPct: 34, durationSec: 32, swayAmp: 25, swayFreq: 0.53, phase: 3.6, rotStart: 196, rotSpeed: 11, blurDesktop: 2, blurMobile: 0.8 },
  { id: 16, size: 12, opacity: 0.37, xPct: 90, yPct: 86, durationSec: 24, swayAmp: 19, swayFreq: 0.67, phase: 4.8, rotStart: 318, rotSpeed: -15, blurDesktop: 0, blurMobile: 0 },
  { id: 17, size: 15, opacity: 0.29, xPct: 37, yPct: 66, durationSec: 29, swayAmp: 22, swayFreq: 0.59, phase: 0.4, rotStart: 15, rotSpeed: 13, blurDesktop: 1.2, blurMobile: 0 },
];

export function CanolaFieldBackground() {
  const petalRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 768px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');

    const sync = () => {
      setReducedMotion(mqReduced.matches);
      setIsMobile(mqMobile.matches || mqCoarse.matches);
    };

    sync();
    mqReduced.addEventListener('change', sync);
    mqMobile.addEventListener('change', sync);
    mqCoarse.addEventListener('change', sync);

    return () => {
      mqReduced.removeEventListener('change', sync);
      mqMobile.removeEventListener('change', sync);
      mqCoarse.removeEventListener('change', sync);
    };
  }, []);

  const activePetals = useMemo(() => {
    const count = reducedMotion || isMobile ? 8 : 18;
    return PETAL_PRESETS.slice(0, count);
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const states = activePetals.map((cfg) => ({
      x: (cfg.xPct / 100) * vw,
      y: (cfg.yPct / 100) * vh,
      age: cfg.phase * 5,
      rot: cfg.rotStart,
    }));

    let lastScrollY = window.scrollY;
    let scrollBoost = 1;
    let targetBoost = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;

    const onScroll = () => {
      const nowY = window.scrollY;
      const delta = Math.abs(nowY - lastScrollY);
      lastScrollY = nowY;
      targetBoost = Math.min(1.6, 1 + delta * 0.014);
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };

    const tick = (now: number) => {
      if (hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      scrollBoost += (targetBoost - scrollBoost) * Math.min(1, dt * 7);
      targetBoost += (1 - targetBoost) * Math.min(1, dt * 4);

      const pad = 42;

      for (let i = 0; i < activePetals.length; i += 1) {
        const cfg = activePetals[i];
        const st = states[i];
        const el = petalRefs.current[i];
        if (!el) continue;

        const speedScale = scrollBoost;
        const vx = -((vw + pad * 2) / cfg.durationSec) * 0.52 * speedScale;
        const vy = ((vh + pad * 2) / cfg.durationSec) * 0.85 * speedScale;

        st.age += dt * speedScale;
        st.x += vx * dt;
        st.y += vy * dt;
        st.rot += cfg.rotSpeed * dt * speedScale;

        if (st.x < -pad) st.x = vw + pad;
        if (st.y > vh + pad) {
          st.y = -pad;
          st.x = ((st.x + vw * 0.35) % (vw + pad * 2)) - pad;
        }

        const swayX = Math.sin(st.age * cfg.swayFreq + cfg.phase) * cfg.swayAmp;
        const drawX = st.x + swayX;
        const drawY = st.y;

        el.style.transform = `translate3d(${drawX.toFixed(1)}px, ${drawY.toFixed(1)}px, 0) rotate(${st.rot.toFixed(1)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [activePetals, reducedMotion]);

  return (
    <div className="canola-bg" aria-hidden="true">
      {/* Layer 1: 단색 #FEFEFC + 오른쪽 아래 모서리 70vmax 유채꽃 한 스푼 */}
      <div className="canola-bg__base" />

      {/* Layer 2: 공기 속 빛 번짐 (#FFE45C 통일, 초록 번짐 삭제, opacity 0.10~0.14, blur 120px) */}
      <div className="canola-bg__orbs">
        <span className="canola-orb canola-orb--1" />
        <span className="canola-orb canola-orb--2" />
        <span className="canola-orb canola-orb--4" />
      </div>

      {/* Layer 3: 유채꽃(꽃잎 4장) SVG 입자 (#FFE45C 통일, 가운데 점 #E8B400, opacity 0.2~0.4) */}
      <div className="canola-bg__petals">
        {activePetals.map((cfg, idx) => {
          const blurPx = isMobile ? cfg.blurMobile : cfg.blurDesktop;
          return (
            <span
              key={cfg.id}
              ref={(el) => {
                petalRefs.current[idx] = el;
              }}
              className="canola-petal"
              style={{
                width: `${cfg.size}px`,
                height: `${cfg.size}px`,
                opacity: cfg.opacity,
                color: '#FFE45C',
                filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                transform: reducedMotion
                  ? `translate3d(${cfg.xPct}vw, ${cfg.yPct}vh, 0) rotate(${cfg.rotStart}deg)`
                  : undefined,
              }}
            >
              <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
                <ellipse cx="12" cy="6.2" rx="3.4" ry="5" fill="currentColor" />
                <ellipse cx="12" cy="17.8" rx="3.4" ry="5" fill="currentColor" />
                <ellipse cx="6.2" cy="12" rx="5" ry="3.4" fill="currentColor" />
                <ellipse cx="17.8" cy="12" rx="5" ry="3.4" fill="currentColor" />
                <circle cx="12" cy="12" r="2.1" fill="#E8B400" />
              </svg>
            </span>
          );
        })}
      </div>

      {/* Layer 4: 종이 결 질감 (노이즈 3% 이하) */}
      <svg className="canola-bg__grain" width="100%" height="100%">
        <filter id="canola-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves={2}
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#canola-paper-grain)" />
      </svg>
    </div>
  );
}
