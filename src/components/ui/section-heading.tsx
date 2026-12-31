import type { ReactElement, ReactNode } from "react";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  accent: string;
  accentItalic?: boolean;
  /** Hairline above the heading. Defaults to true; turn off for pages with their own top rhythm. */
  divider?: boolean;
  children?: ReactNode;
}

export function SectionHeading({
  index,
  label,
  title,
  accent,
  accentItalic = true,
  divider = true,
  children,
}: SectionHeadingProps): ReactElement {
  return (
    <Reveal
      className={`mb-12 grid gap-6 md:mb-16 md:grid-cols-[1fr_20rem] md:items-end ${
        divider ? "border-t border-current/20 pt-6" : ""
      }`}
    >
      <div>
        <p className="label mb-6 opacity-70">
          ({index}) {label}
        </p>
        <h2 className="display text-balance text-[clamp(2.75rem,6.5vw,5.75rem)]">
          {title} <em className={accentItalic ? "font-normal" : "font-normal not-italic"}>{accent}</em>
        </h2>
      </div>
      {children ? <div className="leading-relaxed opacity-75">{children}</div> : null}
    </Reveal>
  );
}
