import React from 'react';
import type { SiteContent } from '@/lib/content';

interface ContactSectionProps {
  contact: SiteContent['contact'];
  owner: SiteContent['owner'];
}

export function ContactSection({ owner }: ContactSectionProps) {
  return (
    <footer id="contact" className="site-footer" aria-label="푸터">
      <div className="container">
        <p className="site-footer__copy-right">
          © 2026 {owner.name} · {owner.nameEn}
        </p>
      </div>
    </footer>
  );
}
