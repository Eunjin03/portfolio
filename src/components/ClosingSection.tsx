'use client';

import React from 'react';
import type { SiteContent } from '@/lib/content';
import { useSmoothScroll } from './SmoothScrollProvider';
import { CanolaPetalPile } from './CanolaPetalPile';
import { Reveal } from './Reveal';

interface ClosingSectionProps {
  closing: SiteContent['closing'];
  owner: SiteContent['owner'];
}

export function ClosingSection({ closing, owner }: ClosingSectionProps) {
  const { scrollTo } = useSmoothScroll();

  const handleBackToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollTo('#top');
  };

  return (
    <footer id="contact" className="closing-section" aria-label="마무리 및 연락처">
      <div className="section-container closing-content">
        <Reveal className="closing-inner">
          <p className="closing-message">
            {closing.message}
            <br />
            {closing.subMessage}
          </p>

          <p className="closing-signature">
            <strong>{owner.name}</strong>
            <span className="meta-sep" aria-hidden="true">
              |
            </span>
            <span>{owner.role}</span>
          </p>

          <a href={`mailto:${owner.email}`} className="btn-primary closing-cta">
            <span>{closing.ctaLabel}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </Reveal>

        <div className="closing-footer">
          <span>
            © 2026 {owner.name} ({owner.nameEn})
          </span>
          <a href="#top" className="editorial-link closing-top-link" onClick={handleBackToTop}>
            맨 위로 ↑
          </a>
        </div>
      </div>

      {/* 맨 하단 수북이 쌓인 유채꽃 + 커서 회피 휘날림 (롤백 시 이 한 줄만 제거) */}
      <CanolaPetalPile />
    </footer>
  );
}
