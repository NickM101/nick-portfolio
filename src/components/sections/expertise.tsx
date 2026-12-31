import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { ArrowUpRight, BrainCircuit, CodeXml, Cpu, Workflow, type LucideIcon } from "lucide-react";
import type { Discipline, DisciplineGroup, DisciplineGroupId, DisciplineIcon } from "@/content/types";
import { pad } from "@/lib/motion";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

const ICONS: Record<DisciplineIcon, LucideIcon> = {
  code: CodeXml,
  brain: BrainCircuit,
  cpu: Cpu,
  workflow: Workflow,
};

interface Theme {
  panel: string;
  dot: string;
  text: string;
  tint: string;
  hover: string;
  soft: string;
}

const THEME: Record<DisciplineGroupId, Theme> = {
  digital: {
    panel: "bg-ember",
    dot: "bg-ember",
    text: "text-ember",
    tint: "bg-ember/10 text-ember",
    hover: "group-hover:text-ember",
    soft: "text-ember-soft",
  },
  systems: {
    panel: "bg-forest",
    dot: "bg-forest",
    text: "text-forest",
    tint: "bg-forest/10 text-forest",
    hover: "group-hover:text-forest",
    soft: "text-forest-soft",
  },
};

interface DisciplineCardProps {
  discipline: Discipline;
  group: DisciplineGroupId;
  index: number;
}

