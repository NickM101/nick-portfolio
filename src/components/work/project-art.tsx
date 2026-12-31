import type { ReactElement } from "react";
import { Sparkles } from "lucide-react";
import type { ProjectArt as ArtKind } from "@/content/types";

const BARS = [38, 62, 48, 80, 58, 94, 72, 86] as const;
const WAVE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
const NODES = [
  [60, 70],
  [340, 60],
  [70, 230],
  [330, 240],
  [200, 30],
  [200, 270],
] as const;

const BACKGROUND: Record<ArtKind, string> = {
  dashboard: "bg-ember",
  network: "bg-[#3a2a20]",
  device: "bg-forest",
};

function Dashboard(): ReactElement {
  return (
    <div className="w-[74%] max-w-md -rotate-3 rounded-2xl bg-card p-4 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)] transition-transform duration-700 ease-out-expo group-hover:rotate-0 group-hover:scale-105 md:p-6">
      <div className="mb-4 flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-ember" />
        <span className="size-2.5 rounded-full bg-ember-soft" />
        <span className="size-2.5 rounded-full bg-paper-deep" />
        <span className="ml-auto font-mono text-[10px] tracking-widest text-muted">OPERATIONS</span>
      </div>
      <div className="flex gap-4">
        <div className="hidden w-1/5 flex-col gap-2.5 sm:flex">
          <span className="h-2 rounded bg-ink/70" />
          <span className="h-2 w-4/5 rounded bg-ink/15" />
          <span className="h-2 w-3/5 rounded bg-ink/15" />
          <span className="h-2 w-4/5 rounded bg-ink/15" />
        </div>
        <div className="flex-1">
          <div className="flex h-24 items-end gap-1.5 border-b border-line md:h-32 md:gap-2.5">
            {BARS.map((height) => (
              <span
                key={height}
                style={{ height: `${height}%` }}
                className="flex-1 origin-bottom scale-y-75 rounded-t-md bg-ember/80 transition-transform duration-700 ease-out-expo group-hover:scale-y-100"
              />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <span className="h-6 rounded-md bg-paper-deep md:h-9" />
            <span className="h-6 rounded-md bg-paper-deep md:h-9" />
            <span className="h-6 rounded-md bg-paper-deep md:h-9" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Network(): ReactElement {
  return (
    <div className="absolute grid aspect-[4/3] h-[78%] place-items-center text-ember-soft transition-transform duration-700 ease-out-expo group-hover:scale-110">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" fill="none">
        {NODES.map(([x, y], index) => (
          <g key={`${x}-${y}`}>
            <path d={`M${x} ${y}L200 150`} stroke="currentColor" opacity="0.3" />
            <path
              d={`M${x} ${y}L200 150`}
              pathLength={200}
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="trace"
              style={{ animationDelay: `${index * -0.55}s` }}
            />
            <circle cx={x} cy={y} r="9" fill="#3a2a20" stroke="currentColor" strokeWidth="2" />
            <circle cx={x} cy={y} r="3" fill="currentColor" />
          </g>
        ))}
      </svg>
      <span className="spin-slow absolute aspect-square w-[34%] rounded-full border border-dashed border-current/60" />
      <span className="relative grid aspect-square w-[22%] place-items-center rounded-full bg-ember text-paper shadow-[0_0_80px_rgb(240_164_124/0.45)]">
        <Sparkles className="size-1/2" strokeWidth={1.5} />
      </span>
    </div>
  );
}

function Device(): ReactElement {
  return (
    <div className="float w-[64%] max-w-xs">
      <div className="relative rotate-3 rounded-3xl border-[10px] border-[#163a30] bg-night p-4 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] transition-transform duration-700 ease-out-expo group-hover:rotate-0 group-hover:scale-105">
        <div className="rounded-xl bg-[#dfe8d6] p-4 font-mono text-forest">
          <p className="text-[10px] tracking-widest">DEVICE STATUS</p>
          <p className="mt-1 text-2xl font-medium md:text-3xl">ONLINE</p>
          <div className="mt-4 flex h-14 items-center gap-1.5 md:h-20">
            {WAVE.map((bar) => (
              <span
                key={bar}
                className="wave-bar h-full flex-1 rounded-full bg-forest/80"
                style={{ animationDelay: `${bar * -0.23}s` }}
              />
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="pulse-dot size-2.5 rounded-full bg-[#6fcf8f]" />
          <span className="ml-auto h-2 w-10 rounded-full bg-paper/20" />
          <span className="h-2 w-6 rounded-full bg-ember-soft" />
        </div>
      </div>
    </div>
  );
}

const ART: Record<ArtKind, () => ReactElement> = {
  dashboard: Dashboard,
  network: Network,
  device: Device,
};

export function ProjectArt({ kind, label }: { kind: ArtKind; label: string }): ReactElement {
  const Art = ART[kind];
  return (
    <div aria-hidden className={`relative grid h-full w-full place-items-center overflow-hidden ${BACKGROUND[kind]}`}>
      <div className="grid-paper absolute inset-0 text-paper opacity-[0.07]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(255_255_255/0.16),transparent_60%)]" />
      <span className="label absolute top-5 left-6 text-paper/75">{label}</span>
      <Art />
    </div>
  );
}
