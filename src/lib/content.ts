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
export type SkillTier = 'core' | 'experienced' | 'learning' | 'collaboration';
export type ProjectMediaType = 'desktop' | 'mobile' | 'fragment' | 'mixed';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface AboutMeItem {
  id: string;
  title: string;
  body: string;
  highlights: string[];
}

export interface SkillItem {
  name: string;
  filterKey: string;
  badgeUrl?: string;
}

export interface SkillGroup {
  category: string;
  tier: SkillTier;
  items: SkillItem[];
}

export interface LandingTimelineRow {
  period: string;
  title: string;
  detail?: string;
}

export interface LandingBadgeItem {
  name: string;
  filterKey: string;
  badgeUrl: string;
}

export interface LandingBadgeGroup {
  group: string;
  tier?: SkillTier;
  items: LandingBadgeItem[];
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
  };
  nav: NavItem[];
  landing: {
    identity: string;
    sloganLine1: string;
    sloganLine2: string;
    intro: string;
    introLines?: string[];
    profileColumns: {
      experience: LandingTimelineRow[];
      education: LandingTimelineRow[];
      awards: LandingTimelineRow[];
      activities: LandingTimelineRow[];
      skillBadges: LandingBadgeGroup[];
    };
  };
  aboutMe: AboutMeItem[];
  skills: SkillGroup[];
  contact: {
    message: string;
  };
}

export interface ProjectGalleryItem {
  id?: string;
  type: 'image' | 'video';
  src: string;
  poster?: string;
  caption: string;
  alt?: string;
  mediaType?: ProjectMediaType;
  featureId?: string;
  placement?: 'gallery' | 'feature';
  order?: number;
  active?: boolean;
  approved?: boolean;
  isTeamDemo?: boolean;
}

export interface ProjectFeatureItem {
  id: string;
  title: string;
  body: string;
  highlights?: string[];
  media?: ProjectGalleryItem[];
  galleryLinkId?: string;
  galleryLinkLabel?: string;
}

export interface ProjectCommonContributionItem {
  title?: string;
  body: string;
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
  resultHighlights?: string[];
}

export interface HighlightedProse {
  text: string;
  highlights?: string[];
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
  thumbnailStyle?: {
    scale?: number;
    position?: string;
  };
  brandColor: string;
  buttonText: string;
  brandFont: string;
  fontKey: ServiceFontKey;
  techStack: string[];
  gallery?: ProjectGalleryItem[];
  overview?: string;
  keyMetricsSummary?: HighlightedProse;
  background?: {
    context: string;
    problems: string[];
    goal: string;
  };
  features?: ProjectFeatureItem[];
  featuresNote?: string;
  commonContributions?: ProjectCommonContributionItem[];
  contributions?: ProjectContributionGroup[];
  problemSolvingHeading?: string;
  caseStudies?: ProjectCaseStudyItem[];
  results?: string[];
  retrospective?: HighlightedProse;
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
  projectLabel?: string;
  externalUrl?: string | null;
  certificateUrl?: string | null;
}

export interface CareerContent {
  career: CareerEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  awards: AwardEntry[];
}

export interface ActivityEntry {
  group?: string;
  cohort?: string;
  name: string;
  period: string;
  role: string;
  description: string;
  projectSlug?: string | null;
  projectLabel?: string;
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

export function projectMatchesSkill(project: ProjectItem, skillKey: string): boolean {
  const needle = skillKey.toLowerCase();
  return project.techStack.some((tech) => {
    const t = tech.toLowerCase();
    return t === needle || t.includes(needle) || needle.includes(t);
  });
}

export function getCareerContent(): CareerContent {
  return careerData as CareerContent;
}

export function getActivitiesContent(): ActivitiesContent {
  return activitiesData as ActivitiesContent;
}
