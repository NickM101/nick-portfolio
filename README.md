# Nick Munene — Portfolio

A complete personal portfolio and private publishing studio built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, SQLite (Drizzle ORM), CodeMirror, an embedded OpenCode writing assistant (`@opencode/sdk`) and local file storage.

> **Node 24+ is required** for the embedded OpenCode host (`@opencode/sdk`). The repo ships a `.node-version`; run `fnm use` (or use any Node 24+ install) before `pnpm dev` / `pnpm start`.

Public pages read published content from the database with tagged caching; the admin at `/admin` manages writing, case studies, the resume, site content, media and contact messages.

## Quick start

```bash
pnpm install
cp .env.example .env.local     # adjust the admin credentials if you like
pnpm db:seed                   # creates the admin + sample content + initial CV
pnpm dev
```

Open http://localhost:3000. The admin sign-in is at http://localhost:3000/admin/login.

The default development credentials are written in `.env.example`:

- Email: `nickmunene101@gmail.com`
- Password: `change-me-now-please`

`pnpm db:seed` syncs the admin account with `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` every time it runs (so re-running it resets the password to the env value). Content is only seeded into empty tables and never overwrites admin edits.

> **Before publishing:** set the real admin password in `.env.production` and run the seed explicitly, configure Gmail SMTP, and make sure `NEXT_PUBLIC_SITE_URL` is `https://nickmunene.dev`. The seed content is the production set: Jamcas Boutique, MixCraft and the ESP32 round-display series, plus the API design article and the real CV.

## What is included

### Public site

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

### Admin (`/admin`)

- **Dashboard** — counts, recent writing/work, latest messages.
- **Writing** — CodeMirror Markdown editor with toolbar actions, sanitized preview, split public-page preview, and AI writing actions; two-step write/preview then save. Guided wizard covers basics, summary/tags, body, media, governance/workflow (draft → legal review → exec approval → scheduled → published → archived, embargo/expiry, reviewer sign-off), ownership/compliance, SEO & social (canonical, robots, Open Graph, X cards), structured data (Article/NewsArticle/BlogPosting selector, entity IDs, publisher, JSON-LD preview), localization (locale, translation group, machine translation), and review. Post-publish checks appear on live/scheduled articles.
- **Work** — case-study editor with role/timeline/team, facts, outline steps, metrics-ready fields, live/repo links, cover upload, display order, featured, draft/scheduled/published, SEO fields.
- **Resume** — experience, education, skill groups and credentials/awards, reorderable by sort order, plus uploading/replacing/clearing the downloadable PDF.
- **Site content** — profile, social links, availability, about copy, expertise groups and disciplines, contact copy, footer studio scene links.
- **Media** — upload images (JPEG/PNG/WebP/GIF/AVIF, max 8 MB) and PDFs (max 12 MB), edit alt text, delete; files are validated by extension and magic bytes and images by `sharp`.
- **Messages** — contact-form inbox with read/unread and delete.

Authentication is a single owner account with scrypt password hashing, database-backed sessions in an `httpOnly` cookie, login throttling (5 failed attempts per email/IP per 15 minutes), and authorization checks in the admin layout and every admin page/server action. There is no public sign-up.

### Writing assistant (`@opencode/sdk`)

The admin writing assistant runs OpenCode embedded in the Next.js server (no separate listener). Configure it with environment variables (see `.env.example`):

- `OPENCODE_MODEL` — `provider/model` (optionally `provider/model#variant`), e.g. `openai/gpt-5-mini`.
- Provide provider credentials through the provider's usual environment variable, or point at OpenCode config with `OPENCODE_CONFIG_FILE` / `OPENCODE_CONFIG_CONTENT`.
- Optional `OPENCODE_DATABASE_PATH` persists embedded sessions (defaults to in-memory).

From the article editor the assistant can auto-fill topic, slug, excerpt, tags, SEO title/description, cover alt text, content type and schema type from the title and body; audit SEO/accessibility/compliance; generate a translation for review; and continue/rewrite/shorten selected Markdown. Without a configured model the assistant returns a clear configuration error and the rest of the editor keeps working. AI output never writes to the database directly — fields are filled for human review before saving.

### Content and caching

