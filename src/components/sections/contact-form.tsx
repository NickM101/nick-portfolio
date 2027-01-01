"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Compass,
  LoaderCircle,
  Mic,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { submitContactAction } from "@/app/(site)/contact/actions";
import { initialActionState, type ActionState } from "@/lib/forms";
import { EASE_OUT } from "@/lib/motion";

const LAST_STEP = 5;
const TOTAL_STEPS = LAST_STEP + 1;

const PROGRESS_LABELS = ["About you", "Reply to", "Phone", "The reason", "The note", "Final check"] as const;

const FIELD_ORDER = ["name", "email", "phone", "subject", "message"] as const;
const FIELD_STEP: Record<(typeof FIELD_ORDER)[number], number> = {
  name: 0,
  email: 1,
  phone: 2,
  subject: 3,
  message: 4,
};

interface TopicOption {
  id: string;
  label: string;
  description: string;
  subject: string;
  placeholder: string;
  icon: typeof Briefcase;
}

const TOPICS: readonly TopicOption[] = [
  {
    id: "project",
    label: "A software project",
    description: "A product, platform or internal tool to build",
    subject: "Software project enquiry",
    placeholder: "What are you building, who is it for, and where are you starting from?",
    icon: Code2,
  },
  {
    id: "ai",
    label: "Applied AI / automation",
    description: "Assistants, retrieval, evaluation or automated workflows",
    subject: "Applied AI enquiry",
    placeholder: "What should the system do, and how will you know it works?",
    icon: Sparkles,
  },
  {
    id: "consulting",
    label: "Technical consulting",
    description: "Architecture, review or a second opinion",
    subject: "Consulting enquiry",
    placeholder: "What’s the decision or system you want help thinking through?",
    icon: Compass,
  },
  {
    id: "speaking",
    label: "Speaking or collaboration",
    description: "A talk, workshop or an idea worth building together",
    subject: "Speaking or collaboration",
    placeholder: "What’s the event or idea, and what kind of contribution do you have in mind?",
    icon: Mic,
  },
  {
    id: "role",
    label: "An employment opportunity",
    description: "Full-time, contract or advisory role",
    subject: "Role opportunity",
    placeholder: "Which role is it, and what caught your eye?",
    icon: Briefcase,
  },
  {
    id: "hello",
    label: "Something else",
    description: "No perfect category needed",
    subject: "Hello",
    placeholder: "Tell me what you’ve been working on and what you have in mind.",
    icon: MessageCircle,
  },
];

const inputClass =
  "mt-6 w-full rounded-2xl border border-paper/15 bg-paper/[0.06] px-4 py-3.5 text-base text-paper outline-none transition placeholder:text-paper/50 focus:border-ember-soft focus-visible:ring-2 focus-visible:ring-ember-soft/50";
const primaryButton =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ember px-6 py-3 font-medium text-paper transition-colors duration-300 hover:bg-paper hover:text-ink disabled:cursor-wait disabled:opacity-70";
const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-paper/20 px-5 py-2.5 text-sm font-medium text-paper/80 transition-colors hover:border-paper/60 hover:text-paper";
const questionTitle = "display mt-4 block text-balance text-[clamp(1.9rem,3.6vw,2.8rem)]";

/** Filled from the visitor's clock inside a submit handler so skewed clocks never discard a real message. */
function stampElapsed(elapsedInput: HTMLInputElement | null, renderedAtInput: HTMLInputElement | null): void {
  const started = Number(renderedAtInput?.value ?? 0);
  if (elapsedInput && started > 0) {
    elapsedInput.value = String(Date.now() - started);
  }
}

