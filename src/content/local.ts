import type { Article, SiteContent } from "./types";

/**
 * Defaults and seed content. The database is the source of truth once seeded;
 * these values are the fallback for settings and the initial import for the seed script.
 */
const articleMetaDefaults: Pick<
  Article,
  | "workflowState"
  | "heroCaption"
  | "heroCredit"
  | "transcriptUrl"
  | "embargoUntil"
  | "expiresAt"
  | "lastReviewedAt"
  | "canonicalUrl"
  | "seoKeywords"
  | "robotsIndex"
  | "robotsFollow"
  | "maxSnippet"
  | "maxImagePreview"
  | "ogTitle"
  | "ogDescription"
  | "ogImage"
  | "twitterCard"
  | "schemaType"
  | "alternativeHeadline"
  | "aboutEntities"
  | "mentionsEntities"
  | "publisherName"
  | "publisherLogo"
  | "contentType"
  | "locale"
  | "translationGroupId"
  | "machineTranslated"
  | "disclosureType"
  | "forwardLooking"
  | "jurisdictionRestrictions"
  | "authorId"
  | "reviewerId"
  | "approvedAt"
  | "approvalNotes"
  | "businessUnit"
  | "region"
> = {
  workflowState: "published",
  heroCaption: "",
  heroCredit: "",
  transcriptUrl: null,
  embargoUntil: null,
  expiresAt: null,
  lastReviewedAt: null,
  canonicalUrl: null,
  seoKeywords: [],
  robotsIndex: true,
  robotsFollow: true,
  maxSnippet: null,
  maxImagePreview: "large",
  ogTitle: null,
  ogDescription: null,
  ogImage: null,
  twitterCard: "summary_large_image",
  schemaType: "Article",
  alternativeHeadline: null,
  aboutEntities: [],
  mentionsEntities: [],
  publisherName: null,
  publisherLogo: null,
  contentType: "blog",
  locale: "en-US",
  translationGroupId: null,
  machineTranslated: false,
  disclosureType: "editorial",
  forwardLooking: false,
  jurisdictionRestrictions: [],
  authorId: "owner",
  reviewerId: "owner",
  approvedAt: null,
  approvalNotes: null,
  businessUnit: "",
  region: "",
};

