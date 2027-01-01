/** The two halves of the portfolio, shown on either side of the hero. */
export type DisciplineGroupId = "digital" | "systems";

export type DisciplineIcon = "code" | "brain" | "cpu" | "workflow";

export type ProjectArt = "dashboard" | "network" | "device";

export type ContentStatus = "draft" | "scheduled" | "published";

export type ArticleStatus = ContentStatus | "archived";

export type WorkflowState =
  | "draft"
  | "legal_review"
  | "exec_approval"
  | "scheduled"
  | "published"
  | "archived";

export type DisclosureType = "editorial" | "press_release" | "sponsored";

export type ArticleContentType = "blog" | "report" | "briefing" | "release" | "note";

export type SchemaType = "Article" | "NewsArticle" | "BlogPosting";

export type RobotsImagePreview = "none" | "standard" | "large";

export type TwitterCardType = "summary" | "summary_large_image" | "app" | "player";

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
  nationality: string;
  yearsOfExperience: string;
  timeZone: string;
  timeZoneLabel: string;
  coordinates: string;
  portrait: { src: string; alt: string };
  /** Public URL of the current CV. Derived from the resume PDF managed in admin. */
  cv: string;
  email: string;
  emailIsPlaceholder: boolean;
  whatsapp: string;
  whatsappIsPlaceholder: boolean;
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
  id: string;
  slug: string;
  title: string;
  category: string;
  group: DisciplineGroupId;
  summary: string;
  body: string;
  tags: readonly string[];
  art: ProjectArt;
  coverUrl: string | null;
  coverAlt: string;
  status: ContentStatus;
  featured: boolean;
  sortOrder: number;
  role: string;
  timeline: string;
  team: string;
  liveUrl: string | null;
  repoUrl: string | null;
  isPlaceholder: boolean;
  facts: readonly ProjectFact[];
  outline: readonly ProjectFact[];
  /** Ordered steps describing how the system works, from input to outcome. */
  systemPath: readonly ProjectFact[];
  /** Engineering notes: decisions, trade-offs and what was learned. */
  engineeringNotes: readonly ProjectFact[];
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimelineEntry {
  /** Short time label, e.g. "University" or "Now". */
  period: string;
  title: string;
  body: string;
}

export interface About {
  lede: string;
  paragraphs: readonly string[];
  timeline: readonly TimelineEntry[];
  /** Personal notes shown in the "Now" card on the about page. */
  offClock: readonly string[];
  toolbox: readonly string[];
}

export interface ArticleAuthor {
  id: string;
  name: string;
  role: string;
  bio: string;
  credentials: string;
  url: string | null;
  sameAs: readonly string[];
  verified: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  topic: string;
  /** The half of the practice this note belongs to, used to pair it with work. */
  group: DisciplineGroupId;
  status: ArticleStatus;
  workflowState: WorkflowState;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  coverAlt: string;
  heroCaption: string;
  heroCredit: string;
  transcriptUrl: string | null;
  tags: readonly string[];
  featured: boolean;
  publishedAt: string | null;
  embargoUntil: string | null;
  expiresAt: string | null;
  lastReviewedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  seoKeywords: readonly string[];
  robotsIndex: boolean;
  robotsFollow: boolean;
  maxSnippet: number | null;
  maxImagePreview: RobotsImagePreview;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  twitterCard: TwitterCardType;
  schemaType: SchemaType;
  alternativeHeadline: string | null;
  aboutEntities: readonly string[];
  mentionsEntities: readonly string[];
  publisherName: string | null;
  publisherLogo: string | null;
  contentType: ArticleContentType;
  locale: string;
  translationGroupId: string | null;
  machineTranslated: boolean;
  disclosureType: DisclosureType;
  forwardLooking: boolean;
  jurisdictionRestrictions: readonly string[];
  authorId: string;
  reviewerId: string | null;
  approvedAt: string | null;
  approvalNotes: string | null;
  businessUnit: string;
  region: string;
  createdAt: string;
  updatedAt: string;
  readingMinutes: number;
}

/** External links for hotspots in the footer studio scene. `null` shows a "coming soon" card. */
export interface SceneLinks {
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

export type ResumeEntryKind = "experience" | "education" | "skill-group" | "credential";

export interface ResumeEntry {
  id: string;
  kind: ResumeEntryKind;
  title: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  bullets: readonly string[];
  sortOrder: number;
}

export interface ResumeContent {
  profile: Profile;
  entries: readonly ResumeEntry[];
  pdfUrl: string | null;
}

export interface MediaItem {
  id: string;
  key: string;
  url: string;
  originalName: string;
  mime: string;
  kind: "image" | "pdf";
  size: number;
  width: number | null;
  height: number | null;
  alt: string;
  createdAt: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

/** Editable content stored in the settings table. CV is derived from the resume PDF. */
export type StoredProfile = Omit<Profile, "cv">;
