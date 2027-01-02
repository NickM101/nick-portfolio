# Deployment

The project has two environments: local development (`pnpm dev`) and production. The repo ships a multi-stage `Dockerfile` (Node 24), a `Dockerfile.caddy` that bakes in the `Caddyfile` (so platforms like Coolify do not need a host bind mount), and a single `docker-compose.yml` that runs production and Caddy (automatic HTTPS):

| Host | Service | Build-time site URL | Volume |
| --- | --- | --- | --- |
| `nickmunene.dev` (+ `www` redirect) | `app-prod` | `https://nickmunene.dev` | `portfolio-prod-data` |

Production runs with its own image, `.env.production`, database and upload volume.

## First deploy on the server

```bash
# 1. DNS: point nickmunene.dev and www at the server (ports 80/443 open).
git clone <repo> nick-portfolio && cd nick-portfolio
cp .env.production.example .env.production   # fill GMAIL_APP_PASSWORD
docker compose up -d --build
docker compose ps
```

App containers bind no host ports; Caddy is the only exposed service and obtains/renews certificates automatically. The entrypoint migrates on every start and seeds only when the database file does not exist yet (first boot of an empty volume).

- **Admin password:** keep it in `.env.production`. To reset it deliberately, run `docker compose run --rm app-prod pnpm db:seed`. Restarts do not reset it.
- **Update:** `git pull && docker compose up -d --build app-prod`.
- **Logs:** `docker compose logs -f app-prod`.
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
