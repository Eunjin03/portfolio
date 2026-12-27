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
          <li key={`${row.period}-${row.title}`} className="landing__entry">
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

  const fullSlogan = `${landing.sloganLine1}\n${landing.sloganLine2}`;
  const [typedCount, setTypedCount] = useState<number>(fullSlogan.length);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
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
        const delay = ch === "\n" ? 260 : ch === "," ? 180 : 58;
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
      id="about"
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

      {/* 랜딩 배경에 서로 다른 속도(26~45초)와 6~11% 투명도로 천천히 흐르는 청록색 곡선 5개 */}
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
        {/* 상단: 프로필 사진 + 슬로건(타자기 애니메이션) + 자기소개 + 연락처 */}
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
              {/* 레이아웃 높이 고정용 투명 슬로건 + 위에 겹쳐 타이핑 */}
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
                  className="landing__favicon-link"
                  title={`이메일 복사 (${owner.email})`}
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
                  <span className="landing__favicon-tooltip" role="tooltip">
                    이메일 복사 ({owner.email})
                  </span>
                </button>

                <a
                  href={owner.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link"
                  title="GitHub 프로필로 이동"
                  aria-label="GitHub 프로필로 이동"
                >
                  <img
                    src="https://github.githubassets.com/favicons/favicon.svg"
                    alt="GitHub 프로필로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <span className="landing__favicon-tooltip" role="tooltip">
                    GitHub 프로필로 이동
                  </span>
                </a>

                <a
                  href={owner.velog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link"
                  title="Velog 기술 블로그로 이동"
                  aria-label="Velog 기술 블로그로 이동"
                >
                  <img
                    src="https://static.velog.io/favicons/favicon-32x32.png"
                    alt="Velog 기술 블로그로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <span className="landing__favicon-tooltip" role="tooltip">
                    Velog 기술 블로그로 이동
                  </span>
                </a>

                <a
                  href={owner.notion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="landing__favicon-link"
                  title="Notion 포트폴리오로 이동"
                  aria-label="Notion 포트폴리오로 이동"
                >
                  <img
                    src="/icons/notion.svg"
                    alt="Notion 포트폴리오로 이동"
                    width={20}
                    height={20}
                    className="landing__favicon-img"
                  />
                  <span className="landing__favicon-tooltip" role="tooltip">
                    Notion 포트폴리오로 이동
                  </span>
                </a>
              </div>
            </nav>
          </div>
        </div>

        {/* 하단: 3열 구조화 프로필 시트 (경력 및 학력 / 수상·활동 / Shields.io 기술 배지) */}
        <div className="landing__matrix" aria-label="주요 이력 및 기술 요약">
          <div className="landing__col">
            <ProfileBlock
              title="경력 및 학력"
              href="#experience"
              rows={profileColumns.experience}
              onAnchorClick={handleAnchorClick}
            />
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
                {profileColumns.skillBadges.map((group) => (
                  <div key={group.group} className="landing__badge-group">
                    <h3 className="landing__badge-label">{group.group}</h3>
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
                                height={26}
                                className="landing__badge-img"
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
                              height={26}
                              className="landing__badge-img"
                            />
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
