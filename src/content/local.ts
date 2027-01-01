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
    role: "Applied AI & Connected Systems Engineer",
    description:
      "Nick Munene — software engineer building dependable systems across applied AI, applications and connected hardware.",
    slogan: "Dependable systems, from the model to the metal.",
    intro:
      "I build application, AI and embedded systems for teams that need them to work in the real world — clear architecture, honest trade-offs and a clean handover.",
    availability: "Available for consulting and select contract projects",
    location: "Kenya · Remote",
    nationality: "Kenyan",
    yearsOfExperience: "5+ years",
    timeZone: "Africa/Nairobi",
    timeZoneLabel: "EAT",
    coordinates: "01°17′S / 36°49′E",
    portrait: { src: "/images/nick-portrait.webp", alt: "Portrait of Nick Munene" },
    cv: "/cv/nick-munene-cv.pdf",
    email: "hello@nickmunene.dev",
    emailIsPlaceholder: false,
    whatsapp: "+254707757088",
    whatsappIsPlaceholder: false,
    socials: [
      { label: "GitHub", href: "https://github.com/NickM101" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/nickmunene101/" },
    ],
    currentlyExploring: "Running AI on low-end laptops, applied AI and connected systems",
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
      id: "seed-jamcas-boutique",
      slug: "jamcas-boutique",
      title: "Jamcas Boutique",
      category: "Software Engineering",
      group: "digital",
      summary:
        "An occasion-led boutique platform for a two-branch shop in Chuka, Kenya: catalogue, fitting reservations, online checkout, POS and inventory in one PWA.",
      body: `## The problem

A boutique with two branches in the same lane needs more than a product grid. Customers want to find an outfit for an occasion and feel confident about fit before buying or travelling to the shop. Staff need online orders, walk-in sales, stock across branches, fitting appointments and customer measurements to agree with each other.

## The approach

The platform was designed around the customer journey first: discover by occasion, inspect style numbers, sizes, colours and fit guidance, then either buy online or reserve variants for a fitting at a chosen branch. The staff side uses the same catalogue and inventory data, so a walk-in sale, an online order and a branch transfer all move the same stock record.

- Next.js PWA for the customer storefront and admin, with an installable shell and safe offline fallback.
- Hono API with tRPC for a typed contract between web and server, Better Auth for accounts and Drizzle on PostgreSQL.
- Two-branch inventory with transfers and reason codes, fitting reservations, M-Pesa checkout through Paystack, POS, a loyalty ledger and role/branch permissions with audit logs.

## What changed

The design keeps the important promises explicit: stock is never shown as authoritative from a stale cache, browsing does not require an account, and checkout and reservations stay short and clear. Product scope, architecture, data model and deployment decisions live alongside the code, so the platform has a working specification as well as an implementation.`,
      tags: ["Next.js", "tRPC", "PostgreSQL", "PWA"],
      art: "dashboard",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 1,
      role: "Full-stack engineer",
      timeline: "2026",
      team: "Independent project",
      liveUrl: null,
      repoUrl: "https://github.com/NickM101/jamcas-boutique",
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Software Engineering" },
        { label: "Focus", value: "Boutique commerce & operations" },
        { label: "Stack", value: "Next.js, Hono, tRPC, PostgreSQL" },
      ],
      outline: [
        { label: "The problem", value: "Customers need occasion-led discovery and fit confidence; staff need sales, stock and reservations to agree across two branches." },
        { label: "System design", value: "One catalogue and inventory record behind a typed API, with separate customer, online-sale and walk-in flows." },
        { label: "The outcome", value: "A complete product and technical specification for an installable boutique PWA, from browsing to checkout, POS and transfers." },
      ],
      systemPath: [
        { label: "Discover", value: "Customers browse by occasion, category, search and recommendations without being forced to create an account." },
        { label: "Reserve", value: "Variants can be held for a fitting appointment at either branch, with clear availability." },
        { label: "Sell", value: "Online checkout and walk-in POS sales use the same sales and inventory rules." },
        { label: "Operate", value: "Staff manage receipts, transfers, customer measurements, loyalty and permissions by branch." },
      ],
      engineeringNotes: [
        { label: "Why occasion first", value: "Customers shop for a moment, not a category tree. Leading with occasions makes the catalogue easier to navigate." },
        { label: "What I traded", value: "A typed API and shared domain packages add upfront structure in exchange for consistent rules across web and server." },
        { label: "How we know it works", value: "The customer and staff journeys are backed by documented invariants, an isolated local Postgres workflow and Playwright coverage." },
        { label: "What I would do next", value: "Validate the reservation flow with real branch staff and measure how often fit guidance reduces returns." },
      ],
      publishedAt: "2026-12-22T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2026-12-14T09:00:00.000Z",
      updatedAt: "2026-12-22T09:00:00.000Z",
    },
    {
      ...articleMetaDefaults,
      id: "seed-mixcraft",
      slug: "mixcraft",
      title: "MixCraft",
      category: "Applied AI",
      group: "digital",
      summary:
        "An AI-assisted cocktail discovery and mixology platform that matches recipes to a home bar and keeps working when external APIs do not.",
      body: `## The problem

A home bar is a constraint, not a catalogue. Most cocktail apps make you browse hundreds of recipes; what you actually want to know is what you can make right now, what a reasonable substitution looks like, and how to ask a follow-up question without starting over.

## The approach

MixCraft combines a real-time Convex backend with a Next.js client. The home bar inventory drives matching and recommendations; favourites, collections, ratings and chat histories persist per user.

- TheCocktailDB sits behind a typed client with request normalisation, exponential backoff, a sliding-window rate limiter and a circuit breaker.
- Claude powers natural-language search, substitutions and a grounded bartender chat using tool calling and structured JSON validated with Zod.
- Every model call is wrapped in a timeout, and the platform has deliberate fallbacks when a key is missing or an external service is unavailable.

## What changed

The interesting part is the failure design. Without an Anthropic key, “What Can I Mix?” still returns deterministic matches from the database, natural-language search falls back to keyword search, and weekly picks come from popular un-favourited recipes instead of an empty screen. When the cocktail API is down, cached recipes keep the app usable and the interface says so.`,
      tags: ["Next.js", "Convex", "Claude", "Zod"],
      art: "network",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 2,
      role: "Full-stack engineer",
      timeline: "2026",
      team: "Independent project",
      liveUrl: null,
      repoUrl: "https://github.com/NickM101/mixcraft",
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Applied AI Engineering" },
        { label: "Focus", value: "Grounded recommendations" },
        { label: "Stack", value: "Next.js, Convex, Claude, TheCocktailDB" },
      ],
      outline: [
        { label: "The problem", value: "Recipe browsing ignores what is already in the cabinet and breaks when an AI or data provider is unavailable." },
        { label: "System design", value: "Live inventory, cached recipes and bounded AI calls combine behind explicit fallbacks." },
        { label: "The outcome", value: "A mixology assistant that stays useful offline, degrades predictably and never blocks on a failed model call." },
      ],
      systemPath: [
        { label: "Inventory", value: "Users record what is in their bar; the database becomes the source of truth for matching." },
        { label: "Match", value: "Recipes are ranked by what can be made immediately and what is one ingredient away." },
        { label: "Ask", value: "Claude handles substitutions, natural-language search and bartender chat through validated tool calls." },
        { label: "Degrade", value: "Rate limits, outages and missing keys fall back to cached or deterministic results with a visible indicator." },
      ],
      engineeringNotes: [
        { label: "Why fallbacks first", value: "External APIs fail in normal operation. Designing the degraded path up front keeps the core journeys usable." },
        { label: "What I traded", value: "A local cache and deterministic matching add code, but remove the blank screens that a pure AI product would show." },
        { label: "How we know it works", value: "Vitest, React Testing Library and convex-test cover matching, fallbacks and the client flows." },
        { label: "What I would do next", value: "Add personal taste feedback to re-rank suggestions and measure whether substitutions are actually accepted." },
      ],
      publishedAt: "2026-12-12T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2026-09-15T09:00:00.000Z",
      updatedAt: "2026-12-12T09:00:00.000Z",
    },
    {
      ...articleMetaDefaults,
      id: "seed-esp32-round-display",
      slug: "esp32-round-display",
      title: "ESP32 round-display series",
      category: "Electronics & Embedded",
      group: "systems",
      summary:
        "Three ESP32 experiments on a 1.28-inch round GC9A01 display: first light, a bitmap logo, and a three-face fuel gauge.",
      body: `## The problem

A 240x240 round display leaves no room for a conventional text-heavy interface. Before designing anything useful on it, the wiring, driver and drawing primitives have to be reliable — and each experiment should stay small enough to flash and iterate quickly.

## The approach

The series is three self-contained PlatformIO projects for the classic ESP32 DevKit, sharing the same wiring and the Adafruit GFX / GC9A01A libraries on VSPI.

- **Hello** brings the display up, clears it and centres text by measuring its bounds, confirming the pin map and orientation.
- **Logo** converts a vector logo into an RGB565 bitmap stored in flash and draws it centred on the round panel.
- **Fuel gauge** explores three gauge faces — an arc bar-graph, a vertical LED column and an analog needle — with Bayer dithering to tame colour banding on 16-bit colour.

## What changed

The result is a reusable board and driver baseline for later connected-dashboard work, plus a feel for what reads well at a glance on a round screen. The fuel gauge currently renders a demo percentage; the next hardware step is connecting a fuel sender and testing the gauge against real readings.`,
      tags: ["ESP32", "GC9A01", "PlatformIO", "Embedded"],
      art: "device",
      coverUrl: null,
      coverAlt: "",
      status: "published",
      featured: true,
      sortOrder: 3,
      role: "Embedded engineer",
      timeline: "2026",
      team: "Independent project",
      liveUrl: null,
      repoUrl: "https://github.com/NickM101/esp32-round-display",
      isPlaceholder: false,
      facts: [
        { label: "Discipline", value: "Electronics & Embedded" },
        { label: "Focus", value: "Round-display interfaces" },
        { label: "Stack", value: "ESP32, PlatformIO, Adafruit GFX" },
      ],
      outline: [
        { label: "The problem", value: "Bring up a small round display and learn what can be shown clearly on a 240x240 panel." },
        { label: "System design", value: "Shared pin map and libraries across three small projects: hello, bitmap logo and fuel gauge." },
        { label: "The outcome", value: "A reliable display baseline and three gauge designs ready for real sensor input." },
      ],
      systemPath: [
        { label: "Bring up", value: "The hello project initialises SPI and the GC9A01A, then centres measured text on the panel." },
        { label: "Draw", value: "Artwork is converted to an RGB565 bitmap in flash and positioned at the centre of the round screen." },
        { label: "Design", value: "The fuel gauge compares three faces: arc blocks, vertical LEDs and an analog needle." },
        { label: "Connect", value: "A demo percentage stands in until a fuel sender is wired to the board." },
      ],
      engineeringNotes: [
        { label: "Why one pin map", value: "Keeping the same wiring across all three projects removes a source of bugs when moving between experiments." },
        { label: "What I traded", value: "Dithering adds per-pixel work, but removes the visible colour rings on gradients and arcs." },
        { label: "How we know it works", value: "Each project builds for the ESP32 DevKit and has been flashed to the physical round display." },
        { label: "What I would do next", value: "Wire a real fuel sender, calibrate the resistance curve and test readability in daylight." },
      ],
      publishedAt: "2026-12-19T09:00:00.000Z",
      seoTitle: null,
      seoDescription: null,
      createdAt: "2026-12-16T09:00:00.000Z",
      updatedAt: "2026-12-19T09:00:00.000Z",
    },
  ],

  about: {
    lede: "I build dependable systems where software, applied AI and hardware meet.",
    paragraphs: [
      "I started out on Windows 7, customising my desktop with Rainmeter widgets. I didn't understand the code yet, but I liked that I could make a computer do something useful. That curiosity never really left: I went on to study IT at university, learned front-end and back-end development at Moringa, and moved into my first engineering role straight out of the programme.",
      "Since then my work has moved across the stack. When AI started to take off I wanted to understand it properly, but running models was expensive, so I followed my curiosity into embedded systems instead. Working with ESP32 boards, breadboards, wires and electronics taught me the other half of the same problem — voltage, current and timing do not care how good your code is. It is still the part of the work that gives me the biggest thrill.",
      "Today I build application, AI and embedded systems for teams that need them to work in the real world: web products and internal tools, applied AI with retrieval and evaluation, and connected devices that behave sensibly when the network drops. I work from Kenya with teams anywhere, and I care about clear architecture, honest trade-offs and a clean handover — code, docs and accounts that stay in your hands.",
      "This year I'm exploring how to run AI on low-end laptops, because useful software should not need the newest machine. Outside of work I swim, play video games and listen to a lot of piano and R&B — often with one of those playing in the background.",
    ],
    timeline: [
      {
        period: "Early days",
        title: "Rainmeter on Windows 7",
        body: "Customising my desktop with widgets before I knew how to code. Making a computer do something useful was the hook.",
      },
      {
        period: "University",
        title: "IT diploma",
        body: "Studied IT and got a proper grounding in how computers, systems and software fit together.",
      },
      {
        period: "Moringa",
        title: "Front-end and back-end",
        body: "Learned to build for the web, then kept sharpening the craft after the course ended.",
      },
      {
        period: "First role",
        title: "Software developer",
        body: "Started working straight out of Moringa and turned what I had learned into production experience.",
      },
      {
        period: "AI",
        title: "Applied AI",
        body: "Followed the AI wave into language models, retrieval and evaluation — useful systems, not just demos.",
      },
      {
        period: "Embedded",
        title: "Closer to the metal",
        body: "Moved into ESP32 boards, breadboards, wires and electronics: voltage, current and resistors. It is still the part that gives me the biggest thrill.",
      },
      {
        period: "Now",
        title: "AI on low-end laptops",
        body: "Exploring how to run useful AI on modest hardware, so good software does not need the newest machine.",
      },
    ],
    offClock: [
      "Swimming — not a pro, just enjoy it",
      "Video games",
      "Piano and R&B on repeat",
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
      id: "seed-api-design",
      slug: "api-design",
      title: "API design that ages well",
      topic: "Backend",
      group: "digital",
      status: "published",
      excerpt: "APIs are long-lived interfaces. A practical guide to the decisions that keep them consistent, predictable and secure — resources, versioning, errors, pagination, caching, documentation and testing.",
      body: "Most APIs do not fail dramatically. They rot slowly: a new field arrives with a different naming convention, one endpoint paginates while another returns every record at once, and an error message says “invalid request” and leaves the client guessing. Six months later, every small change feels risky because dozens of clients depend on details nobody wrote down.\n\nGood API design is the discipline of making those details intentional. An API is a product with its own users — the developers building on top of it — and its contract is the most important thing it ships. The principles below are the ones I return to when designing a new surface or cleaning up an old one.\n\n> An API is a promise made to software you do not control. Design it as carefully as you would design a public interface in code.\n\n![Diagram of an API request passing through authentication, validation, rate limiting and a handler before reaching data storage](/media/c56d17e8-06e5-4968-8460-ad70c705d27c.png)\n\n*A well-designed API gives every boundary a clear job: identify the caller, validate the input, protect the service and respond predictably.*\n\n## Design for the client, not the database\n\nThe fastest way to make an API feel wrong is to expose internal tables and workflows directly. Clients should not need to understand your joins, queue names or legacy columns to get their work done. Design the interface around the tasks they are trying to complete.\n\n### Consistency is a feature\n\nIf a developer learns one endpoint, they should be able to guess how the next one behaves. Pick conventions early and apply them everywhere:\n\n- **Naming.** Choose `snake_case` or `camelCase` and use it for every field, query parameter and header.\n- **Resource names.** Collections are plural (`/articles`), and individual resources are identified by stable IDs (`/articles/{articleId}`).\n- **Method semantics.** The same operation should behave the same way across every resource.\n- **Error shape.** Every failure returns the same envelope, so clients can handle errors generically.\n\nA slightly less elegant convention applied everywhere beats five perfect conventions applied one endpoint at a time.\n\n### Model resources around the domain\n\nThink in nouns: `users`, `orders`, `articles`, `comments`. Relationships belong in the hierarchy, and URLs should read like a sentence about the product.\n\n| Resource | Routes | Purpose |\n| --- | --- | --- |\n| Articles | `GET /articles`, `GET /articles/{id}` | Browse and read notes |\n| Comments | `GET /articles/{id}/comments` | Threaded discussion |\n| Orders | `GET /orders`, `GET /orders/{id}` | Purchases and state |\n\nWhen a resource grows unrelated fields, split it. A resource should represent one coherent thing, not a convenient bag of columns. Prefer stable, opaque identifiers — UUIDs, ULIDs or short hash IDs — over auto-incrementing numbers that leak volume and invite enumeration.\n\nNot every action is CRUD. Make operations explicit and name them after what they do: `POST /orders/{id}/cancel`, `POST /articles/{id}/publish`. Keep the surface small, predictable and easy to document.\n\n## Version from day one\n\nRequirements change, mistakes surface and better approaches appear. The question is not whether you will need versioning, but how gracefully you will handle it.\n\n### Pick a versioning strategy\n\n| Strategy | Example | Strengths | Trade-offs |\n| --- | --- | --- | --- |\n| URL | `GET /v1/articles` | Obvious, easy to cache | URL changes each version |\n| Header | `Accept-Version: 2026-01-01` | Clean URLs, flexible rollout | Harder to inspect and test |\n| Media type | `Accept: application/vnd.v2+json` | Precise content semantics | More friction for newcomers |\n\nChoose one approach and document it in the quickstart. Most APIs only need major-version granularity; versioning every endpoint independently creates a matrix nobody can maintain.\n\n### Treat deprecation as part of the contract\n\nA new version is only half the job. Clients also need to know how long the old one will keep working. Publish a deprecation policy, add sunset dates and deprecation headers to responses, and write migration notes that show the common before-and-after cases.\n\n> Give clients a migration window measured in months or quarters, never weeks. Track who is still calling the old version and reach out before the shutdown date, not after.\n\n## Make errors part of the interface\n\nErrors are not edge cases. They are a primary communication channel between your API and its clients. A vague error forces every client team to guess; a specific, structured error lets them recover automatically.\n\nReturn a consistent envelope for every failure:\n\n```json\n{\n  \"error\": {\n    \"code\": \"validation_error\",\n    \"message\": \"Field email must be a valid email address.\",\n    \"requestId\": \"req_01J9Z8QK4M\",\n    \"fields\": [\n      { \"field\": \"email\", \"reason\": \"invalid_format\" }\n    ],\n    \"retryable\": false\n  }\n}\n```\n\nUse HTTP status codes to communicate the broad category — `400` for malformed input, `401` for missing authentication, `403` for denied access, `404` for missing resources, `409` for conflicts and `500` for server failures — and use the body to explain what happened. Never leak stack traces, SQL or internal service names in a response; log the diagnostic detail on the server and return a stable code to the client.\n\nA useful test is whether a client can decide what to do next from the error alone: fix the request, refresh a token, retry later or stop. If it cannot, the error is not finished. You can borrow vocabulary from [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457) without adopting the whole format.\n\n## Pagination, filtering and field selection\n\nCollections grow. A response that is fine with 50 rows becomes a performance problem with 50,000. Include pagination in every collection endpoint from the beginning — retrofitting it later is a breaking change.\n\n### Choose the right pagination model\n\n| Model | Request | Strengths | Watch out for |\n| --- | --- | --- | --- |\n| Offset | `?limit=20&offset=40` | Simple, jump to a page | Slow at large offsets |\n| Cursor | `?limit=20&cursor=...` | Fast and stable | No arbitrary pages |\n| Page | `?page=2&pageSize=20` | Familiar to end users | Same as offset |\n\nFor most product APIs, cursor pagination is the right default. Return metadata and links so clients do not have to construct URLs themselves:\n\n```json\n{\n  \"data\": [{ \"id\": \"art_42\", \"title\": \"Designing APIs that age well\" }],\n  \"pagination\": {\n    \"limit\": 20,\n    \"hasMore\": true,\n    \"nextCursor\": \"eyJpZCI6ImFydF80MiJ9\"\n  },\n  \"links\": {\n    \"next\": \"/articles?limit=20&cursor=eyJpZCI6ImFydF80MiJ9\"\n  }\n}\n```\n\nSet sensible defaults and a documented maximum page size. Sort results by a stable combination of fields — usually `createdAt` plus `id` — so pages do not drift when two records share a timestamp.\n\n### Filtering and sparse fields need rules\n\nFiltering should use explicit, documented parameters such as `?status=active` or `?createdAfter=2026-01-01`. Avoid ad-hoc query languages unless complex querying is the product itself. Allow only known sortable fields, state the default sort, and reject unknown parameters with a clear error instead of silently ignoring them.\n\nField selection is equally valuable. On a slow mobile connection, a client may only need `?fields=id,title,excerpt`; an admin dashboard may want everything. A response should include what the caller asked for — ~~everything the database happens to have~~ — and nothing else.\n\n## Design operations and long-running work\n\nCRUD covers the easy half of an API. The harder half is the verbs: cancel an order, publish an article, rebuild a search index.\n\n### Keep retries safe with idempotency\n\nNetworks drop responses. Clients retry. If a retry creates a second order or charges a card twice, the API is broken. Accept an `Idempotency-Key` header on unsafe operations and store the result keyed by that value for a documented window.\n\n```ts\ninterface IdempotencyRecord {\n  key: string;\n  requestHash: string;\n  status: \"processing\" | \"completed\";\n  response?: { status: number; body: unknown };\n  expiresAt: Date;\n}\n```\n\nIf the same key arrives with a different request body, reject it. If it arrives after completion, replay the original response. For operations that are naturally idempotent, say so in the docs so clients know they can retry freely.\n\n### Make slow work asynchronous\n\nA request that takes more than a few seconds will eventually time out behind a proxy or load balancer. Accept the work, return `202 Accepted` with a task identifier, and let the client follow progress through a status endpoint:\n\n```http\nPOST /v1/reports HTTP/1.1\nAuthorization: Bearer <token>\nContent-Type: application/json\nIdempotency-Key: 7a6f0c2e-1d2b-4e90-9a3f-5c1b2d3e4f50\n\n{ \"report\": \"monthly-usage\", \"month\": \"2026-12\" }\n\nHTTP/1.1 202 Accepted\nLocation: /v1/tasks/tsk_8f3c2a\n\n{\n  \"taskId\": \"tsk_8f3c2a\",\n  \"status\": \"queued\",\n  \"statusUrl\": \"/v1/tasks/tsk_8f3c2a\"\n}\n```\n\nWhen the work finishes, the status endpoint reports the result or an error. For long waits, offer webhooks instead of polling, and keep the payload signed so receivers can verify it came from you.\n\n## Authentication, authorization and rate limits\n\nSecurity belongs in the design, not in a hardening sprint at the end. Two questions need separate answers: *who is calling?* and *what are they allowed to do?*\n\n### Authentication answers who, authorization answers what\n\n| Mechanism | Good fit | Notes |\n| --- | --- | --- |\n| API keys | Service-to-service | Coarse-grained; rotate and scope |\n| OAuth 2.0 | Apps acting for a user | Authorization code flow with PKCE |\n| JWT access tokens | Stateless services | Validate signature, issuer and expiry |\n\nWhichever mechanism you choose, enforce authorization on every request. Never trust a client-side check, and never assume a request is safe because it was authenticated. Grant the least privilege required, verify that the caller can access the *specific* resource — not just that type of resource — and record an audit trail for sensitive actions.\n\n### Make rate limits visible\n\nRate limits protect availability and keep one client from consuming the capacity of everyone else. Choose a model that fits the product: fixed windows are simple, sliding windows are fairer, and token buckets allow useful bursts while enforcing an average rate.\n\nTell clients where they stand with standard headers:\n\n```http\nHTTP/1.1 200 OK\nX-RateLimit-Limit: 1000\nX-RateLimit-Remaining: 997\nX-RateLimit-Reset: 1767261600\n```\n\nWhen a limit is exceeded, return `429 Too Many Requests` with a `Retry-After` header. Document limits per plan and per endpoint, and make sure retries back off exponentially with jitter.\n\n## Caching and performance\n\nCaching is one of the cheapest ways to make an API faster, but only if the contract makes responses cacheable in the first place.\n\n### Cache headers clients can trust\n\nGive every response explicit caching semantics. Use `Cache-Control: public, max-age=60, stale-while-revalidate=300` for shared, non-sensitive data; use `Cache-Control: private, max-age=0, must-revalidate` for authenticated responses. Add `Vary` whenever the response changes based on request headers such as `Accept-Encoding` or `Accept-Language`.\n\nSupport conditional requests so unchanged data costs almost nothing:\n\n```http\nGET /v1/articles/art_42 HTTP/1.1\nIf-None-Match: \"a3f1c9d2\"\n\nHTTP/1.1 304 Not Modified\nETag: \"a3f1c9d2\"\n```\n\nWhen data changes, invalidate the cache deliberately. Time-based expiry is easy but serves stale reads; event-based invalidation is more accurate but needs plumbing. Pick the level of staleness the product can tolerate and document it.\n\n### Avoid chatty calls and hot keys\n\nLatency is dominated by round trips. If every screen requires five sequential requests, a fast API still feels slow. Offer compound reads or expansion parameters for common screens, support batching where it helps, and use per-request loaders such as DataLoader to collapse repeated lookups into one query.\n\nOn the write side, protect hot keys and expensive queries. Cache popular records, coalesce duplicate work, and add request timeouts everywhere so a slow dependency cannot hold a connection forever.\n\n## Document the API people actually use\n\nDocumentation is where API design meets developer experience. It turns a good API into one people can adopt without a support ticket.\n\n### Reference docs should be complete\n\nEvery endpoint needs the same structure: purpose, parameters, request example, response example, error codes and notes. Document types precisely — not just “string”, but “ISO 8601 timestamp” or “email address” — and show realistic examples, including the edge cases that trip people up. Generate the reference from an [OpenAPI](https://www.openapis.org/) document, GraphQL schema or protobuf definitions so it cannot drift from the implementation.\n\n### Guides should teach a workflow\n\nReference docs answer “what does this endpoint do?”; guides answer “how do I accomplish my goal?” Start with a quickstart that takes a developer from zero to a successful request in minutes, then show complete flows: authenticate, create a resource, handle an error, paginate the results.\n\nInclude runnable examples in the languages your users actually use. A short `curl` request is universal, while a typed client example shows how the API fits into real code:\n\n```bash\ncurl -s https://api.example.com/v1/articles \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Accept: application/json\"\n```\n\n```ts\nconst response = await fetch(\"https://api.example.com/v1/articles\", {\n  headers: {\n    Authorization: `Bearer ${process.env.API_KEY}`,\n    Accept: \"application/json\",\n  },\n});\n\nif (!response.ok) {\n  throw new Error(`Request failed with status ${response.status}`);\n}\n\nconst { data } = await response.json();\n```\n\nFinally, document the patterns behind the endpoints: why resources are shaped this way, when to use a cursor instead of an offset, and how retries interact with idempotency keys. Those explanations reduce support load more than any FAQ.\n\n## Test at the contract boundary\n\nAn API is only as reliable as the contract clients depend on. Test that contract directly, not just the business logic behind it.\n\n### Test the behavior clients depend on\n\n| Layer | What it should catch |\n| --- | --- |\n| Unit tests | Validation rules, pricing logic, auth decisions and error mapping |\n| Integration tests | Real database queries, timeouts, serialization and status codes |\n| Contract tests | Breaking changes in request and response shapes against consumers |\n| Load tests | Throughput limits, slow queries and behaviour under spikes |\n\nRun the first three on every pull request. Run load tests before major releases, using realistic data volumes and traffic patterns — a steady-state test misses the spikes that actually take systems down.\n\nBefore shipping a new endpoint, walk through the list:\n\n- [ ] Validation errors return the shared error envelope with field details.\n- [ ] Authentication and authorization are tested for every role.\n- [ ] Pagination, sorting and filtering behave as documented.\n- [ ] The OpenAPI document matches the implementation.\n- [ ] Logs include a request ID but never secrets or tokens.\n- [ ] Timeouts, retries and rate limits are visible to clients.\n\n## Security is a design property\n\nSecurity failures are expensive precisely because they are designed in early. A few habits prevent most of them:\n\n- **Use HTTPS everywhere.** Disable old TLS versions and redirect plain HTTP before credentials can travel over it.\n- **Validate at the boundary.** Check types, lengths, ranges and formats against an allowlist before any handler runs. Reject oversized bodies and query strings.\n- **Parameterize everything.** Never concatenate input into SQL or shell commands, and never mass-assign request fields directly into a model.\n- **Protect credentials.** Hash passwords with Argon2 or bcrypt, store API keys hashed, support rotation and revocation, and never log tokens.\n- **Compare secrets in constant time.** Timing differences are enough to leak keys and tokens.\n- **Limit and monitor.** Rate-limit authentication endpoints, lock out repeated failures and alert on unusual access patterns.\n\nSecurity should feel like part of the contract, not a surprise announcement in the changelog.\n\n## What durable APIs have in common\n\nSome APIs become standards of developer experience. Looking at a few of them makes the same ideas reappear.\n\n| API | What stands out | What to borrow |\n| --- | --- | --- |\n| Stripe | Precise errors and versioning | Make common tasks obvious |\n| GitHub | Resources mirror the product | Let URLs teach the domain |\n| Twilio | Complexity behind simple endpoints | Ship SDKs in each language |\n| Amazon S3 | Flat, stateless primitives | Design for scale from request one |\n\nNone of these designs came from chasing cleverness. They came from consistency, clear boundaries and a refusal to make developers guess.\n\n---\n\nGreat API design balances competing concerns: consistency against flexibility, simplicity against capability, stability against evolution. There is no universal answer, but there is a reliable process. Understand who is calling, make their common tasks easy, make their uncommon tasks possible, and document the contract so well that the happy path is obvious.\n\nDesign is never finished. Instrument how the API is really used, collect feedback from the developers building on it, and let that evidence guide the next version. Most importantly, measure the API by the success of the applications built on top of it.[^1]\n\n[^1]: The same discipline applies to internal APIs. A clear contract lowers coordination cost whether the consumer is a mobile app, a partner integration or another team's service.",
      coverUrl: "/media/d281dd1a-9c47-4ea8-a72b-9fb2260e8c96.png",
      coverAlt: "Abstract ember and amber artwork with a geometric asterisk over a fine grid",
      tags: ["API", "Architecture", "Backend", "Security", "Testing"],
      featured: true,
      publishedAt: "2027-01-01T09:00:00.000Z",
      seoTitle: "API design that ages well",
      seoDescription: "A practical guide to designing APIs that stay consistent, predictable and secure as products, clients and teams change.",
      createdAt: "2026-12-31T21:51:36.000Z",
      updatedAt: "2027-01-01T10:04:46.000Z",
      readingMinutes: 6,
    },
  ],

  contact:
    "Hiring, planning a project or curious about a collaboration? Tell me what you’re working on and let’s see where I can help.",
  scene: {
    prints: "https://3dshop.nickmunene.dev",
  },
};
