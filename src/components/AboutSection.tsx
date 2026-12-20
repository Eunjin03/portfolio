'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/lib/content';
import { dispatchSelectFeaturedProject } from '@/lib/projectNavigation';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  about: SiteContent['about'];
  owner: SiteContent['owner'];
}

export function AboutSection({ about, owner }: AboutSectionProps) {
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(owner.email);
      } else {
        const input = document.createElement('textarea');
        input.value = owner.email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
    } catch {
      // Fallback still shows confirmation if blocked in non-HTTPS contexts
    }

    setToastVisible(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2400);
  };

  return (
    <section id="about" className="content-section about-section" aria-labelledby="about-heading">
      {/* 우상단 이메일 복사 토스트 */}
      <div
        role="status"
        aria-live="polite"
        className={`copy-toast${toastVisible ? ' copy-toast--visible' : ''}`}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M3.2 8.4L6.4 11.6L12.8 4.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>이메일이 복사되었습니다</span>
      </div>

      <div className="section-container">
        <Reveal>
          <div className="about-identity">
            <h2 id="about-heading" className="about-identity__name">
              {owner.name}
            </h2>
            <p className="about-identity__sub">
              <span>{owner.nameEn}</span>
              <span className="meta-sep" aria-hidden="true">
                |
              </span>
              <span>{owner.role}</span>
            </p>
          </div>

          {/* 구분선 아래 로고 + 타이포 미니 버튼 (이메일 복사, GitHub, Velog, Notion) */}
          <div className="about-links-bar" aria-label="연락처 및 외부 채널">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mini-action-btn"
              title="클릭하여 이메일 복사"
            >
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
                <rect
                  x="2.5"
                  y="4.2"
                  width="15"
                  height="11.6"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M3.3 5.2L10 10.6L16.7 5.2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{owner.email}</span>
              <span className="mini-action-btn__hint">복사</span>
            </button>

            <a
              href={owner.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mini-action-btn"
            >
              <svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10 1.8C5.47 1.8 1.8 5.47 1.8 10c0 3.62 2.35 6.69 5.61 7.77.41.08.56-.18.56-.39 0-.19-.01-.84-.01-1.52-2.28.5-2.76-.97-2.76-.97-.37-.95-.91-1.2-.91-1.2-.74-.51.06-.5.06-.5.82.06 1.25.84 1.25.84.73 1.25 1.91.89 2.38.68.07-.53.29-.89.52-1.1-1.82-.21-3.74-.91-3.74-4.05 0-.89.32-1.63.84-2.2-.08-.21-.36-1.04.08-2.17 0 0 .69-.22 2.25.84a7.8 7.8 0 012.05-.28c.7 0 1.4.09 2.05.28 1.56-1.06 2.25-.84 2.25-.84.44 1.13.16 1.96.08 2.17.52.57.84 1.31.84 2.2 0 3.15-1.92 3.84-3.75 4.04.29.25.56.75.56 1.52 0 1.1-.01 1.98-.01 2.25 0 .22.15.47.57.39A8.2 8.2 0 0018.2 10c0-4.53-3.67-8.2-8.2-8.2z"
                />
              </svg>
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={owner.velog}
              target="_blank"
              rel="noopener noreferrer"
              className="mini-action-btn"
            >
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
                <rect
                  x="2.2"
                  y="2.2"
                  width="15.6"
                  height="15.6"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M6.4 6.8L9.6 13.6L13.8 6.8"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Velog</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={owner.notion}
              target="_blank"
              rel="noopener noreferrer"
              className="mini-action-btn"
            >
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
                <path
                  d="M4.2 3.6L13.4 2.8L16.2 5V16.2L6.6 17.1L3.8 14.8V4.2L4.2 3.6Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.6 13.4V7.3L12.1 13.4V7.3"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Notion</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* 오른쪽 표 제거 -> 가로 전체 폭으로 소개 문장 7개 배치 */}
          <ul className="about-list about-list--wide">
            {about.statements.map((statement, idx) => (
              <li key={idx} className="about-list__item">
                {statement.parts.map((part, pIdx) =>
                  part.projectId ? (
                    <a
                      key={pIdx}
                      href="#featured-projects"
                      className="editorial-link"
                      onClick={(e) => {
                        e.preventDefault();
                        dispatchSelectFeaturedProject(part.projectId!);
                      }}
                    >
                      {part.text}
                    </a>
                  ) : part.href ? (
                    <a
                      key={pIdx}
                      href={part.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link"
                    >
                      {part.text}
                    </a>
                  ) : (
                    <React.Fragment key={pIdx}>{part.text}</React.Fragment>
                  )
                )}
              </li>
            ))}
          </ul>

          {/* 기술스택 (Shields.io): 주력 기술 vs 경험한 기술 명확한 위계 차별화 */}
          <div className="stack-block" aria-label="기술 스택">
            <h3 className="subsection-heading">기술 스택</h3>

            <div className="stack-tier stack-tier--core">
              <div className="stack-tier__head">
                <span className="stack-tier__label">주력 기술</span>
                <span className="stack-tier__desc">
                  실무·프로젝트에서 가장 자신 있게 다루는 핵심 프론트엔드 및 협업 도구
                </span>
              </div>

              <div className="stack-groups">
                {about.stack.core.map((group) => (
                  <div key={group.category} className="stack-group">
                    <h4 className="stack-group__title">{group.category}</h4>
                    <div className="stack-badges stack-badges--core">
                      {group.items.map((item) => (
                        <img
                          key={item.name}
                          src={item.badgeUrl}
                          alt={item.name}
                          className="stack-badge stack-badge--core"
                          loading="lazy"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="stack-tier stack-tier--exp">
              <div className="stack-tier__head">
                <span className="stack-tier__label">경험한 기술</span>
                <span className="stack-tier__desc">
                  프로젝트·학부 과정을 통해 구현 및 연동 경험이 있는 기술
                </span>
              </div>

              <div className="stack-groups stack-groups--exp">
                {about.stack.experienced.map((group) => (
                  <div key={group.category} className="stack-group">
                    <h4 className="stack-group__title">{group.category}</h4>
                    <div className="stack-badges stack-badges--exp">
                      {group.items.map((item) => (
                        <img
                          key={item.name}
                          src={item.badgeUrl}
                          alt={item.name}
                          className="stack-badge stack-badge--exp"
                          loading="lazy"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
