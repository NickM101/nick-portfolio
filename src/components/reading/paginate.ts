/**
 * Splits long-form Markdown into book pages.
 *
 * Splitting happens at h2 boundaries first (grouping small sections and
 * breaking up oversized ones at safe block boundaries). Fenced code blocks,
 * tables and lists are treated as atomic blocks and are never cut in half.
 */

interface Block {
  text: string;
  words: number;
  type: "heading" | "fence" | "list" | "table" | "other";
  level?: number;
}

const MIN_WORDS = 320;
const MAX_WORDS = 620;
const LIST_LINE = /^\s*(?:[-*+]|\d+[.)])\s+/;
const FENCE_LINE = /^\s*(```|~~~)/;
const HEADING_LINE = /^(#{1,6})\s+(.*)$/;

function countWords(text: string): number {
  const stripped = text.replace(/[#>*_`~|]/g, " ");
  const matches = stripped.match(/\S+/g);
  return matches ? matches.length : 0;
}

function blockType(text: string): Pick<Block, "type" | "level"> {
  const firstLine = text.split("\n")[0] ?? "";
  const heading = firstLine.match(HEADING_LINE);
  if (heading) return { type: "heading", level: heading[1].length };
  if (FENCE_LINE.test(firstLine)) return { type: "fence" };
  if (LIST_LINE.test(firstLine)) return { type: "list" };
  if (firstLine.trimStart().startsWith("|")) return { type: "table" };
  return { type: "other" };
}

function makeBlock(text: string): Block {
  return { text, words: countWords(text), ...blockType(text) };
}

function splitBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const raw: string[] = [];
  let buffer: string[] = [];
  let fence: string | null = null;

  const flush = (): void => {
    if (buffer.length === 0) return;
    const text = buffer.join("\n").trimEnd();
    if (text.trim()) raw.push(text);
    buffer = [];
  };

  for (const line of lines) {
    if (fence) {
      buffer.push(line);
      const marker = line.trim().match(/^(```+|~~~+)/);
      if (marker && marker[1].startsWith(fence) && line.trim().replace(/^(`+|~+)/, "") === "") {
        flush();
        fence = null;
      }
      continue;
    }

    const fenceMatch = line.match(FENCE_LINE);
    if (fenceMatch) {
      flush();
      fence = fenceMatch[1];
      buffer.push(line);
      continue;
    }

    if (/^\s*$/.test(line)) {
      flush();
      continue;
    }

    // Headings are their own block so they never get glued onto a paragraph.
    const headingMatch = line.match(HEADING_LINE);
    if (headingMatch) {
      flush();
      raw.push(line.trimEnd());
      continue;
    }

    buffer.push(line);
  }

  if (fence && buffer.length > 0) flush();
  flush();

  // Re-join loose lists/tables that were separated by blank lines.
  const merged: string[] = [];
  for (const text of raw) {
    const type = blockType(text).type;
    const previous = merged.length > 0 ? merged[merged.length - 1] : null;
    if (previous) {
      const previousType = blockType(previous).type;
      if ((type === "list" && previousType === "list") || (type === "table" && previousType === "table")) {
        merged[merged.length - 1] = `${previous}\n\n${text}`;
        continue;
      }
    }
    merged.push(text);
  }

  return merged.map(makeBlock);
}

function joinBlocks(blocks: Block[]): string {
  return blocks.map((block) => block.text).join("\n\n");
}

function sumWords(blocks: Block[]): number {
  return blocks.reduce((total, block) => total + block.words, 0);
}

export function paginateMarkdown(markdown: string): string[] {
  const blocks = splitBlocks(markdown);
  if (blocks.length === 0) return [markdown];

  // Group blocks into sections that begin at h1/h2 headings.
  const sections: Block[][] = [];
  let currentSection: Block[] = [];
  for (const block of blocks) {
    const isSectionHeading = block.type === "heading" && (block.level ?? 6) <= 2;
    if (isSectionHeading && currentSection.length > 0) {
      sections.push(currentSection);
      currentSection = [];
    }
    currentSection.push(block);
  }
  if (currentSection.length > 0) sections.push(currentSection);

  const pages: Block[][] = [];
  let current: Block[] = [];
  let currentWords = 0;

  const flushPage = (): void => {
    if (current.length === 0) return;
    pages.push(current);
    current = [];
    currentWords = 0;
  };

  for (const section of sections) {
    const sectionWords = sumWords(section);

    if (sectionWords > MAX_WORDS) {
      flushPage();
      let chunk: Block[] = [];
      let chunkWords = 0;
      for (const block of section) {
        const wouldOverflow = chunkWords + block.words > MAX_WORDS;
        const isHeading = block.type === "heading";
        if (chunkWords > 0 && wouldOverflow && (chunkWords >= MIN_WORDS || isHeading)) {
          pages.push(chunk);
          chunk = [];
          chunkWords = 0;
        }
        chunk.push(block);
        chunkWords += block.words;
      }
      if (chunk.length > 0) {
        if (current.length === 0 && chunkWords < MIN_WORDS) {
          current = chunk;
          currentWords = chunkWords;
        } else if (current.length > 0 && currentWords + chunkWords <= MAX_WORDS) {
          current.push(...chunk);
          currentWords += chunkWords;
        } else {
          pages.push(chunk);
        }
      }
      continue;
    }

    if (current.length === 0) {
      current = [...section];
      currentWords = sectionWords;
    } else if (currentWords + sectionWords <= MAX_WORDS && (currentWords < MIN_WORDS || sectionWords < MIN_WORDS)) {
      current.push(...section);
      currentWords += sectionWords;
    } else if (currentWords + sectionWords <= MAX_WORDS && currentWords + sectionWords <= MIN_WORDS * 1.25) {
      current.push(...section);
      currentWords += sectionWords;
    } else {
      flushPage();
      current = [...section];
      currentWords = sectionWords;
    }
  }
  flushPage();

  if (pages.length === 0) return [markdown];
  return pages.map(joinBlocks);
}
