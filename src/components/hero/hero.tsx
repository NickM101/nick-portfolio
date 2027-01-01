"use client";

import { memo, useCallback, useRef, useState, type MouseEvent, type PointerEvent, type ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useMotionPreference } from "../providers";
import { ArrowUpRight } from "lucide-react";
import type { DisciplineGroup, DisciplineGroupId, Profile } from "@/content/types";
import { EASE_OUT, delay, pad } from "@/lib/motion";
import { Roll } from "../ui/roll";
import { CircuitBackdrop, CodeBackdrop } from "./backdrops";

interface HeroProps {
  profile: Profile;
  groups: readonly DisciplineGroup[];
}

interface SideProps {
  group: DisciplineGroup;
  index: number;
  active: boolean;
  onHover: (id: DisciplineGroupId | null) => void;
  onToggle: (id: DisciplineGroupId) => void;
}

const Side = memo(function Side({ group, index, active, onHover, onToggle }: SideProps): ReactElement {
  const left = group.id === "digital";
  const pointer = useRef<string>("");
  const router = useRouter();
  const workHref = `/work?focus=${group.id}`;

  const onClick = (event: MouseEvent<HTMLButtonElement>): void => {
    // Mouse users already preview on hover, so a click opens that side’s work.
    if (event.detail > 0 && pointer.current === "mouse") {
      router.push(workHref);
      return;
    }
    onToggle(group.id);
  };

  return (
    <div
      data-side={group.id}
      onPointerEnter={(event) => event.pointerType === "mouse" && onHover(group.id)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHover(null)}
      className={`hero-side relative z-10 order-3 flex flex-col justify-center rounded-3xl border border-line p-6 lg:rounded-none lg:border-0 lg:p-0 ${
        left ? "lg:order-1 lg:items-start" : "lg:order-3 lg:items-end lg:text-right"
      }`}
    >
      <div className={`enter-fade flex flex-col ${left ? "items-start" : "items-start lg:items-end"}`} style={delay(0.45)}>
        <p className="label mb-4">
          ({pad(index)}) {group.title}
        </p>
        <button
          type="button"
          aria-pressed={active}
          aria-label={`Highlight ${group.title}`}
          onPointerDown={(event) => (pointer.current = event.pointerType)}
          onClick={onClick}
          className={`display text-[clamp(3rem,5.2vw,5.25rem)] transition-colors duration-300 ${
            active ? "" : left ? "text-ember" : "text-forest"
          } ${left ? "" : "italic"}`}
        >
          {left ? (
            <>
              <span className="font-mono text-[0.45em] tracking-tighter opacity-60">&lt;</span>
              {group.heroTitle}
              <span className="font-mono text-[0.45em] tracking-tighter opacity-60">/&gt;</span>
            </>
          ) : (
            group.heroTitle
          )}
        </button>
        <p className="mt-5 max-w-xs text-lg leading-snug">{group.summary}</p>
        <ul className={`mt-5 flex flex-wrap gap-2 ${left ? "" : "lg:justify-end"}`}>
          {group.disciplines.map((discipline) => (
            <li key={discipline.id} className="rounded-full border border-current/30 px-3 py-1 text-sm">
              {discipline.title}
            </li>
          ))}
        </ul>
        <Link
          href={workHref}
          aria-label={`Explore ${group.title}`}
          className="mt-7 inline-flex items-center gap-2 border-b border-current/50 pb-1 font-medium"
        >
          <Roll>Explore</Roll>
          <ArrowUpRight size={18} aria-hidden />
        </Link>
      </div>
    </div>
  );
});

function SplitName({ text, offset }: { text: string; offset: number }): ReactElement {
  return (
    <span className="-mx-[0.08em] inline-flex overflow-hidden px-[0.08em] pt-[0.06em] pb-[0.12em] -mb-[0.12em]" aria-hidden>
      {Array.from(text).map((char, index) => (
        <span key={index} className="enter-rise inline-block" style={delay((offset + index) * 0.045)}>
          {char}
        </span>
      ))}
    </span>
  );
}

function FullName({ first, last }: { first: string; last: string }): ReactElement {
  return (
    <>
      <SplitName text={first} offset={0} />{" "}
      <span className="italic lg:ml-[0.12em]">
        <SplitName text={last} offset={first.length} />
      </span>
    </>
  );
}

