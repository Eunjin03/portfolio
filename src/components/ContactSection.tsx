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
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const handleBackToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer id="contact" className="contact-footer" aria-label="연락처 및 푸터">
      <div className="container">
        <div className="contact-footer__main">
          <div className="contact-footer__copy">
            <span className="en-label en-label--dark">Contact</span>
            <h2 className="contact-footer__heading">
              {contact.mainCopyLine1}
              <br />
              {contact.mainCopyLine2}
            </h2>
            <p className="contact-footer__sub">
              {contact.subCopyLine1}
              <br />
              {contact.subCopyLine2}
            </p>
          </div>

          <div className="contact-footer__actions">
            <div className="contact-footer__primary-row">
              <a
                href={`mailto:${owner.email}`}
                className="btn btn--accent-on-dark"
              >
                <span>{contact.emailCta}</span>
                <span aria-hidden="true">↗</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="btn btn--ghost-dark"
              >
                <span>{copied ? '이메일 복사 완료' : owner.email}</span>
              </button>
            </div>

            <div className="contact-footer__links">
              <a
                href={owner.github}
                target="_blank"
                rel="noopener noreferrer"
                className="dark-link"
              >
                <span>GitHub</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={owner.velog}
                target="_blank"
                rel="noopener noreferrer"
                className="dark-link"
              >
                <span>Velog</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={owner.notion}
                target="_blank"
                rel="noopener noreferrer"
                className="dark-link"
              >
                <span>Notion</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        <div className="contact-footer__bottom">
          <div className="contact-footer__meta">
            <strong>{owner.name}</strong>
            <span aria-hidden="true">·</span>
            <span>{owner.role}</span>
            <span className="contact-footer__copyright">
              © 2026 {owner.nameEn}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="dark-link contact-footer__top"
          >
            <span>Back to Top</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
