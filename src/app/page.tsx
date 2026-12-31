import {
  getActivitiesContent,
  getAllProjects,
  getCareerContent,
  getSiteContent,
} from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { LandingSection } from "@/components/LandingSection";
import { AboutMeSection } from "@/components/AboutMeSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ActivitiesSection } from "@/components/ActivitiesSection";
import { ContactSection } from "@/components/ContactSection";
import { ScrollSpyRail } from "@/components/ScrollSpyRail";

const MAIN_SCROLL_SPY_SECTIONS = [
  { id: "hero", label: "홈" },
  { id: "about", label: "About Me" },
  { id: "projects", label: "프로젝트" },
  { id: "experience", label: "경력 및 학력" },
  { id: "skills", label: "기술" },
  { id: "activities", label: "수상 및 활동" },
];

export default function HomePage() {
  const site = getSiteContent();
  const allProjects = getAllProjects();
  const career = getCareerContent();
  const activities = getActivitiesContent();

  return (
    <>
      <SiteHeader
        name={site.owner.name}
        nameEn={site.owner.nameEn}
        nav={site.nav}
      />
      <ScrollSpyRail
        sections={MAIN_SCROLL_SPY_SECTIONS}
        ariaLabel="메인 섹션 목차"
      />
      <main id="top" className="main-page">
        <LandingSection site={site} projects={allProjects} />
        <AboutMeSection items={site.aboutMe} />
        <ProjectsSection projects={allProjects} />
        <ExperienceSection data={career} />
        <SkillsSection skills={site.skills} projects={allProjects} />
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
