import type { ReactElement } from "react";

export function Intro({ name }: { name: string }): ReactElement {
  return (
    <div className="intro" aria-hidden>
      <div className="text-center whitespace-nowrap">
        <div className="overflow-hidden pb-2">
          <p className="intro-word display text-5xl italic">{name}</p>
        </div>
        <div className="mt-6 h-px bg-paper/20">
          <div className="intro-bar h-px bg-ember-soft" />
        </div>
        <p className="label mt-4 text-paper/60">Portfolio</p>
      </div>
    </div>
  );
}
