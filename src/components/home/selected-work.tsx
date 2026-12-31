import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/types";
import { pad } from "@/lib/motion";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";
import { SectionHeading } from "../ui/section-heading";
import { ProjectArt } from "../work/project-art";

/** A compact proof strip on the homepage; the full case-study view lives on /work. */
export function SelectedWork({ projects }: { projects: readonly Project[] }): ReactElement {
  return (
    <section className="bg-paper-deep py-20 md:py-28">
      <div className="shell">
        <SectionHeading index="02" label="Selected work" title="Proof over" accent="promises.">
          A few systems I’ve been shaping across software, AI and connected hardware.
        </SectionHeading>
        <div className="grid gap-4 md:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.08} className="h-full">
              <Link
                href={`/work?focus=${project.group}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"
              >
                <div className="aspect-[16/10]">
                  <ProjectArt kind={project.art} label={project.category} />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <p className="label flex flex-wrap items-center gap-3 text-muted">
                    <span className={project.group === "digital" ? "text-ember" : "text-forest"}>
                      ({pad(index)})
                    </span>
                    {project.category}
                  </p>
                  <h3 className="display text-3xl">{project.title}</h3>
                  <p className="leading-relaxed text-muted">{project.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 font-medium">
                    Explore {project.group === "digital" ? "digital" : "systems"} work
                    <span className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                      <ArrowUpRight size={16} aria-hidden />
                    </span>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex justify-end">
          <Link href="/work" className="inline-flex items-center gap-2 border-b border-current pb-1 font-medium">
            <Roll>See all work</Roll>
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
