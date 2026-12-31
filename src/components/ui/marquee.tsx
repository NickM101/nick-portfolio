import type { CSSProperties, ReactElement, ReactNode } from "react";

interface MarqueeProps {
  children: ReactNode;
  seconds?: number;
  reverse?: boolean;
  className?: string;
}

export function Marquee({
  children,
  seconds = 32,
  reverse = false,
  className = "",
}: MarqueeProps): ReactElement {
  return (
    <div className={`w-full overflow-hidden [contain:inline-size] ${className}`}>
      <div
        className={`marquee flex w-max ${reverse ? "marquee-reverse" : ""}`}
        style={{ "--speed": `${seconds}s` } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