function ContactFormFields({ onReset }: { onReset: () => void }): ReactElement {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitContactAction,
    initialActionState,
  );
  const reduceMotion = useReducedMotion();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topicId, setTopicId] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const renderedAtRef = useRef<HTMLInputElement>(null);
  const elapsedRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const firstTopicRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const shouldFocusRef = useRef(false);

  const selectedTopic = TOPICS.find((topic) => topic.id === topicId) ?? null;
  const serverFieldErrors = state.fieldErrors ?? {};
  const hasServerFieldErrors = Object.keys(serverFieldErrors).length > 0;

  // Stamp the render time after mount so the server can tell instant bot posts from real ones.
  useEffect(() => {
    if (renderedAtRef.current) renderedAtRef.current.value = String(Date.now());
  }, []);

  // Move focus to the active question when the visitor advances or edits an answer.
  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    const target =
      step === 0
        ? nameRef.current
        : step === 1
          ? emailRef.current
          : step === 2
            ? phoneRef.current
            : step === 3
              ? firstTopicRef.current
              : step === 4
                ? messageRef.current
                : summaryRef.current;
    target?.focus({ preventScroll: true });
  }, [step]);

  // If the server rejects a field, jump back to the question that owns it.
  useEffect(() => {
    if (state.success) return;
    const errors = state.fieldErrors ?? {};
    const key = FIELD_ORDER.find((field) => errors[field]);
    if (!key) return;
    const frame = requestAnimationFrame(() => {
      setStep(FIELD_STEP[key]);
      setFieldError(errors[key] ?? null);
      shouldFocusRef.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [state]);

  const validateStep = (index: number): string | null => {
    if (index === 0) {
      const value = name.trim();
      if (value.length < 2) return "Please enter your name.";
      if (value.length > 120) return "Keep your name under 120 characters.";
      return null;
    }
    if (index === 1) {
      const value = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
      if (value.length > 200) return "Keep your email under 200 characters.";
      return null;
    }
    if (index === 2) {
      const value = phone.trim();
      if (!value) return null;
      if (value.length > 40) return "Keep your phone number under 40 characters.";
      if (!/^[+\d][\d\s().-]*$/.test(value) || value.replace(/\D/g, "").length < 5) {
        return "Enter a valid phone number.";
      }
      return null;
    }
    if (index === 3) {
      return selectedTopic ? null : "Pick whichever is closest.";
    }
    const value = message.trim();
    if (value.length < 20) return "Please write at least 20 characters.";
    if (value.length > 5000) return "Keep your message under 5,000 characters.";
    return null;
  };

  const goTo = (next: number): void => {
    setFieldError(null);
    setStep(next);
    shouldFocusRef.current = true;
  };

  const advance = (): void => {
    const error = validateStep(step);
    if (error) {
      setFieldError(error);
      return;
    }
    goTo(step + 1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    if (step < LAST_STEP) {
      event.preventDefault();
      advance();
      return;
    }
    for (let index = 0; index < LAST_STEP; index += 1) {
      const error = validateStep(index);
      if (error) {
        event.preventDefault();
        setStep(index);
        setFieldError(error);
        shouldFocusRef.current = true;
        return;
      }
    }
    // Measure time-on-form with the visitor's clock so skewed clocks never discard a real message.
    stampElapsed(elapsedRef.current, renderedAtRef.current);
  };

  if (state.success) {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-start gap-6 py-2">
        <span className="grid size-14 place-items-center rounded-full bg-forest-soft text-night">
          <Check size={26} aria-hidden />
        </span>
        <div>
          <p className="display text-[clamp(2.25rem,4vw,3.5rem)] text-paper">Message received.</p>
          <p className="mt-3 max-w-md text-base leading-relaxed text-paper/70">{state.success}</p>
        </div>
        <dl className="grid w-full gap-4 rounded-2xl border border-paper/10 bg-paper/[0.03] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="label text-paper/70">From</dt>
            <dd className="mt-1 break-words text-paper/85">{name.trim()}</dd>
          </div>
          <div>
            <dt className="label text-paper/70">Reply to</dt>
            <dd className="mt-1 break-all text-paper/85">{email.trim()}</dd>
          </div>
          {phone.trim() ? (
            <div className="sm:col-span-2">
              <dt className="label text-paper/70">Phone</dt>
              <dd className="mt-1 text-paper/85">{phone.trim()}</dd>
            </div>
          ) : null}
          {selectedTopic ? (
            <div className="sm:col-span-2">
              <dt className="label text-paper/70">About</dt>
              <dd className="mt-1 text-paper/85">{selectedTopic.subject}</dd>
            </div>
          ) : null}
        </dl>
        <button type="button" onClick={onReset} className={secondaryButton}>
          Send another message
        </button>
      </div>
    );
  }

  const remaining = Math.max(0, 20 - message.trim().length);

  let stepContent: ReactElement;
  if (step === 0) {
    stepContent = (
      <div>
        <p className="label text-ember-soft">01 · {PROGRESS_LABELS[0]}</p>
        <label htmlFor="contact-name" className={questionTitle}>
          First — who am I talking to?
        </label>
        <p className="mt-3 max-w-md leading-relaxed text-paper/65">
          Just your name is enough. No account, no long form.
        </p>
        <input
          ref={nameRef}
          id="contact-name"
          name="name"
          type="text"
          required
          maxLength={120}
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (fieldError) setFieldError(null);
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? "contact-field-error" : undefined}
          className={inputClass}
        />
        {fieldError ? (
          <p id="contact-field-error" role="alert" className="mt-2 text-sm text-ember-soft">
            {fieldError}
          </p>
        ) : null}
      </div>
    );
  } else if (step === 1) {
    stepContent = (
      <div>
        <p className="label text-ember-soft">02 · {PROGRESS_LABELS[1]}</p>
        <label htmlFor="contact-email" className={questionTitle}>
          Where should I reply?
        </label>
        <p className="mt-3 max-w-md leading-relaxed text-paper/65">
          Your email is only used to answer this message. No lists, no forwarding.
        </p>
        <input
          ref={emailRef}
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldError) setFieldError(null);
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? "contact-field-error" : undefined}
          className={inputClass}
        />
        {fieldError ? (
          <p id="contact-field-error" role="alert" className="mt-2 text-sm text-ember-soft">
            {fieldError}
          </p>
        ) : null}
      </div>
    );
  } else if (step === 2) {
    stepContent = (
      <div>
        <p className="label text-ember-soft">03 · {PROGRESS_LABELS[2]}</p>
        <label htmlFor="contact-phone" className={questionTitle}>
          A number to reach you on?
        </label>
        <p className="mt-3 max-w-md leading-relaxed text-paper/65">
          Optional — only if you’d rather talk it through. I’ll use email unless you ask otherwise.
        </p>
        <input
          ref={phoneRef}
          id="contact-phone"
          name="phone"
          type="tel"
          maxLength={40}
          autoComplete="tel"
          inputMode="tel"
          placeholder="+254 700 000 000"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            if (fieldError) setFieldError(null);
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? "contact-field-error" : undefined}
          className={inputClass}
        />
        {fieldError ? (
          <p id="contact-field-error" role="alert" className="mt-2 text-sm text-ember-soft">
            {fieldError}
          </p>
        ) : null}
      </div>
    );
  } else if (step === 3) {
    stepContent = (
      <fieldset aria-describedby={fieldError ? "contact-field-error" : undefined}>
        <legend className="block w-full">
          <span className="label block text-ember-soft">04 · {PROGRESS_LABELS[3]}</span>
          <span className={`${questionTitle} block`}>What’s this about?</span>
          <span className="mt-3 block max-w-md leading-relaxed text-paper/65">
            Pick whichever is closest — it helps me reply with the right context.
          </span>
        </legend>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {TOPICS.map((topic, index) => {
            const Icon = topic.icon;
            const checked = topicId === topic.id;
            return (
              <label
                key={topic.id}
                className={`relative flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember-soft ${
                  checked
                    ? "border-ember-soft bg-ember/20"
                    : "border-paper/12 bg-paper/[0.04] hover:border-paper/35"
                }`}
              >
                <input
                  ref={index === 0 ? firstTopicRef : undefined}
                  type="radio"
                  name="topic-choice"
                  value={topic.id}
                  checked={checked}
                  onChange={() => {
                    setTopicId(topic.id);
                    setFieldError(null);
                  }}
                  className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
                />
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 font-medium">
                    <Icon size={17} aria-hidden className="shrink-0 text-ember-soft" />
                    {topic.label}
                  </span>
                  <span
                    aria-hidden
                    className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${
                      checked ? "border-ember-soft bg-ember-soft text-night" : "border-paper/25"
                    }`}
                  >
                    {checked ? <Check size={12} strokeWidth={3} /> : null}
                  </span>
                </span>
                <span className="text-sm leading-relaxed text-paper/60">{topic.description}</span>
              </label>
            );
          })}
        </div>
        {fieldError ? (
          <p id="contact-field-error" role="alert" className="mt-2 text-sm text-ember-soft">
            {fieldError}
          </p>
        ) : null}
      </fieldset>
    );
  } else if (step === 4) {
    stepContent = (
      <div>
        <p className="label text-ember-soft">05 · {PROGRESS_LABELS[4]}</p>
        <label htmlFor="contact-message" className={questionTitle}>
          Tell me a little about it.
        </label>
        <p className="mt-3 max-w-md leading-relaxed text-paper/65">
          A few sentences is plenty — the more context, the better I can reply.
        </p>
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          required
          rows={7}
          maxLength={5000}
          placeholder={selectedTopic?.placeholder ?? "A role, a project, a problem you’re working through…"}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (fieldError) setFieldError(null);
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? "contact-field-error" : undefined}
          className={`${inputClass} min-h-40 resize-y leading-relaxed`}
        />
        {fieldError ? (
          <p id="contact-field-error" role="alert" className="mt-2 text-sm text-ember-soft">
            {fieldError}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-paper/70">
          <span>
            {remaining > 0 ? `${remaining} more character${remaining === 1 ? "" : "s"} to go` : "Looks good."}
          </span>
          <span>{message.length} / 5000</span>
        </div>
      </div>
    );
  } else {
    const summaryRows = [
      { step: 0, label: "Name", value: name.trim() || "—" },
      { step: 1, label: "Email", value: email.trim() || "—" },
      { step: 2, label: "Phone", value: phone.trim() || "Not provided" },
      {
        step: 3,
        label: "Reason",
        value: selectedTopic ? `${selectedTopic.label} — ${selectedTopic.description}` : "—",
      },
      { step: 4, label: "Message", value: message.trim() || "—" },
    ];

    stepContent = (
      <div>
        <p className="label text-ember-soft">06 · {PROGRESS_LABELS[5]}</p>
        <div ref={summaryRef} tabIndex={-1} className="outline-none">
          <h3 className={questionTitle}>Does this look right?</h3>
          <p className="mt-3 max-w-md leading-relaxed text-paper/65">
            This is everything I’ll receive. Edit anything before you send it.
          </p>
        </div>
        <ul className="mt-6 border-t border-paper/10">
          {summaryRows.map((row) => (
            <li
              key={row.label}
              className="flex items-start justify-between gap-4 border-b border-paper/10 py-4"
            >
              <div className="min-w-0">
                <p className="label text-paper/70">{row.label}</p>
                <p className="mt-1.5 break-words whitespace-pre-wrap text-paper/90">{row.value}</p>
              </div>
              <button
                type="button"
                onClick={() => goTo(row.step)}
                className="label shrink-0 rounded-full border border-paper/20 px-3 py-1.5 text-paper/70 transition-colors hover:border-paper/60 hover:text-paper"
              >
                Edit<span className="sr-only"> {row.label.toLowerCase()}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-paper/70">
          Nothing is sent until you press send.
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate onSubmit={handleSubmit}>
      <div className="flex items-center justify-between gap-4 border-b border-paper/10 pb-5">
        <p className="label text-paper/70" aria-hidden>
          {step === LAST_STEP ? "Review" : `Question ${String(step + 1).padStart(2, "0")}`}{" "}
          <span className="text-paper/60">/ {String(TOTAL_STEPS).padStart(2, "0")}</span>
        </p>
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: TOTAL_STEPS }, (_, index) => (
            <span
              key={index}
              className={`h-1 rounded-full transition-all duration-500 ease-out-expo ${
                index === step ? "w-10 bg-ember-soft" : index < step ? "w-6 bg-paper/50" : "w-6 bg-paper/15"
              }`}
            />
          ))}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {step === LAST_STEP
            ? "Final check: review your answers before sending"
            : `Question ${step + 1} of ${LAST_STEP}: ${PROGRESS_LABELS[step]}`}
        </p>
      </div>

      {state.error && !hasServerFieldErrors ? (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-ember-soft/35 bg-ember/20 px-4 py-3 text-sm leading-relaxed text-paper"
        >
          {state.error}
        </p>
      ) : null}

      <input ref={renderedAtRef} type="hidden" aria-hidden="true" defaultValue="" />
      <input ref={elapsedRef} type="hidden" name="elapsedMs" aria-hidden="true" defaultValue="" />

      {/* Honeypot: hidden from people and assistive tech; only bots fill it. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      {/* Values for questions that are not currently on screen. */}
      {step !== 0 ? <input type="hidden" name="name" value={name} /> : null}
      {step !== 1 ? <input type="hidden" name="email" value={email} /> : null}
      {step !== 2 ? <input type="hidden" name="phone" value={phone} /> : null}
      <input type="hidden" name="subject" value={selectedTopic?.subject ?? ""} />
      {step !== 4 ? <input type="hidden" name="message" value={message} /> : null}

      <motion.div
        key={step}
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
        className="mt-7"
      >
        {stepContent}
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-paper/10 pt-6">
        {step > 0 ? (
          <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
            <ArrowLeft size={16} aria-hidden />
            Back
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}

        <div className="flex flex-wrap items-center gap-4">
          {step < LAST_STEP ? (
            <>
              <span className="label hidden text-paper/70 sm:block">Press Enter ↵</span>
              <button key="continue" type="button" onClick={advance} className={primaryButton}>
                Continue
                <ArrowRight
                  size={18}
                  aria-hidden
                  className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
                />
              </button>
            </>
          ) : (
            <>
              <span className="hidden max-w-48 text-xs leading-relaxed text-paper/70 sm:block">
                Details only used to reply to this message.
              </span>
              <button key="send" type="submit" disabled={pending} className={primaryButton}>
                {pending ? <LoaderCircle size={18} aria-hidden className="animate-spin" /> : null}
                <span>{pending ? "Sending…" : "Send message"}</span>
                {!pending ? (
                  <ArrowUpRight
                    size={18}
                    aria-hidden
                    className="transition-transform duration-500 ease-out-expo group-hover:rotate-45"
                  />
                ) : null}
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}

/** Public contact conversation. Each "send another" remounts it with fresh state and a new timestamp. */
export function ContactForm(): ReactElement {
  const [round, setRound] = useState(0);

  return <ContactFormFields key={round} onReset={() => setRound((value) => value + 1)} />;
}
