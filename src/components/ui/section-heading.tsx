import type { ReactElement, ReactNode } from "react";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  accent: string;
  children?: ReactNode;
}

export function SectionHeading({
  index,
  label,
  title,
  accent,
  children,
}: SectionHeadingProps): ReactElement {
  return (
    <Reveal className="mb-12 grid gap-6 border-t border-current/20 pt-6 md:mb-16 md:grid-cols-[1fr_20rem] md:items-end">
      <div>
        <p className="label mb-6 opacity-70">
          ({index}) {label}
        </p>
        <h2 className="display text-balance text-[clamp(2.75rem,6.5vw,5.75rem)]">
          {title} <em className="font-normal">{accent}</em>
        </h2>
      </div>
      {children ? <div className="leading-relaxed opacity-75">{children}</div> : null}
    </Reveal>
  );
}
