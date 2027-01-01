"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { ArrowUpRight, Clock } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import type { Project, SceneLinks } from "@/content/types";
import { AskStudio } from "./ask-studio";
import {
  DESKTOP_SPOTS,
  DESKTOP_SPOT_ORDER,
  Hotspot,
  MOBILE_SPOTS,
  MOBILE_SPOT_ORDER,
  type HotspotId,
} from "./footer-hotspots";
import { SCOPE_FACE, SCOPE_WAVE } from "./footer-scope-art";
import s from "./footer-scene.module.css";

const ALT =
  "Line-art illustration of Nick's workshop: at a desk with code on two monitors, surrounded by shelves of books and plants, a pegboard of tools, a 3D printer, an oscilloscope and a soldering bench.";

const MUSIC_VIDEO_ID = "HvNonNc5Oxg";
const MUSIC_URL = `https://youtu.be/${MUSIC_VIDEO_ID}`;
const MUSIC_EMBED_URL = `https://www.youtube-nocookie.com/embed/${MUSIC_VIDEO_ID}?rel=0&modestbranding=1&playsinline=1`;



/* Region boxes are percentages of each source image, measured against the sketch. */
const MONITOR_1_CLIP = "polygon(0.9569% 4.2254%,98.5646% 1.4085%,99.0431% 69.7183%,2.3923% 97.8873%)";
const MONITOR_2_CLIP = "polygon(1.0309% 5.8333%,97.9381% 1.6667%,98.9691% 75.8333%,1.5464% 97.5000%)";
const SCOPE_CLIP = "polygon(1.1494% 12.2449%,98.8506% 12.2449%,98.8506% 97.9592%,1.1494% 97.9592%)";

function box(left: string, top: string, width: string, height: string, clipPath?: string): CSSProperties {
  return { left, top, width, height, clipPath };
}

const DESKTOP_REGIONS = {
  monitor1: box("8.6719%", "49.4595%", "8.1641%", "19.1892%", MONITOR_1_CLIP),
  monitor2: box("17.6562%", "49.0541%", "7.5781%", "16.2162%", MONITOR_2_CLIP),
  scope: box("73.5938%", "63.1081%", "3.3984%", "6.6216%", SCOPE_CLIP),
  smoke: box("83.0078%", "46.6216%", "3.125%", "16.0811%"),
} as const;

const MOBILE_REGIONS = {
  monitor1: box("9.8611%", "48.0556%", "14.5139%", "19.7222%", MONITOR_1_CLIP),
  monitor2: box("25.8333%", "47.6389%", "13.4722%", "16.6667%", MONITOR_2_CLIP),
} as const;

/* ---------- Code typing on the first monitor (scrolls under a soft mask) ---------- */

const MONITOR_1_SCROLL = [
  "M382.0 383.0 q6.0 -0.7 12.0 -0.5",
  "M398.0 383.0 q4.0 -0.7 8.0 -0.5",
  "M410.0 383.0 q7.0 -0.7 14.0 -0.5",
  "M390.0 393.0 q5.0 -0.7 10.0 -0.5",
  "M404.0 393.0 q7.5 -0.7 15.0 -0.5",
  "M382.0 403.0 q9.0 -0.7 18.0 -0.5",
  "M404.0 403.0 q7.0 -0.7 14.0 -0.5",
  "M390.0 413.0 q4.5 -0.7 9.0 -0.5",
  "M403.0 413.0 q8.5 -0.7 17.0 -0.5",
  "M382.0 423.0 q7.0 -0.7 14.0 -0.5",
  "M400.0 423.0 q3.5 -0.7 7.0 -0.5",
  "M411.0 423.0 q6.0 -0.7 12.0 -0.5",
];
const MONITOR_1_L2 = [
  "M380.0 448.0 q8.0 -0.7 16.0 -0.5",
  "M400.0 448.0 q4.0 -0.7 8.0 -0.5",
  "M412.0 448.0 q6.5 -0.7 13.0 -0.5",
];
const MONITOR_1_L3 = [
  "M356.0 469.0 q7.5 -0.7 15.0 -0.5",
  "M375.0 469.0 q6.0 -0.7 12.0 -0.5",
  "M391.0 469.0 q9.0 -0.7 18.0 -0.5",
];

const MONITOR_2_L1 = ["M524.0 471.0 q7.0 -0.7 14.0 -0.5", "M542.0 471.0 q4.5 -0.7 9.0 -0.5"];
const MONITOR_2_L2 = ["M559.0 467.0 q6.0 -0.7 12.0 -0.5", "M575.0 467.0 q8.0 -0.7 16.0 -0.5"];
const MONITOR_2_L3 = ["M600.0 462.0 q7.5 -0.7 15.0 -0.5", "M619.0 462.0 q6.0 -0.7 12.0 -0.5"];

