"use client";

import { useEffect, useRef, type ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import type { Project } from "@/content/types";
import { ProjectArt } from "./project-art";

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectDialog({ project, onClose }: ProjectDialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (project && dialog && !dialog.open) dialog.showModal();
  }, [project]);

  const close = (): void => ref.current?.close();

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && close()}
      aria-labelledby="project-dialog-title"
      className="m-auto max-h-[90svh] w-[min(56rem,calc(100%-2rem))] overflow-y-auto rounded-3xl bg-paper text-ink [scrollbar-width:thin]"
    >
      {project ? (
        <div className="relative">
          <div className="sticky top-0 z-10 flex h-0 justify-end">
            <button
              type="button"
              onClick={close}
              aria-label="Close project"
              className="mt-4 mr-4 grid shrink-0 size-11 place-items-center rounded-full bg-paper transition-transform duration-300 hover:rotate-90"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className="h-64 md:h-80">
            <ProjectArt kind={project.art} label={project.category} />
          </div>
          <div className="p-6 md:p-10">
            <h3 id="project-dialog-title" className="display text-4xl md:text-6xl">
              {project.title}
            </h3>
            <p className="mt-4 max-w-xl text-lg text-muted">{project.summary}</p>
            <dl className="mt-8 grid gap-4 border-y border-line py-5 sm:grid-cols-3">
              {project.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="label text-muted">{fact.label}</dt>
                  <dd className="mt-1 font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {project.isPlaceholder ? (
              <p className="mt-8 text-sm text-muted">This is a sample case study. The finished version will cover:</p>
            ) : null}
            <ol className="mt-4 grid gap-6 sm:grid-cols-3">
              {project.outline.map((step, index) => (
                <li key={step.label}>
                  <span className="label text-ember">0{index + 1}</span>
                  <p className="display mt-2 text-2xl">{step.label}</p>
                  <p className="mt-2 text-muted">{step.value}</p>
                </li>
              ))}
            </ol>
            <Link href="/contact" onClick={close} className="mt-10 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-paper">
              Discuss something similar <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
