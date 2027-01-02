import type { ReactElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import styles from "./markdown.module.css";

/**
 * Raw HTML is never rendered: react-markdown ignores it unless rehype-raw is added.
 * Sanitize runs first, then trusted id/class transforms add heading anchors and
 * syntax-highlighting tokens.
 */
const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeSanitize, rehypeSlug, rehypeHighlight];

const COMPONENTS: Components = {
  table: ({ children }) => (
    <div className={styles.tableWrap}>
      <table>{children}</table>
    </div>
  ),
  img: ({ alt, src }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" />
  ),
  input: (props) =>
    props.type === "checkbox" ? (
      <input {...props} aria-label="Checklist item" />
    ) : (
      <input {...props} />
    ),
};

interface MarkdownProps {
  content: string;
  className?: string;
}

export function Markdown({ content, className }: MarkdownProps): ReactElement {
  const classes = [styles.prose, className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
