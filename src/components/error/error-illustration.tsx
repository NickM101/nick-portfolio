"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useMotionPreference } from "../providers";

const INK = "#211a14";
const PAPER = "#f3ebdd";
const CARD = "#faf5ec";
const EMBER = "#a83a14";
const EMBER_SOFT = "#f0a47c";
const NIGHT = "#1d1712";

/** A gear that slowly turns behind the monitor. */
function Gear({
  cx,
  cy,
  r,
  duration,
  reverse = false,
  alive,
}: {
  cx: number;
  cy: number;
  r: number;
  duration: number;
  reverse?: boolean;
  alive: boolean;
}): ReactElement {
  const teeth = Array.from({ length: 8 });
  return (
    <motion.g
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      animate={alive ? { rotate: reverse ? -360 : 360 } : undefined}
      transition={alive ? { duration, repeat: Infinity, ease: "linear" } : undefined}
    >
      {teeth.map((_, index) => (
        <rect
          key={index}
          x={cx - 3.5}
          y={cy - r - 6}
          width="7"
          height="11"
          rx="2.5"
          fill={CARD}
          stroke={INK}
          strokeWidth="2"
          transform={`rotate(${index * 45} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={CARD} stroke={INK} strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r={r * 0.38} fill="none" stroke={INK} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.1} fill={INK} />
    </motion.g>
  );
}

/** Two rising wisps for smoke or steam. */
function Wisp({
  d,
  delay,
  alive,
  stroke = INK,
}: {
  d: string;
  delay: number;
  alive: boolean;
  stroke?: string;
}): ReactElement {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth="2.2"
      strokeLinecap="round"
      initial={false}
      animate={alive ? { y: [2, -22], opacity: [0, 0.55, 0] } : { y: 0, opacity: 0.35 }}
      transition={alive ? { duration: 3.4, delay, repeat: Infinity, ease: "easeOut" } : undefined}
    />
  );
}

/**
 * The "something broke" workshop: a glitching monitor, two turning gears, a
 * loose plug throwing sparks, an antenna LED, drifting smoke and a calming mug.
 * Every part is animated independently so the scene keeps living even when one
 * piece rests.
 */
export function ErrorIllustration(): ReactElement {
  const reduceMotion = useReducedMotion();
  const { enabled } = useMotionPreference();
  const alive = !reduceMotion && enabled;

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="grid-paper relative overflow-hidden rounded-[2rem] border border-line bg-paper-deep/70 p-3 text-ink shadow-[0_30px_80px_-40px_rgba(33,26,20,0.45)] sm:p-5">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-ember/10 blur-[70px]"
        />
        <svg
          viewBox="0 0 560 340"
          role="img"
          aria-label="Illustration of a glitching monitor, turning gears and a loose plug sparking on a workbench."
          className="relative block h-auto w-full"
        >
          <defs>
            <clipPath id="err-screen-clip">
              <rect x="184" y="96" width="192" height="108" rx="5" />
            </clipPath>
          </defs>

          {/* Desk surface */}
          <line x1="54" y1="282" x2="506" y2="282" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />

          {/* Gears tucked behind the monitor */}
          <Gear cx={148} cy={132} r={31} duration={24} alive={alive} />
          <Gear cx={414} cy={112} r={19} duration={15} reverse alive={alive} />

          {/* Mug on the left, steam drifting */}
          <g>
            <path
              d="M114 246 C 132 246 132 264 114 264"
              fill="none"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path d="M76 238 h40 v30 a8 8 0 0 1 -8 8 h-24 a8 8 0 0 1 -8 -8 z" fill={CARD} stroke={INK} strokeWidth="2.2" />
            <path d="M76 248 h40" stroke={INK} strokeWidth="2" opacity="0.35" />
            <ellipse cx="96" cy="282" rx="26" ry="4" fill="none" stroke={INK} strokeWidth="2" opacity="0.4" />
            <Wisp d="M87 228 C 82 218 92 212 87 200" delay={0} alive={alive} />
            <Wisp d="M101 230 C 96 221 106 214 101 204" delay={0.9} alive={alive} />
          </g>

          {/* Monitor stand */}
          <rect x="266" y="220" width="28" height="28" fill={CARD} stroke={INK} strokeWidth="2.2" />
          <rect x="232" y="248" width="96" height="10" rx="5" fill={CARD} stroke={INK} strokeWidth="2.2" />

          {/* Antenna + blinking LED */}
          <path d="M346 84 L 356 56" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <motion.circle
            cx="356"
            cy="54"
            r="4.5"
            fill={EMBER}
            animate={alive ? { opacity: [0.25, 1, 0.25] } : undefined}
            transition={alive ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : undefined}
          />

          {/* Monitor */}
          <rect x="170" y="82" width="220" height="140" rx="14" fill={CARD} stroke={INK} strokeWidth="2.4" />
          <rect x="184" y="96" width="192" height="108" rx="5" fill={NIGHT} />

          {/* Screen content, clipped to the glass */}
          <g clipPath="url(#err-screen-clip)">
            <text
              x="200"
              y="143"
              fill={PAPER}
              fontSize="12.5"
              fontFamily="var(--font-mono), ui-monospace, monospace"
              letterSpacing="0.04em"
            >
              {"> something broke"}
            </text>
            <text
              x="200"
              y="166"
              fill={EMBER_SOFT}
              fontSize="11"
              fontFamily="var(--font-mono), ui-monospace, monospace"
              letterSpacing="0.04em"
              opacity="0.85"
            >
              retrying…
            </text>
            <motion.rect
              x="188"
              y="98"
              width="184"
              height="18"
              fill={PAPER}
              opacity="0.1"
              animate={alive ? { y: [96, 188, 96] } : undefined}
              transition={alive ? { duration: 3.6, repeat: Infinity, ease: "linear" } : undefined}
            />
            <motion.rect
              x="140"
              y="118"
              width="86"
              height="5"
              fill={PAPER}
              animate={alive ? { x: [-100, 220], opacity: [0, 0.4, 0] } : { opacity: 0 }}
              transition={alive ? { duration: 2.8, repeat: Infinity, ease: "linear", repeatDelay: 0.6 } : undefined}
            />
            <motion.rect
              x="220"
              y="180"
              width="110"
              height="8"
              fill={EMBER_SOFT}
              animate={alive ? { x: [90, -220], opacity: [0, 0.35, 0] } : { opacity: 0 }}
              transition={alive ? { duration: 3.4, repeat: Infinity, ease: "linear", repeatDelay: 1.1 } : undefined}
            />
            <motion.rect
              x="200"
              y="155"
              width="7"
              height="13"
              fill={EMBER_SOFT}
              animate={alive ? { opacity: [1, 1, 0, 0, 1] } : undefined}
              transition={alive ? { duration: 1.1, repeat: Infinity, times: [0, 0.45, 0.5, 0.95, 1] } : undefined}
            />
            {[0, 1, 2].map((index) => (
              <circle key={index} cx={352} cy={108 + index * 10} r="2" fill={PAPER} opacity="0.35" />
            ))}
          </g>

          {/* Smoke from the top of the monitor */}
          <Wisp d="M328 78 C 322 68 334 62 328 48" delay={0.2} alive={alive} />
          <Wisp d="M344 78 C 338 70 350 62 344 52" delay={1.4} alive={alive} />

          {/* Warning badge floating beside the screen */}
          <motion.g
            style={{ transformOrigin: "400px 76px" }}
            animate={alive ? { y: [0, -6, 0] } : undefined}
            transition={alive ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : undefined}
          >
            <motion.circle
              cx="400"
              cy="76"
              r="16"
              fill={EMBER}
              animate={alive ? { r: [16, 24], opacity: [0.45, 0] } : { opacity: 0 }}
              transition={alive ? { duration: 2.4, repeat: Infinity, ease: "easeOut" } : undefined}
            />
            <circle cx="400" cy="76" r="16" fill={EMBER} />
            <text
              x="400"
              y="82"
              textAnchor="middle"
              fill={PAPER}
              fontSize="18"
              fontWeight="700"
              fontFamily="var(--font-sans), sans-serif"
            >
              !
            </text>
          </motion.g>

          {/* Loose cable and plug on the right of the desk */}
          <path
            d="M356 222 C 398 234, 412 264, 444 270"
            fill="none"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <motion.g
            style={{ transformOrigin: "448px 270px" }}
            animate={alive ? { rotate: [-5, 5, -5] } : undefined}
            transition={alive ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" } : undefined}
          >
            <rect x="440" y="262" width="22" height="15" rx="4.5" fill={CARD} stroke={INK} strokeWidth="2.2" />
            <path d="M462 266 h9 M462 273 h9" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          </motion.g>

          {/* Sparks near the plug */}
          {alive
            ? [
                { d: "M478 258 l8 -8", delay: 0 },
                { d: "M482 270 l10 1", delay: 0.35 },
                { d: "M477 280 l8 7", delay: 0.7 },
              ].map((spark) => (
                <motion.path
                  key={spark.d}
                  d={spark.d}
                  fill="none"
                  stroke={EMBER}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 0.6] }}
                  transition={{ duration: 1.5, delay: spark.delay, repeat: Infinity, ease: "easeOut" }}
                  style={{ transformOrigin: "476px 270px" }}
                />
              ))
            : null}

          {/* Loose screws on the desk */}
          <circle cx="196" cy="296" r="4" fill={CARD} stroke={INK} strokeWidth="1.8" />
          <path d="M193 296 h6" stroke={INK} strokeWidth="1.5" />
          <circle cx="222" cy="302" r="3" fill={CARD} stroke={INK} strokeWidth="1.8" />
          <path d="M220 302 h4" stroke={INK} strokeWidth="1.4" />

          {/* A little motion dashes to keep the scene lively */}
          <motion.path
            d="M62 154 h16 M70 166 h10"
            stroke={EMBER}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
            animate={alive ? { x: [0, 6, 0], opacity: [0.2, 0.6, 0.2] } : undefined}
            transition={alive ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : undefined}
          />
        </svg>
      </div>
    </div>
  );
}
