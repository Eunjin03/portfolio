import {
  getActivitiesContent,
  getCareerContent,
  getProjectsContent,
  getSiteContent,
} from '@/lib/content';
import { HeroReelStage } from '@/components/HeroReelStage';
import { AboutSection } from '@/components/AboutSection';
import { CareerSection } from '@/components/CareerSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ActivitiesSection } from '@/components/ActivitiesSection';
import { ClosingSection } from '@/components/ClosingSection';

export default function HomePage() {
  const site = getSiteContent();
  const projects = getProjectsContent();
  const career = getCareerContent();
  const activities = getActivitiesContent();

  return (
    <main>
      <HeroReelStage hero={site.hero} owner={site.owner} projects={projects.reel} />
      <AboutSection about={site.about} owner={site.owner} />
      <CareerSection data={career} />
      <ProjectsSection featured={projects.featured} side={projects.side} />
      <ActivitiesSection items={activities.items} />
      <ClosingSection closing={site.closing} owner={site.owner} />
    </main>
  );
}
