'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { NavItem } from '@/lib/content';

interface SiteHeaderProps {
  name: string;
  nameEn: string;
  nav: NavItem[];
}

export function SiteHeader({ name, nameEn, nav }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = nav.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -60% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [nav]);

  // Close mobile drawer on Escape or resize to desktop
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 768) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    id: string
  ) => {
    if (!href.startsWith('#')) return;
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    e.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <header className={`site-header${scrolled ? ' site-header--scrolled' : ''}`}>
      <div className="site-header__inner">
        <Link
          href="/#about"
          className="site-header__brand"
          onClick={(e) => handleNavClick(e, '#about', 'about')}
        >
          <span className="site-header__brand-ko">{name}</span>
          <span className="site-header__brand-sep" aria-hidden="true">
            /
          </span>
          <span className="site-header__brand-en">{nameEn}</span>
        </Link>

        <nav className="site-header__nav" aria-label="주 메뉴">
          {nav.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`site-header__link${
                  isActive ? ' site-header__link--active' : ''
                }${item.isAccent ? ' site-header__link--cta' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
              >
                <span>{item.label}</span>
                {item.isAccent && <span aria-hidden="true">↗</span>}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          className="site-header__menu-btn"
          aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav-drawer" className="site-header__drawer">
          <nav className="site-header__drawer-nav" aria-label="모바일 메뉴">
            {nav.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={`site-header__drawer-link${
                  activeId === item.id ? ' site-header__drawer-link--active' : ''
                }${item.isAccent ? ' site-header__drawer-link--cta' : ''}`}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
              >
                <span>{item.label}</span>
                {item.isAccent && <span aria-hidden="true">↗</span>}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
