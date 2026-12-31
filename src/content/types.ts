/** The two halves of the portfolio, shown on either side of the hero. */
export type DisciplineGroupId = "digital" | "systems";

export type DisciplineIcon = "code" | "brain" | "cpu" | "workflow";

export type ProjectArt = "dashboard" | "network" | "device";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  /** `null` while the real profile URL is still missing. */
  href: string | null;
}

export interface Profile {
  firstName: string;
  lastName: string;
  role: string;
  description: string;
  /** Short one-liner shown under the name in the footer. */
  slogan: string;
  intro: string;
  availability: string;
  location: string;
  timeZone: string;
  timeZoneLabel: string;
  coordinates: string;
  portrait: { src: string; alt: string };
  cv: string;
  email: string;
  emailIsPlaceholder: boolean;
  socials: readonly SocialLink[];
  currentlyExploring: string;
}

export interface Discipline {
  id: string;
  title: string;
  summary: string;
  icon: DisciplineIcon;
  focus: readonly string[];
}

export interface DisciplineGroup {
  id: DisciplineGroupId;
  /** Short word used at display size in the hero. */
  heroTitle: string;
  title: string;
  summary: string;
  disciplines: readonly Discipline[];
  /** Optional portrait that replaces the hero portrait while this side is active. */
  portrait?: { src: string; alt: string };
}

export interface ProjectFact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  group: DisciplineGroupId;
  summary: string;
  tags: readonly string[];
  art: ProjectArt;
  isPlaceholder: boolean;
  facts: readonly ProjectFact[];
  outline: readonly ProjectFact[];
}

export interface About {
  lede: string;
  paragraphs: readonly string[];
  toolbox: readonly string[];
}

export interface Article {
  slug: string;
  title: string;
  topic: string;
  /** The half of the practice this note belongs to, used to pair it with work. */
  group: DisciplineGroupId;
  status: "draft" | "published";
  excerpt: string;
}

/** External links for hotspots in the footer studio scene. `null` shows a "coming soon" card. */
export interface SceneLinks {
  spotify: string | null;
  prints: string | null;
}

export interface SiteContent {
  profile: Profile;
  nav: readonly NavItem[];
  groups: readonly DisciplineGroup[];
  projects: readonly Project[];
  about: About;
  articles: readonly Article[];
  contact: string;
  scene: SceneLinks;
}
