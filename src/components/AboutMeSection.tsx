import React from 'react';
import type { AboutMeItem } from '@/lib/content';
import { HighlightText } from './HighlightText';

interface AboutMeSectionProps {
  items: AboutMeItem[];
}

export function AboutMeSection({ items }: AboutMeSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section
      id="about"
      data-snap-section="true"
      data-reveal=""
      className="section about-section"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <h2 id="about-heading" className="section-heading">
          About Me
        </h2>

        <div className="about-grid">
          {items.map((item) => (
            <article key={item.id} className="about-item">
              <h3 className="about-item__title">{item.title}</h3>
              <p className="about-item__body">
                <HighlightText text={item.body} highlights={item.highlights} />
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
