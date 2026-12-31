/** Applies pending SQL migrations to the configured database. Usage: pnpm db:migrate */
import { closeDb, databasePath, getDb } from "../src/db/index";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile?.(file);
  } catch {
    // Optional file.
  }
}

// Importing the module above does not open the DB; calling getDb() runs migrations.
getDb();
console.log(`Migrations applied to ${databasePath()}`);
closeDb();
