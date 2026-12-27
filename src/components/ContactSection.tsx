'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/lib/content';

interface ContactSectionProps {
  contact: SiteContent['contact'];
  owner: SiteContent['owner'];
}

export function ContactSection({ contact, owner }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(owner.email);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleBackToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer id="contact" data-snap-section="true" className="site-footer" aria-label="연락처 및 푸터">
      <div className="container">
        <p className="site-footer__message">{contact.message}</p>

        <div className="site-footer__links">
          <a href={`mailto:${owner.email}`} className="text-link">
            {owner.email}
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="text-link site-footer__copy"
          >
            {copied ? '복사됨' : '복사'}
          </button>
          <a
            href={owner.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            GitHub
          </a>
          <a
            href={owner.velog}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            Velog
          </a>
          <a
            href={owner.notion}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            Notion
          </a>
        </div>

        <div className="site-footer__bottom">
          <span className="site-footer__copy-right">
            © 2026 {owner.name} · {owner.nameEn}
          </span>
          <button
            type="button"
            onClick={handleBackToTop}
            className="text-link"
          >
            맨 위로
          </button>
        </div>
      </div>
    </footer>
  );
}
