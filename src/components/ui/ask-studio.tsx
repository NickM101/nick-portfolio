"use client";

import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Globe, Plus, Sparkles, Square, X } from "lucide-react";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const SUGGESTIONS = [
  {
    label: "How do you write about systems?",
    prompt: "How do you write about systems?",
  },
  {
    label: "What are you building lately?",
    prompt: "What are you building lately?",
  },
  {
    label: "Where do applied AI and hardware meet?",
    prompt: "Where do applied AI and hardware meet?",
  },
  {
    label: "How would we work together?",
    prompt: "How would we work together?",
  },
] as const;

/** Eight-ray studio mark used in place of a generic assistant avatar. */
function Mark({ className = "size-5" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none">
      <path
        d="M12 2.2v19.6M2.2 12h19.6M5.1 5.1l13.8 13.8M18.9 5.1 5.1 18.9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function replyFor(prompt: string, email: string): string {
  const text = prompt.toLowerCase();

  if (/(writ|essay|note|article|blog|read)/.test(text)) {
    return `Most pieces start as a build log rather than an outline. I keep the messy decisions — the failed approach, the constraint that actually mattered — and only then look for the idea underneath.

The writing section collects those notes: operability, applied AI and the unglamorous parts of hardware bring-up. If a topic keeps coming back in client work, it usually becomes an essay.`;
  }

  if (/(ai|prompt|llm|model|agent|eval)/.test(text)) {
    return `Applied AI is mostly product design with a probabilistic engine underneath. The interesting work is boundaries: what the model may answer, what it must cite, and what it should refuse.

I like systems where the interface keeps sources one click away, prompts are versioned like code, and an evaluation set grows from real questions and real failures.`;
  }

  if (/(hire|contact|email|talk|consult|work together|available|project)/.test(text)) {
    return `The simplest next step is email: ${email}. Tell me what you're making, where it's stuck, and roughly when it needs to ship.

I'm usually most useful on software products, applied AI features, and connected or embedded systems — especially where those three overlap.`;
  }

  if (/(work|project|build|software|embedded|hardware|system|lately|now)/.test(text)) {
    return `Lately it's a mix of software products, applied AI and connected hardware. The thread through all of it is making complicated systems feel calm and legible to the people using them.

Recent projects range from internal tools and operations platforms to devices that need to behave sensibly when the network drops. The work section has the longer stories.`;
  }

  return `Good question. I build software, applied AI and connected systems, and I write about what actually happens when those things meet the real world.

Try asking about the writing, a recent project, or how an engagement usually works — or skim the notes in the Writing section for the long version.`;
}

function fromClip(origin: DOMRect | null): string {
  if (typeof window === "undefined") return "inset(85% 20% 10% 20% round 999px)";
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!origin) return `inset(${Math.round(vh * 0.82)}px 20vw 4rem 20vw round 999px)`;
  const top = Math.max(0, origin.top);
  const right = Math.max(0, vw - origin.right);
  const bottom = Math.max(0, vh - origin.bottom);
  const left = Math.max(0, origin.left);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 999px)`;
}

interface SendTooltipProps {
  hint: string;
  tone?: "paper" | "night";
  children: ReactElement;
}

/** Small dialog card that floats above the submit button on hover or keyboard focus. */
function SendTooltip({ hint, tone = "paper", children }: SendTooltipProps): ReactElement {
  const id = useId();
  const dark = tone === "night";
  return (
    <span className="group/btn relative inline-flex">
      {cloneElement(children, { "aria-describedby": id } as Record<string, unknown>)}
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute right-0 bottom-[calc(100%+0.75rem)] z-20 w-56 translate-y-2 scale-[0.97] rounded-2xl border p-3.5 text-left opacity-0 shadow-[0_22px_60px_-12px_rgba(0,0,0,0.7)] transition-all duration-300 ease-out-expo group-hover/btn:translate-y-0 group-hover/btn:scale-100 group-hover/btn:opacity-100 group-focus-within/btn:translate-y-0 group-focus-within/btn:scale-100 group-focus-within/btn:opacity-100 ${
          dark ? "border-paper/15 bg-night text-paper" : "border-ink/10 bg-paper text-ink"
        }`}
      >
        <span className={`label block text-[0.6rem] ${dark ? "text-ember-soft" : "text-ember"}`}>
          Margin notes
        </span>
        <span className="mt-1 block text-sm leading-snug font-semibold tracking-tight">
          Ask about the writing
        </span>
        <span className={`mt-1 block text-xs leading-relaxed ${dark ? "text-paper/60" : "text-muted"}`}>
          {hint}
        </span>
        <span
          aria-hidden
          className={`absolute -bottom-1.5 right-5 size-3 rotate-45 border-r border-b ${
            dark ? "border-paper/15 bg-night" : "border-ink/10 bg-paper"
          }`}
        />
      </span>
    </span>
  );
}

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  streaming: boolean;
  placeholder: string;
  autoFocus?: boolean;
  className?: string;
}