export const localContent: SiteContent = {
  profile: {
    firstName: "Nick",
    lastName: "Munene",
    role: "Software engineer",
    description:
      "Nick Munene — software engineering, applied AI and connected systems.",
    slogan: "Turning complex problems into dependable systems.",
    intro:
      "I work across application development, applied AI and connected technology, turning complex problems into systems people can rely on.",
    availability: "Available for select opportunities",
    location: "Kenya · Remote",
    nationality: "Kenyan",
    yearsOfExperience: "5+ years",
    timeZone: "Africa/Nairobi",
    timeZoneLabel: "EAT",
    coordinates: "01°17′S / 36°49′E",
    portrait: { src: "/images/nick-portrait.webp", alt: "Portrait of Nick Munene" },
    cv: "/cv/nick-munene-cv.pdf",
    email: "hello@example.com",
    emailIsPlaceholder: true,
    whatsapp: "+254 700 000 000",
    whatsappIsPlaceholder: true,
    socials: [
      { label: "GitHub", href: null },
      { label: "LinkedIn", href: null },
    ],
    currentlyExploring: "Applied AI & orchestration",
  },
  nav: [
    { id: "expertise", label: "Expertise", href: "/expertise" },
    { id: "work", label: "Work", href: "/work" },
    { id: "about", label: "About", href: "/about" },
    { id: "writing", label: "Writing", href: "/writing" },
    { id: "contact", label: "Contact", href: "/contact" },
  ],
  groups: [
    {
      id: "digital",
      heroTitle: "Digital",
      title: "Digital Engineering",
      summary: "Applications, APIs and AI features built to be maintained.",
      portrait: { src: "/images/hero-software.webp", alt: "Nick dressed as a software engineer" },
      disciplines: [
        {
          id: "software",
          title: "Software Engineering",
          icon: "code",
          summary:
            "Building applications, APIs and data-driven systems with attention to architecture, maintainability and the people using them.",
          focus: ["Applications", "API design", "Data systems", "Architecture"],
        },
        {
          id: "ai",
          title: "Applied AI Engineering",
          icon: "brain",
          summary:
            "Putting language models, retrieval, automation and evaluation to work inside useful, dependable products.",
          focus: ["Language models", "Retrieval", "Automation", "Evaluation"],
        },
      ],
    },
    {
      id: "systems",
      heroTitle: "Systems",
      title: "Systems & Technology",
      summary: "Hardware, software and the operations that connect them.",
      portrait: { src: "/images/hero-embedded.webp", alt: "Nick dressed as an embedded engineer" },
      disciplines: [
        {
          id: "electronics",
          title: "Electronics & Embedded Systems",
          icon: "cpu",
          summary:
            "Exploring the connection between hardware and software through electronics, microcontrollers and embedded thinking.",
          focus: ["Electronics", "Microcontrollers", "Embedded", "IoT"],
        },
        {
          id: "consulting",
          title: "Technical Consulting",
          icon: "workflow",
          summary:
            "Understanding operational challenges, evaluating technology and shaping practical systems and workflows.",
          focus: ["Operations", "Technology evaluation", "Workflows"],
        },
      ],
    },
  ],
  projects: [
    {
      ...articleMetaDefaults,
      id: "seed-operational-platform",
      slug: "operational-platform",
      title: "Operational platform",
      category: "Software Engineering",
      group: "digital",
      summary:
        "A case study covering the problem, system design, implementation decisions and measurable outcome.",
      body: `## The problem

Growing teams often run on a mix of spreadsheets, chat messages and tools that were never designed to work together. The same information gets entered three times, nobody is sure which version is current, and the people closest to the work spend their day chasing status instead of moving it forward.

## The approach

The platform started with a map of the work as it actually happened, not as the org chart described it. From there we shaped a small set of shared records, clear ownership rules and an audit trail that made every change visible.

- A typed API layer kept the rules in one place rather than scattered across screens.
- Background jobs took over the slow, repetitive steps so requests stayed fast.
- Every status change was recorded, which made handovers and reviews far less fragile.

## What changed

The useful outcome was not a single headline number. It was that operations could answer “where is this right now?” without asking anyone, and new team members could learn the workflow from the system itself. The codebase stayed small enough to change quickly, which is the part that makes a platform worth keeping.`,
      tags: ["TypeScript", "API design", "Data systems"],
      art: "dashboard",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 1,
      role: "Lead engineer",
      timeline: "12 weeks",
      team: "4 engineers, 1 designer",
      liveUrl: null,
      repoUrl: null,
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Software Engineering" },
        { label: "Focus", value: "Workflow & data" },
        { label: "Stack", value: "TypeScript, APIs, data" },
      ],
      outline: [
        { label: "The problem", value: "Work was spread across tools that could not see each other, so status was always out of date." },
        { label: "System design", value: "Shared records, a typed API and background processing replaced duplicated manual steps." },
        { label: "The outcome", value: "A single, auditable view of the work that new team members can learn from." },
      ],
      publishedAt: "2026-11-18T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
    },
    {
      ...articleMetaDefaults,
      id: "seed-knowledge-assistant",
      slug: "knowledge-assistant",
      title: "Knowledge assistant",
      category: "Applied AI",
      group: "digital",
      summary: "A grounded assistant with retrieval, evaluation and clear boundaries.",
      body: `## The problem

Most internal questions already have an answer somewhere — a policy, a runbook, a past decision. Finding it is the slow part. A general-purpose chatbot makes this worse when it guesses confidently, because people cannot tell a sourced answer from an invented one.

## The approach

The assistant was designed around evidence first. Every answer is assembled from retrieved passages, and each claim links back to where it came from. If the retrieved context is not strong enough, the assistant says so instead of filling the gap.

- Documents are chunked with their headings and metadata intact, so a passage can always be traced to its source.
- Retrieval combines semantic and keyword search; evaluation cases cover real questions collected from the team.
- The prompt sets explicit boundaries and asks for citations, while the interface keeps sources one click away.

## What changed

Success was measured against the evaluation set before launch, not by how impressive a demo looked. The team could see which questions worked, which did not, and why. That made it much easier to decide when the assistant was ready to use and where it still needed a human.`,
      tags: ["LLMs", "RAG", "Evaluation"],
      art: "network",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 2,
      role: "AI engineer",
      timeline: "8 weeks",
      team: "2 engineers",
      liveUrl: null,
      repoUrl: null,
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Applied AI Engineering" },
        { label: "Focus", value: "Grounded answers" },
        { label: "Stack", value: "LLMs, RAG, evaluation" },
      ],
      outline: [
        { label: "The problem", value: "Answers existed, but people could not find them or trust an unsourced reply." },
        { label: "System design", value: "Retrieval, citations and an evaluation set sit between the model and the user." },
        { label: "The outcome", value: "Answer quality became something the team could measure and improve." },
      ],
      publishedAt: "2026-10-02T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
    },
    {
      ...articleMetaDefaults,
      id: "seed-connected-device",
      slug: "connected-device",
      title: "Connected device concept",
      category: "Systems & Electronics",
      group: "systems",
      summary: "A hardware and software exploration, from device behaviour to data flow.",
      body: `## The problem

A useful connected device has to do three things well at once: sense something reliably, behave sensibly when the network is poor, and make its data easy to act on. Most early prototypes prove one of those and leave the others for later.

## The approach

This exploration treated the whole path as one system. A small microcontroller board handles sampling and local control, buffers readings when connectivity drops, and sends compact batches upstream when it returns. On the other side, a simple service stores the readings and exposes them to a dashboard.

- Firmware keeps sensor reads and actuation predictable, with watchdog recovery for unattended running.
- The transport is deliberately boring: retries, acknowledgements and a bounded buffer cover the failure cases that matter.
- Hardware and software were prototyped together so enclosure, power and behaviour evolved as one design.

## What changed

The result is a reference design for asking better questions earlier: what happens when the network drops, what does the device do on boot, and how does someone know the reading is stale? Those answers shape the product long before a PCB layout does.`,
      tags: ["Embedded", "IoT", "Integration"],
      art: "device",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 3,
      role: "Embedded engineer",
      timeline: "6 weeks",
      team: "Solo exploration",
      liveUrl: null,
      repoUrl: null,
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Electronics & Embedded" },
        { label: "Focus", value: "Device to dashboard" },
        { label: "Stack", value: "Embedded, IoT" },
      ],
      outline: [
        { label: "The problem", value: "Sensing, unreliable connectivity and usable data are usually solved in isolation." },
        { label: "System design", value: "Firmware, transport and a small dashboard were designed as one path." },
        { label: "The outcome", value: "A reference for resilient device behaviour and a clearer way to scope hardware work." },
      ],
      publishedAt: "2026-08-21T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
    },
  ],
  about: {
    lede: "I’m interested in how things work, why they break, and how to make them work better.",
    paragraphs: [
      "My work sits across software development, technical problem-solving and the exploration of AI-driven systems. I value clear thinking, sound engineering decisions and technology that solves real problems.",
      "This portfolio is a living record of what I build, what I learn and how I approach complex challenges.",
    ],
    toolbox: [
      "TypeScript",
      "JavaScript",
      "Python",
      "SQL",
      "C",
      "C++",
      "React",
      "Next.js",
      "Tailwind CSS",
      "HTML5",
      "CSS",
      "Motion",
      "Node.js",
      "FastAPI",
      "PostgreSQL",
      "SQLite",
      "Redis",
      "Drizzle ORM",
      "API design",
      "Data modelling",
      "Background jobs",
      "Authentication",
      "OpenAI",
      "Anthropic",
      "LangChain",
      "Hugging Face",
      "Ollama",
      "RAG",
      "Evaluation",
      "Workflow automation",
      "Arduino",
      "Raspberry Pi",
      "ESP32",
      "Microcontrollers",
      "Embedded systems",
      "IoT integration",
      "Prototyping",
      "Git",
      "GitHub",
      "Docker",
      "Vercel",
      "Playwright",
      "Vitest",
      "Sentry",
      "Postman",
      "Figma",
    ],
  },
  articles: [
    {
      ...articleMetaDefaults,
      id: "seed-operable-systems",
      slug: "operable-systems",
      title: "Designing systems that are easier to operate",
      topic: "Engineering",
      group: "digital",
      status: "published",
      excerpt:
        "A system that is easy to run is designed that way from the start. Notes on ownership, observability and making the right thing the easy thing.",
      body: `## Operability is a design decision

Most systems do not become hard to operate after launch. They are built that way, one shortcut at a time: a background job nobody can inspect, a state change with no record of who made it, a retry that quietly duplicates work.

The teams that avoid this are not more careful in general. They simply treat “how will we run this?” as part of the design, alongside the data model and the API.

## Make state visible

The first question in any incident is “what is true right now?” A system that can answer it has already removed half the guesswork.

- Keep one authoritative record for each important thing, rather than copies that drift.
- Record transitions, not just the final state. A short history answers “how did we get here?” faster than any dashboard.
- Give slow work a name, a status and a place to look. A queue with no inspection is a black box.

## Make the safe path the easy path

Operational discipline fails when it depends on memory. Idempotent handlers, sensible defaults, timeouts on every outbound call and alerts tied to user-visible symptoms all reduce the number of things a person has to get right at 2am.

## A small test

Before shipping a new workflow, try to answer three questions using only what the system shows: What is happening now? What happened last? What should happen next? If any answer needs a conversation with the author, that is design work still to do.`,
      coverUrl: null,
      coverAlt: "",
      tags: ["Architecture", "Operations"],
      featured: true,
      publishedAt: "2026-12-08T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
      readingMinutes: 3,
    },
    {
      ...articleMetaDefaults,
      id: "seed-dependable-ai",
      slug: "dependable-ai",
      title: "Moving from AI demos to dependable workflows",
      topic: "AI",
      group: "digital",
      status: "published",
      excerpt:
        "A demo only has to work once. A dependable workflow has to fail clearly, stay grounded and earn trust every day.",
      body: `## The demo gap

A model that produces a good answer in a live demo has cleared the lowest bar. In daily use, the same system meets messy inputs, impatient users and edge cases nobody wrote down. Dependability comes from what surrounds the model.

## Ground the output

If an answer depends on internal knowledge, retrieval should supply it. That does more than improve accuracy: it gives the product a way to show its work.

- Keep citations attached to the claims they support.
- Refuse clearly when context is missing instead of guessing.
- Treat prompts as product behaviour: review them, version them and test them like code.

## Measure before you trust

An evaluation set turns vague impressions into something a team can act on. Start with real questions from the people who will use the system, add cases that have failed, and track them whenever the model, prompt or retrieval changes.

The goal is not a perfect score. It is knowing which failures are acceptable, which are not, and whether a change made things better.

## Design the handoff

Some questions should go to a person. Make that route obvious and preserve the context so the user does not have to start again. A dependable assistant is not one that never escalates; it is one that knows when to.`,
      coverUrl: null,
      coverAlt: "",
      tags: ["AI", "Evaluation"],
      featured: false,
      publishedAt: "2026-11-04T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
      readingMinutes: 3,
    },
    {
      ...articleMetaDefaults,
      id: "seed-lessons-from-hardware",
      slug: "lessons-from-hardware",
      title: "What software engineers can learn from hardware",
      topic: "Systems",
      group: "systems",
      status: "published",
      excerpt:
        "Hardware makes constraints physical and early. Software can borrow that discipline: decide what happens on boot, under failure and with no network.",
      body: `## Constraints are a gift

On a bench, the constraints are impossible to ignore. Power is finite, pins are numbered, and a board that does not boot cannot be patched from the cloud. That clarity forces decisions early, when they are still cheap to change.

Software rarely has such obvious edges, so we postpone thinking about failure states until they appear in production.

## Decide the first state

Firmware engineers care about boot behaviour because there is no “undefined” — a device must come up in a known state. A service deserves the same question. On a cold start, or after a crash, what is true and what should happen next? Explicit startup behaviour removes a whole class of surprises.

## Assume the network is optional

A connected device that stops working when the network drops is a paperweight. The same question applies to web applications: what can still be read, queued or shown when a dependency is slow or gone? Designing the degraded state makes the healthy state simpler too.

## Prototype across the boundary

The most useful habit from hardware work is building the whole path early: sensor, firmware, transport, service, interface. Each layer teaches you what the others really need. For software teams, a thin end-to-end slice does the same thing — it turns integration risks into design decisions while there is still time to act on them.`,
      coverUrl: null,
      coverAlt: "",
      tags: ["Embedded", "Systems thinking"],
      featured: false,
      publishedAt: "2026-09-16T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2025-11-13T08:00:00.000Z",
      updatedAt: "2025-11-13T08:00:00.000Z",
      readingMinutes: 3,
    },
  ],
  contact:
    "Hiring, collaborating, or curious about a project? Tell me what you’re working on and let’s see where I can help.",
  scene: {
    spotify: null,
    prints: null,
  },
};
