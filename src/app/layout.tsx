import type { Metadata, Viewport } from 'next';
import { getSiteContent } from '@/lib/content';
import { ProjectTransitionProvider } from '@/lib/projectTransition';
import { SectionSnapScroll } from '@/components/SectionSnapScroll';
import { ScrollToTopFab } from '@/components/ScrollToTopFab';
import { ScrollRevealObserver } from '@/components/ScrollRevealObserver';
import './globals.css';

const site = getSiteContent();

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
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
      </head>
      <body>
        <ProjectTransitionProvider>
          <SectionSnapScroll />
          <ScrollRevealObserver />
          {children}
          <ScrollToTopFab />
        </ProjectTransitionProvider>
      </body>
    </html>
  );
}
