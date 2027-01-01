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
  accent: string;
  tint: string;
  hover: string;
}

const THEME: Record<DisciplineGroupId, Theme> = {
  digital: {
    accent: "text-ember",
    tint: "bg-ember/8 text-ember",
    hover: "group-hover:text-ember",
  },
  systems: {
    accent: "text-forest",
    tint: "bg-forest/8 text-forest",
    hover: "group-hover:text-forest",
  },
};

interface DisciplineRowProps {
  discipline: Discipline;
  group: DisciplineGroupId;
  index: number;
}

function DisciplineRow({ discipline, group, index }: DisciplineRowProps): ReactElement {
  const Icon = ICONS[discipline.icon];
  const theme = THEME[group];

  return (
    <article className="group grid gap-4 border-b border-line py-8 md:grid-cols-[2.5rem_1fr] md:gap-6">
      <span className={`grid size-10 place-items-center rounded-xl ${theme.tint}`}>
        <Icon size={18} aria-hidden />
      </span>
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className={`font-display text-[1.35rem] leading-tight font-medium tracking-tight transition-colors duration-300 md:text-[1.5rem] ${theme.hover}`}>
            {discipline.title}
          </h3>
          <span className="label text-muted">({pad(index)})</span>
        </div>
        <p className="mt-2 max-w-2xl text-[0.975rem] leading-relaxed text-muted">{discipline.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {discipline.focus.map((item) => (
            <li key={item} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Expertise({ groups }: { groups: readonly DisciplineGroup[] }): ReactElement {
  return (
    <div className="bg-paper-deep">
      <section id="expertise-overview" aria-label="Overview" className="scroll-mt-28">
        <div className="shell pt-24 pb-16 md:pt-28 md:pb-20">
          <Reveal>
            <p className="label mb-5 flex items-center gap-3 text-muted">
              <span className="size-1.5 rounded-full bg-ember" aria-hidden />
              (01) What I work across
            </p>
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <h1 className="display text-balance text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02] lg:col-span-7">
                Different disciplines.
                <br />
                One mindset.
              </h1>
              <div className="lg:col-span-5 lg:pt-1">
                <p className="max-w-md text-base leading-relaxed text-muted">
                  I enjoy the space where software, intelligence and the physical world meet.
                </p>
                <ul className="mt-6 border-y border-line">
                  {groups.map((group) => (
                    <li key={group.id}>
                      <Link
                        href={`#group-${group.id}`}
                        className="group flex items-baseline gap-4 border-b border-line py-3 last:border-b-0"
                      >
                        <span className={`label ${THEME[group.id].accent}`}>{pad(groups.indexOf(group))}</span>
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{group.title}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted">{group.summary}</span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden
                          className="translate-y-0.5 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {groups.map((group, groupIndex) => {
        const theme = THEME[group.id];
        return (
          <section
            key={group.id}
            id={`group-${group.id}`}
            aria-label={group.title}
            className="scroll-mt-28 border-t border-line"
          >
            <div className="shell grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:gap-12">
              <Reveal
                delay={groupIndex === 0 ? undefined : 0.05}
                className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start"
              >
                <p className="label flex items-center gap-3 text-muted">
                  <span className={`size-1.5 rounded-full ${group.id === "digital" ? "bg-ember" : "bg-forest"}`} aria-hidden />
                  {pad(groupIndex + 1)} — {group.title}
                </p>
                <h2 className="display mt-4 text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.05]">
                  {group.heroTitle}
                  <span className={theme.accent}>.</span>
                </h2>
                <p className="mt-3 max-w-xs text-[0.975rem] leading-relaxed text-muted">{group.summary}</p>
                {group.portrait ? (
                  <div className="relative mt-8 aspect-[4/3] w-full max-w-[11rem]">
                    <Image
                      src={group.portrait.src}
                      alt={group.portrait.alt}
                      fill
                      sizes="11rem"
                      className="object-contain object-left-bottom"
                    />
                  </div>
                ) : null}
              </Reveal>

              <div className="lg:col-span-8">
                <Reveal delay={0.05}>
                  <div className="border-t border-line">
                    {group.disciplines.map((discipline, disciplineIndex) => (
                      <DisciplineRow
                        key={discipline.id}
                        discipline={discipline}
                        group={group.id}
                        index={disciplineIndex}
                      />
                    ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Link
                      href={`/work?focus=${group.id}`}
                      className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
                    >
                      <Roll>{`See ${group.heroTitle.toLowerCase()} work`}</Roll>
                      <ArrowUpRight
                        size={15}
                        aria-hidden
                        className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        );
      })}

      <section id="expertise-overlap" aria-label="The overlap" className="scroll-mt-28 border-t border-line">
        <div className="shell py-14 md:py-20">
          <Reveal>
            <div className="grid gap-10 overflow-hidden rounded-[1.5rem] bg-night px-6 py-12 text-paper md:px-10 md:py-14 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-7">
                <p className="label text-ember-soft">Where the two meet</p>
                <h2 className="display mt-4 text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.08]">
                  The overlap is <span className="text-ember-soft">the point.</span>
                </h2>
                <p className="mt-4 max-w-lg text-[0.975rem] leading-relaxed text-paper/80">
                  Most real problems don’t stay inside one discipline. Software, intelligence and hardware tend to meet
                  in the same room — that’s where I do my best work.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/work"
                    className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-ember hover:text-paper focus-visible:outline-paper"
                  >
                    <Roll>See selected work</Roll>
                    <ArrowUpRight size={15} aria-hidden />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-sm font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink focus-visible:outline-paper"
                  >
                    <Roll>Let’s talk</Roll>
                    <ArrowUpRight size={15} aria-hidden />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5" aria-hidden>
                <svg viewBox="0 0 520 440" fill="none" className="mx-auto h-auto w-full max-w-[22rem] overflow-visible">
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

                  <g stroke="#f3ebdd" strokeOpacity="0.08">
                    <line x1="20" y1="230" x2="500" y2="230" strokeDasharray="2 8" />
                    <line x1="260" y1="56" x2="260" y2="404" strokeDasharray="2 8" />
                  </g>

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

                  <g className="spin-slow" style={{ transformOrigin: "260px 230px" }}>
                    <circle cx="260" cy="230" r="168" stroke="#f3ebdd" strokeOpacity="0.16" strokeDasharray="4 10" />
                    <circle cx="162" cy="112" r="3" fill="#f0a47c" />
                    <circle cx="380" cy="340" r="2.5" fill="#9cc7b0" />
                  </g>

                  <circle cx="190" cy="230" r="140" fill="url(#exp-digital-fill)" stroke="#f0a47c" strokeOpacity="0.55" strokeWidth="1.5" />
                  <circle cx="330" cy="230" r="140" fill="url(#exp-systems-fill)" stroke="#9cc7b0" strokeOpacity="0.55" strokeWidth="1.5" />
                  <path
                    d="M260 109 A140 140 0 0 1 260 351 A140 140 0 0 1 260 109 Z"
                    fill="url(#exp-lens-fill)"
                    stroke="#f3ebdd"
                    strokeOpacity="0.18"
                  />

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

                  <g fill="#f3ebdd">
                    <circle cx="70" cy="128" r="1.8" opacity="0.5" className="float" style={{ animationDelay: "-1s" }} />
                    <circle cx="462" cy="322" r="1.8" opacity="0.5" className="float" style={{ animationDelay: "-3s" }} />
                    <circle cx="482" cy="140" r="1.2" opacity="0.35" className="float" style={{ animationDelay: "-4.5s" }} />
                    <circle cx="38" cy="318" r="1.2" opacity="0.35" className="float" style={{ animationDelay: "-2.5s" }} />
                  </g>
                </svg>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