/** First monitor: a masked block of code that scrolls while new lines fade in below. */
function MonitorOne({ id }: { id: string }): ReactElement {
  const fade = `${id}-code-fade`;
  const mask = `${id}-code-window`;
  return (
    <svg viewBox="222 366 209 142" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" y1="373" x2="0" y2="418">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.2" stopColor="#fff" />
          <stop offset="0.8" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={mask} maskUnits="userSpaceOnUse" x="376" y="373" width="51" height="45">
          <rect x="376" y="373" width="51" height="45" fill={`url(#${fade})`} />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>
        {/* Three stacked copies one line-group apart, so drifting up 40 units loops seamlessly. */}
        <g className={s.scroll}>
          {[-40, 0, 40].map((offset) => (
            <g key={offset} transform={`translate(0 ${offset})`}>
              {MONITOR_1_SCROLL.map((d) => (
                <path key={d} className={s.codeLine} d={d} />
              ))}
            </g>
          ))}
        </g>
      </g>
      {MONITOR_1_L2.map((d) => (
        <path key={d} className={`${s.codeLine} ${s.l2}`} d={d} />
      ))}
      {MONITOR_1_L3.map((d) => (
        <path key={d} className={`${s.codeLine} ${s.l3}`} d={d} />
      ))}
      <path className={s.cursor} d="M414 465 L414 472" />
    </svg>
  );
}

/** Second monitor: three staggered waves of lines and a blinking cursor. */
function MonitorTwo(): ReactElement {
  return (
    <svg viewBox="452 363 194 120" aria-hidden="true" focusable="false">
      {MONITOR_2_L1.map((d) => (
        <path key={d} className={`${s.codeLine} ${s.l1}`} d={d} />
      ))}
      {MONITOR_2_L2.map((d) => (
        <path key={d} className={`${s.codeLine} ${s.l2}`} d={d} />
      ))}
      {MONITOR_2_L3.map((d) => (
        <path key={d} className={`${s.codeLine} ${s.l3}`} d={d} />
      ))}
      <path className={s.cursor} d="M638 457 L638 462" />
    </svg>
  );
}

