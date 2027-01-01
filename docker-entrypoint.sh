#!/bin/sh
set -e

# Apply pending migrations on every start. Only seed a fresh database (first
# boot of an empty volume), so a later admin password change is never reset by
# a container restart. To re-sync the admin password deliberately, run:
#   docker compose run --rm app-prod pnpm db:seed
if [ ! -f "$DATABASE_PATH" ]; then
  echo "Fresh database detected at $DATABASE_PATH — seeding initial content."
  node_modules/.bin/tsx scripts/migrate.ts
  node_modules/.bin/tsx scripts/seed.ts
else
  node_modules/.bin/tsx scripts/migrate.ts
fi

exec node_modules/.bin/next start -H 0.0.0.0 -p 3000
