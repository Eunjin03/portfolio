'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/lib/content';

interface ProfileOverviewProps {
  owner: SiteContent['owner'];
}

export function ProfileOverview({ owner }: ProfileOverviewProps) {
  const [toastVisible, setToastVisible] = useState(false);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(owner.email);
      } else {
        const area = document.createElement('textarea');
        area.value = owner.email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
    } catch {
      // Fallback confirmation still displays cleanly
    }

    setToastVisible(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToastVisible(false), 2400);
  };

  return (
    <aside className="profile-bento" aria-label="지원자 프로필 요약">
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

      {/* 상단 셀: 아이덴티티 + 프로필 이미지(추가 시 자동 표시) */}
      <div className="bento-cell bento-cell--profile">
        <div className="profile-card__head">
          <div className="profile-card__avatar" aria-hidden="true">
            {owner.profileImage ? (
              <img src={owner.profileImage} alt={`${owner.name} 프로필 사진`} />
            ) : (
              <span className="profile-card__monogram">EO</span>
            )}
          </div>
          <div className="profile-card__id">
            <div className="profile-card__name-row">
              <strong className="profile-card__name">{owner.name}</strong>
              <span className="profile-card__name-en">{owner.nameEn}</span>
            </div>
            <p className="profile-card__role">{owner.role}</p>
            <p className="profile-card__current">{owner.currentSummary}</p>
          </div>
        </div>

        <ul className="profile-card__highlights">
          {owner.careerHighlights.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      {/* 중단 셀: 주력 기술 키워드 요약 */}
      <div className="bento-cell bento-cell--stack">
        <span className="bento-label">Core Stack</span>
        <p className="profile-card__stack-line">
          {owner.coreKeywords.map((kw, idx) => (
            <React.Fragment key={kw}>
              {idx > 0 && (
                <span className="meta-dot" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{kw}</span>
            </React.Fragment>
          ))}
        </p>
      </div>

      {/* 하단 셀: 즉시 접근 가능한 연락처 & 채널 */}
      <div className="bento-cell bento-cell--contact">
        <span className="bento-label">Contact &amp; Links</span>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="profile-email-btn"
          title="클릭하여 이메일 복사"
        >
          <span className="profile-email-btn__left">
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
          </span>
          <span className="profile-email-btn__badge">복사</span>
        </button>

        <div className="profile-links-row">
          <a
            href={owner.github}
            target="_blank"
            rel="noopener noreferrer"
            className="profile-channel-link"
          >
            <span>GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href={owner.velog}
            target="_blank"
            rel="noopener noreferrer"
            className="profile-channel-link"
          >
            <span>Velog</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href={owner.notion}
            target="_blank"
            rel="noopener noreferrer"
            className="profile-channel-link"
          >
            <span>Notion</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
