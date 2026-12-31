import type { SiteContent } from "./types";

/** Local content carried over from the design demo. Replace before publishing. */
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
    timeZone: "Africa/Nairobi",
    timeZoneLabel: "EAT",
    coordinates: "01°17′S / 36°49′E",
    portrait: { src: "/images/nick-portrait.png", alt: "Portrait of Nick Munene" },
    cv: "/cv/nick-munene-cv.pdf",
    email: "hello@example.com",
    emailIsPlaceholder: true,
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
      portrait: { src: "/images/hero-software.png", alt: "Nick dressed as a software engineer" },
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
      portrait: { src: "/images/hero-embedded.png", alt: "Nick dressed as an embedded engineer" },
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
      slug: "operational-platform",
      title: "Operational platform",
      category: "Software Engineering",
      group: "digital",
      summary:
        "A case study covering the problem, system design, implementation decisions and measurable outcome.",
      tags: ["TypeScript", "API design", "Data systems"],
      art: "dashboard",
      isPlaceholder: true,
      facts: [
        { label: "Discipline", value: "Software Engineering" },
        { label: "Status", value: "Placeholder" },
        { label: "Stack", value: "TypeScript, APIs, data" },
      ],
      outline: [
        { label: "The problem", value: "Who had the problem and what it cost them." },
        { label: "System design", value: "The architecture and the trade-offs behind it." },
        { label: "The outcome", value: "What changed once it was in use." },
      ],
    },
    {
      slug: "knowledge-assistant",
      title: "Knowledge assistant",
      category: "Applied AI",
      group: "digital",
      summary: "A grounded assistant with retrieval, evaluation and clear boundaries.",
      tags: ["LLMs", "RAG", "Evaluation"],
      art: "network",
      isPlaceholder: true,
      facts: [
        { label: "Discipline", value: "Applied AI Engineering" },
        { label: "Status", value: "Placeholder" },
        { label: "Stack", value: "LLMs, RAG, evaluation" },
      ],
      outline: [
        { label: "The problem", value: "The questions people needed answered." },
        { label: "System design", value: "How retrieval, evaluation and guardrails fit together." },
        { label: "The outcome", value: "How answer quality was measured." },
      ],
    },
    {
      slug: "connected-device",
      title: "Connected device concept",
      category: "Systems & Electronics",
      group: "systems",
      summary: "A hardware and software exploration, from device behaviour to data flow.",
      tags: ["Embedded", "IoT", "Integration"],
      art: "device",
      isPlaceholder: true,
      facts: [
        { label: "Discipline", value: "Electronics & Embedded" },
        { label: "Status", value: "Placeholder" },
        { label: "Stack", value: "Embedded, IoT" },
      ],
      outline: [
        { label: "The problem", value: "What the device needed to sense or control." },
        { label: "System design", value: "The path from hardware to software." },
        { label: "The outcome", value: "What the build taught and what comes next." },
      ],
    },
  ],
  about: {
    lede: "I’m interested in how things work, why they break, and how to make them work better.",
    paragraphs: [
      "My work sits across software development, technical problem-solving and the exploration of AI-driven systems. I value clear thinking, sound engineering decisions and technology that solves real problems.",
      "This portfolio is a living record of what I build, what I learn and how I approach complex challenges.",
    ],
    toolbox: ["TypeScript", "APIs", "Data systems", "LLMs", "RAG", "Evaluation", "Embedded", "IoT"],
  },
  articles: [
    {
      slug: "operable-systems",
      title: "Designing systems that are easier to operate",
      topic: "Engineering",
      group: "digital",
      status: "draft",
      excerpt: "A draft slot for notes on building systems that stay understandable after launch.",
    },
    {
      slug: "dependable-ai",
      title: "Moving from AI demos to dependable workflows",
      topic: "AI",
      group: "digital",
      status: "draft",
      excerpt: "A draft slot for notes on what it takes to move an AI prototype into everyday use.",
    },
    {
      slug: "lessons-from-hardware",
      title: "What software engineers can learn from hardware",
      topic: "Systems",
      group: "systems",
      status: "draft",
      excerpt: "A draft slot for notes on the habits hardware work brings back to software.",
    },
  ],
  contact:
    "Interested in engineering roles, thoughtful collaborations or conversations about technology.",
  scene: {
    spotify: null,
    prints: null,
  },
};
