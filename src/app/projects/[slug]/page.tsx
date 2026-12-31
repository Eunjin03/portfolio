import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllProjects,
  getProjectBySlug,
  getSiteContent,
} from '@/lib/content';
import { resolveRenderableProject } from '@/lib/mediaAvailability';
import { ProjectVideoHero } from '@/components/ProjectVideoHero';
import { ProjectOverview } from '@/components/ProjectOverview';
import { ProjectCaseStudy } from '@/components/ProjectCaseStudy';
import { ProjectNavigation } from '@/components/ProjectNavigation';
import { ProjectDetailToc } from '@/components/ProjectDetailToc';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  const all = getAllProjects();
  return [...all.map((p) => ({ slug: p.slug })), { slug: 'bread' }];
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found | 오은진' };
  }
  return {
    title: `${project.title} — 오은진 포트폴리오`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const rawProject = getProjectBySlug(slug);

  if (!rawProject) {
    notFound();
  }

  // Server-side verification: strips unapproved, inactive, or missing media files
  const project = resolveRenderableProject(rawProject);
  const site = getSiteContent();

  return (
    <>
      <ProjectDetailToc project={project} />
      <main className="detail-page">
        <ProjectVideoHero project={project} />
        <ProjectOverview project={project} />
        <ProjectCaseStudy project={project} />
        <ProjectNavigation project={project} />
        <footer className="detail-footer">
          <div className="container container--narrow detail-footer__inner">
            <span>
              © 2026 {site.owner.name} · {site.owner.nameEn}
            </span>
          </div>
        </footer>
      </main>
    </>
  );
}