function DisciplineCard({ discipline, group, index }: DisciplineCardProps): ReactElement {
  const Icon = ICONS[discipline.icon];
  const theme = THEME[group];

  return (
    <div className="group relative flex flex-col p-7 md:p-10 md:not-last:border-r md:not-last:border-line max-md:not-last:border-b max-md:not-last:border-line">
      <div className="flex items-center justify-between gap-4">
        <span className={`grid size-12 place-items-center rounded-2xl ${theme.tint}`}>
          <Icon size={22} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:-rotate-12" />
        </span>
        <span className="label text-muted">({pad(index)})</span>
      </div>
      <h3 className={`display mt-7 text-balance text-[clamp(2rem,3.2vw,2.75rem)] transition-colors duration-300 ${theme.hover}`}>
        {discipline.title}
      </h3>
      <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">{discipline.summary}</p>
      <div className="mt-8 border-t border-line pt-6">
        <p className="label text-muted">Focus</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {discipline.focus.map((item) => (
            <li
              key={item}
              className="rounded-full bg-paper px-3.5 py-1.5 text-sm text-ink/85 shadow-[inset_0_0_0_1px_var(--color-line)]"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Expertise({ groups }: { groups: readonly DisciplineGroup[] }): ReactElement {
  const index = groups.flatMap((group) =>
    group.disciplines.map((discipline) => ({ discipline, group: group.id })),
  );

  return (
    <section id="expertise" className="shell pt-4 pb-20 md:pt-8 md:pb-32">
      <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="label mb-6 flex items-center gap-3 text-muted">
            <span className="size-2 rounded-full bg-ember" aria-hidden />
            (01) What I work across
          </p>
          <h1 className="display text-balance text-[clamp(3rem,7.5vw,6.75rem)]">
            Different disciplines.
            <br />
            <em className="font-normal">One mindset.</em>
          </h1>
        </div>
        <div className="lg:col-span-4">
          <p className="text-lg leading-relaxed text-muted">
            I enjoy the space where software, intelligence and the physical world meet.
          </p>
          <ul className="mt-7 border-t border-ink/15">
            {index.map(({ discipline, group }, itemIndex) => (
              <li key={discipline.id} className="border-b border-ink/15">
                <Link href={`#group-${group}`} className="group flex items-baseline gap-3 py-2.5">
                  <span className={`label ${THEME[group].text}`}>{pad(itemIndex)}</span>
                  <span className="flex-1 text-[0.95rem] font-medium">{discipline.title}</span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden
                    className="translate-y-0.5 opacity-40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-14 md:mt-20">
        <div className="grid grid-cols-2 overflow-hidden rounded-full border border-line bg-card text-paper">
          <div className="flex items-center justify-between gap-3 bg-ember px-5 py-2.5 md:px-6">
            <span className="label">Digital</span>
            <span className="label hidden text-paper/90 sm:inline">Applications · AI</span>
          </div>
          <div className="flex items-center justify-between gap-3 bg-forest px-5 py-2.5 md:px-6">
            <span className="label hidden text-paper/90 sm:inline">Hardware · Operations</span>
            <span className="label">Systems</span>
          </div>
        </div>
      </Reveal>

      <div className="mt-5 flex flex-col gap-6 md:mt-6 md:gap-8">
        {groups.map((group, groupIndex) => {
          const theme = THEME[group.id];

          return (
            <Reveal key={group.id} delay={groupIndex * 0.08}>
              <article
                id={`group-${group.id}`}
                className="scroll-mt-24 overflow-hidden rounded-[2.5rem] bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"
              >
                <header className={`relative overflow-hidden px-7 py-8 text-paper md:px-12 md:py-12 ${theme.panel}`}>
                  <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.09]" />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgb(255_255_255/0.16),transparent_55%)]"
                  />
                  <span
                    aria-hidden
                    className="display pointer-events-none absolute -top-8 right-4 text-[clamp(8rem,20vw,16rem)] leading-none text-paper/10 select-none md:right-8"
                  >
                    {pad(groupIndex)}
                  </span>
                  <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <p className="label text-paper/90">
                        {pad(groupIndex)} — {group.title}
                      </p>
                      <h2 className="display mt-5 text-[clamp(3.25rem,7vw,6rem)]">
                        {group.heroTitle}
                        <span className={theme.soft}>.</span>
                      </h2>
                      <p className="mt-4 max-w-lg text-lg leading-relaxed text-paper/90 md:text-xl">{group.summary}</p>
                      <div className="mt-8 flex flex-wrap gap-2">
                        {group.disciplines.map((discipline) => (
                          <span
                            key={discipline.id}
                            className="rounded-full border border-paper/35 px-3.5 py-1.5 text-sm text-paper/95"
                          >
                            {discipline.title}
                          </span>
                        ))}
                      </div>
                    </div>
                    {group.portrait ? (
                      <div className="relative lg:col-span-5">
                        <div className="relative mx-auto aspect-[4/3] w-full max-w-[15rem] lg:aspect-square lg:max-w-sm">
                          <Image
                            src={group.portrait.src}
                            alt={group.portrait.alt}
                            fill
                            sizes="(min-width: 1024px) 24rem, 60vw"
                            className="object-contain object-bottom drop-shadow-[0_24px_40px_rgb(0_0_0/0.35)]"
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </header>

                <div className="grid md:grid-cols-2">
                  {group.disciplines.map((discipline, disciplineIndex) => (
                    <DisciplineCard
                      key={discipline.id}
                      discipline={discipline}
                      group={group.id}
                      index={disciplineIndex}
                    />
                  ))}
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-7 py-5 md:px-12">
                  <p className="label text-muted">Where it shows up</p>
                  <Link href={`/work?focus=${group.id}`} className="group inline-flex items-center gap-2 font-medium">
                    <Roll>{`See ${group.heroTitle.toLowerCase()} work`}</Roll>
                    <ArrowUpRight
                      size={16}
                      aria-hidden
                      className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>
                </footer>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.1} className="mt-16 md:mt-24">
        <section className="relative overflow-hidden rounded-[2.5rem] bg-night px-7 py-12 text-paper md:px-12 md:py-16">
          <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.04]" />
          <div className="relative grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="label text-ember-soft">Where the two meet</p>
              <h2 className="display mt-5 text-balance text-[clamp(2.5rem,5vw,4.5rem)]">
                The overlap is <em className="font-normal text-ember-soft">the point.</em>
              </h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-paper/80">
                Most real problems don’t stay inside one discipline. Software, intelligence and hardware tend to meet
                in the same room — that’s where I do my best work.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/work"
                  className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ember hover:text-paper"
                >
                  <Roll>See selected work</Roll>
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
                >
                  <Roll>Let’s talk</Roll>
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5" aria-hidden>
              <svg
                viewBox="0 0 520 440"
                fill="none"
                className="mx-auto h-auto w-full max-w-[32rem] overflow-visible"
              >
                <defs>
                  <radialGradient id="exp-digital-fill" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#f0a47c" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#a83a14" stopOpacity="0.06" />
                  </radialGradient>
                  <radialGradient id="exp-systems-fill" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#9cc7b0" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#1f4d40" stopOpacity="0.08" />
                  </radialGradient>
                  <radialGradient id="exp-lens-fill" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f3ebdd" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#f3ebdd" stopOpacity="0.02" />
                  </radialGradient>
                  <linearGradient id="exp-ring" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f0a47c" />
                    <stop offset="100%" stopColor="#9cc7b0" />
                  </linearGradient>
                  <filter id="exp-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>
                </defs>

                {/* Blueprint guides */}
                <g stroke="#f3ebdd" strokeOpacity="0.08">
                  <line x1="20" y1="230" x2="500" y2="230" strokeDasharray="2 8" />
                  <line x1="260" y1="56" x2="260" y2="404" strokeDasharray="2 8" />
                </g>

                {/* Labels */}
                <text x="64" y="34" className="label" fill="#f0a47c" style={{ fontSize: "0.82rem" }}>
                  Digital
                </text>
                <text
                  x="64"
                  y="53"
                  fill="#f3ebdd"
                  fillOpacity="0.58"
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", letterSpacing: "0.08em" }}
                >
                  APPLICATIONS · AI
                </text>
                <text x="456" y="34" textAnchor="end" className="label" fill="#9cc7b0" style={{ fontSize: "0.82rem" }}>
                  Systems
                </text>
                <text
                  x="456"
                  y="53"
                  textAnchor="end"
                  fill="#f3ebdd"
                  fillOpacity="0.58"
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", letterSpacing: "0.08em" }}
                >
                  HARDWARE · OPS
                </text>

                {/* Orbit */}
                <g className="spin-slow" style={{ transformOrigin: "260px 230px" }}>
                  <circle cx="260" cy="230" r="168" stroke="#f3ebdd" strokeOpacity="0.16" strokeDasharray="4 10" />
                  <circle cx="162" cy="112" r="3" fill="#f0a47c" />
                  <circle cx="380" cy="340" r="2.5" fill="#9cc7b0" />
                </g>

                {/* Two worlds and their overlap */}
                <circle cx="190" cy="230" r="140" fill="url(#exp-digital-fill)" stroke="#f0a47c" strokeOpacity="0.55" strokeWidth="1.5" />
                <circle cx="330" cy="230" r="140" fill="url(#exp-systems-fill)" stroke="#9cc7b0" strokeOpacity="0.55" strokeWidth="1.5" />
                <path
                  d="M260 109 A140 140 0 0 1 260 351 A140 140 0 0 1 260 109 Z"
                  fill="url(#exp-lens-fill)"
                  stroke="#f3ebdd"
                  strokeOpacity="0.18"
                />

                {/* Signals travelling between the two halves */}
                <g strokeLinecap="round">
                  <path d="M104 188 C 190 92, 330 92, 416 188" stroke="#f3ebdd" strokeOpacity="0.14" />
                  <path d="M96 286 C 180 380, 340 380, 424 286" stroke="#f3ebdd" strokeOpacity="0.14" />
                  <path
                    d="M104 188 C 190 92, 330 92, 416 188"
                    stroke="#f0a47c"
                    strokeWidth="1.6"
                    pathLength={200}
                    className="trace"
                    opacity="0.9"
                  />
                  <path
                    d="M96 286 C 180 380, 340 380, 424 286"
                    stroke="#9cc7b0"
                    strokeWidth="1.6"
                    pathLength={200}
                    className="trace"
                    opacity="0.9"
                    style={{ animationDelay: "-1.6s" }}
                  />
                </g>

                {/* Digital: connected nodes */}
                <g>
                  <g stroke="#f0a47c" strokeOpacity="0.32">
                    <path d="M140 230 L98 182" />
                    <path d="M140 230 L192 172" />
                    <path d="M140 230 L196 286" />
                    <path d="M140 230 L96 282" />
                  </g>
                  <g stroke="#f0a47c" strokeWidth="1.6" pathLength={200} className="trace">
                    <path d="M140 230 L98 182" style={{ animationDelay: "-0.5s" }} />
                    <path d="M140 230 L196 286" style={{ animationDelay: "-2.1s" }} />
                  </g>
                  <circle cx="140" cy="230" r="13" stroke="#f0a47c" strokeOpacity="0.35" />
                  <circle cx="140" cy="230" r="6.5" fill="#f0a47c" />
                  {[
                    [98, 182],
                    [192, 172],
                    [196, 286],
                    [96, 282],
                  ].map(([cx, cy]) => (
                    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill="#1d1712" stroke="#f0a47c" strokeWidth="1.5" />
                  ))}
                </g>

                {/* Systems: signal and rhythm */}
                <g>
                  <circle cx="380" cy="230" r="74" stroke="#9cc7b0" strokeOpacity="0.14" strokeDasharray="3 8" />
                  <line x1="336" y1="272" x2="424" y2="272" stroke="#9cc7b0" strokeOpacity="0.35" />
                  {[
                    [342, 26],
                    [352, 48],
                    [362, 72],
                    [372, 54],
                    [382, 92],
                    [392, 66],
                    [402, 40],
                    [412, 24],
                  ].map(([x, height], barIndex) => (
                    <rect
                      key={x}
                      x={x}
                      y={268 - height}
                      width="5"
                      height={height}
                      rx="2.5"
                      fill="#9cc7b0"
                      opacity={0.45 + (barIndex % 3) * 0.22}
                      className="wave-bar"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "bottom",
                        animationDelay: `${barIndex * -0.19}s`,
                      }}
                    />
                  ))}
                </g>

                {/* Shared practice */}
                <g className="float" style={{ animationDuration: "7s" }}>
                  <circle cx="260" cy="230" r="42" stroke="#f0a47c" strokeOpacity="0.4" strokeWidth="8" filter="url(#exp-glow)" />
                  <g className="spin-slow" style={{ transformOrigin: "260px 230px" }}>
                    <circle cx="260" cy="230" r="46" stroke="url(#exp-ring)" strokeOpacity="0.8" strokeDasharray="5 9" />
                  </g>
                  <circle cx="260" cy="230" r="35" fill="#1d1712" stroke="url(#exp-ring)" strokeWidth="1.5" />
                  <text
                    x="260"
                    y="241"
                    textAnchor="middle"
                    fill="#f3ebdd"
                    style={{ fontFamily: "var(--font-display)", fontSize: "1.9rem", fontWeight: 560 }}
                  >
                    N
                  </text>
                </g>
                <text
                  x="260"
                  y="296"
                  textAnchor="middle"
                  className="label"
                  fill="#f3ebdd"
                  fillOpacity="0.55"
                  style={{ fontSize: "0.64rem", letterSpacing: "0.22em" }}
                >
                  ONE PRACTICE
                </text>

                {/* Drifting particles */}
                <g fill="#f3ebdd">
                  <circle cx="70" cy="128" r="1.8" opacity="0.5" className="float" style={{ animationDelay: "-1s" }} />
                  <circle cx="462" cy="322" r="1.8" opacity="0.5" className="float" style={{ animationDelay: "-3s" }} />
                  <circle cx="482" cy="140" r="1.2" opacity="0.35" className="float" style={{ animationDelay: "-4.5s" }} />
                  <circle cx="38" cy="318" r="1.2" opacity="0.35" className="float" style={{ animationDelay: "-2.5s" }} />
                </g>
              </svg>
            </div>
          </div>
        </section>
      </Reveal>
    </section>
  );
}
