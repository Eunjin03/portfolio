'use client';

import React, { useEffect, useRef } from 'react';
import type { ProjectGalleryItem, ProjectItem } from '@/lib/content';

interface ProjectCaseStudyProps {
  project: ProjectItem;
}

function LazyGalleryVideo({ item }: { item: ProjectGalleryItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
      {project.featured && project.background && (
        <section id="case-background" data-snap-section="true" className="case-section" aria-labelledby="bg-heading">
          <div className="container container--narrow">
            <h2 id="bg-heading" className="case-heading">
              배경
            </h2>

            <p className="case-prose">{project.background.context}</p>

            <div className="case-subblock">
              <h3 className="case-subheading">기존에 겪던 문제</h3>
              <ul className="plain-list">
                {project.background.problems.map((prob, idx) => (
                  <li key={idx}>{prob}</li>
                ))}
              </ul>
            </div>

            <div className="case-subblock">
              <h3 className="case-subheading">목표</h3>
              <p className="case-prose">{project.background.goal}</p>
            </div>
          </div>
        </section>
      )}

      {project.contributions && project.contributions.length > 0 && (
        <section id="case-contributions" data-snap-section="true" className="case-section" aria-labelledby="contrib-heading">
          <div className="container container--narrow">
            <h2 id="contrib-heading" className="case-heading">
              담당 역할
            </h2>

            <div className="contrib-list">
              {project.contributions.map((group, idx) => (
                <div key={`${group.area}-${idx}`} className="contrib-row">
                  <h3 className="contrib-row__area">{group.area}</h3>
                  <ul className="plain-list">
                    {group.items.map((item, iIdx) => (
                      <li key={iIdx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {project.caseStudies && project.caseStudies.length > 0 && (
        <section id="case-problem-solving" data-snap-section="true" className="case-section" aria-labelledby="ps-heading">
          <div className="container container--narrow">
            <h2 id="ps-heading" className="case-heading">
              문제 해결
            </h2>

            <div className="ps-list">
              {project.caseStudies.map((cs, idx) => (
                <article key={idx} className="ps-entry">
                  <h3 className="ps-entry__title">{cs.title}</h3>

                  <dl className="ps-narrative">
                    <div className="ps-narrative__row">
                      <dt>문제 상황</dt>
                      <dd>{cs.problem}</dd>
                    </div>
                    <div className="ps-narrative__row">
                      <dt>원인 분석</dt>
                      <dd>{cs.analysis}</dd>
                    </div>
                    <div className="ps-narrative__row">
                      <dt>해결 과정</dt>
                      <dd>{cs.solution}</dd>
                    </div>
                    <div className="ps-narrative__row ps-narrative__row--result">
                      <dt>결과</dt>
                      <dd>{cs.result}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {project.gallery && project.gallery.length > 0 && (
        <section id="case-gallery" data-snap-section="true" className="case-section" aria-labelledby="gallery-heading">
          <div className="container container--narrow">
            <h2 id="gallery-heading" className="case-heading">
              주요 기능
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
          </div>
        </section>
      )}

      {project.results && project.results.length > 0 && (
        <section id="case-results" data-snap-section="true" className="case-section" aria-labelledby="results-heading">
          <div className="container container--narrow">
            <h2 id="results-heading" className="case-heading">
              성과 및 회고
            </h2>

            <ul className="plain-list plain-list--relaxed">
              {project.results.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
