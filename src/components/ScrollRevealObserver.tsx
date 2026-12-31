'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Restrained scroll-enter reveal for content sections below the fold.
 * Disabled automatically on prefers-reduced-motion and never blocks clicks.
 */
export function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) return;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]')
    );
    if (nodes.length === 0) return;

    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        node.setAttribute('data-reveal', 'visible');
      } else {
        observer.observe(node);
      }
    }

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('reveal-ready');
    };
  }, [pathname]);

  return null;
}
