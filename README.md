<div align="center">

# Nick Munene — Portfolio

**Dependable systems, from the model to the metal.**

Applied AI & Connected Systems Engineer · Portfolio + private publishing studio

[![CI](https://github.com/NickM101/nick-portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NickM101/nick-portfolio/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-24-5fa04e?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003b57?logo=sqlite&logoColor=white)](https://orm.drizzle.team)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ed?logo=docker&logoColor=white)](docker-compose.yml)

[Live site](https://nickmunene.dev) · [Work](https://nickmunene.dev/work) · [Writing](https://nickmunene.dev/writing) · [About](https://nickmunene.dev/about) · [Docs](docs/FEATURES.md)

<a href="https://nickmunene.dev">
  <img src="public/images/footer-studio.webp" alt="Nick's studio desk — the portfolio hero scene" width="100%">
</a>

</div>

A complete personal portfolio and publishing studio: public case studies and long-form writing out front, a private admin for articles, projects, resume, media and messages behind it, and an embedded AI writing assistant — all self-hosted on one SQLite database.

## ✨ Highlights

- **Public portfolio** — hero, expertise, filterable case studies, book-style articles with SEO/social metadata and JSON-LD, resume, contact flow, RSS/sitemap.
- **Publishing studio** — CodeMirror Markdown editor, guided article wizard, scheduling, slug redirects, media library and contact inbox.
- **Embedded writing assistant** — OpenCode runs inside the Next.js server to draft, audit, translate and rewrite content for human review.
- **Dependable content model** — SQLite + Drizzle with automatic migrations, tagged caching, draft/scheduled visibility and instant publish invalidation.
- **Private by default** — single-owner auth, scrypt hashing, throttled login, `httpOnly` session cookies and authorization on every admin action.
- **Fast and accessible** — WebP imagery, preloaded hero portrait, CSP/HSTS hardening and axe WCAG 2.1 scans in E2E tests.

## 🚀 Quick start

Requires **Node 24+** (the repo ships a `.node-version`).

```bash
pnpm install
cp .env.example .env.local     # adjust the admin credentials if you like
pnpm db:seed                   # creates the admin + sample content + initial CV
pnpm dev
```

Open http://localhost:3000 · Admin: http://localhost:3000/admin/login

<details>
<summary>Default development credentials</summary>

- **Email:** `nickmunene101@gmail.com`
- **Password:** `change-me-now-please`

`pnpm db:seed` syncs the admin account with `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` on every run. Change these before publishing.

</details>

## 🧱 Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion · SQLite + Drizzle ORM · CodeMirror · `@opencode/sdk` · Vitest + Playwright · Docker + Coolify

## 📚 Documentation

| Doc | What's inside |
| --- | --- |
| [Features](docs/FEATURES.md) | Public routes, admin studio, writing assistant, accessibility and performance notes |
| [Development](docs/DEVELOPMENT.md) | Scripts, environment variables, tests, CI, content/caching architecture, assistant config |
| [Deployment](docs/DEPLOYMENT.md) | Production Docker deploy, backups, data and hardening |
| [Glossary](docs/GLOSSARY.md) | Shared vocabulary for copy, content model and codebase |
| [Quality report](docs/quality-report.md) | Recorded axe and Lighthouse results and the fixes applied |

<div align="center">
  <sub>Built by <a href="https://nickmunene.dev">Nick Munene</a> · <a href="https://nickmunene.dev">nickmunene.dev</a></sub>
</div>
