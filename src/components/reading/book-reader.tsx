import type { ReactElement, ReactNode } from "react";
import { Markdown } from "@/components/markdown";
import { paginateMarkdown } from "./paginate";
import { BookReaderClient } from "./book-reader-client";

interface BookReaderProps {
  /** Raw article or case-study Markdown. */
  content: string;
  /** Accessible name for the reading region. */
  label?: string;
}

/**
 * Server wrapper: paginates Markdown and renders each page with the shared
 * Markdown renderer, then hands the rendered pages to the client flip reader.
 */
export function BookReader({ content, label = "Reading pages" }: BookReaderProps): ReactElement {
  const pageMarkdown = paginateMarkdown(content);
  const pages: ReactNode[] = pageMarkdown.map((markdown, index) => (
    <Markdown key={`page-${index}`} content={markdown} />
  ));
  return <BookReaderClient pages={pages} label={label} />;
}