/** Oscilloscope: blank screen patch plus a glowing trace that slides across. */
function Scope(): ReactElement {
  return (
    <svg viewBox="1884 467 87 49" aria-hidden="true" focusable="false">
      <image href={SCOPE_FACE} x="1885" y="473" width="85" height="42" preserveAspectRatio="none" />
      <g className={s.wave}>
        <path
          d={SCOPE_WAVE}
          fill="none"
          stroke="#d8ccbc"
          strokeOpacity="0.78"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/** Soldering iron: two wisps of smoke that curl up and fade. */
function Smoke(): ReactElement {
  return (
    <svg viewBox="2125 345 80 119" aria-hidden="true" focusable="false">
      <g className={s.smokeRise}>
        <path
          d="M2154 460 C2151 453 2157 449 2161 443 C2165 435 2169 432 2172 425 C2175 418 2174 414 2177 408"
          fill="none"
          stroke="#e6dccf"
          strokeOpacity="0.85"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
      <g className={`${s.smokeRise} ${s.smokeSecond}`}>
        <path
          d="M2155 460 C2158 454 2154 450 2158 444 C2162 437 2165 434 2167 428"
          fill="none"
          stroke="#e6dccf"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Lamp glow layers: the ambient breathing halos/spills, plus a brighter copy shown when lit. */
function Lighting(): ReactElement {
  return (
    <>
      <div className={`${s.lighting} ${s.ambient}`} aria-hidden="true">
        <span className={`${s.glow} ${s.lampA} ${s.hA} ${s.halo}`} />
        <span className={`${s.glow} ${s.sA}`} />
        <span className={`${s.glow} ${s.lampB} ${s.hB} ${s.halo}`} />
        <span className={`${s.glow} ${s.sB}`} />
      </div>
      <div className={`${s.lighting} ${s.lit}`} aria-hidden="true">
        <span className={`${s.glow} ${s.lampA} ${s.hA} ${s.halo}`} />
        <span className={`${s.glow} ${s.sA}`} />
        <span className={`${s.glow} ${s.lampB} ${s.hB} ${s.halo}`} />
        <span className={`${s.glow} ${s.sB}`} />
      </div>
    </>
  );
}

/* ---------- Popover cards ---------- */

const cardKicker = "label block pr-8 text-[0.6rem] text-ember";
const cardTitle = "mt-1 pr-8 text-base leading-snug font-semibold tracking-tight";
const cardBody = "mt-1.5 text-sm leading-relaxed text-muted";
const cardAction =
  "mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ember";
const cardSoon =
  "mt-3 inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/30 px-3.5 py-2 text-xs text-muted";

/** Content shown inside each hotspot's popover. External links fall back to a "coming soon" pill. */
function SceneCard({
  id,
  scene,
  projects,
  firstName,
  email,
}: {
  id: HotspotId;
  scene: SceneLinks;
  projects: readonly Project[];
  firstName: string;
  email: string;
}): ReactElement {
  switch (id) {
    case "work":
      return (
        <>
          <p className={cardKicker}>Selected work</p>
          <h3 className={cardTitle}>Things I&apos;ve built</h3>
          {projects.length > 0 ? (
            <ul className="mt-2.5 hidden space-y-1.5 sm:block">
              {projects.slice(0, 3).map((project) => (
                <li
                  key={project.slug}
                  className="flex items-baseline justify-between gap-3 border-t border-ink/10 pt-1.5 text-sm"
                >
                  <span className="font-medium">{project.title}</span>
                  <span className="label shrink-0 text-[0.55rem] text-muted">{project.category}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <Link href="/work" className={cardAction}>
            View all work <ArrowUpRight size={14} aria-hidden />
          </Link>
        </>
      );
    case "music":
      return (
        <>
          <div className="flex items-center gap-3">
            <span className={s.disc} aria-hidden="true" />
            <div className="min-w-0">
              <p className={cardKicker}>On repeat</p>
              <h3 className={cardTitle}>Studio playlist</h3>
            </div>
          </div>
          <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-ink/10 bg-ink/5">
            <iframe
              src={MUSIC_EMBED_URL}
              title="Studio playlist"
              className="h-full w-full"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <p className="mt-2 text-[0.65rem] leading-relaxed whitespace-nowrap text-muted">
            What&apos;s playing while I build and tinker at the bench.
          </p>
          <a
            href={MUSIC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ember hover:decoration-ember"
          >
            Open on YouTube <ArrowUpRight size={14} aria-hidden />
          </a>
        </>
      );
    case "prints":
      return (
        <>
          <p className={cardKicker}>3D printing</p>
          <h3 className={cardTitle}>Prints &amp; parts</h3>
          <p className={cardBody}>One-off prints, prototypes and small-batch parts from the workbench.</p>
          {scene.prints ? (
            <a href={scene.prints} target="_blank" rel="noopener noreferrer" className={cardAction}>
              Visit the print shop <ArrowUpRight size={14} aria-hidden />
            </a>
          ) : (
            <span className={cardSoon}>
              <Clock size={13} aria-hidden /> Shop link coming soon
            </span>
          )}
        </>
      );
    case "scope":
      return (
        <>
          <p className={cardKicker}>Hardware</p>
          <h3 className={cardTitle}>From idea to working prototype</h3>
          <p className={cardBody}>Embedded experiments, instruments and connected systems.</p>
          <Link href="/work" className={cardAction}>
            See the work <ArrowUpRight size={14} aria-hidden />
          </Link>
        </>
      );
    case "writing":
      return (
        <>
          <p className={cardKicker}>Notes</p>
          <h3 className={cardTitle}>Writing</h3>
          <p className={cardBody}>Field notes on engineering, applied AI and hardware.</p>
          <AskStudio firstName={firstName} email={email} />
          <Link
            href="/writing"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ember hover:decoration-ember"
          >
            Read the writing <ArrowUpRight size={14} aria-hidden />
          </Link>
        </>
      );
    case "expertise":
      return (
        <>
          <p className={cardKicker}>Disciplines</p>
          <h3 className={cardTitle}>What I work on</h3>
          <p className={cardBody}>Software, applied AI, embedded systems and technical consulting.</p>
          <Link href="/expertise" className={cardAction}>
            Explore expertise <ArrowUpRight size={14} aria-hidden />
          </Link>
        </>
      );
  }
}

interface FooterSceneProps {
  scene: SceneLinks;
  projects: readonly Project[];
  firstName: string;
  email: string;
}

/**
 * Full-bleed interactive studio illustration that signs off the footer.
 * Rises into view once, then the whole room comes alive at once on a shared 12s
 * loop (code, scope, smoke, breathing lamps). Objects in the sketch are
 * real buttons: the lamp toggles its light, the others open small cards with a
 * project summary or a link. The loop freezes while offscreen and the overlays
 * turn into a static poster frame when motion is off.
 * The observed figure stays unclipped: an initial clip-path on it would make it
 * invisible to IntersectionObserver and the reveal would never trigger.
 */
export function FooterScene({ scene, projects, firstName, email }: FooterSceneProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  const live = inView ? "true" : "false";
  const [lampOn, setLampOn] = useState(false);
  const [openId, setOpenId] = useState<HotspotId | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const toggleHotspot = useCallback(
    (id: HotspotId, trigger: HTMLButtonElement | null): void => {
      if (openId === id) {
        setOpenId(null);
        return;
      }
      lastTriggerRef.current = trigger;
      setOpenId(id);
    },
    [openId],
  );

  const dismissPopover = useCallback((refocus: boolean): void => {
    setOpenId(null);
    if (refocus) lastTriggerRef.current?.focus();
  }, []);

  // Escape closes and returns focus; a click outside or a resize dismisses quietly.
  useEffect(() => {
    if (!openId) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setOpenId(null);
        lastTriggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (target instanceof Element && target.closest(`[data-hotspot="${openId}"], [data-popover="${openId}"]`)) {
        return;
      }
      setOpenId(null);
    };
    const onResize = (): void => setOpenId(null);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, [openId]);

  const lampHotspot = (
    <div
      className={`${s.hotspot} ${s.lampHotspot}`}
      data-chip="right"
      style={
        {
          "--mx": "var(--lamp-marker-mx)",
          "--my": "var(--lamp-marker-my)",
          "--ping": "-0.9s",
        } as CSSProperties
      }
    >
      <button
        type="button"
        className={s.lampButton}
        aria-pressed={lampOn}
        aria-label="Workbench lamp"
        title={lampOn ? "Turn the workbench lamp off" : "Turn the workbench lamp on"}
        onClick={() => setLampOn((on) => !on)}
      />
      <span className={s.marker} aria-hidden="true" />
      <span className={s.chip} aria-hidden="true">
        {lampOn ? "Light off" : "Light on"}
      </span>
    </div>
  );

  return (
    <motion.figure
      ref={ref}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
      className="relative overflow-hidden"
    >
      <motion.div
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease: EASE_OUT } },
        }}
      >
        <motion.div
          variants={{ hidden: { scale: 1.06 }, shown: { scale: 1, transition: { duration: 1.8, ease: EASE_OUT } } }}
        >
          {/* Desktop: full panorama with all four animated overlays. */}
          <div className={`${s.art} ${s.desktop}`} data-live={live} data-lamp={lampOn ? "on" : "off"}>
            <Image
              src="/images/footer-studio.webp"
              alt={ALT}
              width={2560}
              height={740}
              loading="lazy"
              sizes="100vw"
              className={s.image}
            />
            <Lighting />
            <div className={s.overlays} aria-hidden="true">
              <div className={s.region} data-kind="monitors" style={DESKTOP_REGIONS.monitor1}>
                <MonitorOne id="fs-d" />
              </div>
              <div className={s.region} data-kind="monitors" style={DESKTOP_REGIONS.monitor2}>
                <MonitorTwo />
              </div>
              <div className={s.region} data-kind="scope" style={DESKTOP_REGIONS.scope}>
                <Scope />
              </div>
              <div className={s.region} data-kind="smoke" style={DESKTOP_REGIONS.smoke}>
                <Smoke />
              </div>
            </div>
            {DESKTOP_SPOT_ORDER.map((id, index) => (
              <Hotspot
                key={id}
                id={id}
                variant="d"
                spot={DESKTOP_SPOTS[id]}
                open={openId === id}
                index={index}
                onToggle={toggleHotspot}
                onDismiss={dismissPopover}
              >
                <SceneCard id={id} scene={scene} projects={projects} firstName={firstName} email={email} />
              </Hotspot>
            ))}
            {lampHotspot}
          </div>

          {/* Mobile / tablet: 2:1 crop of the workstation; monitor overlays. */}
          <div className={`${s.art} ${s.mobile}`} data-live={live} data-lamp={lampOn ? "on" : "off"}>
            <Image
              src="/images/footer-studio-mobile.webp"
              alt={ALT}
              width={1440}
              height={720}
              loading="lazy"
              sizes="100vw"
              className={s.image}
            />
            <Lighting />
            <div className={s.overlays} aria-hidden="true">
              <div className={s.region} data-kind="monitors" style={MOBILE_REGIONS.monitor1}>
                <MonitorOne id="fs-m" />
              </div>
              <div className={s.region} data-kind="monitors" style={MOBILE_REGIONS.monitor2}>
                <MonitorTwo />
              </div>
            </div>
            {MOBILE_SPOT_ORDER.map((id, index) => (
              <Hotspot
                key={id}
                id={id}
                variant="m"
                spot={MOBILE_SPOTS[id]}
                open={openId === id}
                index={index}
                onToggle={toggleHotspot}
                onDismiss={dismissPopover}
              >
                <SceneCard id={id} scene={scene} projects={projects} firstName={firstName} email={email} />
              </Hotspot>
            ))}
            {lampHotspot}
          </div>
        </motion.div>
      </motion.div>
    </motion.figure>
  );
}
