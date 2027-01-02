# Deployment

The project has two environments: local development (`pnpm dev`) and production. The repo ships a multi-stage `Dockerfile` (Node 24) and a single `docker-compose.yml` that runs production (`app-prod`). Production is deployed with Coolify, which terminates HTTPS through its built-in proxy:

| Host | Service | Build-time site URL | Volume |
| --- | --- | --- | --- |
| `nickmunene.dev` (+ `www` redirect) | `app-prod` | `https://nickmunene.dev` | `portfolio-prod-data` |

Production runs with its own image, database and upload volume. `app-prod` binds no host ports; Coolify's proxy routes the domain to container port `3000`.

## Coolify setup

1. Point the `nickmunene.dev` and `www` DNS records at the server.
2. In Coolify, configure the resource's **Domains** as:
   ```
   https://nickmunene.dev:3000
   https://www.nickmunene.dev:3000
   ```
   The `:3000` is the internal container port used by Coolify's proxy.
3. Add the production environment variables from `.env.production.example` in Coolify → **Environment Variables** (Coolify injects them into the container). A local `.env.production` is optional.
4. Deploy. The entrypoint migrates on every start and seeds only when the database file does not exist yet (first boot of an empty volume).

- **Admin password:** keep it in the Coolify environment variables. To reset it deliberately, run `pnpm db:seed` in the `app-prod` container. Restarts do not reset it.
- **Backups:** data lives in the `portfolio-prod-data` volume (`/app/data/portfolio.db` + `/app/data/uploads`). For example:
  `docker compose exec app-prod sh -c 'sqlite3 /app/data/portfolio.db ".backup /app/data/backup.db" && tar czf /app/data/backup.tgz -C /app/data backup.db uploads'` then copy out with `docker cp`. (Or stop the container and archive the volume.)
- **Migrating existing local data:** copy `data/portfolio.db` and `data/uploads/` into the production volume before the first start, or leave the volume empty and let the entrypoint seed the production content above.

## Backups and data

Everything lives under `data/` by default:

- `data/portfolio.db` (plus `-wal` / `-shm` while running) — all content, accounts, messages and settings.
- `data/uploads/` — uploaded images and PDFs.

Stop the server (or use SQLite's online backup) and copy both paths to back up. To restore, put them back in place and run `pnpm db:migrate` if the schema is older. The `public/cv/nick-munene-cv.pdf` file is only the fallback CV; once a PDF is uploaded in **Admin → Resume**, the database + uploads directory are the source of truth.

## Hardening

`next.config.ts` sends a Content-Security-Policy (with YouTube frame allowlist for the footer scene), HSTS in production, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Admin remains laptop-only and `noindex`. Cookies are `Secure` unless `COOKIE_INSECURE=1` is explicitly set for plain-HTTP testing.
