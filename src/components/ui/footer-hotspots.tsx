"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import s from "./footer-scene.module.css";

export type HotspotId = "work" | "music" | "prints" | "scope" | "writing" | "expertise";
export type MobileHotspotId = Exclude<HotspotId, "scope">;

export interface HotspotSpot {
  /** Short label shown in the hover/focus chip. */
  readonly label: string;
  /** Hit area as percentages of the source image. */
  readonly rect: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  /** Marker dot position as percentages of the source image. */
  readonly marker: { readonly x: number; readonly y: number };
}

/* Geometry measured against public/images/footer-studio.webp (2560x740). */
export const DESKTOP_SPOTS: Record<HotspotId, HotspotSpot> = {
  work: { label: "Work", rect: { left: 8.55, top: 48.5, width: 16.8, height: 20.8 }, marker: { x: 12.7, y: 48.4 } },
  music: { label: "Playlist", rect: { left: 48.8, top: 14.8, width: 2.8, height: 10.4 }, marker: { x: 50.0, y: 17.6 } },
  prints: { label: "Prints", rect: { left: 48.2, top: 50.6, width: 9.8, height: 28.4 }, marker: { x: 52.9, y: 52.3 } },
  scope: { label: "Hardware", rect: { left: 72.9, top: 59.6, width: 8.4, height: 18.6 }, marker: { x: 74.6, y: 61.0 } },
  writing: { label: "Writing", rect: { left: 6.1, top: 9.2, width: 14.4, height: 17.9 }, marker: { x: 7.4, y: 10.5 } },
  expertise: { label: "Expertise", rect: { left: 76.1, top: 33.7, width: 14.9, height: 30.5 }, marker: { x: 77.4, y: 35.2 } },
};

/* Geometry measured against public/images/footer-studio-mobile.webp (1440x720).
   No oscilloscope in this crop. Small objects keep a comfortable touch rect. */
export const MOBILE_SPOTS: Record<MobileHotspotId, HotspotSpot> = {
  work: { label: "Work", rect: { left: 9.5, top: 46.6, width: 29.9, height: 21.8 }, marker: { x: 10.9, y: 47.4 } },
  music: { label: "Playlist", rect: { left: 77.9, top: 6.3, width: 11.3, height: 22.6 }, marker: { x: 83.5, y: 17.5 } },
  prints: { label: "Prints", rect: { left: 79.5, top: 49.0, width: 17.5, height: 32.0 }, marker: { x: 89.0, y: 48.5 } },
  writing: { label: "Writing", rect: { left: 5.5, top: 7.0, width: 14.0, height: 17.0 }, marker: { x: 7.0, y: 9.0 } },
  expertise: { label: "Expertise", rect: { left: 71.0, top: 31.9, width: 21.3, height: 17.0 }, marker: { x: 72.4, y: 33.4 } },
};

export const DESKTOP_SPOT_ORDER: readonly HotspotId[] = ["writing", "work", "music", "prints", "scope", "expertise"];
export const MOBILE_SPOT_ORDER: readonly MobileHotspotId[] = ["writing", "work", "music", "expertise", "prints"];

/** Keep the label chip inside the art by flipping it toward whichever side has room. */
function chipPlacement(x: number, y: number): "left" | "right" | "above" | "below" {
  if (x < 22) return "right";
  if (x > 78) return "left";
  if (y < 25) return "below";
  return "above";
}

interface PopoverProps {
  id: string;
  popoverId: string;
  label: string;
  anchorRef: RefObject<HTMLDivElement | null>;
  onClose: (refocus: boolean) => void;
  children: ReactNode;
}

