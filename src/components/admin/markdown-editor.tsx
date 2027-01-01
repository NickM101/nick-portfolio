"use client";

import { useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { EditorView } from "@codemirror/view";
import Markdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  Minus,
  PenLine,
  Quote,
  Sparkles,
  Table,
} from "lucide-react";
import { RequiredMark, adminLabel } from "./ui";

const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeSanitize, rehypeHighlight];

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => <h1 className="display mt-8 mb-4 text-3xl first:mt-0">{children}</h1>,
  h2: ({ children }) => <h2 className="display mt-8 mb-3 text-2xl first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="display mt-6 mb-2 text-xl first:mt-0">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-5 mb-2 font-semibold first:mt-0">{children}</h4>,
  p: ({ children }) => <p className="my-4 leading-relaxed first:mt-0 last:mb-0">{children}</p>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="my-4 list-disc space-y-1.5 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-4 list-decimal space-y-1.5 pl-6">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-2 border-ember/50 pl-4 italic text-muted">{children}</blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-xl bg-night p-4 text-sm leading-relaxed text-paper [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit">
      {children}
    </pre>
  ),
  code: ({ children, className }) => (
    <code className={`rounded bg-paper-deep px-1.5 py-0.5 text-[0.85em] ${className ?? ""}`}>{children}</code>
  ),
  hr: () => <hr className="my-6 border-line" />,
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-line px-3 py-2 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-t border-line px-3 py-2 align-top">{children}</td>,
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} className="my-4 h-auto max-w-full rounded-xl border border-line" />
  ),
};

type ViewMode = "write" | "preview" | "split";

interface ToolAction {
  label: string;
  icon: ReactNode;
  run: (selected: string) => { text: string; cursorOffset?: number };
}

const TOOLS: ToolAction[] = [
  { label: "Heading", icon: <Heading2 size={14} aria-hidden />, run: (s) => ({ text: `## ${s || "Heading"}` }) },
  { label: "Bold", icon: <Bold size={14} aria-hidden />, run: (s) => ({ text: `**${s || "bold text"}**` }) },
  { label: "Italic", icon: <Italic size={14} aria-hidden />, run: (s) => ({ text: `*${s || "italic text"}*` }) },
  { label: "Link", icon: <LinkIcon size={14} aria-hidden />, run: (s) => ({ text: `[${s || "link text"}](https://)` }) },
  { label: "Code", icon: <Code size={14} aria-hidden />, run: (s) => ({ text: s.includes("\n") ? `\`\`\`\n${s}\n\`\`\`` : `\`${s || "code"}\`` }) },
  { label: "Quote", icon: <Quote size={14} aria-hidden />, run: (s) => ({ text: `> ${s || "quote"}` }) },
  { label: "List", icon: <List size={14} aria-hidden />, run: (s) => ({ text: `- ${s || "list item"}` }) },
  {
    label: "Table",
    icon: <Table size={14} aria-hidden />,
    run: () => ({ text: "| Column | Column |\n| --- | --- |\n| Value | Value |" }),
  },
  { label: "Divider", icon: <Minus size={14} aria-hidden />, run: () => ({ text: "\n---\n" }) },
];

export interface MarkdownEditorProps {
  name: string;
  label: string;
  /** Controlled Markdown value. When omitted the editor manages its own state. */
  value?: string;
  defaultValue?: string;
  hint?: string;
  rows?: number;
  required?: boolean;
  minLength?: number;
  onChange?: (value: string) => void;
  /** Custom live preview, e.g. the public article rendering. */
  renderPreview?: (value: string) => ReactNode;
  /** Optional AI writing actions; receives the selected Markdown and returns new Markdown. */
  runAiAction?: (mode: "continue" | "rewrite" | "shorten", selected: string) => Promise<string | null>;
}

