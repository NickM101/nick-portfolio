import type { ReactElement } from "react";

const CODE = [
  "const system = await design(problem);",
  "if (!isUseful(system)) simplify(system);",
  "const context = retrieve(question, docs);",
  "for (const step of pipeline) {",
  "  await evaluate(step, { retries: 3 });",
  "}",
  "export function build(idea: Idea) {",
  "  return ship(test(idea));",
  "}",
  "// keep it easy to operate",
  "api.post('/events', handler);",
  "const answer = ground(model, context);",
] as const;

const TRACES = [
  "M600 60H420l-40 40H220",
  "M600 140H480l-50 50H300l-30 30H120",
  "M600 260H380l-40-40H200",
  "M600 340H460l-60 60H260",
  "M600 440H400l-40 40H160",
  "M600 540H500l-40 40H320l-30 30H180",
  "M600 680H440l-50-50H240",
  "M600 760H360l-40 40H140",
] as const;

export function CodeBackdrop(): ReactElement {
  return (
    <div
      aria-hidden
      data-side="digital"
      className="hero-backdrop pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 overflow-hidden text-paper lg:block"
    >
      <div className="code-stream pl-8 font-mono text-sm leading-8 whitespace-pre opacity-10">
        {[0, 1].map((copy) => (
          <div key={copy}>
            {[0, 1, 2].map((block) =>
              CODE.map((line, index) => (
                <div key={`${block}-${index}`}>
                  {String(block * CODE.length + index + 1).padStart(2, "0")}  {line}
                </div>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CircuitBackdrop(): ReactElement {
  return (
    <div
      aria-hidden
      data-side="systems"
      className="hero-backdrop pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden text-paper lg:block"
    >
      <svg viewBox="0 0 600 860" preserveAspectRatio="xMaxYMid slice" className="h-full w-full" fill="none">
        {TRACES.map((d, index) => (
          <g key={d} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} strokeWidth="1.5" opacity="0.18" />
            <path
              d={d}
              pathLength={200}
              strokeWidth="3"
              opacity="0.35"
              className="trace"
              style={{ animationDelay: `${index * -0.45}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
