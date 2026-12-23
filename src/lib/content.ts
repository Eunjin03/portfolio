import siteData from '@content/site.json';
import projectsData from '@content/projects.json';
import careerData from '@content/career.json';
import activitiesData from '@content/activities.json';

export type ServiceFontKey =
  | 'kopub'
  | 'fredoka'
  | 'suit'
  | 'paperlogy'
  | 'nanum-square-neo'
  | 'pretendard';

export type ProjectCategory = 'featured' | 'side';
export type ProjectRole = 'Frontend' | 'Full Stack' | 'PM' | 'Design';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  isAccent?: boolean;
}

export interface KeyExperienceItem {
  number: string;
  category: string;
  title: string;
  description: string;
  projectLabel: string;
  projectSlug: string;
  previewImage: string;
  brandColor: string;
}

export interface SkillItem {
  name: string;
  icon: string;
  filterKey: string;
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  owner: {
    name: string;
    nameEn: string;
    role: string;
    email: string;
    github: string;
    velog: string;
    notion: string;
    profileImage?: string | null;
    currentSummary: string;
    careerHighlights: string[];
    coreKeywords: string[];
  };
  nav: NavItem[];
  landing: {
    eyebrow: string;
    sloganLine1: string;
    sloganLine2: string;
    intro: string;
    subPrinciples: string[];
    primaryCta: string;
    secondaryCta: string;
  };
  keyExperiences: KeyExperienceItem[];
  skills: {
    core: SkillGroup[];
    experienced: SkillGroup[];
  };
  contact: {
    mainCopyLine1: string;
    mainCopyLine2: string;
    subCopyLine1: string;
    subCopyLine2: string;
    emailCta: string;
  };
}

export interface ProjectGalleryItem {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  caption: string;
}

export interface ProjectContributionGroup {
  area: string;
  items: string[];
}

export interface ProjectCaseStudyItem {
  title: string;
  problem: string;
  analysis: string;
  solution: string;
  result: string;
}

export interface ProjectItem {
  slug: string;
  id: string;
  featured: boolean;
  category: ProjectCategory;
  shortTitle: string;
  title: string;
  subtitle: string;
  summary: string;
  roles: ProjectRole[];
  roleDisplay: string;
  period: string;
  team: string;
  thumbnail: string | null;
  poster: string | null;
  video: string | null;
  portrait?: boolean;
  trimLetterbox?: boolean;
  brandColor: string;
  buttonText: string;
  brandFont: string;
  fontKey: ServiceFontKey;
  techStack: string[];
  gallery?: ProjectGalleryItem[];
  overview?: string;
  background?: {
    context: string;
    problems: string[];
    goal: string;
  };
  contributions?: ProjectContributionGroup[];
  caseStudies?: ProjectCaseStudyItem[];
  results?: string[];
  links: {
    notion: string | null;
    github: string | null;
    service: string | null;
  };
}

export interface CareerEntry {
  period: string;
  employmentType: string;
  organization: string;
  role: string;
  summary: string;
  details: string[];
  projectSlug?: string | null;
  projectLabel?: string;
}

export interface EducationEntry {
  period: string;
  degree: string;
  organization: string;
  major: string;
  details: string[];
  projectSlug?: string | null;
  projectLabel?: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  date: string;
}

export interface AwardEntry {
  title: string;
  organizer: string;
  date: string;
  note: string;
  projectSlug?: string | null;
  externalUrl?: string | null;
}

export interface CareerContent {
  career: CareerEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  awards: AwardEntry[];
}

export interface ActivityEntry {
  name: string;
  period: string;
  role: string;
  description: string;
  projectSlug?: string | null;
  externalUrl?: string | null;
}

export interface ActivitiesContent {
  items: ActivityEntry[];
}

export function getSiteContent(): SiteContent {
  return siteData as SiteContent;
}

export function getAllProjects(): ProjectItem[] {
  return (projectsData as { projects: ProjectItem[] }).projects;
}

export function getFeaturedProjects(): ProjectItem[] {
  return getAllProjects().filter((p) => p.featured);
}

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  const normalized = slug === 'bread' ? 'bbangbeomdae' : slug;
  return getAllProjects().find((p) => p.slug === normalized || p.id === normalized);
}

export function getAdjacentFeaturedProjects(slug: string): {
  prev: ProjectItem | null;
  next: ProjectItem | null;
  index: number;
  total: number;
} {
  const featured = getFeaturedProjects();
  const idx = featured.findIndex((p) => p.slug === slug);
  if (idx < 0) {
    return { prev: null, next: null, index: 0, total: featured.length };
  }
  const prev = featured[(idx - 1 + featured.length) % featured.length] ?? null;
  const next = featured[(idx + 1) % featured.length] ?? null;
  return { prev, next, index: idx + 1, total: featured.length };
}

export function getCareerContent(): CareerContent {
  return careerData as CareerContent;
}

export function getActivitiesContent(): ActivitiesContent {
  return activitiesData as ActivitiesContent;
}
