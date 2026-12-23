'use client';

import React, { useEffect, useRef } from 'react';
import type { ProjectGalleryItem, ProjectItem } from '@/lib/content';
import { Reveal } from './Reveal';

interface ProjectCaseStudyProps {
  project: ProjectItem;
}

function LazyGalleryVideo({ item }: { item: ProjectGalleryItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={item.src}
      poster={item.poster}
      muted
      loop
      playsInline
      preload="none"
      controls
      className="gallery-card__media"
      aria-label={item.caption}
    />
  );
}

export function ProjectCaseStudy({ project }: ProjectCaseStudyProps) {
  return (
    <div className="case-body">
      {/* 02. Background */}
      {project.background && (
        <section className="case-section" aria-labelledby="bg-heading">
          <div className="container container--narrow">
            <Reveal>
              <span className="en-label">01 · Background</span>
              <h2 id="bg-heading" className="case-heading">
                프로젝트 배경과 목표
              </h2>

              <p className="case-prose">{project.background.context}</p>

              <div className="case-two-col">
                <div className="case-callout">
                  <h3 className="case-callout__title">기존에 겪던 문제</h3>
                  <ul className="case-bullets">
                    {project.background.problems.map((prob, idx) => (
                      <li key={idx}>{prob}</li>
                    ))}
                  </ul>
                </div>

                <div className="case-callout case-callout--goal">
                  <h3 className="case-callout__title">핵심 목표</h3>
                  <p className="case-callout__body">{project.background.goal}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 03. My Contribution */}
      {project.contributions && project.contributions.length > 0 && (
        <section className="case-section" aria-labelledby="contrib-heading">
          <div className="container container--narrow">
            <Reveal>
              <span className="en-label">02 · My Contribution</span>
              <h2 id="contrib-heading" className="case-heading">
                담당 역할 및 개인 기여
              </h2>

              <div className="contrib-list">
                {project.contributions.map((group, idx) => (
                  <div key={`${group.area}-${idx}`} className="contrib-row">
                    <h3 className="contrib-row__area">{group.area}</h3>
                    <ul className="case-bullets">
                      {group.items.map((item, iIdx) => (
                        <li key={iIdx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 04. Problem Solving */}
      {project.caseStudies && project.caseStudies.length > 0 && (
        <section className="case-section" aria-labelledby="ps-heading">
          <div className="container container--narrow">
            <Reveal>
              <span className="en-label">03 · Problem Solving</span>
              <h2 id="ps-heading" className="case-heading">
                핵심 문제 해결 사례
              </h2>

              <div className="ps-list">
                {project.caseStudies.map((cs, idx) => (
                  <article key={idx} className="ps-card">
                    <header className="ps-card__head">
                      <span className="ps-card__num">
                        Case {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="ps-card__title">{cs.title}</h3>
                    </header>

                    <div className="ps-steps">
                      <div className="ps-step">
                        <span className="ps-step__label">01. Problem</span>
                        <p>{cs.problem}</p>
                      </div>
                      <div className="ps-step">
                        <span className="ps-step__label">02. Analysis</span>
                        <p>{cs.analysis}</p>
                      </div>
                      <div className="ps-step">
                        <span className="ps-step__label">03. Solution</span>
                        <p>{cs.solution}</p>
                      </div>
                      <div className="ps-step ps-step--result">
                        <span className="ps-step__label">04. Result</span>
                        <p>{cs.result}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 추가 실제 시연 화면/영상 갤러리 (보유 에셋이 있는 경우만 노출) */}
      {project.gallery && project.gallery.length > 0 && (
        <section className="case-section" aria-labelledby="gallery-heading">
          <div className="container container--narrow">
            <Reveal>
              <span className="en-label">Product Screens</span>
              <h2 id="gallery-heading" className="case-heading">
                주요 기능 화면
              </h2>

              <div
                className={`gallery-grid${
                  project.gallery.length === 1 ? ' gallery-grid--single' : ''
                }`}
              >
                {project.gallery.map((item, idx) => (
                  <figure key={idx} className="gallery-card">
                    <div className="gallery-card__frame">
                      {item.type === 'video' ? (
                        <LazyGalleryVideo item={item} />
                      ) : (
                        <img
                          src={item.src}
                          alt={item.caption}
                          className="gallery-card__media"
                          loading="lazy"
                        />
                      )}
                    </div>
                    <figcaption className="gallery-card__caption">
                      {item.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 05. Results & Retrospective */}
      {project.results && project.results.length > 0 && (
        <section className="case-section" aria-labelledby="results-heading">
          <div className="container container--narrow">
            <Reveal>
              <span className="en-label">04 · Results &amp; Takeaways</span>
              <h2 id="results-heading" className="case-heading">
                성과 및 회고
              </h2>

              <ul className="results-list">
                {project.results.map((line, idx) => (
                  <li key={idx} className="results-list__item">
                    <span className="results-list__num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p>{line}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
