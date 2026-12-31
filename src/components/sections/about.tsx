import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { About as AboutContent, Profile } from "@/content/types";
import { Clock } from "../ui/clock";
import { Marquee } from "../ui/marquee";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";
import { ScrollWords } from "./scroll-words";

interface AboutProps {
  about: AboutContent;
  profile: Pick<Profile, "currentlyExploring" | "timeZone" | "timeZoneLabel" | "location" | "coordinates">;
}

const tile = "relative overflow-hidden rounded-3xl p-7 transition-transform duration-500 ease-out-expo hover:-translate-y-1.5";

export function About({ about, profile }: AboutProps): ReactElement {
  const half = Math.ceil(about.toolbox.length / 2);
  const rows = [about.toolbox.slice(0, half), about.toolbox.slice(half)];

  return (
    <section id="about" className="shell py-20 md:py-32">
      <div className="border-t border-line pt-6">
        <h2 className="label text-muted">(03) A little about me</h2>
      </div>
      <ScrollWords text={about.lede} className="display mt-10 max-w-6xl text-[clamp(2.5rem,6vw,5.5rem)] leading-[1.02]" />

      <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Reveal className="md:col-span-2 lg:col-span-1 lg:row-span-2">
          <div className="flex h-full flex-col justify-between gap-8 pb-6 lg:py-2 lg:pr-8">
            <div className="space-y-5 text-lg leading-relaxed text-muted">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <Link href="/contact" className="inline-flex items-center gap-2 self-start border-b border-current pb-1 font-medium">
              <Roll>Let’s work together</Roll>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className={`${tile} group flex h-full min-h-56 flex-col justify-between bg-ember text-paper`}>
            <div aria-hidden className="absolute -right-16 -bottom-16 size-56 transition-transform duration-700 ease-out-expo group-hover:scale-125">
              <div className="spin-slow absolute inset-0 rounded-full border border-dashed border-paper/50">
                <span className="absolute top-6 left-8 size-3 rounded-full bg-paper" />
              </div>
              <div className="absolute inset-10 rounded-full border border-paper/30" />
              <div className="absolute inset-20 rounded-full bg-paper/20" />
            </div>
            <p className="label opacity-80">Currently exploring</p>
            <p className="display relative max-w-[14ch] text-4xl">{profile.currentlyExploring}</p>
          </div>
        </Reveal>

        <Reveal delay={0.16}>
          <div className={`${tile} flex h-full min-h-56 flex-col justify-between bg-night text-paper`}>
            <p className="label flex items-center justify-between opacity-80">
              Local time <span className="pulse-dot size-2 rounded-full bg-[#6fcf8f]" />
            </p>
            <p className="font-mono text-[clamp(2.5rem,4.4vw,3.75rem)] tracking-tighter">
              <Clock timeZone={profile.timeZone} seconds />
            </p>
            <p className="label flex flex-wrap justify-between gap-2 opacity-70">
              <span>{profile.location} · {profile.timeZoneLabel}</span>
              <span>{profile.coordinates}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.2} className="md:col-span-2">
          <div className={`${tile} marquee-pause border border-line bg-card !px-0`}>
            <p className="label mb-6 px-7 text-muted">In the toolbox</p>
            <div className="space-y-3 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
              {rows.map((row, index) => (
                <Marquee key={row.join()} seconds={26} reverse={index === 1}>
                  {["one", "two", "three"].map((copy) => (
                    <span key={copy} className="flex" aria-hidden={copy !== "one"}>
                      {row.map((tool) => (
                        <span key={tool} className="mr-3 rounded-full border border-line bg-paper px-5 py-2.5 font-medium whitespace-nowrap shadow-[0_2px_0_var(--color-line)] transition-colors hover:bg-forest hover:text-paper">
                          {tool}
                        </span>
                      ))}
                    </span>
                  ))}
                </Marquee>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