- Tables: `users`, `sessions`, `auth_attempts`, `articles`, `projects`, `resume_entries`, `media`, `messages`, `settings`, `slug_redirects`.
- Schema: `src/db/schema.ts`; generated SQL migrations: `drizzle/`. `getDb()` applies pending migrations automatically.
- Public reads live in `src/content/index.ts` (`"use cache"`, tag `"content"`, one-minute lifetime). Admin mutations call `updateTag("content")`, so publishing, editing or deleting shows on the next request; scheduled content goes live within about a minute of its publish time.
- `src/proxy.ts` handles `/writing/:slug` and `/work/:slug` before the cached shell streams: published slugs pass through, retired slugs get a permanent redirect, and drafts/missing slugs return a real `404` response instead of a `200` app shell.
- Uploads are stored through a small adapter in `src/lib/storage.ts`. The included adapter writes to `STORAGE_DIR` and serves files through `/media/[key]`; to deploy to serverless/read-only hosting, replace the adapter with S3/R2/Vercel Blob and move the data layer (`src/lib/data/*`, SQLite/Drizzle) to a hosted database.
- `NEXT_PUBLIC_SITE_URL` is baked into the client/server bundle at build time, so set it before `pnpm build` (and restart `pnpm dev` if you change it).

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Vitest unit/integration tests (isolated temp DB per worker) |
| `pnpm test:e2e` | Playwright browser tests against a production server on port 3100 |
| `pnpm check` | lint + typecheck + unit tests + build |
| `pnpm db:generate` | Generate a new SQL migration after editing `src/db/schema.ts` |
| `pnpm db:migrate` | Apply pending SQL migrations from `drizzle/` to the configured database |
| `pnpm db:seed` | Seed/sync admin, defaults, sample content and CV |

For end-to-end tests, build first (the Playwright config starts `pnpm start`, reseeds an isolated DB under `/tmp/opencode/nm-e2e`, and uses the credentials in `playwright.config.ts`):

```bash
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

## Environment variables

See `.env.example` for the full list and comments.

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical/OG/sitemap/RSS base URL. Defaults to `https://nickmunene.dev`. Set before building (Docker build arg in compose). |
| `NEXT_PUBLIC_REPORT_EMAIL` | No | Address for the error page's "Send bug report" mail link. Defaults to `hello@example.com`. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | No | Set `false` for staging/preview builds to add `noindex` metadata and disallow crawlers. Defaults to `true`. |
| `DATABASE_PATH` | No | SQLite file. Defaults to `./data/portfolio.db`. |
| `STORAGE_DIR` | No | Upload directory. Defaults to `./data/uploads`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | For seeding | Used by `pnpm db:seed`. Password must be at least 10 characters. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `CONTACT_NOTIFICATION_TO`, `CONTACT_FROM_EMAIL` | No | Gmail SMTP notification. `GMAIL_APP_PASSWORD` is a Google app password, not the account password. `CONTACT_NOTIFICATION_TO` defaults to `GMAIL_USER`. Messages are always stored in the inbox first. |
| `COOKIE_INSECURE` | No | Set to `1` only for plain-HTTP production testing (for example local E2E over http); otherwise production cookies are `Secure`. |

## Tests and CI

- `tests/security.test.ts` — password hashing and tokens.
- `tests/auth.test.ts` — credential checks, session hashing/expiry/revocation, login throttling.
- `tests/content.test.ts` — draft/publish/schedule visibility, unique slugs, redirect chains, ordering, deletes.
- `tests/media.test.ts` — magic-byte validation, image metadata, fake-file rejection, resume PDF lifecycle.
- `tests/validation.test.ts` — contact, slug, content and form parsing rules.
- `e2e/portfolio.spec.ts` — Playwright: protected admin, login/logout, publish flows, cache invalidation, public 404 for drafts, authenticated uploads/validation, resume PDF, contact form → inbox.
- `e2e/accessibility.spec.ts` — axe-core WCAG 2.1 A/AA scans of 21 key public/admin/auth/404 routes.
- `.github/workflows/ci.yml` — install, lint, typecheck, unit tests, seed, build, Playwright.
- `docs/quality-report.md` — recorded axe and Lighthouse results, image-weight reductions and the fixes from the accessibility/performance pass.

## Accessibility and performance

- All public imagery in `public/images/` is WebP (~0.47 MB total, down from ~8.7 MB of PNGs) and the hero portrait is preloaded with high fetch priority.
- The phone layout skips the intro curtain and starts hero animation immediately; the intro remains on desktop.
- axe scans run in `pnpm test:e2e`. Lighthouse results for key routes and the fixes applied are recorded in [`docs/quality-report.md`](docs/quality-report.md).
- Admin pages are intentionally `noindex`.

## Backups and data

Everything lives under `data/` by default:

- `data/portfolio.db` (plus `-wal` / `-shm` while running) — all content, accounts, messages and settings.
- `data/uploads/` — uploaded images and PDFs.

