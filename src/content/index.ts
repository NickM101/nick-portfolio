import { localContent } from "./local";
import type { SiteContent } from "./types";

/**
 * Single entry point for site content. Pages only call this function, so a
 * CMS can replace the local source later without touching components.
 */
export async function getSiteContent(): Promise<SiteContent> {
  return localContent;
}

export type * from "./types";
