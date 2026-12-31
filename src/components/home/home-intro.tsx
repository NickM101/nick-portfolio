import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { About, Profile } from "@/content/types";
import { ScrollWords } from "../sections/scroll-words";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

interface HomeIntroProps {
  about: About;
  profile: Pick<Profile, "availability" | "location" | "currentlyExploring">;
}

/** The short "who is Nick" band on the homepage; the full story lives on /about. */
export function HomeIntro({ about, profile }: HomeIntroProps): ReactElement {
  return (
    <section className="shell py-20 md:py-28">
      <div className="border-t border-line pt-6">
        <h2 className="label text-muted">(01) Who I am</h2>
      </div>
      <ScrollWords
        text={about.lede}
        className="display mt-10 max-w-5xl text-[clamp(2.25rem,5.5vw,5rem)] leading-[1.02]"
      />
      <div className="mt-12 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
        <Reveal>
          <div className="max-w-xl space-y-5 text-lg leading-relaxed text-muted">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="label text-muted">Status</dt>
            <dd className="flex items-center gap-2.5">
              <span aria-hidden className="pulse-dot size-2 shrink-0 rounded-full bg-[#6fcf8f]" />
              {profile.availability}
            </dd>
            <dt className="label text-muted">Based in</dt>
            <dd>{profile.location}</dd>
            <dt className="label text-muted">Exploring</dt>
            <dd>{profile.currentlyExploring}</dd>
          </dl>
          <Link href="/about" className="mt-8 inline-flex items-center gap-2 border-b border-current pb-1 font-medium">
            <Roll>More about me</Roll>
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
