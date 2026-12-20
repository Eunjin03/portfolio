import React from 'react';
import type { CareerContent } from '@/lib/content';
import { Reveal } from './Reveal';

interface CareerSectionProps {
  data: CareerContent;
}

export function CareerSection({ data }: CareerSectionProps) {
  return (
    <section id="career" className="content-section" aria-labelledby="career-heading">
      <div className="section-container">
        <Reveal>
          <h2 id="career-heading" className="section-heading">
            경력 및 학력
          </h2>

          <ol className="timeline">
            {data.career.map((item, idx) => (
              <li key={`${item.organization}-${idx}`} className="timeline__item">
                <span className="timeline__dot" aria-hidden="true" />
                <p className="timeline__period">{item.period}</p>
                <div className="timeline__body">
                  <h3 className="timeline__title">
                    {item.organization}
                    <span className="timeline__sep" aria-hidden="true">
                      |
                    </span>
                    <span className="timeline__role">{item.role}</span>
                  </h3>
                  {item.details.length > 0 && (
                    <ul className="timeline__details">
                      {item.details.map((detail, dIdx) => (
                        <li key={dIdx}>{detail}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="credentials-wrap">
          <div className="credentials-grid">
            <div className="credentials-col">
              <h3 className="subsection-heading">자격증</h3>
              <ul className="credential-list">
                {data.certifications.map((cert, idx) => (
                  <li key={`${cert.name}-${idx}`} className="credential-list__item">
                    <div className="credential-list__top">
                      <strong className="credential-list__title">{cert.name}</strong>
                      <span className="credential-list__date">{cert.date}</span>
                    </div>
                    <p className="credential-list__meta">{cert.issuer}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="credentials-col">
              <h3 className="subsection-heading">수상내역</h3>
              <ul className="credential-list">
                {data.awards.map((award, idx) => (
                  <li key={`${award.title}-${idx}`} className="credential-list__item">
                    <div className="credential-list__top">
                      <strong className="credential-list__title">{award.title}</strong>
                      <span className="credential-list__date">{award.date}</span>
                    </div>
                    <p className="credential-list__meta">
                      {award.organizer}
                      {award.note ? ` | ${award.note}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
