"use client";

import { useState, type ReactElement } from "react";
import { BrainCircuit, CodeXml, Cpu, Plus, Workflow, type LucideIcon } from "lucide-react";
import type { Discipline, DisciplineGroup, DisciplineGroupId, DisciplineIcon } from "@/content/types";
import { pad } from "@/lib/motion";
import { AccordionPanel } from "../ui/accordion";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "../ui/section-heading";

const ICONS: Record<DisciplineIcon, LucideIcon> = {
  code: CodeXml,
  brain: BrainCircuit,
  cpu: Cpu,
  workflow: Workflow,
};

const THEME: Record<DisciplineGroupId, { fill: string; text: string }> = {
  digital: { fill: "bg-ember", text: "text-ember" },
  systems: { fill: "bg-forest", text: "text-forest" },
};

interface RowProps {
  discipline: Discipline;
  group: DisciplineGroupId;
  open: boolean;
  onToggle: () => void;
}

function Row({ discipline, group, open, onToggle }: RowProps): ReactElement {
  const Icon = ICONS[discipline.icon];
  const panelId = `panel-${discipline.id}`;

  return (
    <li className={`relative isolate overflow-hidden border-b border-line transition-colors duration-500 ${open ? "text-paper" : ""}`}>
      <span
        aria-hidden
        className={`absolute inset-0 -z-10 origin-bottom transition-transform duration-500 ease-out-expo ${THEME[group].fill} ${open ? "scale-y-100" : "scale-y-0"}`}
      />
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-center gap-4 px-4 py-6 text-left md:px-6"
        >
          <Icon size={22} aria-hidden className={`shrink-0 transition-transform duration-500 group-hover:-rotate-12 ${open ? "" : THEME[group].text}`} />
          <span className="display flex-1 text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight transition-transform duration-500 ease-out-expo group-hover:translate-x-2">
            {discipline.title}
          </span>
          <span className={`grid size-10 shrink-0 place-items-center rounded-full border border-current/35 transition-transform duration-500 ease-out-expo ${open ? "rotate-[135deg]" : ""}`}>
            <Plus size={18} aria-hidden />
          </span>
        </button>
      </h4>
      <AccordionPanel id={panelId} open={open}>
        <div className="px-4 pb-8 md:pr-16 md:pl-[3.875rem]">
          <p className="max-w-lg text-lg leading-relaxed opacity-90">{discipline.summary}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {discipline.focus.map((item) => (
              <li key={item} className="label rounded-full border border-current/35 px-3 py-1.5">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </AccordionPanel>
    </li>
  );
}

function Group({ group, index }: { group: DisciplineGroup; index: number }): ReactElement {
  const [openId, setOpenId] = useState<string | null>(group.disciplines[0]?.id ?? null);

  return (
    <div id={`group-${group.id}`} className="scroll-mt-6">
      <Reveal delay={index * 0.12}>
        <h3 className={`label mb-4 flex items-center gap-3 ${THEME[group.id].text}`}>
          <span className={`size-2.5 rounded-full ${THEME[group.id].fill}`} />
          {pad(index)} — {group.title}
        </h3>
        <ul className="border-t border-line">
          {group.disciplines.map((discipline) => (
            <Row
              key={discipline.id}
              discipline={discipline}
              group={group.id}
              open={openId === discipline.id}
              onToggle={() => setOpenId((current) => (current === discipline.id ? null : discipline.id))}
            />
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

export function Expertise({ groups }: { groups: readonly DisciplineGroup[] }): ReactElement {
  return (
    <section id="expertise" className="shell py-20 md:py-32">
      <SectionHeading index="01" label="What I work across" title="Different disciplines." accent="One mindset.">
        I enjoy the space where software, intelligence and the physical world meet.
      </SectionHeading>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-10">
        {groups.map((group, index) => (
          <Group key={group.id} group={group} index={index} />
        ))}
      </div>
    </section>
  );
}
