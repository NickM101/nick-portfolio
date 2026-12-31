import type { ReactElement } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { NavItem, Profile, Project, SceneLinks } from "@/content/types";
import { MotionToggle } from "../providers";
import { BackToTop } from "../ui/back-to-top";
import { Clock } from "../ui/clock";
import { FooterScene } from "../ui/footer-scene";
import { Roll } from "../ui/roll";
import { SocialIcon } from "../ui/social-icon";

interface FooterProps {
  profile: Pick<
    Profile,
    "firstName" | "lastName" | "slogan" | "availability" | "email" | "cv" | "socials" | "timeZone" | "timeZoneLabel"
  >;
  nav: readonly NavItem[];
  scene: SceneLinks;
  projects: readonly Project[];
}

const columnHeading = "label text-paper/50";
const columnLink =
  "group inline-flex min-h-11 items-center gap-1.5 text-lg text-paper/75 transition-colors hover:text-paper";
const arrow = "transition-transform duration-300 ease-out-expo";
const iconLink =
  "grid size-11 place-items-center rounded-full border border-paper/25 text-paper/80 transition-colors hover:border-paper/70 hover:bg-paper hover:text-night";
const iconPlaceholder = "grid size-11 place-items-center rounded-full border border-paper/10 text-paper/35";

/** Cached so the prerendered page can read the date without becoming dynamic. */
async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer({ profile, nav, scene, projects }: FooterProps): Promise<ReactElement> {
  const year = await currentYear();

  return (
    <footer className="overflow-hidden bg-night text-paper">
      <div className="shell">
        <div className="grid gap-12 border-t border-paper/15 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-10">
          <div className="max-w-sm sm:col-span-2 lg:col-span-1">
            <p className="text-2xl font-semibold tracking-tight">
              {profile.firstName} {profile.lastName}
            </p>
            <p className="label mt-3 flex items-center gap-2.5 text-paper/70">
              <span aria-hidden className="pulse-dot size-2 shrink-0 rounded-full bg-[#6fcf8f]" />
              {profile.availability}
            </p>
            <p className="mt-3 text-paper/75">{profile.slogan}</p>
            {profile.socials.length > 0 ? (
              <ul aria-label="Social profiles" className="mt-6 flex flex-wrap items-center gap-2.5">
                {profile.socials.map((social) => (
                  <li key={social.label}>
                    {social.href ? (
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${social.label} (opens in new tab)`}
                        className={iconLink}
                      >
                        <SocialIcon label={social.label} />
                      </a>
                    ) : (
                      <span
                        role="img"
                        aria-label={`${social.label} — coming soon`}
                        title={`${social.label} — coming soon`}
                        className={iconPlaceholder}
                      >
                        <SocialIcon label={social.label} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className={columnHeading}>
              Explore
            </h2>
            <ul className="mt-4 flex flex-col items-start">
              {nav.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className={columnLink}>
                    <Roll>{item.label}</Roll>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 id="footer-contact" className={columnHeading}>
              Get in touch
            </h2>
            <ul className="mt-4 flex flex-col items-start">
              <li>
                <a href={`mailto:${profile.email}`} className={columnLink}>
                  <Roll>Email</Roll>
                  <ArrowUpRight size={16} aria-hidden className={`${arrow} group-hover:translate-x-0.5 group-hover:-translate-y-0.5`} />
                </a>
              </li>
              <li>
                <a href={profile.cv} download className={columnLink}>
                  <Roll>Download CV</Roll>
                  <ArrowDown size={16} aria-hidden className={`${arrow} group-hover:translate-y-0.5`} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="label flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-paper/15 py-4 text-paper/70">
          <span>
            © {year} {profile.firstName} {profile.lastName}
          </span>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <span>
              <span className="sr-only">Local time </span>
              <Clock timeZone={profile.timeZone} /> {profile.timeZoneLabel}
            </span>
            <MotionToggle />
            <BackToTop />
          </div>
        </div>
      </div>

      <FooterScene scene={scene} projects={projects} />
    </footer>
  );
}
