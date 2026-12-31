
import fs from "node:fs/promises";
import path from "node:path";

export interface StorageAdapter {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

const SAFE_KEY = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,160}$/;
const SAFE_SEGMENT = /^[a-zA-Z0-9._-]+$/;

export function storageRoot(): string {
  return process.env.STORAGE_DIR || path.join(process.cwd(), "data", "uploads");
}

function resolveKey(root: string, key: string): string {
  if (!SAFE_KEY.test(key)) throw new Error("Invalid storage key");
  const resolved = path.resolve(root, key);
  if (path.dirname(resolved) !== path.resolve(root)) throw new Error("Invalid storage key");
  return resolved;
}

/** Local-disk adapter. Swap this object for an S3/R2/Blob implementation in production. */
const localStorage: StorageAdapter = {
  async put(key, data) {
    const root = storageRoot();
    await fs.mkdir(root, { recursive: true });
    await fs.writeFile(/* turbopackIgnore: true */ resolveKey(root, key), data);
  },
  async get(key) {
    try {
      return await fs.readFile(/* turbopackIgnore: true */ resolveKey(storageRoot(), key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  },
  async delete(key) {
    try {
      await fs.unlink(/* turbopackIgnore: true */ resolveKey(storageRoot(), key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  },
  async exists(key) {
    try {
      await fs.access(/* turbopackIgnore: true */ resolveKey(storageRoot(), key));
      return true;
    } catch {
      return false;
    }
  },
};

export function getStorage(): StorageAdapter {
  return localStorage;
}

/** Public URL for an object. Served by the /media/[key] route handler. */
export function mediaUrl(key: string): string {
  return `/media/${encodeURIComponent(key)}`;
}

export { SAFE_SEGMENT };
