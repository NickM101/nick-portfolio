import type { ReactElement } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Code2,
  Cpu,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import type { Profile } from "@/content/types";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

interface ContactWorkingTogetherProps {
  profile: Profile;
}

const SERVICES = [
  {
    icon: Code2,
    title: "Software builds & platforms",
    summary: "A product, internal tool or API taken from early scope to a working release.",
  },
  {
    icon: Sparkles,
    title: "Applied AI that earns trust",
    summary: "Assistants and automation with retrieval, citations and evaluation built in.",
  },
  {
    icon: Workflow,
    title: "Technical consulting",
    summary: "A second pair of eyes on architecture, stack or delivery decisions.",
  },
  {
    icon: Cpu,
    title: "Connected systems",
    summary: "Firmware, transport and software designed as one path, not two projects that meet late.",
  },
] as const;

const STEPS = [
  { title: "Talk it through", body: "A short conversation about the problem, constraints and whether I am the right fit." },
  { title: "Scope & proposal", body: "What is included, what is not, the timeline and the cost — written down before work starts." },
  { title: "Build in short loops", body: "Working demos and written updates at each milestone so you can course-correct early." },
  { title: "Handover & support", body: "Code, docs, accounts and infrastructure stay under your control, with a plan for after launch." },
] as const;

const COMMITMENTS = [
  "Direct communication — you work with me, not an account manager.",
  "Clear scope — changes are agreed, not absorbed silently.",
  "Documentation is part of the delivery, enough for another engineer to take over.",
  "You own the outcome — repositories, infrastructure, domains and docs stay under your control.",
] as const;

export function ContactWorkingTogether({ profile }: ContactWorkingTogetherProps): ReactElement {
  return (
    <section id="working-together" className="relative overflow-hidden bg-paper-deep">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-[-10%] size-[26rem] rounded-full border border-dashed border-ink/10"
      />
      <div className="shell relative py-16 md:py-24">
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="label flex items-center gap-2.5 text-muted">
              <span aria-hidden className="size-2 rounded-full bg-ember" />
              (06) Working together
            </p>
            <h2 className="display mt-5 max-w-3xl text-balance text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[1.02]">
              Good systems, built to be handed over.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
              I help teams build software, applied AI and connected systems that hold up in use — with clear scope,
              honest trade-offs and documentation that outlasts the engagement.
            </p>
          </div>
          <div className="lg:col-span-4">
            <dl className="grid gap-3 rounded-[1.75rem] border border-line bg-paper p-5 text-sm">
              <div>
                <dt className="label text-muted">Availability</dt>
                <dd className="mt-1.5 flex items-start gap-2 text-ink/85">
                  <span aria-hidden className="pulse-dot mt-1.5 size-2 shrink-0 rounded-full bg-[#3f8f5a]" />
                  {profile.availability}
                </dd>
              </div>
              <div>
                <dt className="label text-muted">Replies</dt>
                <dd className="mt-1.5 text-ink/85">Usually within 2 business days</dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <article key={service.title} className="flex flex-col rounded-[1.5rem] border border-line bg-card p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-ink text-paper" aria-hidden>
                  <Icon size={18} />
                </span>
                <h3 className="display mt-4 text-[1.35rem] leading-[1.12]">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{service.summary}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-12">
          <ol className="grid gap-3 rounded-[1.75rem] bg-night p-5 text-paper sm:grid-cols-2 lg:col-span-8 lg:p-7">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col rounded-[1.25rem] border border-paper/10 bg-paper/[0.04] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.68rem] tracking-[0.14em] text-ember-soft">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {index < STEPS.length - 1 ? (
                    <ArrowDownRight size={15} aria-hidden className="text-paper/35" />
                  ) : (
                    <ShieldCheck size={15} aria-hidden className="text-ember-soft" />
                  )}
                </div>
                <h3 className="display mt-4 text-[1.25rem] leading-[1.15]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/70">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="flex flex-col rounded-[1.75rem] border border-ember/20 bg-ember/[0.06] p-5 lg:col-span-4 lg:p-7">
            <p className="label text-ink/80">What you can expect</p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">
              {COMMITMENTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check size={15} aria-hidden className="mt-0.5 shrink-0 text-ember" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="#send-a-note"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ember"
            >
              <Roll>Start a conversation</Roll>
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
          A useful question to ask any engineer: if I disappeared tomorrow, could your team keep this running? That is
          the standard I design handover around — the system, the accounts and the knowledge are not trapped with one
          person.
        </p>
      </div>
    </section>
  );
}