Stop the server (or use SQLite's online backup) and copy both paths to back up. To restore, put them back in place and run `pnpm db:migrate` if the schema is older. The `public/cv/nick-munene-cv.pdf` file is only the fallback CV; once a PDF is uploaded in **Admin → Resume**, the database + uploads directory are the source of truth.


## Production deployment (Docker, staging + production)

The repo ships a multi-stage `Dockerfile` (Node 24) and a single `docker-compose.yml` that runs production, staging and Caddy (automatic HTTPS):

| Host | Service | Build-time site URL | Volume |
| --- | --- | --- | --- |
| `nickmunene.dev` (+ `www` redirect) | `app-prod` | `https://nickmunene.dev` | `portfolio-prod-data` |
| `staging.nickmunene.dev` | `app-staging` | `https://staging.nickmunene.dev` (noindex) | `portfolio-staging-data` |

Staging and production have separate images, env files, databases and upload volumes, so staging never touches production content.

### First deploy on the server

```bash
# 1. DNS: point nickmunene.dev, www and staging.nickmunene.dev at the server (ports 80/443 open).
git clone <repo> nick-portfolio && cd nick-portfolio
cp .env.production.example .env.production   # fill GMAIL_APP_PASSWORD
cp .env.staging.example .env.staging         # fill GMAIL_APP_PASSWORD
docker compose up -d --build
docker compose ps
```

App containers bind no host ports; Caddy is the only exposed service and obtains/renews certificates automatically. The entrypoint migrates on every start and seeds only when the database file does not exist yet (first boot of an empty volume).

- **Admin password:** keep it in `.env.production` / `.env.staging`. To reset it deliberately, run `docker compose run --rm app-prod pnpm db:seed` (or `app-staging`). Restarts do not reset it.
- **Update:** `git pull && docker compose up -d --build app-prod` (or `app-staging`).
- **Logs:** `docker compose logs -f app-prod`.
- **Backups:** data lives in the `portfolio-prod-data` volume (`/app/data/portfolio.db` + `/app/data/uploads`). For example:
  `docker compose exec app-prod sh -c 'sqlite3 /app/data/portfolio.db ".backup /app/data/backup.db" && tar czf /app/data/backup.tgz -C /app/data backup.db uploads'` then copy out with `docker cp`. (Or stop the container and archive the volume.)
- **Migrating existing local data:** copy `data/portfolio.db` and `data/uploads/` into the production volume before the first start, or leave the volume empty and let the entrypoint seed the production content above.

### Hardening

`next.config.ts` sends a Content-Security-Policy (with YouTube frame allowlist for the footer scene), HSTS in production, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Admin remains laptop-only and `noindex`. Cookies are `Secure` unless `COOKIE_INSECURE=1` is explicitly set for plain-HTTP testing.

## Deploying with Coolify

Use [`docker-compose.coolify.yml`](docker-compose.coolify.yml) when this app runs as a Docker Compose resource on Coolify v4. Coolify's Traefik proxy already binds ports 80 and 443, so that file contains only `app-prod` and `app-staging` (same build args, healthchecks, environment, and data volumes as `docker-compose.yml`) and publishes no host ports. Leave `docker-compose.yml` and the Caddyfile for a plain `docker compose up` host.

`.env.production` and `.env.staging` stay gitignored, so they are not in Coolify's build context. Coolify skips a missing `env_file` and reads `${VAR}` references from the Compose file into its Environment Variables UI. Set those values there; never commit secret values.

1. Create a Git-based Application, set the build pack to Docker Compose, and set **Docker Compose Location** to `docker-compose.coolify.yml`.
2. After Coolify loads the file, fill Environment Variables. `PROD_ADMIN_PASSWORD` and `STAGING_ADMIN_PASSWORD` are required. Set `PROD_GMAIL_APP_PASSWORD` and `STAGING_GMAIL_APP_PASSWORD` for contact-form mail. The other `PROD_*` / `STAGING_*` keys match `.env.production.example` and `.env.staging.example`.
3. On **Domains**, add one domain per service, port **3000**, **http** scheme (Cloudflare terminates TLS in front of the tunnel, which reaches Traefik over HTTP):
   - `app-prod` → `http://nickmunene.dev:3000`
   - `app-staging` → `http://staging.nickmunene.dev:3000`
4. Disable Coolify **Redirect HTTP to HTTPS** on those domains so Traefik does not bounce the tunnel's HTTP requests.
5. The `www` → apex redirect is handled at Cloudflare. Do not add Caddy or publish 80/443 on this resource.

Deploying this resource rebuilds and restarts both services together. Coolify environment variables are resource-scoped; the `PROD_*` and `STAGING_*` prefixes keep the two apps' secrets distinct. Separate Coolify resources, one service each, give independent deploys and tighter secret isolation.
