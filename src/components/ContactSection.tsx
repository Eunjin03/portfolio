import React from 'react';
import type { SiteContent } from '@/lib/content';

interface ContactSectionProps {
  contact: SiteContent['contact'];
  owner: SiteContent['owner'];
}

export function ContactSection({ contact, owner }: ContactSectionProps) {
  return (
    <footer id="contact" className="site-footer" aria-label="푸터">
      <div className="container site-footer__inner">
        {contact.message && (
          <p className="site-footer__message">{contact.message}</p>
        )}
        <p className="site-footer__copy-right">
          © 2026 {owner.name} · {owner.nameEn}
        </p>
      </div>
    </footer>
  );
}
