import type { ReactElement, ReactNode } from "react";
import styles from "./slide-deck.module.css";

export const DECK_EVENT = "nm:deck";
export const DECK_HOME_EVENT = "nm:deck-home";

export interface Slide {
  id: string;
  label: string;
  content: ReactNode;
  /** Extra classes for the section itself (e.g. a background colour). */
  className?: string;
  /** Skip the top offset that clears the fixed header (used by the full-height hero). */
  bleed?: boolean;
}

interface SlideDeckProps {
  slides: readonly Slide[];
  ariaLabel?: string;
  className?: string;
}

/**
 * Renders a page's sections as a normal vertical flow. Kept under the same
 * component name so pages can compose section stacks without horizontal
 * scroll-jacking.
 */
export function SlideDeck({ slides, ariaLabel, className }: SlideDeckProps): ReactElement {
  return (
    <div className={`${styles.root} ${className ?? ""}`} role="region" aria-label={ariaLabel} data-slide-deck>
      {slides.map((slide) => (
        <section
          key={slide.id}
          id={slide.id}
          aria-label={slide.label}
          className={`${styles.slide} ${slide.bleed ? styles.bleed : ""} ${slide.className ?? ""}`}
        >
          <div className={styles.inner}>{slide.content}</div>
        </section>
      ))}
    </div>
  );
}
