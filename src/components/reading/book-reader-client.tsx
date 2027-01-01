"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./book-reader.module.css";

interface BookReaderClientProps {
  pages: ReactNode[];
  label: string;
}

interface FlipAnimation {
  from: number;
  to: number;
  direction: 1 | -1;
}

const WIDE_QUERY = "(min-width: 1024px)";
const WHEEL_THRESHOLD = 55;
const WHEEL_LOCK_MS = 800;
const FLIP_FALLBACK_MS = 850;
const INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, option, pre, table, [contenteditable='true']";

function subscribeWide(onChange: () => void): () => void {
  const media = window.matchMedia(WIDE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getWideSnapshot(): boolean {
  return window.matchMedia(WIDE_QUERY).matches;
}

function getWideServerSnapshot(): boolean {
  return false;
}

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pageRange(index: number, spread: number, total: number): string {
  const start = index + 1;
  const end = Math.min(index + spread, total);
  if (start >= end) return `Page ${start} of ${total}`;
  return `Pages ${start}–${end} of ${total}`;
}

export function BookReaderClient({ pages, label }: BookReaderClientProps): ReactElement {
  const isWide = useSyncExternalStore(subscribeWide, getWideSnapshot, getWideServerSnapshot);
  const spread = isWide ? 2 : 1;
  const total = pages.length;

  const [rawIndex, setRawIndex] = useState(0);
  const [animation, setAnimationState] = useState<FlipAnimation | null>(null);
  const animationRef = useRef<FlipAnimation | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wheelAccumRef = useRef(0);
  const wheelLockRef = useRef(0);
  const dragRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const inViewRef = useRef(false);

  const setAnimation = useCallback((next: FlipAnimation | null) => {
    animationRef.current = next;
    setAnimationState(next);
  }, []);

  // Keep the first page of a spread aligned when the viewport crosses the breakpoint.
  const maxStart = Math.max(0, Math.floor((total - 1) / spread) * spread);
  const index = Math.min(Math.max(0, Math.floor(rawIndex / spread) * spread), maxStart);

  const finishAnimation = useCallback(() => {
    const active = animationRef.current;
    if (!active) return;
    animationRef.current = null;
    setRawIndex(active.to);
    setAnimationState(null);
  }, []);

  useEffect(() => {
    if (!animation) return;
    const timeout = window.setTimeout(finishAnimation, FLIP_FALLBACK_MS);
    return () => window.clearTimeout(timeout);
  }, [animation, finishAnimation]);

  const navigate = useCallback(
    (direction: 1 | -1) => {
      if (animationRef.current) return;
      const target = index + direction * spread;
      if (target < 0 || target >= total) return;

      if (prefersReducedMotion()) {
        setRawIndex(target);
        return;
      }

      setAnimation({ from: index, to: target, direction });
    },
    [index, setAnimation, spread, total],
  );

  // Vertical wheel (and trackpad swipes) turn pages horizontally while over the book.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isInteractive(event.target)) return;

      let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      else if (event.deltaMode === 2) delta *= window.innerHeight;
      if (delta === 0) return;

      const direction: 1 | -1 = delta > 0 ? 1 : -1;
      const target = index + direction * spread;

      if (animationRef.current) {
        event.preventDefault();
        return;
      }

      // At the first/last spread, let the page scroll naturally to the rest of the document.
      if (target < 0 || target >= total) {
        wheelAccumRef.current = 0;
        return;
      }

      event.preventDefault();
      const now = performance.now();
      if (now < wheelLockRef.current) return;

      wheelAccumRef.current += delta;
      if (Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD) {
        wheelAccumRef.current = 0;
        wheelLockRef.current = now + WHEEL_LOCK_MS;
        navigate(direction);
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [index, navigate, spread, total]);

  // Arrow keys turn pages while the book is on screen or focused.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0.35);
      },
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      const stage = stageRef.current;
      const activeInside = Boolean(stage && document.activeElement && stage.contains(document.activeElement));
      if (!inViewRef.current && !activeInside) return;

      if (event.key === "ArrowRight") {
        const next = index + spread;
        if (next < total) {
          event.preventDefault();
          navigate(1);
        }
      } else if (event.key === "ArrowLeft") {
        const previous = index - spread;
        if (previous >= 0) {
          event.preventDefault();
          navigate(-1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, navigate, spread, total]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (isInteractive(event.target)) return;
    dragRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const start = dragRef.current;
    dragRef.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (window.getSelection()?.toString()) return;
    navigate(dx < 0 ? 1 : -1);
  };

  const onPointerCancel = (): void => {
    dragRef.current = null;
  };

  const displayIndex = animation ? animation.to : index;
  const canPrevious = (animation ? animation.from : index) > 0;
  const nextBase = animation ? animation.from : index;
  const canNext = nextBase + spread < total;
  const progress = total > 0 ? Math.min(100, ((displayIndex + spread) / total) * 100) : 0;

  // Work out what sits underneath the turning leaf so the flip covers the
  // half of the spread that changes only after the leaf lands.
  let leftPage: ReactNode = pages[index] ?? null;
  let rightPage: ReactNode = spread === 2 ? (pages[index + 1] ?? null) : null;
  let leafFront: ReactNode = null;
  let leafBack: ReactNode = null;

  if (animation) {
    const { from, to, direction } = animation;
    if (spread === 2) {
      if (direction > 0) {
        leftPage = pages[from] ?? null;
        rightPage = pages[to + 1] ?? null;
        leafFront = pages[from + 1] ?? null;
        leafBack = pages[to] ?? null;
      } else {
        leftPage = pages[to] ?? null;
        rightPage = pages[from + 1] ?? null;
        leafFront = pages[from] ?? null;
        leafBack = pages[to + 1] ?? null;
      }
    } else {
      leftPage = pages[to] ?? null;
      rightPage = null;
      leafFront = pages[from] ?? null;
      leafBack = null;
    }
  }

  return (
    <div className={styles.root}>
      <div
        ref={stageRef}
        className={styles.stage}
        role="group"
        aria-roledescription="book"
        aria-label={label}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div className={styles.spread} data-spread={spread}>
          <div className={`${styles.pageSlot} ${styles.leftPage}`} tabIndex={0}>
            <div className={styles.pageBody}>{leftPage ?? <div className={styles.blankPage} />}</div>
          </div>
          {spread === 2 ? (
            <div className={`${styles.pageSlot} ${styles.rightPage}`} tabIndex={0}>
              <div className={styles.pageBody}>{rightPage ?? <div className={styles.blankPage} />}</div>
            </div>
          ) : null}

          {animation ? (
            <div
              key={`${animation.from}-${animation.to}`}
              className={`${styles.leaf} ${animation.direction > 0 ? styles.leafNext : styles.leafPrev}`}
              inert
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) finishAnimation();
              }}
            >
              <div className={`${styles.face} ${styles.faceFront}`}>
                {leafFront ? <div className={styles.pageBody}>{leafFront}</div> : <div className={styles.blankPage} />}
              </div>
              <div className={`${styles.face} ${styles.faceBack}`}>
                {leafBack ? <div className={styles.pageBody}>{leafBack}</div> : <div className={styles.blankPage} />}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navButton}
          aria-label="Prev page"
          aria-disabled={!canPrevious}
          onClick={() => {
            if (canPrevious) navigate(-1);
          }}
        >
          <ChevronLeft size={16} aria-hidden />
          <span>Prev</span>
        </button>

        <div className={styles.meta}>
          <p className={styles.counter} aria-live="polite">
            {pageRange(displayIndex, spread, total)}
          </p>
          <div className={styles.progress} aria-hidden>
            <span className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <button
          type="button"
          className={styles.navButton}
          aria-label="Next page"
          aria-disabled={!canNext}
          onClick={() => {
            if (canNext) navigate(1);
          }}
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
