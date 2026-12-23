import {
  getActivitiesContent,
  getAllProjects,
  getCareerContent,
  getFeaturedProjects,
  getSiteContent,
} from '@/lib/content';
import { SiteHeader } from '@/components/SiteHeader';
import { LandingSection } from '@/components/LandingSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ExperienceSection } from '@/components/ExperienceSection';
import { SkillsSection } from '@/components/SkillsSection';
import { ActivitiesSection } from '@/components/ActivitiesSection';
import { ContactSection } from '@/components/ContactSection';

export default function HomePage() {
  const site = getSiteContent();
  const allProjects = getAllProjects();
  const featuredProjects = getFeaturedProjects();
  const career = getCareerContent();
  const activities = getActivitiesContent();

  return (
    <>
      <SiteHeader
        name={site.owner.name}
        nameEn={site.owner.nameEn}
        nav={site.nav}
      />
      <main id="top" className="main-page">
        <LandingSection site={site} featuredProjects={featuredProjects} />
        <ProjectsSection projects={allProjects} />
        <ExperienceSection data={career} />
        <SkillsSection skills={site.skills} />
        <ActivitiesSection
          awards={career.awards}
          certifications={career.certifications}
          activities={activities.items}
        />
      </main>
      <ContactSection contact={site.contact} owner={site.owner} />
    </>
  );
}
