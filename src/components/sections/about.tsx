import Link from "next/link";
import type { ReactElement } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { About as AboutContent, Profile } from "@/content/types";
import { AboutPortraitCard } from "../about/portrait-card";
import { ToolboxGrid } from "../about/toolbox-grid";
import { SlideDeck } from "../layout/slide-deck";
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
              <div className="shell pt-10 pb-16 md:pt-16 md:pb-24">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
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

                  <div className="lg:sticky lg:top-24 lg:col-span-5">
                    <AboutPortraitCard profile={profile} />
                  </div>
                </div>
              </div>
            </>
          ),
        },
        {
          id: "about-timeline",
          label: "How I got here",
          className: "bg-paper-deep",
          content: (
            <div className="shell pt-4 pb-16 md:pt-8 md:pb-24">
              <Reveal>
                <section
                  aria-labelledby="about-timeline"
                  className="relative overflow-hidden rounded-[2.5rem] border border-line bg-paper p-7 md:p-12"
                >
                  <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
                    <div>
                      <p className="label text-ember">(04) How I got here</p>
                      <h2 id="about-timeline" className="display mt-3 text-[clamp(2rem,3.6vw,3rem)]">
                        Curiosity, then a lot of building.
                      </h2>
                    </div>
                    <p className="max-w-xs text-sm leading-relaxed text-muted">
                      From customising a desktop to wiring microcontrollers — the short version of the path.
                    </p>
                  </div>

                  <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
                    <ol className="relative space-y-7 border-l border-line pl-6 lg:col-span-8 lg:pl-8">
                      {about.timeline.map((entry) => (
                        <li key={`${entry.period}-${entry.title}`} className="relative">
                          <span
                            aria-hidden
                            className="absolute top-1.5 -left-[1.84rem] size-2.5 rounded-full border-2 border-paper bg-ember lg:-left-[2.34rem]"
                          />
                          <p className="label text-muted">{entry.period}</p>
                          <h3 className="display mt-1.5 text-[1.5rem] leading-[1.15]">{entry.title}</h3>
                          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted md:text-base">{entry.body}</p>
                        </li>
                      ))}
                    </ol>

                    <aside className="self-start rounded-[1.75rem] bg-night p-6 text-paper lg:col-span-4 lg:sticky lg:top-28">
                      <p className="label flex items-center gap-2.5 text-ember-soft">
                        <span aria-hidden className="pulse-dot size-2 shrink-0 rounded-full bg-ember-soft" />
                        Now
                      </p>
                      <p className="display mt-4 text-[1.65rem] leading-[1.15]">What I&rsquo;m working on</p>
                      <p className="mt-3 text-sm leading-relaxed text-paper/75">
                        {profile.currentlyExploring || "Applied AI and connected systems."}
                      </p>
                      {about.offClock.length > 0 ? (
                        <div className="mt-6 border-t border-paper/15 pt-5">
                          <p className="label text-paper/60">Off the clock</p>
                          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-paper/80">
                            {about.offClock.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ember-soft" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </aside>
                  </div>
                </section>
              </Reveal>
            </div>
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
                      <p className="label text-ember-soft">(05) In the toolbox</p>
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
