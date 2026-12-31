"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  projectMatchesSkill,
  type LandingTimelineRow,
  type ProjectItem,
  type SiteContent,
} from "@/lib/content";
import { useProjectTransition } from "@/lib/projectTransition";
import { scrollToSectionWithHighlight } from "@/lib/sectionHighlight";
import { ArrowDownIcon } from "./DirectionIcons";
import { Tooltip } from "./Tooltip";

interface LandingSectionProps {
  site: SiteContent;
  projects: ProjectItem[];
}

const CURVE_PATHS = [
  "M-180 152 C210 52 380 286 680 176 S1040 16 1420 132",
  "M-180 174 C235 80 370 304 680 190 S1030 44 1420 150",
  "M-180 196 C250 104 358 320 680 204 S1018 72 1420 168",
  "M-180 216 C268 130 348 336 680 218 S1008 98 1420 184",
  "M-180 236 C284 152 336 348 680 230 S996 124 1420 200",
];

// Deterministic snowflake particles (independent of snowman; hidden on reduced-motion)
const SNOWFLAKES = [
  { x: "8%", size: "6px", dur: "19s", delay: "-3s", drift: "22px", opacity: 0.42 },
  { x: "18%", size: "4px", dur: "23s", delay: "-11s", drift: "-18px", opacity: 0.34 },
  { x: "29%", size: "7px", dur: "21s", delay: "-6s", drift: "26px", opacity: 0.38 },
  { x: "42%", size: "5px", dur: "25s", delay: "-15s", drift: "-20px", opacity: 0.32 },
  { x: "55%", size: "6px", dur: "20s", delay: "-2s", drift: "18px", opacity: 0.44 },
  { x: "66%", size: "4px", dur: "24s", delay: "-9s", drift: "-24px", opacity: 0.36 },
  { x: "77%", size: "8px", dur: "22s", delay: "-14s", drift: "20px", opacity: 0.4 },
  { x: "88%", size: "5px", dur: "18s", delay: "-5s", drift: "-16px", opacity: 0.38 },
  { x: "94%", size: "6px", dur: "26s", delay: "-17s", drift: "14px", opacity: 0.3 },
];

