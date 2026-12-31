import React from "react";
import Link from "next/link";
import type { CareerContent, CareerEntry } from "@/lib/content";
import { ArrowRightIcon } from "./DirectionIcons";

interface ExperienceSectionProps {
  data: CareerContent;
}

interface GroupedCompany {
  organization: string;
  entries: CareerEntry[];
}

function groupCareerByCompany(entries: CareerEntry[]): GroupedCompany[] {
  const groups: GroupedCompany[] = [];
  for (const entry of entries) {
    const existing = groups.find((g) => g.organization === entry.organization);
    if (existing) {
      existing.entries.push(entry);
    } else {
      groups.push({ organization: entry.organization, entries: [entry] });
    }
  }
  return groups;
}

export function ExperienceSection({ data }: ExperienceSectionProps) {
  const companyGroups = groupCareerByCompany(data.career);

  return (
    <section
      id="experience"
      data-snap-section="true"
      data-reveal=""
      className="section"
      aria-labelledby="experience-heading"
    >
      <div className="container">
        <h2 id="experience-heading" className="section-heading">
          경력 및 학력
        </h2>

        <div className="exp-block">
          <h3 className="subsection-title">경력</h3>

          <div className="company-list">
            {companyGroups.map((group) => (
              <div key={group.organization} className="company-group">
                <div className="company-group__name">
                  <h4>{group.organization}</h4>
                </div>

                <ol className="company-group__roles">
                  {group.entries.map((entry, idx) => (
                    <li key={`${entry.period}-${idx}`} className="role-entry">
                      <div className="role-entry__header">
                        <span className="role-entry__period">
                          {entry.period}
                        </span>
                        <span className="role-entry__title">
                          {entry.role} · {entry.employmentType}
                        </span>
                      </div>

                      <ul className="plain-list">
                        {entry.details.map((detail, dIdx) => (
                          <li key={dIdx}>{detail}</li>
                        ))}
                      </ul>

                      {entry.projectSlug && (
                        <p className="edu-row__link">
                          사내 프로젝트{": "}
                          <Link
                            href={`/projects/${entry.projectSlug}`}
                            className="text-link inline-link-icon"
                          >
                            <span>{entry.projectLabel ?? entry.projectSlug}</span>
                            <ArrowRightIcon className="inline-link-icon__svg" />
                          </Link>
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>

        <div id="education" className="exp-block exp-block--edu record-section--anchor">
          <h3 className="subsection-title">학력</h3>

          <ol className="edu-list">
            {data.education.map((edu, idx) => (
              <li key={`${edu.organization}-${idx}`} className="edu-row">
                <div className="edu-row__period">{edu.period}</div>
                <div className="edu-row__body">
                  <h4 className="edu-row__school">{edu.organization}</h4>
                  <p className="edu-row__major">{edu.major}</p>
                  {edu.projectSlug && (
                    <p className="edu-row__link">
                      졸업작품{": "}
                      <Link
                        href={`/projects/${edu.projectSlug}`}
                        className="text-link inline-link-icon"
                      >
                        <span>{edu.projectLabel ?? edu.projectSlug}</span>
                        <ArrowRightIcon className="inline-link-icon__svg" />
                      </Link>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
