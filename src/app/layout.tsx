import type { Metadata, Viewport } from 'next';
import { getSiteContent } from '@/lib/content';
import { ProjectTransitionProvider } from '@/lib/projectTransition';
import './globals.css';

const site = getSiteContent();

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
};

export const viewport: Viewport = {
  themeColor: '#FAFBFB',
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
        <noscript>
          <style>{`.reveal-block { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
      </head>
      <body>
        <ProjectTransitionProvider>{children}</ProjectTransitionProvider>
      </body>
    </html>
  );
}
