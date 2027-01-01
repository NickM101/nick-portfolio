"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Check, Link2, Mail } from "lucide-react";
import type { SocialLink } from "@/content/types";
import { SocialIcon } from "../ui/social-icon";

interface ArticleShareRailProps {
  title: string;
  excerpt: string;
  url: string;
  /** Configured profile links; shown above the share actions when present. */
  socials?: readonly SocialLink[];
}

function Tooltip({ label }: { label: string }): ReactElement {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-x-1 -translate-y-1/2 rounded-full bg-ink px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.1em] whitespace-nowrap text-paper uppercase opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}

function RailItem({
  href,
  label,
  children,
  external = false,
}: {
  href?: string;
  label: string;
  children: ReactNode;
  external?: boolean;
}): ReactElement {
  const className =
    "group relative grid size-10 place-items-center rounded-full text-ink/55 transition-colors hover:bg-card hover:text-ember focus-visible:bg-card focus-visible:text-ember";
  if (!href) {
    return (
      <span aria-label={`${label} — coming soon`} title={`${label} — coming soon`} className={className}>
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={label}
      className={className}
    >
      {children}
      <Tooltip label={label} />
    </a>
  );
}

export function ArticleShareRail({ title, excerpt, url, socials = [] }: ArticleShareRailProps): ReactElement {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = async (): Promise<void> => {
    const target = typeof window !== "undefined" ? window.location.href : url;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(target);
      } else {
        const input = document.createElement("input");
        input.value = target;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shareUrl = encodeURIComponent(url);
  const shareText = encodeURIComponent(`${title}\n\n${excerpt}`);
  const links = {
    x: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${excerpt}\n\n${url}`)}`,
  };
  const profileLinks = socials.filter((social): social is SocialLink & { href: string } => Boolean(social.href));

  const shareItems = (
    <>
      {profileLinks.map((social) => (
        <li key={`profile-${social.label}`}>
          <RailItem href={social.href} label={social.label} external>
            <SocialIcon label={social.label} size={19} />
          </RailItem>
        </li>
      ))}
      <li>
        <RailItem href={links.x} label="Share on X" external>
          <SocialIcon label="Twitter" size={18} />
        </RailItem>
      </li>
      <li>
        <RailItem href={links.linkedin} label="Share on LinkedIn" external>
          <SocialIcon label="LinkedIn" size={19} />
        </RailItem>
      </li>
      <li>
        <RailItem href={links.facebook} label="Share on Facebook" external>
          <SocialIcon label="Facebook" size={19} />
        </RailItem>
      </li>
      <li>
        <RailItem href={links.email} label="Share by email">
          <Mail size={19} aria-hidden />
        </RailItem>
      </li>
      <li>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={copied ? "Link copied" : "Copy article link"}
          className="group relative grid size-10 place-items-center rounded-full text-ink/55 transition-colors hover:bg-card hover:text-ember focus-visible:bg-card focus-visible:text-ember"
        >
          {copied ? <Check size={19} aria-hidden /> : <Link2 size={19} aria-hidden />}
          <Tooltip label={copied ? "Link copied" : "Copy link"} />
        </button>
      </li>
    </>
  );

  return (
    <>
      <aside
        aria-label="Share this article"
        className="pointer-events-none fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 xl:block"
      >
        <div className="pointer-events-auto flex flex-col items-center">
          <ul className="flex flex-col items-center gap-0.5">{shareItems}</ul>
          <span
            aria-hidden
            className="mt-3 h-40 w-px bg-gradient-to-b from-ink/30 via-ink/15 to-transparent"
          />
        </div>
      </aside>

      <div className="mt-8 flex flex-wrap items-center gap-2 xl:hidden">
        <span className="label mr-1 text-muted">Share</span>
        <ul className="flex flex-wrap items-center gap-1.5">{shareItems}</ul>
      </div>
    </>
  );
}
