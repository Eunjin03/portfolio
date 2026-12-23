import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAdjacentFeaturedProjects,
  getFeaturedProjects,
  getProjectBySlug,
  getSiteContent,
} from '@/lib/content';
import { ProjectVideoHero } from '@/components/ProjectVideoHero';
import { ProjectOverview } from '@/components/ProjectOverview';
import { ProjectCaseStudy } from '@/components/ProjectCaseStudy';
import { ProjectNavigation } from '@/components/ProjectNavigation';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  const featured = getFeaturedProjects();
  return [
    ...featured.map((p) => ({ slug: p.slug })),
    { slug: 'bread' },
  ];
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
  const project = getProjectBySlug(slug);

  if (!project || !project.featured) {
    notFound();
  }

  const site = getSiteContent();
  const { prev, next, index, total } = getAdjacentFeaturedProjects(project.slug);

  return (
    <main className="detail-page">
      <ProjectVideoHero
        project={project}
        index={index}
        total={total}
        nextProject={next}
      />
      <ProjectOverview project={project} />
      <ProjectCaseStudy project={project} />
      <ProjectNavigation
        project={project}
        prevProject={prev}
        nextProject={next}
      />
      <footer className="detail-footer">
        <div className="container container--narrow detail-footer__inner">
          <span>
            © 2026 {site.owner.name} ({site.owner.nameEn}) · {site.owner.role}
          </span>
          <a href={`mailto:${site.owner.email}`} className="inline-link">
            {site.owner.email} ↗
          </a>
        </div>
      </footer>
    </main>
  );
}
