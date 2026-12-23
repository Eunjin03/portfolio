import React from 'react';
import Link from 'next/link';
import type { ActivityEntry, AwardEntry, CertificationEntry } from '@/lib/content';
import { Reveal } from './Reveal';

interface ActivitiesSectionProps {
  awards: AwardEntry[];
  certifications: CertificationEntry[];
  activities: ActivityEntry[];
}

export function ActivitiesSection({
  awards,
  certifications,
  activities,
}: ActivitiesSectionProps) {
  return (
    <section
      id="activities"
      className="section"
      aria-labelledby="activities-heading"
    >
      <div className="container">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="en-label">Awards, Certifications &amp; Activities</span>
              <h2 id="activities-heading" className="section-heading">
                수상 · 자격증 · 대외활동
              </h2>
            </div>
          </div>

          {/* 수상내역 & 자격증 */}
          <div className="awards-certs-grid">
            <div className="record-block">
              <h3 className="exp-group__label">수상내역</h3>
              <ul className="record-list">
                {awards.map((award, idx) => (
                  <li key={`${award.title}-${idx}`} className="record-item">
                    <div className="record-item__head">
                      <strong className="record-item__title">{award.title}</strong>
                      <span className="record-item__date">{award.date}</span>
                    </div>
                    <p className="record-item__meta">
                      {award.organizer} · {award.note}
                    </p>
                    {award.projectSlug ? (
                      <Link
                        href={`/projects/${award.projectSlug}`}
                        className="inline-link record-item__link"
                      >
                        <span>수상 프로젝트 보기</span>
                        <span aria-hidden="true">↗</span>
                      </Link>
                    ) : award.externalUrl ? (
                      <a
                        href={award.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-link record-item__link"
                      >
                        <span>프로젝트 문서 보기</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            <div className="record-block">
              <h3 className="exp-group__label">자격증</h3>
              <ul className="record-list">
                {certifications.map((cert, idx) => (
                  <li key={`${cert.name}-${idx}`} className="record-item">
                    <div className="record-item__head">
                      <strong className="record-item__title">{cert.name}</strong>
                      <span className="record-item__date">{cert.date}</span>
                    </div>
                    <p className="record-item__meta">{cert.issuer}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 대외활동 */}
          <div className="activities-block">
            <h3 className="exp-group__label">대외활동</h3>
            <ul className="activity-list">
              {activities.map((item, idx) => (
                <li key={`${item.name}-${idx}`} className="activity-row">
                  <div className="activity-row__meta">
                    <span className="activity-row__period">{item.period}</span>
                    <span className="activity-row__role">{item.role}</span>
                  </div>
                  <div className="activity-row__body">
                    <div className="activity-row__title-line">
                      <h4 className="activity-row__name">{item.name}</h4>
                      {item.projectSlug ? (
                        <Link
                          href={`/projects/${item.projectSlug}`}
                          className="inline-link"
                        >
                          <span>관련 프로젝트</span>
                          <span aria-hidden="true">↗</span>
                        </Link>
                      ) : item.externalUrl ? (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-link"
                        >
                          <span>문서</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                    <p className="activity-row__desc">{item.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
