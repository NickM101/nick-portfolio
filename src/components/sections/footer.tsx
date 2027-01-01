import type { ReactElement } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowDown, ArrowUpRight, Heart, MapPin, Rss } from "lucide-react";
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
    | "firstName"
    | "lastName"
    | "slogan"
    | "availability"
    | "email"
    | "cv"
    | "socials"
    | "timeZone"
    | "timeZoneLabel"
    | "location"
    | "coordinates"
  >;
  nav: readonly NavItem[];
  scene: SceneLinks;
  projects: readonly Project[];
}

const columnHeading = "label text-paper/50";
const rowLink =
  "group flex min-h-12 items-center justify-between gap-3 py-2.5 text-lg text-paper/80 transition-colors hover:text-paper";
const rowArrow =
  "shrink-0 text-paper/30 transition-all duration-300 ease-out-expo group-hover:text-ember-soft";
const socialLink =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-paper/20 px-4 text-sm text-paper/75 transition-colors hover:border-paper/60 hover:bg-paper hover:text-night";
const socialPlaceholder =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-dashed border-paper/15 px-4 text-sm text-paper/50";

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
      <div className="relative">
        {/* Warm wash so the dark block feels lit from within rather than flat. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-56 left-1/2 h-[34rem] w-[72rem] -translate-x-1/2 rounded-full bg-ember/12 blur-[120px]"
        />

        <div className="shell relative">
          <div className="grid gap-10 border-t border-paper/15 py-12 md:grid-cols-12 md:gap-8 md:py-14">
            {/* Sign-off: name, slogan and socials */}
            <div className="md:col-span-4">
              <p className="display text-[clamp(2rem,3vw,2.75rem)] whitespace-nowrap">
                {profile.firstName}{" "}
                <em className="font-normal">{profile.lastName}</em>
              </p>
              <p className="mt-3 max-w-xs text-base leading-relaxed text-paper/70">{profile.slogan}</p>

              <dl className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-paper/55">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Location</dt>
                  <MapPin size={13} aria-hidden className="shrink-0 text-paper/40" />
                  <dd>{profile.location}</dd>
                </div>
                <span aria-hidden className="text-paper/25">
                  ·
                </span>
                <div>
                  <dt className="sr-only">Coordinates</dt>
                  <dd className="font-mono text-[0.68rem] tracking-tight text-paper/40">{profile.coordinates}</dd>
                </div>
              </dl>

              {profile.socials.length > 0 ? (
                <ul aria-label="Social profiles" className="mt-5 flex flex-wrap items-center gap-2">
                  {profile.socials.map((social) => (
                    <li key={social.label}>
                      {social.href ? (
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${social.label} (opens in new tab)`}
                          className={socialLink}
                        >
                          <SocialIcon label={social.label} size={15} />
                          {social.label}
                        </a>
                      ) : (
                        <span
                          role="img"
                          aria-label={`${social.label} — coming soon`}
                          title={`${social.label} — coming soon`}
                          className={socialPlaceholder}
                        >
                          <SocialIcon label={social.label} size={15} />
                          {social.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <nav aria-labelledby="footer-explore" className="md:col-span-5">
              <h2 id="footer-explore" className={columnHeading}>
                Explore
              </h2>
              <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                {nav.map((item, index) => (
                  <li key={item.id} className="border-b border-paper/10">
                    <Link href={item.href} className={rowLink}>
                      <span className="inline-flex items-baseline gap-3">
                        <span className="label text-[0.6rem] text-paper/35 tabular-nums transition-colors duration-300 group-hover:text-ember-soft">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Roll>{item.label}</Roll>
                      </span>
                      <ArrowUpRight
                        size={15}
                        aria-hidden
                        className={`${rowArrow} group-hover:-translate-y-0.5 group-hover:translate-x-0.5`}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-3">
              <h2 id="footer-contact" className={columnHeading}>
                Get in touch
              </h2>
              <ul className="mt-5 flex flex-col">
                <li className="border-b border-paper/10">
                  <a href={`mailto:${profile.email}`} className={rowLink}>
                    <span className="inline-flex flex-col gap-0.5">
                      <Roll>Email</Roll>
                      <span className="font-mono text-xs tracking-tight text-paper/40 transition-colors duration-300 group-hover:text-ember-soft">
                        {profile.email}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={15}
                      aria-hidden
                      className={`${rowArrow} group-hover:-translate-y-0.5 group-hover:translate-x-0.5`}
                    />
                  </a>
                </li>
                <li className="border-b border-paper/10">
                  <a href={profile.cv} download className={rowLink}>
                    <Roll>Download CV</Roll>
                    <ArrowDown size={15} aria-hidden className={`${rowArrow} group-hover:translate-y-0.5`} />
                  </a>
                </li>
                <li className="border-b border-paper/10">
                  <a href="/rss.xml" className={rowLink}>
                    <Roll>Writing RSS</Roll>
                    <Rss size={15} aria-hidden className={rowArrow} />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="label flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-paper/15 py-4 text-paper/60">
            <span className="inline-flex items-center gap-2">
              © {year} {profile.firstName} {profile.lastName}
              <span aria-hidden className="text-paper/30">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                Made with
                <Heart size={11} aria-hidden className="fill-ember-soft text-ember-soft" />
                <span className="sr-only">love</span>
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <span>
                <span className="sr-only">Local time </span>
                <Clock timeZone={profile.timeZone} /> {profile.timeZoneLabel}
              </span>
              <Link href="/stats" className="transition-colors hover:text-paper">
                Stats
              </Link>
              <MotionToggle />
              <BackToTop />
            </div>
          </div>
        </div>
      </div>

      <FooterScene
        scene={scene}
        projects={projects}
        firstName={profile.firstName}
        email={profile.email}
      />
    </footer>
  );
}
