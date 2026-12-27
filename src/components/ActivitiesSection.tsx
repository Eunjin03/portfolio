import React from "react";
import Link from "next/link";
import type {
  ActivityEntry,
  AwardEntry,
  CertificationEntry,
} from "@/lib/content";
import { ArrowRightIcon, ArrowUpRightIcon } from "./DirectionIcons";

interface ActivitiesSectionProps {
  awards: AwardEntry[];
  certifications: CertificationEntry[];
  activities: ActivityEntry[];
}

interface GroupedActivityBlock {
  groupName: string | null;
  entries: ActivityEntry[];
}

function groupActivities(items: ActivityEntry[]): GroupedActivityBlock[] {
  const blocks: GroupedActivityBlock[] = [];
  for (const item of items) {
    if (item.group) {
      const existing = blocks.find((b) => b.groupName === item.group);
      if (existing) {
        existing.entries.push(item);
      } else {
        blocks.push({ groupName: item.group, entries: [item] });
      }
    } else {
      blocks.push({ groupName: null, entries: [item] });
    }
  }
  return blocks;
}

export function ActivitiesSection({
  awards,
  certifications,
  activities,
}: ActivitiesSectionProps) {
  const activityBlocks = groupActivities(activities);

  return (
    <section
      id="activities"
      data-snap-section="true"
      className="section"
      aria-labelledby="activities-heading"
    >
      <div className="container">
        <h2 id="activities-heading" className="section-heading">
          수상 및 활동
        </h2>

        {/* 수상내역 */}
        <div id="awards" className="record-section record-section--anchor">
          <h3 className="subsection-title">수상내역</h3>
          <ul className="flat-list">
            {awards.map((award, idx) => (
              <li key={`${award.title}-${idx}`} className="flat-row">
                <span className="flat-row__date">{award.date}</span>
                <div className="flat-row__body">
                  <div className="flat-row__head">
                    <div className="flat-row__title-group">
                      <h4 className="flat-row__title">{award.title}</h4>
                      {award.certificateUrl && (
                        <a
                          href={award.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="award-doc-link"
                          title="상장 확인하기"
                          aria-label={`${award.title} 상장 확인하기`}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M14 2V8H20M16 13H8M16 17H8M10 9H8"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span className="award-doc-tooltip" role="tooltip">
                            상장 보기
                          </span>
                        </a>
                      )}
                    </div>
                    {award.projectSlug ? (
                      <Link
                        href={`/projects/${award.projectSlug}`}
                        className="text-link inline-link-icon"
                      >
                        <span>{award.projectLabel ?? award.projectSlug}</span>
                        <ArrowRightIcon className="inline-link-icon__svg" />
                      </Link>
                    ) : award.externalUrl ? (
                      <a
                        href={award.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link inline-link-icon"
                      >
                        <span>{award.projectLabel ?? "문서"}</span>
                        <ArrowUpRightIcon className="inline-link-icon__svg" />
                      </a>
                    ) : null}
                  </div>
                  <p className="flat-row__meta">
                    {award.organizer} · {award.note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* 자격증 */}
        <div className="record-section">
          <h3 className="subsection-title">자격증</h3>
          <ul className="flat-list">
            {certifications.map((cert, idx) => (
              <li key={`${cert.name}-${idx}`} className="flat-row">
                <span className="flat-row__date">{cert.date}</span>
                <div className="flat-row__body">
                  <h4 className="flat-row__title">{cert.name}</h4>
                  <p className="flat-row__meta">{cert.issuer}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* 대외활동 (UMC 7~10기 단일 그룹 + 개별 활동) */}
        <div id="activities-list" className="record-section record-section--anchor">
          <h3 className="subsection-title">대외활동</h3>

          <div className="activity-groups">
            {activityBlocks.map((block, bIdx) =>
              block.groupName ? (
                <div key={block.groupName} className="company-group">
                  <div className="company-group__name">
                    <h4>{block.groupName}</h4>
                  </div>

                  <ol className="company-group__roles">
                    {block.entries.map((entry, idx) => (
                      <li key={`${entry.name}-${idx}`} className="role-entry">
                        <div className="role-entry__header">
                          <span className="role-entry__period">
                            {entry.period}
                          </span>
                          <span className="role-entry__title">
                            {entry.cohort ?? entry.name} · {entry.role}
                          </span>
                        </div>
                        <p className="role-entry__desc">
                          {entry.description}
                          {entry.projectSlug && (
                            <>
                              {" "}
                              <Link
                                href={`/projects/${entry.projectSlug}`}
                                className="text-link inline-link-icon"
                              >
                                <span>{entry.projectLabel ?? entry.projectSlug}</span>
                                <ArrowRightIcon className="inline-link-icon__svg" />
                              </Link>
                            </>
                          )}
                          {!entry.projectSlug && entry.externalUrl && (
                            <>
                              {" "}
                              <a
                                href={entry.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-link inline-link-icon"
                              >
                                <span>{entry.projectLabel ?? "문서"}</span>
                                <ArrowUpRightIcon className="inline-link-icon__svg" />
                              </a>
                            </>
                          )}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <div
                  key={`${block.entries[0]?.name}-${bIdx}`}
                  className="flat-row"
                >
                  <span className="flat-row__date">
                    {block.entries[0].period}
                  </span>
                  <div className="flat-row__body">
                    <div className="flat-row__head">
                      <h4 className="flat-row__title">
                        {block.entries[0].name}
                      </h4>
                      <span className="flat-row__role">
                        {block.entries[0].role}
                      </span>
                    </div>
                    <p className="flat-row__meta">
                      {block.entries[0].description}
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
