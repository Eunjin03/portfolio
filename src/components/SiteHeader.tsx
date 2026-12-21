"use client";

import React, { useEffect, useState } from "react";
import type { NavItem } from "@/lib/content";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface SiteHeaderProps {
  name: string;
  nameEn: string;
  nav: NavItem[];
}

type HeaderMode = "top" | "over-video" | "light-scrolled";

export function SiteHeader({ name, nameEn, nav }: SiteHeaderProps) {
  const { scrollTo } = useSmoothScroll();
  const [mode, setMode] = useState<HeaderMode>("top");

  useEffect(() => {
    const syncHeaderMode = () => {
      const aboutEl = document.getElementById("about");
      const headerH = window.innerWidth <= 768 ? 60 : 68;
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;

      if (aboutEl) {
        const aboutTop = aboutEl.getBoundingClientRect().top;
        if (aboutTop <= headerH + 4) {
          setMode("light-scrolled");
          return;
        }
      }

      // Hero 인용문이 사라지고 첫 번째 프로젝트 영상(BTMS)이 올라와 화면을 채우기 시작하는 구간
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const projectsAnchor = document.getElementById("projects");

      if (reduced && projectsAnchor) {
        if (projectsAnchor.getBoundingClientRect().top <= headerH + 4) {
          setMode("over-video");
          return;
        }
      } else if (scrollY >= vh * 0.85) {
        setMode("over-video");
        return;
      }

      setMode("top");
    };

    syncHeaderMode();
    window.addEventListener("scroll", syncHeaderMode, { passive: true });
    window.addEventListener("resize", syncHeaderMode, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncHeaderMode);
      window.removeEventListener("resize", syncHeaderMode);
    };
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return;
    const targetExists =
      href === "#top" || Boolean(document.querySelector(href));
    if (!targetExists) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    scrollTo(href);
  };

  const modeClass =
    mode === "over-video"
      ? " site-header--over-video"
      : mode === "light-scrolled"
        ? " site-header--scrolled"
        : "";

  return (
    <header
      className={`site-header${modeClass}`}
      data-cursor-theme={mode === "over-video" ? "dark" : undefined}
    >
      <div className="site-header__inner">
        <a
          href="#top"
          className="site-header__brand"
          onClick={(e) => handleLinkClick(e, "#top")}
        >
          <span className="site-header__brand-ko">{name}의 포트폴리오</span>
          <span className="site-header__brand-sep" aria-hidden="true">
            |
          </span>
          <span className="site-header__brand-en">{nameEn}</span>
        </a>

        <nav className="site-header__nav" aria-label="주 메뉴">
          {nav.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="site-header__link"
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