/** Floating card positioned inside the art, clamped so it never leaves the illustration. */
function Popover({ id, popoverId, label, anchorRef, onClose, children }: PopoverProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; maxHeight: number } | null>(null);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const anchor = anchorRef.current;
    const art = anchor?.offsetParent;
    if (!card || !anchor || !(art instanceof HTMLElement)) return;

    const place = (): void => {
      const aw = art.clientWidth;
      const ah = art.clientHeight;
      const cw = card.offsetWidth;
      const ch = card.offsetHeight;
      if (!aw || !ah || !cw || !ch) return;

      const pad = 10;
      const gap = 10;
      const al = anchor.offsetLeft;
      const at = anchor.offsetTop;
      const awd = anchor.offsetWidth;
      const ahd = anchor.offsetHeight;

      const left = Math.max(pad, Math.min(al + awd / 2 - cw / 2, aw - cw - pad));
      const below = at + ahd + gap;
      const above = at - gap - ch;
      let top: number;
      if (below + ch <= ah - pad) top = below;
      else if (above >= pad) top = above;
      else top = Math.max(pad, Math.min(at + ahd / 2 - ch / 2, ah - ch - pad));

      setPos({ left: left - al, top: top - at, maxHeight: Math.max(80, ah - pad * 2) });
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(art);
    observer.observe(card);
    return () => observer.disconnect();
  }, [anchorRef]);

  return (
    <motion.div
      ref={cardRef}
      id={popoverId}
      role="dialog"
      aria-label={label}
      data-popover={id}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      style={{
        left: pos?.left ?? 0,
        top: pos?.top ?? 0,
        maxHeight: pos?.maxHeight,
        visibility: pos ? "visible" : "hidden",
      }}
      className={`absolute z-30 ${
        id === "music" ? "w-[min(20rem,calc(100vw-2rem))]" : "w-[min(18rem,calc(100vw-2rem))]"
      } overflow-y-auto overscroll-contain rounded-2xl border border-ink/10 bg-paper p-4 text-ink shadow-[0_22px_60px_-12px_rgba(0,0,0,0.75)]`}
    >
      {children}
      <button
        type="button"
        aria-label="Close"
        onClick={() => onClose(true)}
        className="absolute top-3 right-3 grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
      >
        <X size={14} aria-hidden />
      </button>
    </motion.div>
  );
}

interface HotspotProps {
  id: HotspotId;
  variant: "d" | "m";
  spot: HotspotSpot;
  open: boolean;
  index: number;
  onToggle: (id: HotspotId, trigger: HTMLButtonElement | null) => void;
  onDismiss: (refocus: boolean) => void;
  children: ReactNode;
}

/** An invisible button over one object in the illustration, with its marker, label and card. */
export function Hotspot({
  id,
  variant,
  spot,
  open,
  index,
  onToggle,
  onDismiss,
  children,
}: HotspotProps): ReactElement {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { rect, marker, label } = spot;
  const popoverId = `scene-${variant}-${id}-card`;

  const style = {
    left: `${rect.left}%`,
    top: `${rect.top}%`,
    width: `${rect.width}%`,
    height: `${rect.height}%`,
    "--mx": `${((marker.x - rect.left) / rect.width) * 100}%`,
    "--my": `${((marker.y - rect.top) / rect.height) * 100}%`,
    "--ping": `${-(index * 0.55).toFixed(2)}s`,
  } as CSSProperties;

  return (
    <div
      ref={wrapRef}
      className={`${s.hotspot} ${open ? s.hotspotOpen : ""}`}
      data-chip={chipPlacement(marker.x, marker.y)}
      data-open={open ? "true" : "false"}
      style={style}
    >
      <button
        type="button"
        className={s.hotspotButton}
        data-hotspot={id}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={(event) => onToggle(id, event.currentTarget)}
      />
      <span className={s.marker} aria-hidden="true" />
      <span className={s.chip} aria-hidden="true">
        {label}
      </span>
      {open ? (
        <Popover id={id} popoverId={popoverId} label={label} anchorRef={wrapRef} onClose={onDismiss}>
          {children}
        </Popover>
      ) : null}
    </div>
  );
}
