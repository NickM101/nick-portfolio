"use client";

import { useActionState, useState, type ReactElement } from "react";
import { LockKeyhole } from "lucide-react";
import { loginAction } from "./actions";
import { initialActionState, type ActionState } from "@/lib/forms";

const input =
  "w-full rounded-xl border border-line bg-paper px-4 py-3 text-base outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/20";

export function LoginForm({ next }: { next: string }): ReactElement {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, initialActionState);
  // Keep the email after a failed attempt; the password resets intentionally.
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error ? (
        <p role="alert" className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-ember">
          {state.error}
        </p>
      ) : null}
      <div className="space-y-2">
        <label htmlFor="email" className="label block text-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={input}
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="label block text-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={input}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-medium text-paper transition hover:bg-ember disabled:cursor-wait disabled:opacity-60"
      >
        <LockKeyhole size={16} aria-hidden />
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