function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  streaming,
  placeholder,
  autoFocus = false,
  className = "",
}: ChatComposerProps): ReactElement {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0;

  const resize = useCallback((): void => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => {
    if (autoFocus) {
      const timer = window.setTimeout(() => textareaRef.current?.focus(), 420);
      return () => window.clearTimeout(timer);
    }
  }, [autoFocus]);

  useEffect(() => {
    resize();
  }, [value, resize]);

  const submit = (): void => {
    if (streaming) return;
    if (!canSend) return;
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div
      className={`rounded-[1.75rem] border border-paper/15 bg-[#141210] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)] transition-colors duration-300 focus-within:border-paper/35 ${className}`}
    >
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 p-2 pl-3"
      >
        <button
          type="button"
          aria-label="Attach a file (demo)"
          className="mb-0.5 grid size-10 shrink-0 place-items-center rounded-full text-paper/50 transition-colors hover:bg-paper/10 hover:text-paper"
        >
          <Plus size={19} aria-hidden />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message Margin Notes"
          className="max-h-52 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-base leading-relaxed text-paper outline-none placeholder:text-paper/35 sm:text-[1.0625rem]"
        />

        <div className="mb-0.5 flex shrink-0 items-center gap-1.5">
          {streaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="grid size-10 place-items-center rounded-full bg-paper/15 text-paper transition-colors hover:bg-paper/25"
            >
              <Square size={14} aria-hidden fill="currentColor" />
            </button>
          ) : (
            <SendTooltip tone="night" hint="Send this message. The conversation stays right here.">
              <button
                type="submit"
                aria-label="Send message"
                disabled={!canSend}
                className={`grid size-10 place-items-center rounded-full transition-all duration-300 ${
                  canSend
                    ? "bg-paper text-night hover:scale-105 hover:bg-ember-soft active:scale-95"
                    : "cursor-default bg-paper/15 text-paper/40"
                }`}
              >
                <ArrowUp size={19} strokeWidth={2.2} aria-hidden />
              </button>
            </SendTooltip>
          )}
        </div>
      </form>

      <div className="flex items-center gap-1.5 px-3 pb-2.5">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-paper/10 px-2.5 text-xs text-paper/45">
          <Globe size={12} aria-hidden /> Auto
        </span>
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-paper/10 px-2.5 text-xs text-paper/45">
          <Sparkles size={12} aria-hidden /> Think
        </span>
        <span className="ml-auto hidden text-[0.68rem] text-paper/30 sm:block">
          Enter to send · Shift + Enter for a new line
        </span>
      </div>
    </div>
  );
}

interface MarginChatProps {
  firstName: string;
  email: string;
  open: boolean;
  origin: DOMRect | null;
  messages: readonly ChatMessage[];
  streaming: boolean;
  onClose: () => void;
  onSend: (prompt: string) => void;
  onStop: () => void;
  onNewChat: () => void;
  onExited: () => void;
}

