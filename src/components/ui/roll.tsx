import type { ReactElement } from "react";

/** Text that rolls upward when its parent link or button is hovered. */
export function Roll({ children }: { children: string }): ReactElement {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}