function ProfileBlock({
  title,
  href,
  rows,
  onAnchorClick,
}: {
  title: string;
  href?: string;
  rows: LandingTimelineRow[];
  onAnchorClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}) {
  return (
    <div className="landing__block">
      <h2 className="landing__block-title">
        {href ? (
          <a
            href={href}
            className="landing__block-anchor"
            onClick={(e) => onAnchorClick(e, href)}
          >
            <span>{title}</span>
            <ArrowDownIcon className="landing__block-arrow" />
          </a>
        ) : (
          title
        )}
      </h2>
      <ul className="landing__entries">
        {rows.map((row) => (
          <li
            key={`${row.period}-${row.title}-${row.detail ?? ""}`}
            className="landing__entry"
          >
            <div className="landing__entry-head">
              <strong className="landing__entry-title">{row.title}</strong>
              <span className="landing__entry-period">{row.period}</span>
            </div>
            {row.detail && <p className="landing__entry-detail">{row.detail}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LandingSection({ site, projects }: LandingSectionProps) {
  const { landing, owner } = site;
  const { profileColumns } = landing;
  const { filters, selectSkillAndScroll } = useProjectTransition();
  const [toastVisible, setToastVisible] = useState(false);
  const timerRef = useRef<number>(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  const fullSlogan = `${landing.sloganLine1}\n${landing.sloganLine2}`;
  const [typedCount, setTypedCount] = useState<number>(fullSlogan.length);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  // Cursor-following smooth white-pink radial gradient (desktop pointer:fine & non-reduced-motion)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mqFine.matches || mqReduced.matches) return;

    let targetX = 72;
    let targetY = 28;
    let currentX = 72;
    let currentY = 28;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.setProperty("--mx", `${currentX.toFixed(2)}%`);
      el.style.setProperty("--my", `${currentY.toFixed(2)}%`);

      if (
        Math.abs(targetX - currentX) > 0.08 ||
        Math.abs(targetY - currentY) > 0.08
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      targetY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Typewriter animation for slogan (instant full text if prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setTypedCount(fullSlogan.length);
      setIsTyping(false);
      return;
    }

    setTypedCount(0);
    setIsTyping(true);

    let idx = 0;
    let timeoutId = 0;

    const step = () => {
      idx += 1;
      setTypedCount(idx);
      if (idx < fullSlogan.length) {
        const ch = fullSlogan[idx - 1];
        const delay = ch === "\n" ? 260 : ch === "," ? 180 : 56;
        timeoutId = window.setTimeout(step, delay);
      } else {
        setIsTyping(false);
      }
    };

    timeoutId = window.setTimeout(step, 160);
    return () => window.clearTimeout(timeoutId);
  }, [fullSlogan]);

  const filterableKeys = useMemo(() => {
    const valid = new Set<string>();
    for (const group of profileColumns.skillBadges) {
      for (const item of group.items) {
        if (projects.some((p) => projectMatchesSkill(p, item.filterKey))) {
          valid.add(item.filterKey);
        }
      }
    }
    return valid;
  }, [profileColumns.skillBadges, projects]);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(owner.email);
      } else {
        const area = document.createElement("textarea");
        area.value = owner.email;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
    } catch {
      // Ignore clipboard failure
    }

    setToastVisible(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToastVisible(false), 2200);
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    scrollToSectionWithHighlight(href);
  };

  const hasPhoto = Boolean(owner.profileImage);
  const introSentences = landing.intro
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const line1Len = landing.sloganLine1.length;
  const typedLine1 = landing.sloganLine1.slice(0, Math.min(typedCount, line1Len));
  const typedLine2 =
    typedCount > line1Len + 1
      ? landing.sloganLine2.slice(0, typedCount - line1Len - 1)
      : "";
  const cursorOnLine1 = isTyping && typedCount <= line1Len;
  const cursorOnLine2 = isTyping && typedCount > line1Len;

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-snap-section="true"
      className="landing"
      aria-labelledby="landing-heading"
    >
      <div
        role="status"
        aria-live="polite"
        className={`copy-toast${toastVisible ? " copy-toast--visible" : ""}`}
      >
        이메일을 복사했습니다
      </div>

      {/* 은은한 파스텔 눈송이 배경 효과 (눈사람 미포함, reduced-motion 자동 비활성화) */}
      <div className="landing__snowflakes" aria-hidden="true">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="landing__flake"
            style={
              {
                "--flake-x": flake.x,
                "--flake-size": flake.size,
                "--flake-dur": flake.dur,
                "--flake-delay": flake.delay,
                "--flake-drift": flake.drift,
                "--flake-opacity": flake.opacity,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* 랜딩 하단 곡선 레이어 */}
      <svg
        className="landing__curves"
        viewBox="0 0 1200 280"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {CURVE_PATHS.map((d, idx) => (
          <g
            key={idx}
            className={`landing__curve-layer landing__curve-layer--${idx + 1}`}
          >
            <path
              d={d}
              className={`landing__curve landing__curve--${idx + 1}`}
            />
          </g>
        ))}
      </svg>

      <div className="container">
        {/* 상단: 프로필 사진 + 슬로건 + 자기소개 + 연락처 */}
        <div
          className={`landing__hero${hasPhoto ? "" : " landing__hero--no-photo"}`}
        >
          {hasPhoto && owner.profileImage && (
            <div className="landing__photo">
              <img src={owner.profileImage} alt={`${owner.name} 프로필 사진`} />
            </div>
          )}

          <div className="landing__main">
            <p className="landing__identity">{landing.identity}</p>

            <h1
              id="landing-heading"
              className="landing__slogan"
              aria-label={`${landing.sloganLine1} ${landing.sloganLine2}`}
            >
              <span className="landing__slogan-ghost" aria-hidden="true">
                <span>{landing.sloganLine1}</span>
                <span>{landing.sloganLine2}</span>
              </span>
              <span className="landing__slogan-live" aria-hidden="true">
                <span>
                  {typedLine1}
                  {cursorOnLine1 && (
                    <span className="landing__caret" aria-hidden="true" />
                  )}
                </span>
                <span>
                  {typedLine2}
                  {cursorOnLine2 && (
                    <span className="landing__caret" aria-hidden="true" />
                  )}
                </span>
              </span>
            </h1>

            <p className="landing__intro">
              {introSentences.map((sentence, idx) => (
                <span key={idx} className="landing__intro-line">
                  {sentence}
                </span>
              ))}
            </p>

            <nav className="landing__links" aria-label="연락처 및 외부 링크">
              <div className="landing__favicons">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="landing__favicon-link ui-tooltip-trigger"
                  aria-label={`이메일 복사 (${owner.email})`}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="landing__favicon-svg"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M4 7L12 13L20 7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <Tooltip
                    content={`이메일 복사 (${owner.email})`}
                    placement="top-start"
                  />
                </button>

                <a
                  href={owner.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link ui-tooltip-trigger"
                  aria-label="GitHub 프로필로 이동"
                >
                  <img
                    src="https://github.githubassets.com/favicons/favicon.svg"
                    alt="GitHub 프로필로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <Tooltip content="GitHub 프로필로 이동" placement="top" />
                </a>

                <a
                  href={owner.velog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link ui-tooltip-trigger"
                  aria-label="Velog 기술 블로그로 이동"
                >
                  <img
                    src="https://static.velog.io/favicons/favicon-32x32.png"
                    alt="Velog 기술 블로그로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <Tooltip content="Velog 기술 블로그로 이동" placement="top" />
                </a>

                <a
                  href={owner.notion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link ui-tooltip-trigger"
                  aria-label="Notion 포트폴리오로 이동"
                >
                  <img
                    src="/icons/notion.svg"
                    alt="Notion 포트폴리오로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <Tooltip content="Notion 포트폴리오로 이동" placement="top" />
                </a>
              </div>
            </nav>
          </div>
        </div>

        {/* 하단: 3열 구조화 프로필 시트 (경력·학력 중복 제거 / 수상·활동 / 주력·협업 기술 배지) */}
        <div className="landing__matrix" aria-label="주요 이력 및 기술 요약">
          <div className="landing__col">
            <ProfileBlock
              title="경력"
              href="#experience"
              rows={profileColumns.experience}
              onAnchorClick={handleAnchorClick}
            />
            {profileColumns.education.length > 0 && (
              <ProfileBlock
                title="학력"
                href="#education"
                rows={profileColumns.education}
                onAnchorClick={handleAnchorClick}
              />
            )}
          </div>

          <div className="landing__col">
            <ProfileBlock
              title="수상"
              href="#awards"
              rows={profileColumns.awards}
              onAnchorClick={handleAnchorClick}
            />
            <ProfileBlock
              title="활동"
              href="#activities-list"
              rows={profileColumns.activities}
              onAnchorClick={handleAnchorClick}
            />
          </div>

          <div className="landing__col">
            <div className="landing__block">
              <h2 className="landing__block-title">
                <a
                  href="#skills"
                  className="landing__block-anchor"
                  onClick={(e) => handleAnchorClick(e, "#skills")}
                >
                  <span>기술</span>
                  <ArrowDownIcon className="landing__block-arrow" />
                </a>
              </h2>

              <div className="landing__badge-groups">
                {profileColumns.skillBadges.map((group) => {
                  const isCore = group.tier === "core";
                  return (
                    <div key={group.group} className="landing__badge-group">
                      <h3
                        className={`landing__badge-label${
                          isCore ? " landing__badge-label--core" : ""
                        }`}
                      >
                        {group.group}
                      </h3>
                      <div className="landing__badges">
                        {group.items.map((item) => {
                          const canFilter = filterableKeys.has(item.filterKey);
                          const isActive = filters.skill === item.filterKey;

                          if (canFilter) {
                            return (
                              <button
                                key={item.name}
                                type="button"
                                className={`landing__badge-btn${
                                  isActive ? " landing__badge-btn--active" : ""
                                }`}
                                onClick={() =>
                                  selectSkillAndScroll(item.filterKey)
                                }
                                title={`${item.name} 프로젝트 보기`}
                                aria-label={`${item.name} 프로젝트 필터링`}
                              >
                                <img
                                  src={item.badgeUrl}
                                  alt={item.name}
                                  height={isCore ? 28 : 26}
                                  className={`landing__badge-img${
                                    isCore ? " landing__badge-img--core" : ""
                                  }`}
                                />
                              </button>
                            );
                          }

                          return (
                            <span
                              key={item.name}
                              className="landing__badge-static"
                            >
                              <img
                                src={item.badgeUrl}
                                alt={item.name}
                                height={isCore ? 28 : 26}
                                className={`landing__badge-img${
                                  isCore ? " landing__badge-img--core" : ""
                                }`}
                              />
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
