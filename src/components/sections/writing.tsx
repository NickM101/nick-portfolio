"use client";

import { useState, type ReactElement } from "react";
import { Plus } from "lucide-react";
import type { Article } from "@/content/types";
import { pad } from "@/lib/motion";
import { AccordionPanel } from "../ui/accordion";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "../ui/section-heading";

export function Writing({ articles }: { articles: readonly Article[] }): ReactElement {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <section id="writing" className="shell py-20 md:py-32">
      <SectionHeading index="04" label="Notes & thinking" title="Work in" accent="progress.">
        Technical writing will live here. These are sample drafts for now.
      </SectionHeading>
      <ul className="border-t border-line">
        {articles.map((article, index) => {
          const open = openSlug === article.slug;
          return (
            <li key={article.slug} className="border-b border-line">
              <Reveal delay={index * 0.08}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`note-${article.slug}`}
                  onClick={() => setOpenSlug(open ? null : article.slug)}
                  className="group relative isolate grid w-full grid-cols-[2rem_1fr_2.5rem] items-center gap-4 px-2 py-7 text-left transition-colors duration-300 hover:text-paper md:grid-cols-[4rem_10rem_1fr_2.5rem] md:px-4"
                >
                  <span aria-hidden className="absolute inset-0 -z-10 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-out-expo group-hover:scale-x-100" />
                  <span className="label opacity-60">{pad(index)}</span>
                  <span className="label hidden opacity-70 md:block">
                    {article.topic} · {article.status}
                  </span>
                  <span className="display text-2xl leading-tight transition-transform duration-500 ease-out-expo group-hover:translate-x-3 md:text-4xl">
                    {article.title}
                  </span>
                  <span className={`grid size-10 place-items-center rounded-full border border-current/35 transition-transform duration-500 ${open ? "rotate-45" : ""}`}>
                    <Plus size={18} aria-hidden />
                  </span>
                </button>
                <AccordionPanel id={`note-${article.slug}`} open={open}>
                  <p className="max-w-3xl px-2 py-6 pl-14 text-lg text-muted md:pl-[17rem]">
                    <span className="label mb-2 block md:hidden">{article.topic} · {article.status}</span>
                    {article.excerpt}
                  </p>
                </AccordionPanel>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
