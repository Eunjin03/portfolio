'use client';

import type { ServiceFontKey } from './content';

const loadedFonts = new Set<ServiceFontKey>(['pretendard']);

const FONT_STYLE_RULES: Record<Exclude<ServiceFontKey, 'pretendard' | 'fredoka'>, string> = {
  kopub: `
@font-face {
  font-family: 'KoPub World Dotum';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('https://cdn.jsdelivr.net/npm/font-kopub@1.0/fonts/KoPubDotum-Medium.woff') format('woff');
}
@font-face {
  font-family: 'KoPub World Dotum';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('https://cdn.jsdelivr.net/npm/font-kopub@1.0/fonts/KoPubDotum-Bold.woff') format('woff');
}`,
  suit: `
@font-face {
  font-family: 'SUIT';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.woff2') format('woff2-variations');
}`,
  paperlogy: `
@font-face {
  font-family: 'Paperlogy';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2');
}
@font-face {
  font-family: 'Paperlogy';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-7Bold.woff2') format('woff2');
}`,
  'nanum-square-neo': `
@font-face {
  font-family: 'NanumSquareNeo';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('https://hangeul.pstatic.net/hangeul_static/webfont/NanumSquareNeo/NanumSquareNeoTTF-bRg.woff') format('woff');
}
@font-face {
  font-family: 'NanumSquareNeo';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('https://hangeul.pstatic.net/hangeul_static/webfont/NanumSquareNeo/NanumSquareNeoTTF-cBd.woff') format('woff');
}`,
};

export function loadServiceFont(fontKey: ServiceFontKey): void {
  if (typeof document === 'undefined' || loadedFonts.has(fontKey)) {
    return;
  }

  loadedFonts.add(fontKey);

  if (fontKey === 'fredoka') {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap';
    link.dataset.serviceFont = fontKey;
    document.head.appendChild(link);
    return;
  }

  if (fontKey === 'pretendard') return;

  const css = FONT_STYLE_RULES[fontKey];
  if (!css) return;

  const style = document.createElement('style');
  style.dataset.serviceFont = fontKey;
  style.textContent = css;
  document.head.appendChild(style);
}
