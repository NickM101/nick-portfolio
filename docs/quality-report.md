# Accessibility & performance pass

Run on 2026-12-31 against a clean production build (`rm -rf .next && pnpm build`) served at `http://127.0.0.1:3300` with the seeded database and `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3300`.

## Accessibility — axe

`@axe-core/playwright` scans with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` (WCAG 2.1 A/AA). The suite lives in `e2e/accessibility.spec.ts` and runs with the rest of the browser tests via `pnpm test:e2e`.

| Scope | Routes |
| --- | --- |
| Public | `/`, `/expertise`, `/work`, `/work/operational-platform`, `/about`, `/writing`, `/writing/operable-systems`, `/resume`, `/contact`, `/privacy` |
| Admin (signed in) | `/admin`, `/admin/writing`, `/admin/writing/new`, `/admin/work`, `/admin/work/new`, `/admin/resume`, `/admin/site`, `/admin/media`, `/admin/messages` |
| Auth | `/admin/login` |
| Error | custom `404` response |

**Result:** 4/4 accessibility tests passed, 0 violations across all 21 routes.

### Fixes made from the audit

- Darkened the ember text/background token from `#b8431b` to `#a83a14`, raising contrast on paper, deep paper and cards; raised secondary text on dark surfaces from 40–50% to 70% paper.
- Removed opacity from text-bearing hero, expertise, about, writing and nav elements; kept the hero's hidden colour washes at `opacity: 0` until active so they do not act as false backgrounds.
- Every file input in `MediaUploader` now has an accessible name, fixing the critical "form elements must have labels" violations on admin editors; removed a mismatched `aria-label` on the copy-email button so its visible text is its accessible name.
- Scroll-lit words now bottom out at 0.5 opacity (above 3:1 for the large display type) instead of 0.18.
- The `/about` lede is now static text, removing an animation-driven LCP and opacity dependency above the fold.
- Verified the same scan after the image and font changes.

## Performance — Lighthouse

Lighthouse 13.9.1, mobile emulation and default simulated throttling. Categories: performance / accessibility / best-practices / SEO.

| Route | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 92 | 100 | 100 | 100 | 2.8 s | 220 ms | 0 |
| `/work` | 99 | 100 | 100 | 100 | 1.1 s | 120 ms | 0 |
| `/work/operational-platform` | 99 | 100 | 100 | 100 | 1.1 s | 120 ms | 0 |
| `/writing` | 100 | 100 | 100 | 100 | 1.1 s | 70 ms | 0 |
| `/writing/operable-systems` | 99 | 100 | 100 | 100 | 1.1 s | 90 ms | 0 |
| `/about` | 99 | 100 | 100 | 100 | 1.1 s | 110 ms | 0 |
| `/resume` | 100 | 100 | 100 | 100 | 1.1 s | 90 ms | 0 |
| `/contact` | 99 | 100 | 100 | 100 | 1.1 s | 120 ms | 0 |
| `/expertise` | 99 | 100 | 100 | 100 | 1.1 s | 130 ms | 0 |
| `/admin/login` | 98 | 100 | 100 | 63* | 0.6 s | 150 ms | 0 |

\* `/admin/login` is intentionally `noindex`; Lighthouse deducts SEO points for that. Home performance measured between 90 and 98 across repeat runs; the figure above is a single cold-cache run from the clean-build matrix.

The first Lighthouse run immediately after a rebuild/cold cache can be lower than steady state because on-demand pages and optimised images are generated on that visit (observed 66–86 on individual cold routes, 99–100 on immediate reruns). Builds clear the shared `.next` route cache, so re-run the matrix after e2e tests if you are collecting fresh numbers.

### Fixes made for performance and weight

| Image | Before | After (`webp`, quality 82) |
| --- | ---: | ---: |
| `footer-studio` | 1,763 KB PNG | 143 KB |
| `footer-studio-mobile` | 1,032 KB PNG | 87 KB |
| `hero-embedded` | 1,819 KB PNG | 65 KB |
| `hero-software` | 1,931 KB PNG | 74 KB |
| `nick-portrait` | 2,131 KB PNG | 112 KB |
| **Total** | **8,676 KB (≈8.7 MB)** | **481 KB (≈0.47 MB, −94%)** |

- Converted all five shipped PNGs to WebP and updated every reference; no PNGs remain in `public/images`.
- Hero portrait: `preload`, `fetchPriority="high"`, `quality={72}` and tighter `sizes` so mobile loads the 640–750w variant.
- Hover-only hero persona images: `loading="lazy"`, `fetchPriority="low"`, `quality={70}` so they no longer compete with the LCP image.
- Removed unused Fraunces variable axes from the font request (largest font subset dropped from ~150 KB to ~45 KB) while keeping the display family, italic and semantic weight.
- Small screens skip the intro curtain; the hero's entrance delays start immediately on mobile. The About lede no longer waits on scroll-linked opacity.
- Admin/page-specific layout reused; CSS continues to be compiled by Tailwind and split per route by Next.js.

## How to reproduce

```bash
# Unit/integration + lint + typecheck + build
pnpm check

# Browser tests including the axe scans (starts a production server on :3100)
pnpm exec playwright install chromium
pnpm test:e2e

# Lighthouse (one-time dev dependency `lighthouse` is installed)
pnpm build
pnpm start -p 3300 -H 127.0.0.1 &
CHROME_PATH="$HOME/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome" \
  pnpm exec lighthouse http://127.0.0.1:3300/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new --no-sandbox"
```

When using Lighthouse in WSL, run it from a scratch directory (for example `/tmp`) with a Linux `TMPDIR` so its temporary Chrome profile does not land in the project and confuse Turbopack's file watcher.
