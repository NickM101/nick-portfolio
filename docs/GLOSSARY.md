# Project glossary

Shared vocabulary for agents working on this portfolio. Use these terms consistently in copy, components and content models.

## Positioning and voice

- **Applied AI & Connected Systems Engineer** — Nick’s current role line. Pairs applied AI with software and hardware work instead of listing generic skills.
- **Dependable systems, from the model to the metal** — the site slogan. Refers to systems that stay understandable and operable across layers, from AI models and services down to devices.
- **Applied AI** — language models, retrieval, automation and evaluation placed inside useful products with clear boundaries.
- **Connected systems** — software that talks to hardware or devices; firmware, transport, data and interfaces designed as one path.
- **Technical consulting** — bounded help with architecture, stack choices, reviews or delivery decisions.
- **Technical storytelling** — writing and talks that explain decisions, failures and trade-offs in plain language. Avoid calling Nick a “storyteller” as a primary title; his role is engineer first.
- **Trust signals** — concrete commitments or evidence (availability, response time, ownership, documentation, testimonials) that reduce a visitor’s uncertainty. Do not invent metrics or testimonials.
- **Handover** — the point where code, docs, accounts and infrastructure are clearly under the client’s control.

## Content model terms

- **Profile** — editable site identity stored in the `profile` setting: name, role, description, slogan, intro, availability, location, contact details.
- **Groups** — the two halves of the portfolio, `digital` (Digital Engineering) and `systems` (Systems & Technology), each with disciplines and optional hero portraits.
- **Discipline** — a skill area inside a group, e.g. Software Engineering, Applied AI Engineering, Electronics & Embedded Systems, Technical Consulting.
- **Project / case study** — a published work entry with a `body` (long-form Markdown), `facts`, `outline`, and now a `systemPath` and `engineeringNotes`.
- **Facts** — short label/value pairs shown at a glance (discipline, focus, stack).
- **Outline** — the tabbed case-study story chapters (“The problem”, “System design”, “The outcome”).
- **System path** — ordered label/value steps describing how a system flows from input to outcome (e.g. Request → Queue → Worker → Provider).
- **Engineering notes** — label/value notes covering decisions, trade-offs, how we know it works and what to do next.
- **Working together** — the condensed section on `/contact` covering services, how an engagement starts, commitments and handover.
- **Writing approach line** — the framing sentence on `/writing`: practical notes about what was tried, what failed and what would change.

## Codebase terms

- **`localContent`** — defaults and seed content in `src/content/local.ts`. The database is the source of truth after seeding; `localContent` is the fallback for settings and the initial import for `pnpm db:seed`.
- **Settings** — JSON rows in the `settings` table keyed by `SETTING_KEYS` (`profile`, `about`, `groups`, `contact`, `scene`, `resumePdf`). Public getters merge stored values over `localContent` defaults.
- **Content cache tag** — `"content"` cache tag/invalidation boundary used by public reads; admin mutations and contact submissions call `updateTag("content")`.
- **Live / published** — a project or article is public when its status is `published`, or `scheduled` with a publish time in the past.
- **Slug redirect** — a row in `slug_redirects` that preserves old article/project URLs after a slug change.
- **Placeholder** — seeded sample content marked with `isPlaceholder` where applicable; contact details can also be placeholder (`emailIsPlaceholder`, `whatsappIsPlaceholder`).
- **Slide deck** — the full-viewport section navigation used on the homepage, About, Contact and similar pages.
- **Design tokens** — Tailwind/CSS custom properties such as `bg-paper`, `bg-paper-deep`, `bg-night`, `text-ember`, `text-forest`, `text-muted`, `border-line`.
- **Typography rule** — do not italicize display or heading text for emphasis; use weight, color or punctuation instead.