export function MarkdownEditor({
  name,
  label,
  value,
  defaultValue,
  hint,
  rows = 18,
  required = false,
  minLength,
  onChange,
  renderPreview,
  runAiAction,
}: MarkdownEditorProps): ReactElement {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const current = value !== undefined ? value : internalValue;
  const [mode, setMode] = useState<ViewMode>("write");
  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const editorRef = useRef<ReactCodeMirrorRef>(null);
  const id = useId();
  const textareaId = `${id}-${name}`;
  const previewId = `${id}-${name}-preview`;

  const update = (next: string): void => {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const applyTool = (tool: ToolAction): void => {
    const view = editorRef.current?.view;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    const { text } = tool.run(selected);
    view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
    view.focus();
  };

  const applyAi = async (action: "continue" | "rewrite" | "shorten"): Promise<void> => {
    if (!runAiAction) return;
    const view = editorRef.current?.view;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    if (action !== "continue" && !selected.trim()) {
      setAiError("Select some text first to rewrite or shorten it.");
      return;
    }
    setAiError(null);
    setAiBusy(action);
    try {
      const result = await runAiAction(action, selected);
      if (!result) return;
      const latest = editorRef.current?.view ?? view;
      if (action === "continue") {
        const insertAt = latest.state.selection.main.to;
        const prefix = latest.state.sliceDoc(Math.max(0, insertAt - 2), insertAt) === "\n\n" ? "" : "\n\n";
        const text = `${prefix}${result}`;
        latest.dispatch({ changes: { from: insertAt, insert: text }, selection: { anchor: insertAt + text.length } });
      } else {
        const range = latest.state.selection.main;
        latest.dispatch({
          changes: { from: range.from, to: range.to, insert: result },
          selection: { anchor: range.from + result.length },
        });
      }
      latest.focus();
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "The assistant could not edit that text.");
    } finally {
      setAiBusy(null);
    }
  };

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
      active ? "bg-ink text-paper" : "text-muted hover:text-ink"
    }`;

  const words = current.trim() ? current.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));

  const editor = (
    <div className="overflow-hidden rounded-xl border border-line bg-paper">
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-card px-2 py-1">
        {TOOLS.map((tool) => (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            onClick={() => applyTool(tool)}
            className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
          >
            {tool.icon}
          </button>
        ))}
        {runAiAction ? (
          <span className="ml-1 inline-flex items-center gap-0.5 border-l border-line pl-1.5">
            {(
              [
                ["continue", "AI continue"],
                ["rewrite", "AI improve"],
                ["shorten", "AI shorten"],
              ] as const
            ).map(([action, label]) => (
              <button
                key={action}
                type="button"
                title={label}
                disabled={aiBusy !== null}
                onClick={() => void applyAi(action)}
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[0.68rem] font-medium text-ember transition hover:bg-ember/10 disabled:opacity-50"
              >
                {aiBusy === action ? (
                  <span aria-hidden className="size-3 animate-spin rounded-full border border-current border-t-transparent" />
                ) : (
                  <Sparkles size={11} aria-hidden />
                )}
                {label}
              </button>
            ))}
          </span>
        ) : null}
        <span className="ml-auto pr-1 text-[0.7rem] text-muted">
          {words} words · {minutes} min read
        </span>
      </div>
      {aiError ? (
        <p role="alert" className="border-b border-line bg-ember/5 px-3 py-1.5 text-xs text-ember">
          {aiError}
        </p>
      ) : null}
      <CodeMirror
        ref={editorRef}
        id={textareaId}
        value={current}
        onChange={update}
        height={`${Math.max(rows, 8) * 1.2}rem`}
        theme="light"
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          autocompletion: false,
          bracketMatching: true,
          closeBrackets: true,
          searchKeymap: true,
          history: true,
        }}
        extensions={[
          markdown({ base: markdownLanguage, codeLanguages: languages }),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            "aria-label": label,
            "aria-required": required ? "true" : "false",
            spellcheck: "true",
          }),
          EditorView.theme({
            "&": { backgroundColor: "var(--color-paper)", fontSize: "0.85rem" },
            ".cm-content": { fontFamily: "var(--font-mono)", padding: "0.75rem 0" },
            ".cm-gutters": { backgroundColor: "var(--color-paper)", borderRight: "1px solid var(--color-line)", color: "var(--color-muted)" },
            ".cm-activeLine": { backgroundColor: "rgb(168 58 20 / 0.05)" },
            "&.cm-focused": { outline: "none" },
          }),
        ]}
        className="text-ink"
      />
    </div>
  );

  const preview = (
    <div
      id={previewId}
      role="tabpanel"
      aria-label={`${label} preview`}
      className="min-h-48 overflow-auto rounded-xl border border-line bg-paper text-sm text-ink"
      style={{ maxHeight: `${Math.max(rows, 8) * 1.2 + 2.5}rem` }}
    >
      {current.trim() ? (
        renderPreview ? (
          renderPreview(current)
        ) : (
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <Markdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={MARKDOWN_COMPONENTS}>
              {current}
            </Markdown>
          </div>
        )
      ) : (
        <p className="p-5 text-sm text-muted">Nothing to preview yet. Write some Markdown in the Write tab.</p>
      )}
    </div>
  );

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className={`${adminLabel} mb-0`}>
          {label}
          {required ? <RequiredMark /> : null}
        </label>
        <div role="tablist" aria-label={`${label} editor mode`} className="inline-flex gap-1 rounded-full border border-line bg-paper p-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "write"}
            onClick={() => setMode("write")}
            className={tabClass(mode === "write")}
          >
            <PenLine size={13} aria-hidden /> Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "preview"}
            aria-controls={previewId}
            onClick={() => setMode("preview")}
            className={tabClass(mode === "preview")}
          >
            <Eye size={13} aria-hidden /> Preview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "split"}
            aria-controls={previewId}
            onClick={() => setMode("split")}
            className={tabClass(mode === "split")}
          >
            <Columns2 size={13} aria-hidden /> Split
          </button>
        </div>
      </div>

      {mode === "write" ? editor : null}
      {mode === "preview" ? preview : null}
      {mode === "split" ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {editor}
          {preview}
        </div>
      ) : null}

      {/* Submitted value and native validation target. */}
      <textarea
        name={name}
        value={current}
        onChange={(event) => update(event.target.value)}
        required={required}
        minLength={minLength}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        readOnly={false}
      />

      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