export function Hero({ profile, groups }: HeroProps): ReactElement {
  const [active, setActive] = useState<DisciplineGroupId | null>(null);
  const ref = useRef<HTMLElement>(null);
  const reduced = !useMotionPreference().enabled;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140]);
  const tiltX = useSpring(0, { stiffness: 120, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 18 });

  const onToggle = useCallback(
    (id: DisciplineGroupId): void => setActive((current) => (current === id ? null : id)),
    [],
  );

  const onMove = (event: PointerEvent<HTMLElement>): void => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    tiltY.set(((event.clientX - box.left) / box.width - 0.5) * 14);
    tiltX.set(((event.clientY - box.top) / box.height - 0.5) * -10);
  };

  const onLeave = (event: PointerEvent<HTMLElement>): void => {
    tiltX.set(0);
    tiltY.set(0);
    if (event.pointerType === "mouse") setActive(null);
  };

  const [first, second] = groups;

  return (
    <section
      ref={ref}
      id="top"
      data-active={active ?? undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="hero relative isolate grid grid-cols-1 gap-5 overflow-hidden px-5 pt-24 pb-10 sm:grid-cols-2 lg:flex lg:min-h-svh lg:flex-col lg:gap-0 lg:p-0"
    >
      {/* Wrappers collapse below lg so the intro can sit above the discipline cards. */}
      <div className="contents lg:relative lg:isolate lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:overflow-hidden lg:pt-20 lg:pb-10">
        <div aria-hidden data-side="digital" className="hero-wash absolute inset-0 bg-ember" />
        <div aria-hidden data-side="systems" className="hero-wash absolute inset-0 bg-forest" />
        <CodeBackdrop />
        <CircuitBackdrop />

        <div className="contents lg:shell lg:relative lg:block">
          <motion.h1
            style={{ y: nameY }}
            aria-label={`${profile.firstName} ${profile.lastName}, ${profile.role}`}
            className="display relative z-0 text-center sm:col-span-2 text-[clamp(4.5rem,21vw,8rem)] leading-[0.9] lg:-mx-[clamp(1.25rem,4vw,3.5rem)] lg:text-[min(15.5vw,24svh,14rem)] lg:whitespace-nowrap"
          >
            <FullName first={profile.firstName} last={profile.lastName} />
            {/* Light copies clipped in step with each colour wash. */}
            <span aria-hidden data-side="digital" className="hero-wash absolute inset-0 text-paper">
              <FullName first={profile.firstName} last={profile.lastName} />
            </span>
            <span aria-hidden data-side="systems" className="hero-wash absolute inset-0 text-paper">
              <FullName first={profile.firstName} last={profile.lastName} />
            </span>
          </motion.h1>

          <div className="contents lg:mt-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-12">
            {first ? <Side group={first} index={0} active={active === first.id} onHover={setActive} onToggle={onToggle} /> : null}

            <div className="order-1 mx-auto [perspective:1000px] sm:col-span-2 lg:order-2 lg:col-span-1">
              <motion.div
                animate={{ rotate: active === "digital" ? -2.5 : active === "systems" ? 2.5 : 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
              >
                <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="relative">
                  <div className="enter-arch relative aspect-[4/5] w-[min(78vw,22rem)] lg:w-[clamp(16rem,min(26vw,44svh),24rem)]" style={delay(0.25)}>
                    <Image
                      src={profile.portrait.src}
                      alt={profile.portrait.alt}
                      fill
                      preload
                      loading="eager"
                      fetchPriority="high"
                      quality={72}
                      sizes="(min-width: 1024px) 24rem, (min-width: 640px) 20rem, 78vw"
                      className="object-cover object-[50%_20%] saturate-[0.9] sepia-[0.12]"
                    />
                    {/* Persona layers sit in the same spot and wipe in behind the colour wash. */}
                    {groups.map((group) =>
                      group.portrait ? (
                        <Image
                          key={group.id}
                          aria-hidden
                          data-side={group.id}
                          src={group.portrait.src}
                          alt=""
                          fill
                          loading="lazy"
                          fetchPriority="low"
                          quality={70}
                          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 20rem, 78vw"
                          className="hero-persona object-cover object-[50%_20%] saturate-[0.9] sepia-[0.12]"
                        />
                      ) : null,
                    )}
                    <div data-side="digital" className="hero-tint absolute inset-0 bg-ember" />
                    <div data-side="systems" className="hero-tint absolute inset-0 bg-forest" />
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {second ? <Side group={second} index={1} active={active === second.id} onHover={setActive} onToggle={onToggle} /> : null}
          </div>
      </div>
      </div>

      <div className="order-2 sm:col-span-2 lg:border-t lg:border-line">
        <div className="enter-fade py-4 text-center lg:shell lg:py-6" style={delay(0.7)}>
          <p className="mx-auto max-w-2xl leading-snug text-balance">{profile.intro}</p>
        </div>
      </div>
    </section>
  );
}
