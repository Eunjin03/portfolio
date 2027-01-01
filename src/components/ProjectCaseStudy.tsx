'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ProjectGalleryItem, ProjectItem } from '@/lib/content';
import { scrollToSectionWithHighlight } from '@/lib/sectionHighlight';
import { ArrowUpRightIcon } from './DirectionIcons';
import { HighlightText } from './HighlightText';
import {
  ImageLightboxModal,
  type LightboxImageItem,
} from './ImageLightboxModal';

interface ProjectCaseStudyProps {
  project: ProjectItem;
}

function LazyGalleryVideo({
  item,
  className,
}: {
  item: ProjectGalleryItem;
  className: string;
}) {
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
      preload="metadata"
      controls
      className={className}
      aria-label={item.alt || item.caption}
    />
  );
}

export function ProjectCaseStudy({ project }: ProjectCaseStudyProps) {
  const galleryItems = useMemo(
    () => project.gallery ?? [],
    [project.gallery]
  );

  const [galleryIdx, setGalleryIdx] = useState(0);
  const [lightbox, setLightbox] = useState<{
    items: LightboxImageItem[];
    index: number;
  } | null>(null);

  useEffect(() => {
    setGalleryIdx(0);
  }, [project.slug]);

  const safeGalleryIdx =
    galleryItems.length > 0 ? galleryIdx % galleryItems.length : 0;
  const activeGalleryItem = galleryItems[safeGalleryIdx];

  const galleryImagesOnly = useMemo<LightboxImageItem[]>(
    () =>
      galleryItems
        .filter((item) => item.type === 'image')
        .map((item) => ({
          src: item.src,
          alt: item.alt || item.caption,
          caption: item.caption,
        })),
    [galleryItems]
  );

  const openGalleryImage = (item: ProjectGalleryItem) => {
    const idx = galleryImagesOnly.findIndex((img) => img.src === item.src);
    setLightbox({
      items:
        galleryImagesOnly.length > 0
          ? galleryImagesOnly
          : [{ src: item.src, alt: item.alt || item.caption, caption: item.caption }],
      index: idx >= 0 ? idx : 0,
    });
  };

  const openFeatureImages = (
    mediaItems: ProjectGalleryItem[],
    clickedSrc: string
  ) => {
    const imgs: LightboxImageItem[] = mediaItems
      .filter((m) => m.type === 'image')
      .map((m) => ({
        src: m.src,
        alt: m.alt || m.caption,
        caption: m.caption,
      }));
    const idx = imgs.findIndex((img) => img.src === clickedSrc);
    if (imgs.length > 0) {
      setLightbox({ items: imgs, index: idx >= 0 ? idx : 0 });
    }
  };

  const jumpToGalleryItem = (galleryId: string) => {
    const targetIndex = galleryItems.findIndex((item) => item.id === galleryId);
    if (targetIndex >= 0) {
      setGalleryIdx(targetIndex);
    }
    scrollToSectionWithHighlight('#case-gallery');
  };

  const hasFeatures = Boolean(project.features && project.features.length > 0);
  const hasCommonContributions = Boolean(
    project.commonContributions && project.commonContributions.length > 0
  );
  const hasLegacyContributions = Boolean(
    !hasFeatures && project.contributions && project.contributions.length > 0
  );
  const hasLinks = Boolean(
    project.links.service || project.links.github || project.links.notion
  );

  const problemSolvingTitle =
    project.problemSolvingHeading ??
    (project.roles.includes('PM') &&
    !project.roles.includes('Frontend') &&
    !project.roles.includes('Full Stack')
      ? 'Problem Solving'
      : 'Troubleshooting');

  return (
    <div className="case-body">
      {/* 1. Service Gallery (Overview 바로 아래, 표시 가능한 승인 자료가 있을 때만 노출) */}
      {galleryItems.length > 0 && activeGalleryItem && (
        <section
          id="case-gallery"
          data-snap-section="true"
          data-reveal=""
          className="case-section"
          aria-labelledby="gallery-heading"
        >
          <div className="container container--narrow">
            <h2 id="gallery-heading" className="case-heading">
              Service Gallery
            </h2>

            <div className="service-gallery">
              <figure className="service-gallery__stage">
                <div
                  className={`service-gallery__frame${
                    activeGalleryItem.mediaType === 'mobile'
                      ? ' service-gallery__frame--mobile'
                      : ' service-gallery__frame--desktop'
                  }`}
                >
                  {activeGalleryItem.type === 'video' ? (
                    <LazyGalleryVideo
                      key={activeGalleryItem.src}
                      item={activeGalleryItem}
                      className="service-gallery__video"
                    />
                  ) : (
                    <button
                      type="button"
                      className="service-gallery__img-btn"
                      onClick={() => openGalleryImage(activeGalleryItem)}
                      aria-label={`${activeGalleryItem.caption} 크게 보기`}
                    >
                      <img
                        src={activeGalleryItem.src}
                        alt={activeGalleryItem.alt || activeGalleryItem.caption}
                        className="service-gallery__img"
                        loading="lazy"
                      />
                      <span className="service-gallery__zoom-hint" aria-hidden="true">
                        클릭하여 확대
                      </span>
                    </button>
                  )}
                </div>

                <figcaption className="service-gallery__caption-row">
                  <span className="service-gallery__caption">
                    {activeGalleryItem.caption}
                  </span>
                  {activeGalleryItem.isTeamDemo && (
                    <span className="service-gallery__team-note">
                      팀 서비스 시연
                    </span>
                  )}
                </figcaption>
              </figure>

              {galleryItems.length > 1 && (
                <div
                  className="service-gallery__controls"
                  aria-label="서비스 갤러리 슬라이드 탐색"
                >
                  <div className="service-gallery__nav-btns">
                    <button
                      type="button"
                      className="service-gallery__nav-btn"
                      onClick={() =>
                        setGalleryIdx(
                          (prev) =>
                            (prev - 1 + galleryItems.length) %
                            galleryItems.length
                        )
                      }
                      aria-label="이전 화면"
                    >
                      이전
                    </button>
                    <button
                      type="button"
                      className="service-gallery__nav-btn"
                      onClick={() =>
                        setGalleryIdx((prev) => (prev + 1) % galleryItems.length)
                      }
                      aria-label="다음 화면"
                    >
                      다음
                    </button>
                  </div>

                  <div className="service-gallery__dots" role="tablist" aria-label="갤러리 항목 선택">
                    {galleryItems.map((item, idx) => (
                      <button
                        key={item.id ?? item.src}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeGalleryIdx}
                        aria-label={`${idx + 1}번 화면: ${item.caption}`}
                        className={`service-gallery__dot${
                          idx === safeGalleryIdx
                            ? ' service-gallery__dot--active'
                            : ''
                        }`}
                        onClick={() => setGalleryIdx(idx)}
                      />
                    ))}
                  </div>

                  <span className="service-gallery__counter">
                    {safeGalleryIdx + 1} / {galleryItems.length}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. Key Features & Contributions (+ Common Contributions) */}
      {(hasFeatures || hasLegacyContributions) && (
        <section
          id="case-features"
          data-snap-section="true"
          data-reveal=""
          className="case-section"
          aria-labelledby="features-heading"
        >
          <div className="container container--narrow">
            <h2 id="features-heading" className="case-heading">
              {hasFeatures ? 'Key Features & Contributions' : '담당 역할'}
            </h2>

            {project.featuresNote && (
              <p className="case-heading-note">{project.featuresNote}</p>
            )}

            {hasFeatures && project.features && (
              <div className="feature-list">
                {project.features.map((feature) => {
                  const media = feature.media ?? [];
                  const hasMedia = media.length > 0;
                  const useSplitLayout =
                    media.length === 1 &&
                    media[0].mediaType !== 'desktop' &&
                    media[0].type === 'image';

                  return (
                    <article
                      key={feature.id}
                      id={`feature-${feature.id}`}
                      className={`feature-entry${
                        useSplitLayout ? ' feature-entry--split' : ''
                      }`}
                    >
                      <div className="feature-entry__text">
                        <h3 className="feature-entry__title">{feature.title}</h3>
                        <p className="feature-entry__body">
                          <HighlightText
                            text={feature.body}
                            highlights={feature.highlights}
                          />
                        </p>

                        {feature.galleryLinkId && (
                          <button
                            type="button"
                            className="text-link text-link--accent feature-entry__gallery-link"
                            onClick={() =>
                              jumpToGalleryItem(feature.galleryLinkId!)
                            }
                          >
                            <span>
                              {feature.galleryLinkLabel ??
                                '서비스 갤러리에서 화면 보기'}
                            </span>
                          </button>
                        )}
                      </div>

                      {hasMedia && (
                        <div
                          className={`feature-media-group${
                            media.length >= 2
                              ? ' feature-media-group--multi'
                              : ''
                          }`}
                        >
                          {media.map((item) => (
                            <figure
                              key={item.id ?? item.src}
                              className="feature-media-card"
                            >
                              <div
                                className={`feature-media-card__frame${
                                  item.mediaType === 'mobile'
                                    ? ' feature-media-card__frame--mobile'
                                    : ''
                                }`}
                              >
                                {item.type === 'video' ? (
                                  <LazyGalleryVideo
                                    item={item}
                                    className="feature-media-card__video"
                                  />
                                ) : (
                                  <button
                                    type="button"
                                    className="feature-media-card__btn"
                                    onClick={() =>
                                      openFeatureImages(media, item.src)
                                    }
                                    aria-label={`${item.caption} 크게 보기`}
                                  >
                                    <img
                                      src={item.src}
                                      alt={item.alt || item.caption}
                                      className="feature-media-card__img"
                                      loading="lazy"
                                    />
                                    <span
                                      className="service-gallery__zoom-hint"
                                      aria-hidden="true"
                                    >
                                      확대
                                    </span>
                                  </button>
                                )}
                              </div>
                              <figcaption className="feature-media-card__caption">
                                {item.caption}
                                {item.isTeamDemo && (
                                  <span className="service-gallery__team-note">
                                    {' '}
                                    · 팀 서비스 시연
                                  </span>
                                )}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {hasCommonContributions && project.commonContributions && (
              <div className="common-contrib">
                <h3 className="common-contrib__heading">
                  Project-wide Contributions
                </h3>
                <ul className="common-contrib__list">
                  {project.commonContributions.map((item, idx) => (
                    <li key={idx} className="common-contrib__item">
                      {item.title && (
                        <strong className="common-contrib__title">
                          {item.title}
                        </strong>
                      )}
                      <p className="common-contrib__body">{item.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasLegacyContributions && project.contributions && (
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
            )}
          </div>
        </section>
      )}

      {/* 3. Troubleshooting / Problem Solving */}
      {project.caseStudies && project.caseStudies.length > 0 && (
        <section
          id="case-problem-solving"
          data-snap-section="true"
          data-reveal=""
          className="case-section"
          aria-labelledby="ps-heading"
        >
          <div className="container container--narrow">
            <h2 id="ps-heading" className="case-heading">
              {problemSolvingTitle}
            </h2>

            <div className="ps-list">
              {project.caseStudies.map((cs, idx) => (
                <article key={idx} className="ps-entry">
                  <h3 className="ps-entry__title">{cs.title}</h3>

                  <dl className="ps-narrative">
                    <div className="ps-narrative__row">
                      <dt>문제</dt>
                      <dd>{cs.problem}</dd>
                    </div>
                    <div className="ps-narrative__row">
                      <dt>분석</dt>
                      <dd>{cs.analysis}</dd>
                    </div>
                    <div className="ps-narrative__row">
                      <dt>해결</dt>
                      <dd>{cs.solution}</dd>
                    </div>
                    <div className="ps-narrative__row ps-narrative__row--result">
                      <dt>결과</dt>
                      <dd>
                        <HighlightText
                          text={cs.result}
                          highlights={cs.resultHighlights}
                        />
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Results & Retrospective */}
      {((project.results && project.results.length > 0) ||
        project.retrospective) && (
        <section
          id="case-results"
          data-snap-section="true"
          data-reveal=""
          className="case-section"
          aria-labelledby="results-heading"
        >
          <div className="container container--narrow">
            <h2 id="results-heading" className="case-heading">
              Results & Retrospective
            </h2>

            {project.results && project.results.length > 0 && (
              <ul className="plain-list plain-list--relaxed">
                {project.results.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            )}

            {project.retrospective && (
              <p className="retrospective-prose">
                <HighlightText
                  text={project.retrospective.text}
                  highlights={project.retrospective.highlights}
                />
              </p>
            )}
          </div>
        </section>
      )}

      {/* 5. Links */}
      {hasLinks && (
        <section
          id="case-links"
          data-snap-section="true"
          data-reveal=""
          className="case-section"
          aria-labelledby="links-heading"
        >
          <div className="container container--narrow">
            <h2 id="links-heading" className="case-heading">
              Links
            </h2>

            <div className="case-links-grid" aria-label="프로젝트 외부 링크">
              {project.links.service && (
                <a
                  href={project.links.service}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-link-icon"
                >
                  <span>서비스 바로가기</span>
                  <ArrowUpRightIcon className="inline-link-icon__svg" />
                </a>
              )}

              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-link-icon"
                >
                  <img
                    src="https://github.githubassets.com/favicons/favicon.svg"
                    alt=""
                    width={18}
                    height={18}
                    aria-hidden="true"
                  />
                  <span>GitHub 저장소</span>
                  <ArrowUpRightIcon className="inline-link-icon__svg" />
                </a>
              )}

              {project.links.notion && (
                <a
                  href={project.links.notion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-link-icon"
                >
                  <img
                    src="/icons/notion.svg"
                    alt=""
                    width={18}
                    height={18}
                    aria-hidden="true"
                  />
                  <span>Notion 상세 문서</span>
                  <ArrowUpRightIcon className="inline-link-icon__svg" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {lightbox && (
        <ImageLightboxModal
          items={lightbox.items}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onNavigate={(nextIdx) =>
            setLightbox((prev) => (prev ? { ...prev, index: nextIdx } : null))
          }
        />
      )}
    </div>
  );
}
