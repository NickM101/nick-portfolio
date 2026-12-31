import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { About, Profile } from "@/content/types";
import { ScrollWords } from "../sections/scroll-words";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

interface HomeIntroProps {
  about: About;
  profile: Pick<Profile, "firstName" | "lastName" | "nationality" | "yearsOfExperience">;
}

/** The short "who is Nick" band on the homepage; the full story lives on /about. */
export function HomeIntro({ about, profile }: HomeIntroProps): ReactElement {
  return (
    <section className="shell py-14 md:py-20">
      <div className="border-t border-line pt-6">
        <h2 className="label text-muted">(01) Who I am</h2>
      </div>
      <ScrollWords
        text={about.lede}
        className="display mt-6 max-w-6xl text-[clamp(2.25rem,5.5vw,5rem)] leading-[1.02]"
      />
      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_26rem] md:items-start md:gap-12">
        <Reveal>
          <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 text-ink shadow-[0_24px_60px_-30px_rgb(29_23_18/0.35)]">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-ember/10 blur-3xl"
            />
            <div className="relative">
              <p className="label flex items-center gap-2.5 text-[0.78rem] text-forest">
                <span aria-hidden className="pulse-dot size-2.5 shrink-0 rounded-full bg-[#3f8f5a]" />
                Ready to work
              </p>
              <dl className="mt-4 divide-y divide-line">
                <div className="flex items-baseline justify-between gap-6 py-3">
                  <dt className="label text-muted">Name</dt>
                  <dd className="text-right font-display text-2xl leading-none tracking-tight text-ink">
                    {profile.firstName} {profile.lastName}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-6 py-3">
                  <dt className="label text-muted">Nationality</dt>
                  <dd className="text-right font-display text-2xl leading-none tracking-tight text-ink">
                    {profile.nationality || "—"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-6 pt-3">
                  <dt className="label text-muted">Experience</dt>
                  <dd className="text-right font-display text-2xl leading-none tracking-tight text-ink">
                    {profile.yearsOfExperience || "—"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          <Link href="/about" className="mt-4 inline-flex items-center gap-2 border-b border-current pb-1 font-medium">
            <Roll>More about me</Roll>
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
