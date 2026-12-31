import fs from "node:fs";
import path from "node:path";

// Each Vitest worker process gets an isolated database and upload directory.
const id = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const root = path.join("/tmp/opencode", "nm-vitest");
fs.mkdirSync(root, { recursive: true });

process.env.DATABASE_PATH = path.join(root, `${id}.db`);
process.env.STORAGE_DIR = path.join(root, `uploads-${id}`);
process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
