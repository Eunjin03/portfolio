import React from 'react';
import type { ActivityEntry } from '@/lib/content';
import { Reveal } from './Reveal';

interface ActivitiesSectionProps {
  items: ActivityEntry[];
}

export function ActivitiesSection({ items }: ActivitiesSectionProps) {
  return (
    <section id="activities" className="content-section" aria-labelledby="activities-heading">
      <div className="section-container">
        <Reveal>
          <h2 id="activities-heading" className="section-heading">
            대외활동
          </h2>

          <ul className="activity-list">
            {items.map((item, idx) => (
              <li key={`${item.name}-${idx}`} className="activity-list__item">
                <div className="activity-list__meta">
                  <span className="activity-list__period">{item.period}</span>
                  <span className="activity-list__sep" aria-hidden="true">
                    |
                  </span>
                  <span className="activity-list__role">{item.role}</span>
                </div>
                <div className="activity-list__body">
                  <h3 className="activity-list__name">{item.name}</h3>
                  <p className="activity-list__desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
