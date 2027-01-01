"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactElement, type Ref } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import type { NavItem, Profile } from "@/content/types";
import { EASE_IN_OUT, EASE_OUT, delay, pad } from "@/lib/motion";
import { DECK_EVENT, DECK_HOME_EVENT } from "./layout/slide-deck";
import { MotionToggle } from "./providers";
import { Clock } from "./ui/clock";
import { Marquee } from "./ui/marquee";
import { Roll } from "./ui/roll";

const MotionLink = motion.create(Link);

interface HeaderProps {
  nav: readonly NavItem[];
  profile: Pick<Profile, "firstName" | "lastName" | "timeZone" | "timeZoneLabel" | "cv" | "email">;
}

interface HeaderRowProps {
  profile: HeaderProps["profile"];
  open: boolean;
  onHome: (event: MouseEvent<HTMLAnchorElement>) => void;
  onNavigate: () => void;
  onToggle: () => void;
  toggleRef?: Ref<HTMLButtonElement>;
  copy?: boolean;
}

function HeaderRow({ profile, open, onHome, onNavigate, onToggle, toggleRef, copy = false }: HeaderRowProps): ReactElement {
  return (
    <div className="shell enter-fade flex h-18 items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]" style={delay(0.2)}>
      <Link href="/" onClick={onHome} className="display justify-self-start text-2xl">
        {profile.firstName}
        <span className={copy ? "text-paper" : open ? "text-ember-soft" : "text-ember"}>.</span>
      </Link>

      <p className="label hidden text-muted md:block">
        Kenya · <Clock timeZone={profile.timeZone} /> {profile.timeZoneLabel}
      </p>

      <div className="flex items-center gap-6 justify-self-end text-sm font-medium">
        <a href={profile.cv} download className="hidden sm:block">
          <Roll>Download CV</Roll>
        </a>
        <Link href="/contact" onClick={onNavigate} className="hidden sm:block">
          <Roll>Let’s talk</Roll>
        </Link>
        <button
          ref={toggleRef}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className={`group flex h-11 items-center gap-3 rounded-full border px-4 transition-colors ${
            copy || open ? "border-paper/40" : "border-ink/25"
          } ${copy ? "" : open ? "hover:bg-paper/10" : "hover:bg-ink hover:text-paper"}`}
        >
          <span className="label">{open ? "Close" : "Menu"}</span>
          <span className="relative block h-2.5 w-5" aria-hidden>
            <span
              className={`absolute left-0 h-[1.5px] w-full bg-current transition-all duration-300 ${
                open ? "top-1 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute right-0 h-[1.5px] bg-current transition-all duration-300 ${
                open ? "top-1 w-full -rotate-45" : "top-2 w-3/5 group-hover:w-full"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
}

export function Header({ nav, profile }: HeaderProps): ReactElement {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [windowScrolled, setWindowScrolled] = useState(false);
  const [deckInfo, setDeckInfo] = useState({ path: "", active: false, scrolled: false });
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const deckActiveRef = useRef(false);
  const progress = useMotionValue(0);
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, "change", (y: number): void => {
    const previous = scrollY.getPrevious() ?? 0;
    setWindowScrolled(y > 40);
    setHidden(y > previous && y > 400);
  });

  useMotionValueEvent(scrollYProgress, "change", (value: number): void => {
    if (!deckActiveRef.current) progress.set(value);
  });

  useEffect(() => {
    const onDeck = (event: Event): void => {
      const detail = (event as CustomEvent<{ active: boolean; progress: number; scrolled: boolean }>).detail;
      deckActiveRef.current = detail.active;
      setDeckInfo((previous) =>
        previous.path === pathname && previous.active === detail.active && previous.scrolled === detail.scrolled
          ? previous
          : { path: pathname, active: detail.active, scrolled: detail.scrolled },
      );
      if (detail.active) {
        document.documentElement.dataset.deck = "active";
        progress.set(detail.progress);
      } else {
        document.documentElement.removeAttribute("data-deck");
        progress.set(scrollYProgress.get());
      }
    };
    window.addEventListener(DECK_EVENT, onDeck);
    return () => {
      window.removeEventListener(DECK_EVENT, onDeck);
      deckActiveRef.current = false;
    };
  }, [pathname, progress, scrollYProgress]);

  const deckActive = deckInfo.path === pathname && deckInfo.active;
  const deckScrolled = deckInfo.path === pathname && deckInfo.scrolled;
  const scrolled = windowScrolled || (deckActive && deckScrolled);

  const close = useCallback((): void => setOpen(false), []);
  const toggle = useCallback((): void => setOpen((value) => !value), []);

  // On the homepage the logo is already the destination, so it scrolls back up instead.
  const onHome = useCallback(
    (event: MouseEvent<HTMLAnchorElement>): void => {
      setOpen(false);
      if (pathname === "/") {
        event.preventDefault();
        window.dispatchEvent(new Event(DECK_HOME_EVENT));
        window.scrollTo({ top: 0 });
      }
    },
    [pathname],
  );

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    root.style.overflow = "hidden";
    page.forEach((el) => (el.inert = true));
    menuRef.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      page.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string): boolean => pathname === href;

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-ember"
        style={{ scaleX: progress }}
      />
      <motion.header
        data-top={!open && !scrolled ? "" : undefined}
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          open ? "text-paper" : scrolled ? "bg-paper/85 text-ink backdrop-blur-md" : "text-ink"
        }`}
      >
        <HeaderRow profile={profile} open={open} onHome={onHome} onNavigate={close} onToggle={toggle} toggleRef={toggleRef} />
        {/* Light copies clipped in step with each hero colour wash, like the name in the hero. Only the homepage has a hero. */}
        {pathname === "/" ? (
          <>
            <div
              aria-hidden
              inert
              data-header-copy
              data-side="digital"
              className="header-copy pointer-events-none absolute inset-0 text-paper"
            >
              <HeaderRow profile={profile} open={open} onHome={onHome} onNavigate={close} onToggle={toggle} copy />
            </div>
            <div
              aria-hidden
              inert
              data-header-copy
              data-side="systems"
              className="header-copy pointer-events-none absolute inset-0 text-paper"
            >
              <HeaderRow profile={profile} open={open} onHome={onHome} onNavigate={close} onToggle={toggle} copy />
            </div>
          </>
        ) : null}
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={menuRef}
            id="site-menu"
            tabIndex={-1}
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.65, ease: EASE_IN_OUT }}
            className="fixed inset-0 z-40 flex outline-none flex-col overflow-y-auto bg-night pt-24 text-paper"
          >
            <nav aria-label="Main" className="my-auto py-6">
              <ul>
                {nav.map((item, index) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.id} className="overflow-hidden border-b border-paper/10 first:border-t">
                      <MotionLink
                        href={item.href}
                        aria-label={item.label}
                        aria-current={active ? "page" : undefined}
                        onClick={close}
                        initial={{ y: "100%" }}
                        animate={{ y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay: 0.25 + index * 0.06 } }}
                        className="group relative block py-3"
                      >
                        <span className="shell flex items-baseline gap-5 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0">
                          <span className={`label ${active ? "text-ember-soft" : "text-paper/70"}`}>{pad(index)}</span>
                          <span className="display text-[clamp(2.5rem,7.5vh,5rem)]">{item.label}</span>
                        </span>
                        <span
                          aria-hidden
                          className="absolute inset-0 flex items-center bg-ember opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                        >
                          <Marquee seconds={18}>
                            {["a", "b", "c", "d", "e"].map((copy) => (
                              <span key={copy} className="display flex items-center gap-8 pr-8 text-[clamp(2.5rem,7.5vh,5rem)] leading-[1.1] italic">
                                {item.label}
                                <span className="text-[0.5em] not-italic">✳</span>
                              </span>
                            ))}
                          </Marquee>
                        </span>
                      </MotionLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              className="shell label flex flex-wrap items-center justify-between gap-4 pb-8 text-paper/70"
            >
              <a href={`mailto:${profile.email}`} className="hover:text-paper">
                {profile.email}
              </a>
              <MotionToggle />
              <a href={profile.cv} download className="hover:text-paper">
                Download CV ↓
              </a>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
