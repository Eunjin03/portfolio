'use client';

import React, { useEffect, useRef } from 'react';

interface PileBlossom {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  homeRot: number;
  vRot: number;
  size: number;
  petalColor: string;
  centerColor: string;
  alpha: number;
  phase: number;
  lightness: number; // 가벼울수록 커서 바람에 더 높이 휘날림
}

const PETAL_COLORS = [
  '#F7C600',
  '#FFE45C',
  '#FFD93B',
  '#FFF0A0',
  '#FFE97A',
  '#F5CE28',
];
const CENTER_COLORS = ['#E8B400', '#C48600', '#D9A400', '#B98200'];

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * 맨 하단에 수북이 쌓인 유채꽃 더미 + 커서를 피해 휘날리는 인터랙션 (독립 컴포넌트로 롤백 용이)
 */
export function CanolaPetalPile() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    let width = 0;
    let height = 300;
    let dpr = 1;
    let blossoms: PileBlossom[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const buildPile = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = isMobile ? 165 : 360;
      const next: PileBlossom[] = [];

      for (let i = 0; i < count; i += 1) {
        const r1 = seeded(i * 5 + 1);
        const r2 = seeded(i * 5 + 2);
        const r3 = seeded(i * 5 + 3);
        const r4 = seeded(i * 5 + 4);
        const r5 = seeded(i * 5 + 5);

        const normX = i / Math.max(1, count - 1);
        const homeX = normX * (width + 40) - 20 + (r1 - 0.5) * 32;

        // 좌우 양옆과 완만한 언덕들이 수북하게 쌓인 곡선
        const edgeLift = Math.pow(Math.abs(normX - 0.5) * 2, 1.8) * 30;
        const rollingHills =
          Math.sin(normX * Math.PI * 3.2 + 0.5) * 16 +
          Math.cos(normX * Math.PI * 1.8 - 0.3) * 14;
        const maxPileHeight = (isMobile ? 68 : 96) + edgeLift + rollingHills;

        // 3겹 밀도 분포: 바닥 촘촘한 베이스(55%) + 중간 언덕(30%) + 위쪽 살포시 얹힌 꽃(15%)
        let liftY: number;
        let size: number;
        let alpha: number;
        let lightness: number;

        if (r5 < 0.55) {
          // 바닥에 빽빽하게 깔린 층
          liftY = Math.pow(r2, 1.35) * (maxPileHeight * 0.52);
          size = 17 + r3 * 13;
          alpha = 0.88 + r4 * 0.12;
          lightness = 0.85;
        } else if (r5 < 0.86) {
          // 수북하게 쌓아 올린 중간 언덕 층
          liftY = maxPileHeight * (0.34 + Math.pow(r2, 1.1) * 0.58);
          size = 14 + r3 * 12;
          alpha = 0.78 + r4 * 0.2;
          lightness = 1.05;
        } else {
          // 더미 맨 위에 가볍게 내려앉은 꽃잎들
          liftY = maxPileHeight * (0.78 + r2 * 0.42);
          size = 11 + r3 * 9;
          alpha = 0.62 + r4 * 0.28;
          lightness = 1.3;
        }

        const homeY = height - 4 - liftY;
        const homeRot = (r4 - 0.5) * Math.PI * 2;

        next.push({
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          rot: homeRot,
          homeRot,
          vRot: 0,
          size,
          petalColor: PETAL_COLORS[i % PETAL_COLORS.length],
          centerColor: CENTER_COLORS[i % CENTER_COLORS.length],
          alpha,
          phase: r4 * Math.PI * 2,
          lightness,
        });
      }

      // 뒤쪽(위)에서 앞쪽(아래) 순으로 그려 자연스러운 겹침 연출
      next.sort((a, b) => a.homeY - b.homeY);
      blossoms = next;
    };

    const drawBlossom = (b: PileBlossom) => {
      const r = b.size * 0.5;
      const petalDist = r * 0.52;
      const petalRx = r * 0.46;
      const petalRy = r * 0.32;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = b.alpha;

      // 겹친 꽃 사이가 또렷하게 보이도록 아주 옅은 꽃잎 외곽 그림자 톤
      ctx.fillStyle = b.petalColor;
      ctx.strokeStyle = 'rgba(185, 130, 0, 0.22)';
      ctx.lineWidth = 0.65;

      for (let p = 0; p < 4; p += 1) {
        ctx.save();
        ctx.rotate((p * Math.PI) / 2);
        ctx.beginPath();
        ctx.ellipse(petalDist, 0, petalRx, petalRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 꽃 중심
      ctx.fillStyle = b.centerColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.23, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const repelRadius = 155;
      const repelRadiusSq = repelRadius * repelRadius;

      for (let i = 0; i < blossoms.length; i += 1) {
        const b = blossoms[i];

        if (!reducedMotion) {
          if (pointer.active) {
            const dx = b.x - pointer.x;
            const dy = b.y - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < repelRadiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const power = 1 - dist / repelRadius;
              const nx = dx / dist;
              const ny = dy / dist;
              const pointerSpeed = Math.min(30, Math.hypot(pointer.vx, pointer.vy));
              const gust = (3.1 + pointerSpeed * 0.24) * power * power * b.lightness;

              b.vx += nx * gust * 1.45 + pointer.vx * 0.08 * power;
              b.vy += (ny * gust - 2.8 * power * power * b.lightness) + pointer.vy * 0.05 * power;
              b.vRot += (nx * 0.16 + (b.phase > Math.PI ? 0.06 : -0.06)) * power;
            }
          }

          const distFromHome = Math.hypot(b.x - b.homeX, b.y - b.homeY);
          const flutter =
            distFromHome > 6 ? Math.sin(timeSec * 3.8 + b.phase) * 0.16 * b.lightness : 0;

          b.vx += (b.homeX - b.x) * 0.013 + flutter;
          b.vy += (b.homeY - b.y) * 0.012;

          b.vx *= 0.91;
          b.vy *= 0.91;
          b.x += b.vx;
          b.y += b.vy;

          if (b.y < 14) {
            b.y = 14;
            b.vy *= -0.25;
          }

          b.vRot += (b.homeRot - b.rot) * 0.006;
          b.vRot *= 0.9;
          b.rot += b.vRot;
        }

        drawBlossom(b);
      }

      pointer.vx *= 0.72;
      pointer.vy *= 0.72;
    };

    buildPile();
    renderFrame(0);

    if (reducedMotion) {
      window.addEventListener('resize', buildPile);
      return () => window.removeEventListener('resize', buildPile);
    }

    let rafId = 0;
    let inView = false;
    let hidden = document.hidden;

    const tick = (now: number) => {
      if (!inView || hidden) return;
      renderFrame(now / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (inView && !hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!inView) return;
      const rect = canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      const inside =
        localX >= -90 &&
        localX <= rect.width + 90 &&
        localY >= -70 &&
        localY <= rect.height + 70;

      if (inside) {
        if (pointer.active) {
          pointer.vx = localX - pointer.prevX;
          pointer.vy = localY - pointer.prevY;
        }
        pointer.prevX = localX;
        pointer.prevY = localY;
        pointer.x = localX;
        pointer.y = localY;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onMouseLeave = () => {
      pointer.active = false;
    };

    const onResize = () => {
      buildPile();
      renderFrame(performance.now() / 1000);
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden) window.cancelAnimationFrame(rafId);
      else startLoop();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) startLoop();
        else window.cancelAnimationFrame(rafId);
      },
      { rootMargin: '140px 0px' }
    );

    observer.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="canola-pile" aria-hidden="true" />;
}
