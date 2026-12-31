"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactElement } from "react";
import {
  ArrowRightLeft,
  BrainCircuit,
  CircuitBoard,
  Clock,
  Cpu,
  Database,
  Gauge,
  Layers,
  Network,
  Plus,
  ShieldCheck,
  Wifi,
  Workflow,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { pad } from "@/lib/motion";

type CategoryId = "languages" | "frontend" | "backend" | "ai" | "hardware" | "practices" | "more";

type IconName =
  | "gauge"
  | "database"
  | "network"
  | "clock"
  | "shield"
  | "layers"
  | "migrate"
  | "brain"
  | "workflow"
  | "cpu"
  | "circuit"
  | "wifi"
  | "wrench";

const ICONS: Record<IconName, LucideIcon> = {
  gauge: Gauge,
  database: Database,
  network: Network,
  clock: Clock,
  shield: ShieldCheck,
  layers: Layers,
  migrate: ArrowRightLeft,
  brain: BrainCircuit,
  workflow: Workflow,
  cpu: Cpu,
  circuit: CircuitBoard,
  wifi: Wifi,
  wrench: Wrench,
};

interface Category {
  id: CategoryId;
  title: string;
  blurb: string;
}

interface CatalogEntry {
  category: CategoryId;
  role: string;
  logo?: string;
  icon?: IconName;
}

interface ToolTile {
  name: string;
  role: string;
  logo?: string;
  icon?: IconName;
}

const CATEGORIES: readonly Category[] = [
  { id: "languages", title: "Languages", blurb: "From interfaces and services to firmware and data." },
  { id: "frontend", title: "Frontend", blurb: "Interfaces, interactions and accessible design." },
  { id: "backend", title: "Backend & Data", blurb: "APIs, storage, background work and contracts." },
  { id: "ai", title: "Applied AI", blurb: "Models, retrieval, evaluation and orchestration." },
  { id: "hardware", title: "Hardware & IoT", blurb: "Firmware, devices and connected systems." },
  { id: "practices", title: "Tools & Practices", blurb: "The workflow around shipping and maintaining software." },
  { id: "more", title: "More tools", blurb: "Anything else in the kit." },
];

/** Names are matched loosely (case, spaces and punctuation are ignored), with a monogram fallback. */
const CATALOG: Record<string, CatalogEntry> = {
  // Languages
  typescript: { category: "languages", role: "Language", logo: "/logos/typescript.svg" },
  javascript: { category: "languages", role: "Language", logo: "/logos/javascript.svg" },
  python: { category: "languages", role: "Language", logo: "/logos/python.svg" },
  sql: { category: "languages", role: "Query language", icon: "database" },
  c: { category: "languages", role: "Language", logo: "/logos/c.svg" },
  cplusplus: { category: "languages", role: "Language", logo: "/logos/cplusplus.svg" },

  // Frontend
  react: { category: "frontend", role: "UI library", logo: "/logos/react.svg" },
  nextjs: { category: "frontend", role: "Framework", logo: "/logos/nextjs.svg" },
  tailwindcss: { category: "frontend", role: "Styling", logo: "/logos/tailwindcss.svg" },
  tailwind: { category: "frontend", role: "Styling", logo: "/logos/tailwindcss.svg" },
  html5: { category: "frontend", role: "Markup", logo: "/logos/html5.svg" },
  html: { category: "frontend", role: "Markup", logo: "/logos/html5.svg" },
  css: { category: "frontend", role: "Styling", logo: "/logos/css.svg" },
  css3: { category: "frontend", role: "Styling", logo: "/logos/css.svg" },
  motion: { category: "frontend", role: "Animation", logo: "/logos/motion.svg" },

  // Backend & Data
  nodejs: { category: "backend", role: "Runtime", logo: "/logos/nodejs.svg" },
  node: { category: "backend", role: "Runtime", logo: "/logos/nodejs.svg" },
  fastapi: { category: "backend", role: "APIs", logo: "/logos/fastapi.svg" },
  postgresql: { category: "backend", role: "Database", logo: "/logos/postgresql.svg" },
  postgres: { category: "backend", role: "Database", logo: "/logos/postgresql.svg" },
  sqlite: { category: "backend", role: "Database", logo: "/logos/sqlite.svg" },
  redis: { category: "backend", role: "Cache & queues", logo: "/logos/redis.svg" },
  drizzleorm: { category: "backend", role: "ORM & migrations", logo: "/logos/drizzle.svg" },
  drizzle: { category: "backend", role: "ORM & migrations", logo: "/logos/drizzle.svg" },
  apidesign: { category: "backend", role: "Architecture", icon: "network" },
  apis: { category: "backend", role: "Architecture", icon: "network" },
  datamodelling: { category: "backend", role: "Schema design", icon: "layers" },
  datasystems: { category: "backend", role: "Data systems", icon: "layers" },
  backgroundjobs: { category: "backend", role: "Async work", icon: "clock" },
  authentication: { category: "backend", role: "Security", icon: "shield" },

  // Applied AI
  openai: { category: "ai", role: "LLMs", logo: "/logos/openai.svg" },
  gpt: { category: "ai", role: "LLMs", logo: "/logos/openai.svg" },
  chatgpt: { category: "ai", role: "LLMs", logo: "/logos/openai.svg" },
  anthropic: { category: "ai", role: "LLMs", logo: "/logos/anthropic.svg" },
  claude: { category: "ai", role: "LLMs", logo: "/logos/anthropic.svg" },
  langchain: { category: "ai", role: "RAG", logo: "/logos/langchain.svg" },
  huggingface: { category: "ai", role: "Models", logo: "/logos/huggingface.svg" },
  ollama: { category: "ai", role: "Local models", logo: "/logos/ollama.svg" },
  rag: { category: "ai", role: "Retrieval", icon: "brain" },
  llms: { category: "ai", role: "LLMs", icon: "brain" },
  evaluation: { category: "ai", role: "Evaluation", icon: "gauge" },
  evals: { category: "ai", role: "Evaluation", icon: "gauge" },
  workflowautomation: { category: "ai", role: "Automation", icon: "workflow" },

  // Hardware & IoT
  arduino: { category: "hardware", role: "Embedded", logo: "/logos/arduino.svg" },
  raspberrypi: { category: "hardware", role: "Embedded", logo: "/logos/raspberry-pi.svg" },
  raspberry: { category: "hardware", role: "Embedded", logo: "/logos/raspberry-pi.svg" },
  esp32: { category: "hardware", role: "IoT", logo: "/logos/espressif.svg" },
  espressif: { category: "hardware", role: "IoT", logo: "/logos/espressif.svg" },
  microcontrollers: { category: "hardware", role: "Firmware", icon: "cpu" },
  embedded: { category: "hardware", role: "Embedded", icon: "circuit" },
  embeddedsystems: { category: "hardware", role: "Embedded", icon: "circuit" },
  iot: { category: "hardware", role: "IoT", icon: "wifi" },
  iotintegration: { category: "hardware", role: "IoT", icon: "wifi" },
  prototyping: { category: "hardware", role: "Prototyping", icon: "wrench" },

  // Tools & Practices
  git: { category: "practices", role: "Version control", logo: "/logos/git.svg" },
  github: { category: "practices", role: "Collaboration", logo: "/logos/github.svg" },
  docker: { category: "practices", role: "Containers", logo: "/logos/docker.svg" },
  vercel: { category: "practices", role: "Deployment", logo: "/logos/vercel.svg" },
  playwright: { category: "practices", role: "End-to-end tests", logo: "/logos/playwright.svg" },
  vitest: { category: "practices", role: "Unit tests", logo: "/logos/vitest.svg" },
  sentry: { category: "practices", role: "Observability", logo: "/logos/sentry.svg" },
  postman: { category: "practices", role: "API testing", logo: "/logos/postman.svg" },
  figma: { category: "practices", role: "Design", logo: "/logos/figma.svg" },
};

function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function monogram(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function groupTools(tools: readonly string[]): (Category & { tools: ToolTile[] })[] {
  const buckets = new Map<CategoryId, ToolTile[]>();

  for (const raw of tools) {
    const name = raw.trim();
    if (!name) continue;
    const entry = CATALOG[normalize(name)];
    const tile: ToolTile = {
      name,
      role: entry?.role ?? "Tool",
      logo: entry?.logo,
      icon: entry?.icon,
    };
    const id: CategoryId = entry?.category ?? "more";
    const bucket = buckets.get(id);
    if (bucket) bucket.push(tile);
    else buckets.set(id, [tile]);
  }

  return CATEGORIES.flatMap((category) => {
    const items = buckets.get(category.id);
    return items && items.length > 0 ? [{ ...category, tools: items }] : [];
  });
}

function ToolLogo({ tool, size = 26 }: { tool: ToolTile; size?: number }): ReactElement {
  if (tool.logo) {
    return <Image src={tool.logo} alt="" width={40} height={40} unoptimized className="h-full w-full object-contain" />;
  }
  if (tool.icon) {
    const Icon = ICONS[tool.icon];
    return <Icon size={size} strokeWidth={1.75} aria-hidden className="text-ink" />;
  }
  return (
    <span className="display text-lg text-ink" aria-hidden>
      {monogram(tool.name)}
    </span>
  );
}

const PREVIEW_COUNT = 6;

export function ToolboxGrid({ tools }: { tools: readonly string[] }): ReactElement {
  const groups = useMemo(() => groupTools(tools), [tools]);
  const [activeId, setActiveId] = useState<CategoryId | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const activeIndex = activeId ? groups.findIndex((group) => group.id === activeId) : -1;
  const activeGroup = activeIndex >= 0 ? groups[activeIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeGroup && !dialog.open) dialog.showModal();
    else if (!activeGroup && dialog.open) dialog.close();
  }, [activeGroup]);

  const closeDialog = (): void => {
    setActiveId(null);
  };

  const handleBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === dialogRef.current) closeDialog();
  };

  return (
    <>
      <div className="relative mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group, groupIndex) => {
          const extra = group.tools.length - PREVIEW_COUNT;
          return (
            <button
              key={group.id}
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open ${group.title}: ${group.tools.map((tool) => tool.name).join(", ")}`}
              onClick={() => setActiveId(group.id)}
              className="group flex h-full flex-col rounded-[2rem] border border-paper/12 bg-paper/[0.04] p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-paper/25 hover:bg-paper/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper md:p-6"
            >
              <span className="flex w-full items-start justify-between gap-4">
                <span>
                  <span className="label block text-ember-soft">{pad(groupIndex)}</span>
                  <span className="display mt-2 block text-2xl md:text-[1.9rem]">{group.title}</span>
                </span>
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-paper/25 transition-all duration-300 group-hover:rotate-45 group-hover:border-paper group-hover:bg-paper group-hover:text-ink"
                >
                  <Plus size={16} />
                </span>
              </span>
              <span className="mt-2 block max-w-sm text-sm leading-relaxed text-paper/65">{group.blurb}</span>

              <span className="mt-6 flex flex-wrap items-center gap-2">
                {group.tools.slice(0, PREVIEW_COUNT).map((tool) => (
                  <span
                    key={`${tool.name}-${tool.role}`}
                    className="grid size-10 place-items-center rounded-xl bg-paper p-2 shadow-[0_8px_18px_rgb(0_0_0/0.22)] transition-transform duration-300 group-hover:-translate-y-0.5 md:size-11 md:p-2.5"
                  >
                    <ToolLogo tool={tool} size={22} />
                  </span>
                ))}
                {extra > 0 ? <span className="label pl-1 text-paper/60">+{extra}</span> : null}
              </span>

              <span className="mt-auto block w-full pt-6">
                <span className="flex w-full items-center justify-between gap-4 border-t border-paper/10 pt-4">
                  <span className="label text-paper/60 transition-colors duration-300 group-hover:text-paper">
                    View all {String(group.tools.length).padStart(2, "0")} tools
                  </span>
                  <span className="label text-ember-soft">Open</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        onClose={closeDialog}
        onClick={handleBackdrop}
        aria-labelledby="toolbox-dialog-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-2rem))] overflow-y-auto rounded-[1.5rem] bg-card p-0 text-ink shadow-[0_40px_100px_-30px_rgb(0_0_0/0.65)]"
      >
        {activeGroup ? (
          <div>
            <div className="relative overflow-hidden bg-night px-5 py-5 text-paper md:px-7 md:py-6">
              <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.07]" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="label text-ember-soft">
                    {pad(activeIndex)} — {String(activeGroup.tools.length).padStart(2, "0")} tools
                  </p>
                  <h2 id="toolbox-dialog-title" className="display mt-2 text-[clamp(1.75rem,4vw,2.5rem)]">
                    {activeGroup.title}
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-paper/70">{activeGroup.blurb}</p>
                </div>
                <button
                  type="button"
                  onClick={closeDialog}
                  aria-label="Close dialog"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-paper/30 transition-colors hover:border-paper hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-2 p-4 md:gap-2.5 md:p-6">
              {activeGroup.tools.map((tool) => (
                <li
                  key={`${tool.name}-${tool.role}`}
                  className="flex items-center gap-2.5 rounded-xl bg-paper p-2.5 shadow-[inset_0_0_0_1px_var(--color-line)] md:gap-3 md:p-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card p-2 shadow-[inset_0_0_0_1px_var(--color-line)] md:size-10">
                    <ToolLogo tool={tool} size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="display block text-base leading-tight md:text-lg">{tool.name}</span>
                    <span className="label mt-0.5 block text-[0.6rem] text-muted">{tool.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
