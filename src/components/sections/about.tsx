import Link from "next/link";
import type { ReactElement } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { About as AboutContent, Profile } from "@/content/types";
import { AboutPortraitCard } from "../about/portrait-card";
import { ToolboxGrid } from "../about/toolbox-grid";
import { SlideDeck } from "../layout/slide-deck";
import { Marquee } from "../ui/marquee";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

interface AboutProps {
  about: AboutContent;
  profile: Profile;
}

export function About({ about, profile }: AboutProps): ReactElement {
  return (
    <SlideDeck
      ariaLabel="About Nick"
      slides={[
        {
          id: "about-intro",
          label: "About",
          className: "bg-paper-deep",
          content: (
            <>
              {/* Scrolling headline ribbon, inspired by classic editorial about pages. */}
              <div aria-hidden className="overflow-hidden bg-ink py-3 text-paper md:py-4">
                <Marquee seconds={42}>
                  {["a", "b", "c"].map((copy) => (
                    <span
                      key={copy}
                      className="display flex items-center gap-8 pr-8 text-[clamp(2rem,4vw,3.75rem)] whitespace-nowrap italic"
                    >
                      About Nick
                      <span className="text-ember-soft not-italic">✳</span>
                      <span className="not-italic">A little context</span>
                      <span className="text-ember-soft not-italic">✳</span>
                    </span>
                  ))}
                </Marquee>
              </div>

              <div className="shell pt-10 pb-16 md:pt-16 md:pb-24">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
                  <div className="flex flex-col lg:col-span-7">
                    <p className="label mb-6 flex items-center gap-3 text-muted">
                      <span aria-hidden className="size-2 rounded-full bg-ember" />
                      (03) A little about me
                    </p>
                    <h1 className="display text-balance text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[1.02]">{about.lede}</h1>
                    <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed text-muted md:text-xl">
                      {about.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    <div className="mt-10 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-12">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ember"
                      >
                        <Roll>Let’s work together</Roll>
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                      <a
                        href={profile.cv}
                        download
                        className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <Roll>Download CV</Roll>
                        <ArrowDown size={16} aria-hidden />
                      </a>
                    </div>
                  </div>

                  <Reveal delay={0.08} className="lg:col-span-5">
                    <AboutPortraitCard profile={profile} />
                  </Reveal>
                </div>
              </div>
            </>
          ),
        },
        {
          id: "about-tools",
          label: "Toolbox",
          className: "bg-paper-deep",
          content: (
            <div className="shell pt-4 pb-16 md:pt-8 md:pb-24">
              <Reveal>
                <section
                  aria-labelledby="about-toolbox"
                  className="relative overflow-hidden rounded-[2.5rem] bg-night p-7 text-paper md:p-12"
                >
                  <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.05]" />
                  <div className="relative flex flex-wrap items-end justify-between gap-6 border-b border-paper/15 pb-6">
                    <div>
                      <p className="label text-ember-soft">(04) In the toolbox</p>
                      <h2 id="about-toolbox" className="display mt-3 text-[clamp(2rem,3.6vw,3rem)]">
                        Tools I reach for.
                      </h2>
                    </div>
                    <p className="max-w-xs text-sm leading-relaxed text-paper/70">
                      The languages, platforms and tools I reach for, grouped by where they fit. Open a group to see the
                      full kit.
                    </p>
                  </div>
                  <ToolboxGrid tools={about.toolbox} />
                </section>
              </Reveal>
            </div>
          ),
        },
        {
          id: "about-values",
          label: "How I think",
          className: "bg-paper-deep",
          content: (
            <div className="shell pt-4 pb-20 md:pt-8 md:pb-32">
              <Reveal>
                <section
                  aria-label="How I think about the work"
                  className="relative overflow-hidden rounded-[2.5rem] bg-forest px-7 py-12 text-paper md:px-12 md:py-16"
                >
                  <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.07]" />
                  <div
                    aria-hidden
                    className="spin-slow pointer-events-none absolute -top-28 -right-28 size-80 rounded-full border border-dashed border-paper/25"
                  />
                  <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-8">
                      <p className="label text-forest-soft">How I think about the work</p>
                      <p className="display mt-5 max-w-4xl text-balance text-[clamp(2.5rem,5vw,4.5rem)]">{profile.slogan}</p>
                    </div>
                    <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ember hover:text-paper"
                      >
                        <Roll>Let’s talk</Roll>
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                      <Link
                        href="/work"
                        className="inline-flex items-center gap-2 rounded-full border border-paper/30 px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
                      >
                        <Roll>See the work</Roll>
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </section>
              </Reveal>
            </div>
          ),
        },
      ]}
    />
  );
}
