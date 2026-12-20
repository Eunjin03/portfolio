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

export interface ProjectTheme {
  color: string;
  buttonText: string;
  fontKey: ServiceFontKey;
  fontFamily: string;
  darkOnVideo?: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface StatementPart {
  text: string;
  href?: string;
  projectId?: string;
}

export interface AboutStatement {
  parts: StatementPart[];
}

export interface StackBadgeItem {
  name: string;
  badgeUrl: string;
}

export interface StackCategoryGroup {
  category: string;
  items: StackBadgeItem[];
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  owner: {
    name: string;
    nameEn: string;
    brand: string;
    role: string;
    email: string;
    phone?: string;
    github: string;
    velog: string;
    notion: string;
  };
  nav: NavItem[];
  hero: {
    quote: string;
    highlight: string;
    citation: string;
    scrollHint: string;
  };
  about: {
    heading: string;
    statements: AboutStatement[];
    stack: {
      core: StackCategoryGroup[];
      experienced: StackCategoryGroup[];
    };
  };
  closing: {
    message: string;
    subMessage: string;
    ctaLabel: string;
  };
}

export interface ReelProject {
  id: string;
  title: string;
  description: string;
  tags: string[];
  notionUrl: string;
  video: string | null;
  image: string | null;
  poster: string | null;
  portrait?: boolean;
  trimLetterbox?: boolean;
  placeholderTone: string;
  theme: ProjectTheme;
}

export interface FeaturedProject {
  id: string;
  shortTitle: string;
  title: string;
  description: string;
  tags: string[];
  thumbnail: string;
  video?: string | null;
  portrait?: boolean;
  trimLetterbox?: boolean;
  notionUrl: string;
  serviceUrl?: string | null;
  githubUrl?: string | null;
  period: string;
  team: string;
  role: string;
  overview: string;
  highlights: string[];
  theme: ProjectTheme;
}

export interface SideProject {
  id: string;
  title: string;
  description: string;
  notionUrl: string;
  fontKey?: ServiceFontKey;
  fontFamily?: string;
}

export interface ProjectsContent {
  reel: ReelProject[];
  featured: FeaturedProject[];
  side: SideProject[];
}

export interface CareerEntry {
  period: string;
  organization: string;
  role: string;
  details: string[];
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
}

export interface CareerContent {
  career: CareerEntry[];
  certifications: CertificationEntry[];
  awards: AwardEntry[];
}

export interface ActivityEntry {
  name: string;
  period: string;
  role: string;
  description: string;
}

export interface ActivitiesContent {
  items: ActivityEntry[];
}

export function getSiteContent(): SiteContent {
  return siteData as SiteContent;
}

export function getProjectsContent(): ProjectsContent {
  return projectsData as ProjectsContent;
}

export function getCareerContent(): CareerContent {
  return careerData as CareerContent;
}

export function getActivitiesContent(): ActivitiesContent {
  return activitiesData as ActivitiesContent;
}
