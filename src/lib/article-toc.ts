export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const FENCE_LINE = /^\s*(```+|~~~+)/;
const HEADING_LINE = /^(#{1,6})\s+(.+?)\s*#*\s*$/;

/** Mirrors github-slugger's output for the plain-text headings used on the site. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\- ]/g, "")
    .replace(/ /g, "-");
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .trim();
}

/**
 * Pulls the h2/h3 headings out of article Markdown in document order, with the
 * same ids rehype-slug assigns on the rendered page.
 */
export function extractHeadings(markdown: string): TocHeading[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const headings: TocHeading[] = [];
  const occurrences = new Map<string, number>();
  let fence: string | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(FENCE_LINE);
    if (fence) {
      if (fenceMatch && fenceMatch[1].startsWith(fence) && line.trim().replace(/^(`+|~+)/, "") === "") {
        fence = null;
      }
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      continue;
    }

    const match = line.match(HEADING_LINE);
    if (!match) continue;
    const level = match[1].length;
    const text = stripInlineMarkdown(match[2]);
    if (!text) continue;

    const base = slugify(text);
    const seen = occurrences.get(base) ?? 0;
    occurrences.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen}`;

    if (level === 2 || level === 3) {
      headings.push({ id, text, level });
    }
  }

  return headings;
}
