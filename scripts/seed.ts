/**
 * Seeds the database with the admin account, site settings, sample writing/work,
 * resume entries and the initial CV file. Safe to re-run: content is only seeded
 * when its table is empty, while the admin account is kept in sync with env.
 *
 * Usage: pnpm db:seed
 */
import fs from "node:fs";
import path from "node:path";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile?.(file);
  } catch {
    // Optional file.
  }
}

async function main(): Promise<void> {
  const [{ getDb, closeDb }, { localContent }, { hashPassword }, schema, data, { eq }] = await Promise.all([
    import("../src/db/index"),
    import("../src/content/local"),
    import("../src/lib/security"),
    import("../src/db/schema"),
    import("../src/lib/data/index"),
    import("drizzle-orm"),
  ]);
  const db = getDb();
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "change-me-now-please";
  const name = process.env.ADMIN_NAME || "Nick Munene";

  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  }

  const passwordHash = await hashPassword(password);
  // There is a single owner account: reuse any existing user when ADMIN_EMAIL changes.
  const users = await db.select().from(schema.users);
  const existingUser = users.find((user) => user.email === email) ?? users[0];
  if (existingUser) {
    await db
      .update(schema.users)
      .set({ email, name, passwordHash, updatedAt: Date.now() })
      .where(eq(schema.users.id, existingUser.id));
    console.log(`Admin account updated: ${email}`);
  } else {
    await db.insert(schema.users).values({
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash,
    });
    console.log(`Admin account created: ${email}`);
  }

  // Settings are idempotent defaults; never overwrite edits made in the admin.
  const { cv, ...profile } = localContent.profile;
  void cv;
  const defaults: Record<string, unknown> = {
    [data.SETTING_KEYS.profile]: profile,
    [data.SETTING_KEYS.about]: localContent.about,
    [data.SETTING_KEYS.groups]: localContent.groups,
    [data.SETTING_KEYS.contact]: localContent.contact,
    [data.SETTING_KEYS.scene]: localContent.scene,
  };
  for (const [key, value] of Object.entries(defaults)) {
    if ((await data.readSetting(key)) === null) {
      await data.writeSetting(key, value);
    }
  }

  if ((await data.listPublishedArticles()).length === 0 && (await data.listArticlesAdmin()).length === 0) {
    // Import the bundled article images so a fresh database has working media URLs.
    const seedMedia = [
      {
        file: "api-design-cover.png",
        originalName: "api-design-cover.png",
        mime: "image/png",
        alt: "Abstract ember and amber artwork with a geometric asterisk over a fine grid",
        legacyUrl: "/media/d281dd1a-9c47-4ea8-a72b-9fb2260e8c96.png",
      },
      {
        file: "api-request-lifecycle.png",
        originalName: "api-request-lifecycle.png",
        mime: "image/png",
        alt: "Diagram of a request passing through request, authenticate, validate, rate limit, handler and respond stages",
        legacyUrl: "/media/c56d17e8-06e5-4968-8460-ad70c705d27c.png",
      },
    ];
    const urlMap = new Map<string, string>();
    for (const item of seedMedia) {
      const source = path.join(process.cwd(), "seed", "media", item.file);
      if (!fs.existsSync(source)) continue;
      const existing = (await data.listMedia("image")).find((media) => media.originalName === item.originalName);
      const saved =
        existing ??
        (await data.saveUpload({
          buffer: fs.readFileSync(source),
          originalName: item.originalName,
          mime: item.mime,
          alt: item.alt,
        }));
      urlMap.set(item.legacyUrl, saved.url);
    }
    const rewriteUrl = (value: string | null): string | null => {
      if (!value) return value;
      let result = value;
      for (const [from, to] of urlMap) result = result.split(from).join(to);
      return result;
    };

    for (const article of localContent.articles) {
      await data.createArticle({
        title: article.title,
        slug: article.slug,
        topic: article.topic,
        group: article.group,
        status: article.status,
        excerpt: article.excerpt,
        body: rewriteUrl(article.body) ?? article.body,
        coverUrl: rewriteUrl(article.coverUrl),
        coverAlt: article.coverAlt,
        tags: [...article.tags],
        featured: article.featured,
        publishedAt: article.publishedAt,
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        canonicalUrl: `/writing/${article.slug}`,
        locale: "en-US",
        authorId: "owner",
        contentType: "blog",
        schemaType: "Article",
        reviewerId: article.status === "draft" ? null : "owner",
        approvedAt: article.status === "draft" ? null : (article.publishedAt ?? new Date().toISOString()),
      });
    }
    console.log(`Seeded ${localContent.articles.length} articles.`);
  }

  if ((await data.listProjectsAdmin()).length === 0) {
    for (const project of localContent.projects) {
      await data.createProject({
        title: project.title,
        slug: project.slug,
        category: project.category,
        group: project.group,
        summary: project.summary,
        body: project.body,
        tags: [...project.tags],
        art: project.art,
        coverUrl: project.coverUrl,
        coverAlt: project.coverAlt,
        status: project.status,
        featured: project.featured,
        sortOrder: project.sortOrder,
        role: project.role,
        timeline: project.timeline,
        team: project.team,
        liveUrl: project.liveUrl,
        repoUrl: project.repoUrl,
        facts: [...project.facts],
        outline: [...project.outline],
        systemPath: [...project.systemPath],
        engineeringNotes: [...project.engineeringNotes],
        isPlaceholder: project.isPlaceholder,
        publishedAt: project.publishedAt,
        seoTitle: project.seoTitle,
        seoDescription: project.seoDescription,
      });
    }
    console.log(`Seeded ${localContent.projects.length} projects.`);
  }

  if ((await data.listResumeEntries()).length === 0) {
    const entries = [
      {
        kind: "experience" as const,
        title: "Software Engineer",
        organization: "Independent practice",
        location: "Kenya · Remote",
        startDate: "2023",
        endDate: "",
        current: true,
        description:
          "Designing and building applications, applied AI features and connected systems for practical, real-world use.",
        bullets: [
          "Ship full-stack products across the UI, API and data layers.",
          "Build retrieval-augmented assistants with evaluation and clear boundaries.",
          "Prototype embedded and IoT systems that connect hardware to useful software.",
        ],
        sortOrder: 1,
      },
      {
        kind: "skill-group" as const,
        title: "Languages & frameworks",
        organization: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        bullets: ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "SQL"],
        sortOrder: 1,
      },
      {
        kind: "skill-group" as const,
        title: "Systems & data",
        organization: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        bullets: ["API design", "Data modelling", "PostgreSQL", "Background jobs", "Observability"],
        sortOrder: 2,
      },
      {
        kind: "skill-group" as const,
        title: "Applied AI",
        organization: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        bullets: ["LLM applications", "Retrieval-augmented generation", "Evaluation", "Workflow automation"],
        sortOrder: 3,
      },
      {
        kind: "skill-group" as const,
        title: "Hardware & embedded",
        organization: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        bullets: ["Microcontrollers", "Embedded systems", "IoT integration", "Prototyping"],
        sortOrder: 4,
      },
      {
        kind: "education" as const,
        title: "Computer Science & Software Engineering",
        organization: "Self-directed study and coursework",
        location: "Remote",
        startDate: "",
        endDate: "",
        current: false,
        description: "Ongoing learning through building, reading and open-source work.",
        bullets: [],
        sortOrder: 1,
      },
    ];
    for (const entry of entries) await data.createResumeEntry(entry);
    console.log(`Seeded ${entries.length} resume entries.`);
  }

  if (!(await data.getResumePdfUrl())) {
    const source = path.join(process.cwd(), "public", "cv", "nick-munene-cv.pdf");
    if (fs.existsSync(source)) {
      const buffer = fs.readFileSync(source);
      const existing = (await data.listMedia("pdf")).find((item) => item.originalName === "nick-munene-cv.pdf");
      const item =
        existing ??
        (await data.saveUpload({
          buffer,
          originalName: "nick-munene-cv.pdf",
          mime: "application/pdf",
          alt: "Nick Munene curriculum vitae",
        }));
      await data.setResumePdf(item.id);
      console.log(`Resume PDF active: ${item.url}`);
    }
  }

  console.log("Seed complete. Sign in at /admin/login.");
  closeDb();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
