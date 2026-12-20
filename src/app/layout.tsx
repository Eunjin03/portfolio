import type { Metadata, Viewport } from 'next';
import { getSiteContent } from '@/lib/content';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { CanolaFieldBackground } from '@/components/CanolaFieldBackground';
import { CanolaCursor } from '@/components/CanolaCursor';
import { ChapterScrollManager } from '@/components/ChapterScrollManager';
import { SiteHeader } from '@/components/SiteHeader';
import './globals.css';

const site = getSiteContent();

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
};

export const viewport: Viewport = {
  themeColor: '#FEFEFC',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <noscript>
          <style>{`.quote-char, .hero-citation, .hero-identity, .reel-layer, .reveal-block { opacity: 1 !important; transform: none !important; } .reel-layer { position: relative !important; }`}</style>
        </noscript>
      </head>
      <body>
        <SmoothScrollProvider>
          <CanolaFieldBackground />
          <CanolaCursor />
          <ChapterScrollManager />
          <SiteHeader
            name={site.owner.name}
            nameEn={site.owner.nameEn}
            nav={site.nav}
          />
          <div className="site-shell">{children}</div>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
