# Development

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

Node 24+ is required for the embedded OpenCode host (`@opencode/sdk`). The repo ships a `.node-version`; run `fnm use` (or use any Node 24+ install) before `pnpm dev` / `pnpm start`.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build / server |
| `pnpm lint` | ESLint |
| `pnpm typegen` | Generate Next.js route/layout types into `.next/types` (run before `typecheck` on a fresh checkout) |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Vitest unit/integration tests (isolated temp DB per worker) |
| `pnpm test:e2e` | Playwright browser tests against a production server on port 3100 |
| `pnpm check` | lint + typegen + typecheck + unit tests + build |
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
| `NEXT_PUBLIC_REPORT_EMAIL` | No | Address for the error page's "Send bug report" mail link. Defaults to `hello@nickmunene.dev`. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | No | Set `false` for local/preview builds to add `noindex` metadata and disallow crawlers. Defaults to `true`. |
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

## Content and caching

- Tables: `users`, `sessions`, `auth_attempts`, `articles`, `projects`, `resume_entries`, `media`, `messages`, `settings`, `slug_redirects`.
- Schema: `src/db/schema.ts`; generated SQL migrations: `drizzle/`. `getDb()` applies pending migrations automatically.
- Public reads live in `src/content/index.ts` (`"use cache"`, tag `"content"`, one-minute lifetime). Admin mutations call `updateTag("content")`, so publishing, editing or deleting shows on the next request; scheduled content goes live within about a minute of its publish time.
- `src/proxy.ts` handles `/writing/:slug` and `/work/:slug` before the cached shell streams: published slugs pass through, retired slugs get a permanent redirect, and drafts/missing slugs return a real `404` response instead of a `200` app shell.
- Uploads are stored through a small adapter in `src/lib/storage.ts`. The included adapter writes to `STORAGE_DIR` and serves files through `/media/[key]`; to deploy to serverless/read-only hosting, replace the adapter with S3/R2/Vercel Blob and move the data layer (`src/lib/data/*`, SQLite/Drizzle) to a hosted database.
- `NEXT_PUBLIC_SITE_URL` is baked into the client/server bundle at build time, so set it before `pnpm build` (and restart `pnpm dev` if you change it).

## Writing assistant (`@opencode/sdk`)

The admin writing assistant runs OpenCode embedded in the Next.js server (no separate listener). Configure it with environment variables (see `.env.example`):

- `OPENCODE_MODEL` — `provider/model` (optionally `provider/model#variant`), e.g. `openai/gpt-5-mini`.
- Provide provider credentials through the provider's usual environment variable, or point at OpenCode config with `OPENCODE_CONFIG_FILE` / `OPENCODE_CONFIG_CONTENT`.
- Optional `OPENCODE_DATABASE_PATH` persists embedded sessions (defaults to in-memory).

From the article editor the assistant can auto-fill topic, slug, excerpt, tags, SEO title/description, cover alt text, content type and schema type from the title and body; audit SEO/accessibility/compliance; generate a translation for review; and continue/rewrite/shorten selected Markdown. Without a configured model the assistant returns a clear configuration error and the rest of the editor keeps working. AI output never writes to the database directly — fields are filled for human review before saving.
