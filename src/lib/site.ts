const DEFAULT_SITE_URL = "http://localhost:3000";

/** Public origin of the site, without a trailing slash. */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_SITE_URL;
  return base.replace(/\/+$/, "") || DEFAULT_SITE_URL;
}

/** Resolves a path (or already-absolute URL) against the public site origin. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}/${path.replace(/^\/+/, "")}`;
}
