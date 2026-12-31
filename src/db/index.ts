
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

export type AppDatabase = BetterSQLite3Database<typeof schema>;

interface DbGlobal {
  __portfolioDb?: AppDatabase;
  __portfolioSqlite?: Database.Database;
  __portfolioDbPath?: string;
}

const globalForDb = globalThis as unknown as DbGlobal;

export function databasePath(): string {
  return process.env.DATABASE_PATH || path.join(process.cwd(), "data", "portfolio.db");
}

/** Opens the SQLite database, applying any pending migrations once per process. */
export function getDb(): AppDatabase {
  const dbPath = databasePath();
  if (globalForDb.__portfolioDb && globalForDb.__portfolioDbPath === dbPath) {
    return globalForDb.__portfolioDb;
  }

  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");

  const db = drizzle(sqlite, { schema });
  const migrationsFolder = path.join(process.cwd(), "drizzle");
  if (fs.existsSync(migrationsFolder)) {
    migrate(db, { migrationsFolder });
  }

  globalForDb.__portfolioSqlite = sqlite;
  globalForDb.__portfolioDb = db;
  globalForDb.__portfolioDbPath = dbPath;
  return db;
}

/** Closes and forgets the cached connection. Used by tests and scripts. */
export function closeDb(): void {
  globalForDb.__portfolioSqlite?.close();
  globalForDb.__portfolioDb = undefined;
  globalForDb.__portfolioSqlite = undefined;
  globalForDb.__portfolioDbPath = undefined;
}
