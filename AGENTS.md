<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Environments and deployment

- There are only two environments: local development (`pnpm dev`, `.env.local`, `./data/`) and production (`app-prod` in `docker-compose.yml`, `.env.production` or Coolify environment variables, `portfolio-prod-data` volume, Coolify's proxy for HTTPS).
- There is no staging environment. Do not add staging services, domains, volumes, env files or docs.
- Keep dev and production data strictly separate; never point local runs at the production database or uploads.

## Branch protection and CI

- `main` is protected by the "Protect main" ruleset: force pushes and deletion are blocked.
- Direct pushes to `main` are allowed (no PR required). Run `pnpm check` locally before pushing so CI stays green; do not add required status checks to the ruleset while working this way, since GitHub would block direct pushes until the check passes on the new commit.
- CI runs lint, typegen, typecheck, unit tests, seed, build and Playwright E2E (`.github/workflows/ci.yml`) on GitHub-hosted runners.
- The repository stays public with GitHub-hosted CI. Do not self-host runners on the production server; use local `pnpm check` (plus `pnpm test:e2e` for larger changes) as the first gate and deploy production with Docker Compose.

## Documentation

- Keep `README.md` short and visual (badges, banner, highlights, quick start, doc links).
- Put detailed material in `docs/`: `FEATURES.md`, `DEVELOPMENT.md`, `DEPLOYMENT.md`, `GLOSSARY.md`, `quality-report.md`.

## Typography

- Do not italicize display or heading text for emphasis (no `<em>` or `italic` on headings, hero lines, or section accents). Keep headings upright and use weight, color, or punctuation for emphasis instead.

## Glossary

- See `docs/GLOSSARY.md` for the shared vocabulary used in site copy, the content model and the codebase.
