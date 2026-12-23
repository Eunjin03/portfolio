'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { CareerContent } from '@/lib/content';
import { Reveal } from './Reveal';

interface ExperienceSectionProps {
  data: CareerContent;
}

export function ExperienceSection({ data }: ExperienceSectionProps) {
  const [expandedIdx, setExpandedIdx] = useState<Record<number, boolean>>({
    0: true,
    2: true,
  });

  const toggleCareer = (idx: number) => {
    setExpandedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section
      id="experience"
      className="section"
      aria-labelledby="experience-heading"
    >
      <div className="container">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="en-label">Experience &amp; Education</span>
              <h2 id="experience-heading" className="section-heading">
                경력 및 학력
              </h2>
            </div>
          </div>

          {/* 경력 영역 */}
          <div className="exp-group">
            <h3 className="exp-group__label">경력</h3>
            <ol className="exp-list">
              {data.career.map((item, idx) => {
                const isOpen = Boolean(expandedIdx[idx]);
                const hasMore = item.details.length > 0;
                return (
                  <li key={`${item.organization}-${idx}`} className="exp-row">
                    <div className="exp-row__left">
                      <span className="exp-row__period">{item.period}</span>
                      <span className="exp-row__type">{item.employmentType}</span>
                    </div>

                    <div className="exp-row__right">
                      <div className="exp-row__head">
                        <h4 className="exp-row__org">{item.organization}</h4>
                        <span className="exp-row__role">{item.role}</span>
                      </div>

                      <p className="exp-row__summary">{item.summary}</p>

                      {hasMore && (
                        <div className="exp-row__details-wrap">
                          <button
                            type="button"
                            className="exp-toggle-btn"
                            aria-expanded={isOpen}
                            onClick={() => toggleCareer(idx)}
                          >
                            <span>{isOpen ? '주요 업무 접기' : '주요 업무 보기'}</span>
                            <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                          </button>

                          {isOpen && (
                            <ul className="exp-row__details">
                              {item.details.map((detail, dIdx) => (
                                <li key={dIdx}>{detail}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {item.projectSlug && (
                        <div className="exp-row__link-wrap">
                          <Link
                            href={`/projects/${item.projectSlug}`}
                            className="inline-link"
                          >
                            <span>관련 프로젝트: {item.projectLabel ?? item.projectSlug}</span>
                            <span aria-hidden="true">↗</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 학력 영역 (경력과 명확히 구분) */}
          <div className="exp-group exp-group--education">
            <h3 className="exp-group__label">학력</h3>
            <ol className="exp-list">
              {data.education.map((edu, idx) => (
                <li key={`${edu.organization}-${idx}`} className="exp-row">
                  <div className="exp-row__left">
                    <span className="exp-row__period">{edu.period}</span>
                    <span className="exp-row__type">{edu.degree}</span>
                  </div>

                  <div className="exp-row__right">
                    <div className="exp-row__head">
                      <h4 className="exp-row__org">{edu.organization}</h4>
                      <span className="exp-row__role">{edu.major}</span>
                    </div>

                    <ul className="exp-row__details">
                      {edu.details.map((line, dIdx) => (
                        <li key={dIdx}>{line}</li>
                      ))}
                    </ul>

                    {edu.projectSlug && (
                      <div className="exp-row__link-wrap">
                        <Link
                          href={`/projects/${edu.projectSlug}`}
                          className="inline-link"
                        >
                          <span>졸업작품: {edu.projectLabel ?? edu.projectSlug}</span>
                          <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