function MarginChat({
  firstName,
  email,
  open,
  origin,
  messages,
  streaming,
  onClose,
  onSend,
  onStop,
  onNewChat,
  onExited,
}: MarginChatProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");

  // Open the native modal before paint so the clip-path animation starts from the
  // pill on the very first frame instead of flashing open.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
  }, [open]);

  // Keep the newest message in view while the reply streams in.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  const submitDraft = (): void => {
    const prompt = draft.trim();
    if (!prompt || streaming) return;
    onSend(prompt);
    setDraft("");
  };

  const collapsed = fromClip(origin);
  const hasMessages = messages.length > 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="studio-chat-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Clicking the transparent area outside the full-screen surface closes it.
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 text-paper"
    >
      <AnimatePresence
        onExitComplete={() => {
          dialogRef.current?.close();
          onExited();
        }}
      >
        {open ? (
          <motion.div
            key="studio-chat"
            initial={{ clipPath: collapsed }}
            animate={{ clipPath: "inset(0px 0px 0px 0px round 0px)" }}
            exit={{ clipPath: collapsed }}
            transition={{ duration: 0.78, ease: EASE_IN_OUT }}
            className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#090807] text-paper will-change-[clip-path]"
          >
            {/* Soft atmosphere: warm wash and faint star dust, Grok-dark but in the site palette. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-52 left-1/2 h-[34rem] w-[58rem] -translate-x-1/2 rounded-full bg-ember/12 blur-[130px]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(rgba(243,235,221,0.7)_0.6px,transparent_0.6px)] [background-size:38px_38px]"
            />

            <header className="relative z-10 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full border border-paper/15 bg-paper/[0.04] text-paper">
                  <Mark className="size-4" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold tracking-tight">Margin Notes</span>
                  <span className="label text-[0.55rem] text-paper/40">with {firstName}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {hasMessages ? (
                  <button
                    type="button"
                    onClick={() => {
                      onNewChat();
                      setDraft("");
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-paper/15 px-3.5 text-sm text-paper/75 transition-colors hover:border-paper/40 hover:bg-paper/[0.06] hover:text-paper"
                  >
                    <Plus size={14} aria-hidden /> New chat
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chat"
                  className="grid size-9 place-items-center rounded-full border border-paper/15 text-paper/70 transition-colors hover:border-paper/40 hover:bg-paper/[0.06] hover:text-paper"
                >
                  <X size={17} aria-hidden />
                </button>
              </div>
            </header>

            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <AnimatePresence mode="wait" initial={false}>
                {!hasMessages ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.45, delay: 0.35, ease: EASE_OUT } }}
                    exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
                    className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-10 sm:px-6"
                  >
                    <div className="w-full max-w-3xl text-center">
                      <span className="mx-auto grid size-14 place-items-center rounded-full border border-paper/15 bg-paper/[0.04] text-ember-soft">
                        <Mark className="size-6" />
                      </span>
                      <h1
                        id="studio-chat-title"
                        className="mt-7 text-[clamp(2.1rem,5vw,3.9rem)] leading-[1.02] font-medium tracking-[-0.045em] text-balance text-paper"
                      >
                        What do you want to{" "}
                        <em className="font-display font-normal italic text-ember-soft">know?</em>
                      </h1>
                      <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-paper/50 sm:text-lg">
                        Ask about the notes, the work or how {firstName} builds things. A small demo
                        voice in the same spirit as the writing.
                      </p>

                      <div className="mx-auto mt-9 max-w-2xl text-left">
                        <ChatComposer
                          value={draft}
                          onChange={setDraft}
                          onSubmit={submitDraft}
                          onStop={onStop}
                          streaming={streaming}
                          autoFocus
                          placeholder="Ask about the writing, the work or how I build…"
                        />
                      </div>

                      <div className="mx-auto mt-5 grid max-w-2xl gap-2 sm:grid-cols-2">
                        {SUGGESTIONS.map((suggestion, index) => (
                          <motion.button
                            key={suggestion.label}
                            type="button"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.5, delay: 0.55 + index * 0.06, ease: EASE_OUT },
                            }}
                            onClick={() => onSend(suggestion.prompt)}
                            className="group flex items-center justify-between gap-3 rounded-2xl border border-paper/10 bg-paper/[0.025] px-4 py-3.5 text-left text-sm text-paper/70 transition-all duration-300 hover:border-paper/25 hover:bg-paper/[0.06] hover:text-paper"
                          >
                            <span>{suggestion.label}</span>
                            <ArrowUp
                              size={14}
                              aria-hidden
                              className="shrink-0 rotate-45 text-paper/30 transition-all duration-300 group-hover:rotate-0 group-hover:text-ember-soft"
                            />
                          </motion.button>
                        ))}
                      </div>

                      <p className="mt-6 text-xs text-paper/30">
                        Just a demo — no live model is connected. Email works better for real questions.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="conversation"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.3, ease: EASE_OUT } }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-0 flex-1 flex-col"
                  >
                    <div
                      ref={scrollRef}
                      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6"
                    >
                      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-8 sm:py-10">
                        {messages.map((message) =>
                          message.role === "user" ? (
                            <div key={message.id} className="flex justify-end">
                              <p className="max-w-[85%] rounded-[1.5rem] rounded-br-md bg-paper/10 px-5 py-3.5 text-base leading-relaxed whitespace-pre-wrap text-paper sm:max-w-[75%] sm:text-[1.0625rem]">
                                {message.content}
                              </p>
                            </div>
                          ) : (
                            <div key={message.id} className="flex gap-3.5 sm:gap-4">
                              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-paper/15 bg-paper/[0.04] text-ember-soft">
                                <Mark className="size-4" />
                              </span>
                              <div className="min-w-0 flex-1 pt-0.5">
                                <p className="mb-2 text-xs font-medium tracking-wide text-paper/40">
                                  Margin Notes
                                </p>
                                {message.content ? (
                                  <p className="text-base leading-[1.75] whitespace-pre-wrap text-paper/90 sm:text-[1.0625rem]">
                                    {message.content}
                                    {message.streaming ? (
                                      <span
                                        aria-hidden
                                        className="ml-0.5 inline-block h-[1.05em] w-2 translate-y-[0.15em] animate-pulse rounded-[1px] bg-ember-soft"
                                      />
                                    ) : null}
                                  </p>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 pt-1" aria-label="Thinking">
                                    {[0, 1, 2].map((dot) => (
                                      <span
                                        key={dot}
                                        aria-hidden
                                        className="size-1.5 animate-pulse rounded-full bg-paper/50"
                                        style={{ animationDelay: `${dot * 160}ms` } as CSSProperties}
                                      />
                                    ))}
                                  </span>
                                )}
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 px-4 pb-4 sm:px-6 sm:pb-6">
                      <div className="mx-auto w-full max-w-3xl">
                        <ChatComposer
                          value={draft}
                          onChange={setDraft}
                          onSubmit={submitDraft}
                          onStop={onStop}
                          streaming={streaming}
                          placeholder="Ask a follow-up…"
                        />
                        <p className="mt-2.5 text-center text-xs text-paper/30">
                          Demo answers are canned. For anything real, email {email}.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </dialog>
  );
}

interface AskStudioProps {
  firstName: string;
  email: string;
}

/**
 * Compact writing-assistant trigger for the footer's Writing card. The tiny
 * rounded pill grows into a full-screen Grok-style chat via a native modal
 * dialog whose clip-path starts at the pill's exact bounding box.
 */
export function AskStudio({ firstName, email }: AskStudioProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);

  const stopTimer = useCallback((): void => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => stopTimer, [stopTimer]);

  const stopStreaming = useCallback((): void => {
    stopTimer();
    setStreaming(false);
    setMessages((current) =>
      current.map((message) => (message.streaming ? { ...message, streaming: false } : message)),
    );
  }, [stopTimer]);

  const send = useCallback(
    (raw: string): void => {
      const prompt = raw.trim();
      if (!prompt) return;
      stopTimer();

      const stamp = Date.now().toString(36);
      const userMessage: ChatMessage = { id: `u-${stamp}`, role: "user", content: prompt };
      const reply = replyFor(prompt, email);
      const tokens = reply.match(/\S+\s*/g) ?? [reply];
      const assistantId = `a-${stamp}`;

      setStreaming(true);
      setMessages((current) => [
        ...current.map((message) => (message.streaming ? { ...message, streaming: false } : message)),
        userMessage,
        { id: assistantId, role: "assistant", content: "", streaming: true },
      ]);

      let index = 0;
      timerRef.current = setInterval(() => {
        // Emit 1–2 words per tick so the reply reads like a fast stream.
        const chunk = tokens.slice(index, index + (index % 3 === 0 ? 2 : 1)).join("");
        index += index % 3 === 0 ? 2 : 1;
        if (!chunk) return;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId ? { ...message, content: message.content + chunk } : message,
          ),
        );
        if (index >= tokens.length) {
          stopTimer();
          setStreaming(false);
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId ? { ...message, streaming: false } : message,
            ),
          );
        }
      }, 32);
    },
    [email, stopTimer],
  );

  const openChat = useCallback((prompt?: string): void => {
    const rect = triggerRef.current?.getBoundingClientRect() ?? null;
    setOrigin(rect);
    if (prompt) send(prompt);
    setOpen(true);
  }, [send]);

  const closeChat = useCallback((): void => setOpen(false), []);

  const handleExited = useCallback((): void => {
    // The trigger is a read-only input, so return focus there on close.
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const newChat = useCallback((): void => {
    stopTimer();
    setStreaming(false);
    setMessages([]);
  }, [stopTimer]);

  return (
    <>
      <form
        ref={triggerRef}
        onSubmit={(event) => {
          event.preventDefault();
          openChat();
        }}
        className="relative mt-3.5"
      >
        <input
          ref={inputRef}
          readOnly
          type="text"
          value=""
          aria-label="Ask about the writing"
          aria-haspopup="dialog"
          placeholder="Ask about the notes…"
          onClick={() => openChat()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openChat();
            }
          }}
          className="h-11 w-full cursor-pointer rounded-full border border-ink/15 bg-card pr-12 pl-4 text-sm text-ink outline-none transition-all duration-300 hover:border-ink/35 focus-visible:border-ember focus-visible:ring-2 focus-visible:ring-ember/25"
        />
        <span className="absolute top-1/2 right-1 -translate-y-1/2">
          <SendTooltip tone="night" hint="Ask about the notes, work or process.">
            <button
              type="submit"
              aria-label="Open the writing assistant"
              className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-all duration-300 hover:scale-105 hover:bg-ember active:scale-95"
            >
              <ArrowUp size={16} strokeWidth={2.2} aria-hidden />
            </button>
          </SendTooltip>
        </span>
      </form>

      <MarginChat
        firstName={firstName}
        email={email}
        open={open}
        origin={origin}
        messages={messages}
        streaming={streaming}
        onClose={closeChat}
        onSend={send}
        onStop={stopStreaming}
        onNewChat={newChat}
        onExited={handleExited}
      />
    </>
  );
}
