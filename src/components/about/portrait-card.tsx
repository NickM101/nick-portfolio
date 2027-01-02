"use client";

import { useEffect, useState, type PointerEvent, type ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Profile } from "@/content/types";

interface GalleryPhoto {
  src: string;
  alt: string;
  position: string;
}

const GALLERY: readonly GalleryPhoto[] = [
  { src: "/images/about/nick-01.webp", alt: "Nick in a blue jumper and cap outdoors", position: "50% 42%" },
  { src: "/images/about/nick-02.webp", alt: "Nick in a plaid shirt on a sunny path", position: "50% 26%" },
  { src: "/images/about/nick-03.webp", alt: "Nick in a red t-shirt on a garden walkway", position: "50% 20%" },
  { src: "/images/about/nick-04.webp", alt: "Nick in black on a garden path", position: "50% 28%" },
  { src: "/images/about/nick-05.webp", alt: "Nick with arms crossed overlooking hills", position: "50% 28%" },
  { src: "/images/about/nick-06.webp", alt: "Nick in sunglasses with hills behind him", position: "50% 40%" },
  { src: "/images/about/nick-07.webp", alt: "Nick by a stone wall with a valley view", position: "50% 30%" },
  { src: "/images/about/nick-08.webp", alt: "Nick with arms raised against a cloudy sky", position: "50% 34%" },
  { src: "/images/about/nick-09.webp", alt: "Nick at a viewpoint above the hills", position: "50% 34%" },
];

const FLIP_INTERVAL_MS = 1400;

export function AboutPortraitCard({ profile }: { profile: Profile }): ReactElement {
  const [hovering, setHovering] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!hovering) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current >= GALLERY.length ? 1 : current + 1));
    }, FLIP_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [hovering]);

  const handleEnter = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.pointerType !== "mouse") return;
    setHovering(true);
    setIndex(1);
  };

  const handleLeave = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.pointerType !== "mouse") return;
    setHovering(false);
    setIndex(0);
  };

  const nextPhoto = (): void => {
    setIndex((current) => (current >= GALLERY.length ? 1 : current + 1));
  };

  const photoActive = index > 0;
  const name = `${profile.firstName} ${profile.lastName}`;

  return (
    <div
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      className="relative flex min-h-[30rem] flex-col overflow-hidden rounded-[2.5rem] bg-ember p-7 text-paper md:p-9 lg:h-[calc(100dvh-12rem)] lg:min-h-[34rem] lg:max-h-[46rem]"
    >
      {/* The default ember composition fades away while the photographs take over. */}
      <div
        aria-hidden
        className={`grid-paper pointer-events-none absolute inset-0 text-paper transition-opacity duration-700 ${
          photoActive ? "opacity-0" : "opacity-[0.09]"
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgb(255_255_255/0.18),transparent_58%)] transition-opacity duration-700 ${
          photoActive ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Full-bleed photo gallery layers */}
      <div className="pointer-events-none absolute inset-0">
        {GALLERY.map((photo, photoIndex) => {
          const active = index === photoIndex + 1;
          return (
            <div
              key={photo.src}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                active ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src={photo.src}
                alt={active ? photo.alt : ""}
                fill
                loading="lazy"
                sizes="(min-width: 1024px) 36rem, 100vw"
                className="object-cover"
                style={{ objectPosition: photo.position }}
              />
            </div>
          );
        })}
        <div
          aria-hidden
          className={`absolute inset-0 bg-[linear-gradient(180deg,rgb(29_23_18/0.55)_0%,rgb(29_23_18/0.12)_38%,rgb(29_23_18/0.78)_100%)] transition-opacity duration-700 ${
            photoActive ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      <div
        aria-hidden
        className={`spin-slow pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-dashed border-paper/30 transition-opacity duration-700 ${
          photoActive ? "opacity-0" : "opacity-100"
        }`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <p className="flex max-w-[15rem] items-start gap-2.5 rounded-2xl border border-paper/20 bg-ink/25 px-3.5 py-2 text-[0.7rem] leading-snug font-medium tracking-wide text-paper backdrop-blur-sm">
          <span aria-hidden className="pulse-dot mt-1.5 size-2 shrink-0 rounded-full bg-[#8fe0a8]" />
          <span>{profile.availability || "Open to work"}</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <p className="rounded-full border border-paper/25 bg-ink/20 px-3 py-1.5 text-[0.65rem] font-medium tracking-[0.1em] uppercase backdrop-blur-sm">
            {photoActive ? `${String(index).padStart(2, "0")} / ${String(GALLERY.length).padStart(2, "0")}` : profile.yearsOfExperience}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-6 max-w-[16rem]">
        <p className="text-[0.65rem] font-medium tracking-[0.14em] text-paper/70 uppercase">Currently exploring</p>
        <p className="mt-1.5 text-sm leading-snug text-paper/95">
          {profile.currentlyExploring || "Applied AI and connected systems."}
        </p>
        {profile.location ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-paper/80">
            <MapPin size={13} aria-hidden />
            {profile.location}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={nextPhoto}
        aria-label={photoActive ? `Next photo (${index} of ${GALLERY.length})` : "Show photos — Hover or tap to flip"}
        className="relative z-10 mt-4 min-h-0 flex-1 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
      >
        <div
          aria-hidden={photoActive}
          className={`absolute inset-0 transition-all duration-700 ease-out-expo ${
            photoActive ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <Image
            src={profile.portrait.src}
            alt={profile.portrait.alt}
            fill
            priority
            sizes="(min-width: 1024px) 36rem, 100vw"
            className="object-contain object-bottom drop-shadow-[0_28px_50px_rgb(0_0_0/0.4)]"
          />
        </div>
        <span
          className={`label pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-paper/30 bg-ink/35 px-3.5 py-1.5 text-[0.62rem] whitespace-nowrap text-paper backdrop-blur-sm transition-opacity duration-300 ${
            photoActive ? "opacity-0" : "opacity-100"
          }`}
        >
          Hover or tap to flip
        </span>
      </button>

      <div className="relative z-10 mt-4 flex items-end justify-between gap-4 border-t border-paper/25 pt-5">
        <div>
          <p className="display text-3xl md:text-4xl">{name}</p>
          <p className="mt-1.5 text-sm text-paper/90">{profile.role}</p>
        </div>
        <Link
          href="/contact"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Work with me
          <ArrowUpRight size={14} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
