# Nick Munene — Portfolio

Built with Next.js, TypeScript, Tailwind CSS and Motion.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Editing content

- All copy, projects and articles live in `src/content/local.ts`.
- Content shapes are defined in `src/content/types.ts`.
- `getSiteContent()` in `src/content/index.ts` is the only way pages read content. Swap its body for CMS calls later.
- Colours and shared animations are in `src/app/globals.css`.

## Before publishing

- Replace `hello@example.com` and set `emailIsPlaceholder` to `false`.
- Add GitHub and LinkedIn URLs under `socials`.
- Replace `public/cv/nick-munene-cv.pdf` with the real CV.
- Replace the placeholder projects and draft articles.
- Confirm the location and availability wording.
- Fill in the footer scene popover links in `scene` inside `src/content/local.ts` (`spotify`, `prints`); `null` shows a "coming soon" card.
