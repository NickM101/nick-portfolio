# Features

## Public site

| Route | Purpose |
| --- | --- |
| `/` | Hero, disciplines, intro, selected work, contact CTA |
| `/expertise` | Discipline groups and focus areas |
| `/work` | Filterable case-study index (`?focus=digital|systems`) |
| `/work/[slug]` | Full case-study page with facts, outline, Markdown, links, related work |
| `/writing` | Published article index |
| `/writing/[slug]` | Book-style article page: wide centered two-column reading layout split at `##` headings, code highlighting, author bio, disclosures, SEO/social metadata and JSON-LD |
| `/about` | Story, toolbox, current focus |
| `/contact` | Conversational contact flow with summary review, phone, validation, spam protection and optional email notification |
| `/privacy` | Short privacy note for the contact form |
| `/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | Feed and discovery |
| `/admin` | Private publishing studio |

Only content with status **published** (or **scheduled** whose time has passed) is publicly visible. Drafts and future scheduled items return 404 on their URLs and never appear in lists, feeds or the sitemap. Changing a published slug records a redirect from the old URL.

## Admin (`/admin`)

- **Dashboard** — counts, recent writing/work, latest messages.
- **Writing** — CodeMirror Markdown editor with toolbar actions, sanitized preview, split public-page preview, and AI writing actions; two-step write/preview then save. Guided wizard covers basics, summary/tags, body, media, governance/workflow (draft → legal review → exec approval → scheduled → published → archived, embargo/expiry, reviewer sign-off), ownership/compliance, SEO & social (canonical, robots, Open Graph, X cards), structured data (Article/NewsArticle/BlogPosting selector, entity IDs, publisher, JSON-LD preview), localization (locale, translation group, machine translation), and review. Post-publish checks appear on live/scheduled articles.
- **Work** — case-study editor with role/timeline/team, facts, outline steps, metrics-ready fields, live/repo links, cover upload, display order, featured, draft/scheduled/published, SEO fields.
- **Resume** — experience, education, skill groups and credentials/awards, reorderable by sort order, plus uploading/replacing/clearing the downloadable PDF.
- **Site content** — profile, social links, availability, about copy, expertise groups and disciplines, contact copy, footer studio scene links.
- **Media** — upload images (JPEG/PNG/WebP/GIF/AVIF, max 8 MB) and PDFs (max 12 MB), edit alt text, delete; files are validated by extension and magic bytes and images by `sharp`.
- **Messages** — contact-form inbox with read/unread and delete.

Authentication is a single owner account with scrypt password hashing, database-backed sessions in an `httpOnly` cookie, login throttling (5 failed attempts per email/IP per 15 minutes), and authorization checks in the admin layout and every admin page/server action. There is no public sign-up.

## Accessibility and performance

- All public imagery in `public/images/` is WebP (~0.47 MB total, down from ~8.7 MB of PNGs) and the hero portrait is preloaded with high fetch priority.
- The phone layout skips the intro curtain and starts hero animation immediately; the intro remains on desktop.
- axe scans run in `pnpm test:e2e`. Lighthouse results for key routes and the fixes applied are recorded in [`docs/quality-report.md`](quality-report.md).
- Admin pages are intentionally `noindex`.
