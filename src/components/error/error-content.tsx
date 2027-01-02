"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bug,
  Check,
  Clock,
  Copy,
  LoaderCircle,
  Monitor,
  RefreshCw,
  Send,
  Wifi,
  WifiOff,
} from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { ErrorIllustration } from "./error-illustration";

interface ErrorContentProps {
  error: Error & { digest?: string };
  reset: () => void;
}

type Answer = "" | "yes" | "no" | "unsure";

interface Snapshot {
  at: string;
  url: string;
  browser: string;
  viewport: string;
  driftSeconds: number;
  memory: string;
}

const ATTEMPTS_KEY = "nm-error-attempts";
const RETRY_AT_KEY = "nm-error-retry-at";
const REPORT_EMAIL = process.env.NEXT_PUBLIC_REPORT_EMAIL?.trim() || "hello@nickmunene.dev";

function subscribeOnline(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

const readOnline = (): boolean => navigator.onLine;
const readOnlineServer = (): boolean => true;

function readStoredAttempts(): number {
  if (typeof window === "undefined") return 0;
  try {
    const value = Number(window.sessionStorage.getItem(ATTEMPTS_KEY) ?? "0");
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function storeAttempts(count: number): void {
  try {
    window.sessionStorage.setItem(ATTEMPTS_KEY, String(count));
  } catch {
    // Session storage can be blocked; the counter still works for this render tree.
  }
}

/** Compares wall-clock time with monotonic time to spot a sleep or long freeze. */
function takeSnapshot(): Snapshot | null {
  if (typeof window === "undefined") return null;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const driftMs = Date.now() - performance.timeOrigin - performance.now();
  return {
    at: new Date().toLocaleString(),
    url: window.location.href,
    browser: navigator.userAgent,
    viewport: `${window.innerWidth}×${window.innerHeight}`,
    driftSeconds: Math.max(0, Math.round(driftMs / 1000)),
    memory: typeof nav.deviceMemory === "number" ? `${nav.deviceMemory} GB (approx.)` : "Not reported",
  };
}

/** A retry that re-throws remounts this boundary; a fresh timestamp carries that fact across. */
function readFailedRetry(): { failed: boolean; snapshot: Snapshot | null } {
  if (typeof window === "undefined") return { failed: false, snapshot: null };
  try {
    const raw = window.sessionStorage.getItem(RETRY_AT_KEY);
    if (!raw) return { failed: false, snapshot: null };
    const at = Number(raw);
    if (!Number.isFinite(at) || Date.now() - at > 15000) {
      window.sessionStorage.removeItem(RETRY_AT_KEY);
      return { failed: false, snapshot: null };
    }
    return { failed: true, snapshot: takeSnapshot() };
  } catch {
    return { failed: false, snapshot: null };
  }
}

function ChoiceGroup({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: Answer;
  options: readonly { value: Answer; label: string }[];
  onChange: (value: Answer) => void;
}): ReactElement {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              name={name}
              onClick={() => onChange(option.value)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors ${
                selected
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink"
              }`}
            >
              {selected ? <Check size={13} aria-hidden /> : null}
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ErrorContent({ error, reset }: ErrorContentProps): ReactElement {
  const online = useSyncExternalStore(subscribeOnline, readOnline, readOnlineServer);
  const [initialFailure] = useState(readFailedRetry);
  const [attempts, setAttempts] = useState(readStoredAttempts);
  const [retrying, setRetrying] = useState(false);
  const [retryFailed, setRetryFailed] = useState(initialFailure.failed);
  const [reportOpen, setReportOpen] = useState(initialFailure.failed);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(initialFailure.snapshot);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");

  // Pre-send checks, so a dropped connection or a sleeping laptop isn't filed as a bug.
  const [connectionStable, setConnectionStable] = useState<Answer>("");
  const [deviceFroze, setDeviceFroze] = useState(false);
  const [everyTime, setEveryTime] = useState<Answer>("");
  const [note, setNote] = useState("");

  const timersRef = useRef<number[]>([]);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const revealReport = useCallback((): void => {
    setReportOpen(true);
    setSnapshot(takeSnapshot());
    window.setTimeout(() => {
      reportRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  }, []);

  const handleRetry = (): void => {
    if (retrying) return;
    const next = attempts + 1;
    setAttempts(next);
    storeAttempts(next);
    try {
      window.sessionStorage.setItem(RETRY_AT_KEY, String(Date.now()));
    } catch {
      // If storage is blocked, the fallback timer below still reports the failed retry.
    }
    setRetrying(true);
    setRetryFailed(false);

    // Let the spinner register before Next re-renders the segment. If the retry
    // re-throws, the boundary remounts and readFailedRetry() restores this state.
    const start = window.setTimeout(() => reset(), 360);
    const check = window.setTimeout(() => {
      try {
        window.sessionStorage.removeItem(RETRY_AT_KEY);
      } catch {
        // Ignore storage restrictions.
      }
      setRetrying(false);
      setRetryFailed(true);
      setReportOpen(true);
      setSnapshot(takeSnapshot());
    }, 2800);
    timersRef.current.push(start, check);
  };

  const frozen = snapshot ? snapshot.driftSeconds >= 5 : false;
  const connectionRisk = connectionStable === "no" || !online;
  const freezeRisk = deviceFroze || frozen;

  const reportText = [
    "Bug report — Something broke",
    "",
    "AUTOMATIC CHECKS",
    `When: ${snapshot?.at ?? "Unknown"}`,
    `Page: ${snapshot?.url ?? "Unknown"}`,
    `Connection: ${online ? "Online" : "Offline"}`,
    `Retry attempts: ${attempts}`,
    `Device responsiveness: ${
      frozen
        ? `Possible sleep or freeze (${snapshot?.driftSeconds}s clock gap)`
        : "No freeze detected"
    }`,
    `Viewport: ${snapshot?.viewport ?? "Unknown"}`,
    `Device memory: ${snapshot?.memory ?? "Unknown"}`,
    `Browser: ${snapshot?.browser ?? "Unknown"}`,
    `Error: ${error.name}: ${error.message}`,
    `Digest: ${error.digest ?? "None"}`,
    "",
    "WHAT I NOTICED",
    `Internet connection stable: ${connectionStable || "Not answered"}`,
    `Device froze or slept just before: ${deviceFroze ? "Yes" : "No"}`,
    `Happens every time: ${everyTime || "Not answered"}`,
    `Extra notes: ${note.trim() || "None"}`,
  ].join("\n");

  const mailtoHref = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(
    `Bug report: ${error.digest ? `error ${error.digest}` : "page failed to load"}`,
  )}&body=${encodeURIComponent(reportText)}`;

  const copyReport = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    const timer = window.setTimeout(() => setCopied("idle"), 2600);
    timersRef.current.push(timer);
  };

  return (
    <main className="relative min-h-svh overflow-hidden bg-paper text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[54rem] -translate-x-1/2 rounded-full bg-ember/8 blur-[120px]"
      />
      <div className="shell relative flex min-h-svh flex-col justify-center py-12 md:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <div>
            <p className="label flex items-center gap-2.5 text-ember">
              <span className="size-2 rounded-full bg-ember" aria-hidden />
              Error 500 · Something broke
            </p>
            <h1 className="display mt-5 text-[clamp(2.9rem,6.4vw,5.2rem)] text-balance">
              Something broke.{" "}
              <em className="font-normal text-ember">Let&apos;s trace it.</em>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
              This page failed to load properly. Most of the time a retry fixes it — if not, a
              quick report with a couple of checks helps me find the loose wire.
            </p>

            {!online ? (
              <p
                role="status"
                className="mt-5 inline-flex max-w-md items-start gap-2 rounded-2xl border border-ember/25 bg-ember/5 px-4 py-3 text-sm leading-relaxed text-ink"
              >
                <WifiOff size={16} aria-hidden className="mt-0.5 shrink-0 text-ember" />
                You appear to be offline right now. Reconnect first — the page may load fine once
                the network is back.
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors duration-300 hover:bg-ember disabled:cursor-wait disabled:opacity-75"
              >
                {retrying ? (
                  <LoaderCircle size={17} aria-hidden className="animate-spin" />
                ) : (
                  <RefreshCw size={16} aria-hidden />
                )}
                {retrying ? "Retrying…" : attempts > 0 ? "Try again" : "Try again"}
              </button>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-card px-6 py-3 font-medium transition-colors hover:border-ink"
              >
                Go home
              </Link>
              <button
                type="button"
                onClick={() => (reportOpen ? setReportOpen(false) : revealReport())}
                aria-expanded={reportOpen}
                aria-controls="bug-report"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-muted transition-colors hover:text-ember"
              >
                <Bug size={15} aria-hidden />
                {reportOpen ? "Hide bug report" : "Report a bug"}
              </button>
            </div>

            <AnimatePresence>
              {retryFailed ? (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } }}
                  exit={{ opacity: 0 }}
                  className="mt-5 max-w-lg rounded-2xl border border-ember/25 bg-ember/[0.06] px-4 py-3.5 text-sm leading-relaxed text-ink"
                >
                  <p className="font-semibold">That retry didn&apos;t fix it.</p>
                  <p className="mt-1 text-muted">
                    No need to keep clicking — the report below is already filled in with what the
                    page saw. Add a quick note and send it over.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <ErrorIllustration />
        </div>

        <AnimatePresence>
          {reportOpen ? (
            <motion.div
              ref={reportRef}
              id="bug-report"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } }}
              exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
              className="mt-10 max-w-4xl rounded-[2rem] border border-line bg-card p-5 shadow-[0_28px_70px_-45px_rgba(33,26,20,0.45)] sm:p-7 md:mt-14"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="label text-ember">Before you send it</p>
                  <h2 className="display mt-2 text-3xl">Help me see what happened.</h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                    A few checks are collected automatically, and a couple of questions rule out the
                    usual suspects — a dropped connection or a laptop that froze.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyReport}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-ink hover:bg-paper"
                >
                  {copied === "copied" ? (
                    <Check size={14} aria-hidden className="text-forest" />
                  ) : (
                    <Copy size={14} aria-hidden />
                  )}
                  {copied === "copied"
                    ? "Copied"
                    : copied === "failed"
                      ? "Copy failed — select below"
                      : "Copy details"}
                </button>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="rounded-2xl border border-line bg-paper/60 p-4">
                  <p className="label text-[0.62rem] text-muted">Automatic checks</p>
                  <ul className="mt-3 space-y-2.5 text-sm">
                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-muted">
                        {online ? <Wifi size={14} aria-hidden /> : <WifiOff size={14} aria-hidden />}
                        Internet
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          online ? "text-forest" : "text-ember"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`size-1.5 rounded-full ${online ? "bg-forest" : "bg-ember"}`}
                        />
                        {online ? "Online" : "Offline"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-muted">
                        <Monitor size={14} aria-hidden />
                        Device responsiveness
                      </span>
                      <span className={frozen ? "font-medium text-ember" : "font-medium text-forest"}>
                        {snapshot
                          ? frozen
                            ? `Possible freeze (${snapshot.driftSeconds}s gap)`
                            : "No freeze detected"
                          : "Checking…"}
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-muted">
                        <RefreshCw size={14} aria-hidden />
                        Retry attempts
                      </span>
                      <span className="font-mono text-xs">{attempts}</span>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-muted">
                        <Clock size={14} aria-hidden />
                        Captured
                      </span>
                      <span className="font-mono text-[0.68rem] text-muted">
                        {snapshot?.at ?? "—"}
                      </span>
                    </li>
                    <li className="flex items-start justify-between gap-3 border-t border-line pt-2.5">
                      <span className="text-muted">Error reference</span>
                      <span className="max-w-[12rem] truncate font-mono text-xs" title={error.message}>
                        {error.digest ?? "No reference"}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-5">
                  <ChoiceGroup
                    label="Was your internet connection stable?"
                    name="connection-stable"
                    value={connectionStable}
                    onChange={setConnectionStable}
                    options={[
                      { value: "yes", label: "Yes" },
                      { value: "no", label: "No" },
                      { value: "unsure", label: "Not sure" },
                    ]}
                  />
                  {connectionRisk ? (
                    <p className="rounded-xl bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                      {!online
                        ? "You're offline, so a report can't send yet. Copy the details or reconnect and try again."
                        : "An unstable connection can look like a broken page. Try reconnecting and hitting Try again first — if it keeps failing, send the report anyway."}
                    </p>
                  ) : null}

                  <div>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={deviceFroze}
                        onChange={(event) => setDeviceFroze(event.target.checked)}
                        className="mt-0.5 size-4 accent-[var(--color-ember)]"
                      />
                      <span>
                        <span className="font-medium text-ink">
                          My laptop, browser or tab froze or went to sleep just before this
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                          A freeze or sleep can cut a request off halfway.
                        </span>
                      </span>
                    </label>
                    {freezeRisk ? (
                      <p className="mt-2 rounded-xl bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                        That may explain it — a fresh reload usually clears things up. This note will
                        be included so we don&apos;t chase a ghost.
                      </p>
                    ) : null}
                  </div>

                  <ChoiceGroup
                    label="Does it happen every time you open this page?"
                    name="every-time"
                    value={everyTime}
                    onChange={setEveryTime}
                    options={[
                      { value: "yes", label: "Every time" },
                      { value: "no", label: "Only once" },
                      { value: "unsure", label: "Not sure" },
                    ]}
                  />

                  <div>
                    <label htmlFor="bug-note" className="text-sm font-medium text-ink">
                      What were you doing right before it broke?
                    </label>
                    <textarea
                      id="bug-note"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      rows={3}
                      placeholder="Optional — e.g. “clicked a project link” or “opened the page after waking my laptop”"
                      className="mt-2 w-full resize-y rounded-2xl border border-line bg-paper/60 px-3.5 py-2.5 text-sm leading-relaxed outline-none transition placeholder:text-muted/70 focus:border-ember focus-visible:ring-2 focus-visible:ring-ember/25"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-xs leading-relaxed text-muted">
                  The report includes the checks above, the error details and your browser version.
                  Nothing else is attached.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {online ? (
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ember px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink"
                    >
                      <Send size={14} aria-hidden />
                      Send bug report
                      <ArrowUpRight size={14} aria-hidden />
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-full bg-ink/20 px-5 py-2.5 text-sm font-medium text-ink/50">
                      <WifiOff size={14} aria-hidden />
                      Reconnect to send
                    </span>
                  )}
                </div>
              </div>
              {copied === "failed" ? (
                <textarea
                  readOnly
                  aria-label="Bug report details"
                  value={reportText}
                  onFocus={(event) => event.currentTarget.select()}
                  rows={8}
                  className="mt-4 w-full rounded-2xl border border-line bg-paper p-3 font-mono text-[0.68rem] leading-relaxed text-ink"
                />
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  );
}
