"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { ChevronDown, ListTree } from "lucide-react";
import type { TocHeading } from "@/lib/article-toc";

interface ArticleTocProps {
  headings: readonly TocHeading[];
}

interface TocSection {
  id: string;
  text: string;
  children: TocHeading[];
}

function groupSections(headings: readonly TocHeading[]): TocSection[] {
  const sections: TocSection[] = [];
  for (const heading of headings) {
    if (heading.level === 2 || sections.length === 0) {
      sections.push({ id: heading.id, text: heading.text, children: [] });
    } else {
      sections[sections.length - 1].children.push(heading);
    }
  }
  return sections;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function useActiveHeading(headings: readonly TocHeading[]): string {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;
    let frame = 0;

    const update = (): void => {
      frame = 0;
      const offset = 150;
      let current = headings[0].id;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offset) {
          current = heading.id;
        } else {
          break;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = headings[headings.length - 1].id;
      }
      setActiveId(current);
    };

    const schedule = (): void => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  return activeId;
}

/** Article scroll progress, measured between the top and bottom of the body copy. */
function useReadingProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = (): void => {
      frame = 0;
      const body = document.getElementById("article-body");
      if (!body) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? clamp(window.scrollY / max) : 0);
        return;
      }
      const rect = body.getBoundingClientRect();
      const start = rect.top + window.scrollY;
      const anchor = window.scrollY + window.innerHeight * 0.38;
      setProgress(clamp((anchor - start) / Math.max(rect.height, 1)));
    };

    const schedule = (): void => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return progress;
}

export function ArticleToc({ headings }: ArticleTocProps): ReactElement {
  const sections = groupSections(headings);
  const activeId = useActiveHeading(headings);
  const progress = useReadingProgress();
  const activeSection =
    sections.find(
      (section) => section.id === activeId || section.children.some((child) => child.id === activeId),
    ) ?? sections[0];
  const activeSectionId = activeSection?.id ?? "";

  const trackRef = useRef<HTMLDivElement | null>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [dotTop, setDotTop] = useState<number | null>(null);

  useEffect(() => {
    let frame = 0;

    const measure = (): void => {
      frame = 0;
      const track = trackRef.current;
      if (!track) return;
      const link = linkRefs.current.get(activeId) ?? linkRefs.current.get(activeSectionId);
      if (!link) return;
      const trackRect = track.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      setDotTop(linkRect.top - trackRect.top + linkRect.height / 2);
    };

    const schedule = (): void => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    schedule();
    const track = trackRef.current;
    const observer = new ResizeObserver(schedule);
    if (track) observer.observe(track);
    window.addEventListener("resize", schedule);
    void document.fonts?.ready.then(schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [activeId, activeSectionId]);

  const percent = Math.round(progress * 100);

  return (
    <>
      <details className="group mb-8 overflow-hidden rounded-2xl border border-line bg-card xl:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2.5">
            <ListTree size={15} aria-hidden className="text-ember" />
            <span className="label text-ink">On this page</span>
          </span>
          <span className="flex items-center gap-3 text-muted">
            <span className="font-mono text-[0.68rem] tabular-nums">{percent}%</span>
            <ChevronDown size={15} aria-hidden className="transition-transform duration-300 group-open:rotate-180" />
          </span>
        </summary>
        <nav aria-label="Table of contents" className="border-t border-line px-5 py-4">
          <div className="max-h-[65vh] overflow-y-auto pr-2 [scrollbar-width:thin]">
            <ol className="space-y-1">
              {sections.map((section) => {
                const sectionActive = section.id === activeSectionId;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      aria-current={section.id === activeId ? "location" : undefined}
                      className={`block rounded-lg px-2.5 py-1.5 text-sm leading-snug transition-colors ${
                        sectionActive ? "bg-paper font-medium text-ember" : "text-ink/75 hover:text-ink"
                      }`}
                    >
                      {section.text}
                    </a>
                    {section.children.length > 0 ? (
                      <ol className="mt-0.5 ml-4 space-y-0.5 border-l border-line pl-4">
                        {section.children.map((child) => (
                          <li key={child.id}>
                            <a
                              href={`#${child.id}`}
                              aria-current={child.id === activeId ? "location" : undefined}
                              className={`block py-1 text-[0.82rem] leading-snug transition-colors ${
                                child.id === activeId
                                  ? "font-medium text-ember"
                                  : "text-muted hover:text-ink"
                              }`}
                            >
                              {child.text}
                            </a>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>
      </details>

      <nav
        aria-label="Table of contents"
        className="sticky top-24 hidden max-h-[calc(100vh-7.5rem)] overflow-y-auto pr-2 [scrollbar-width:thin] xl:block"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="label text-muted">On this page</p>
          <span className="font-mono text-[0.68rem] tabular-nums text-muted">{percent}%</span>
        </div>

        <div ref={trackRef} className="relative">
          <div
            aria-hidden
            className="absolute top-1 bottom-1 left-[7px] w-px overflow-hidden bg-line"
          >
            <span
              className="block w-full bg-ember transition-[height] duration-500 ease-out-expo"
              style={{ height: dotTop !== null ? `${Math.max(dotTop - 4, 0)}px` : "0px" }}
            />
          </div>

          {dotTop !== null ? (
            <span
              aria-hidden
              className="absolute left-[2px] z-10 size-3 rounded-full border-2 border-paper bg-ember shadow-[0_0_0_3px_rgb(168_58_20/0.12)] transition-[top] duration-500 ease-out-expo"
              style={{ top: dotTop - 6 }}
            />
          ) : null}

          <ol className="relative space-y-0.5">
            {sections.map((section) => {
              const active = section.id === activeSectionId;
              return (
                <li key={section.id}>
                  <a
                    ref={(element) => {
                      if (element) linkRefs.current.set(section.id, element);
                      else linkRefs.current.delete(section.id);
                    }}
                    href={`#${section.id}`}
                    aria-current={section.id === activeId ? "location" : undefined}
                    className={`block py-2 pr-2 pl-7 text-[0.84rem] leading-snug transition-colors ${
                      active
                        ? "font-semibold text-ink"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {section.text}
                  </a>
                  {active && section.children.length > 0 ? (
                    <ol className="mb-1.5 ml-[1.1rem] border-l border-line pl-4">
                      {section.children.map((child) => (
                        <li key={child.id}>
                          <a
                            ref={(element) => {
                              if (element) linkRefs.current.set(child.id, element);
                              else linkRefs.current.delete(child.id);
                            }}
                            href={`#${child.id}`}
                            aria-current={child.id === activeId ? "location" : undefined}
                            className={`block py-1 text-[0.78rem] leading-snug transition-colors ${
                              child.id === activeId
                                ? "font-medium text-ember"
                                : "text-muted hover:text-ink"
                            }`}
                          >
                            {child.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
}
