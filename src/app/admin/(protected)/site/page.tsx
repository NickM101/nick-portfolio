import type { Metadata } from "next";
import type { ReactElement } from "react";
import { requireUser } from "@/lib/auth";
import {
  getAbout,
  getContactMessage,
  getGroups,
  getPublicProfile,
  getScene,
} from "@/lib/data/settings";
import { SiteAboutForm } from "@/components/admin/site-about-form";
import { SiteContactForm } from "@/components/admin/site-contact-form";
import { SiteGroupsForm } from "@/components/admin/site-groups-form";
import { SiteProfileForm } from "@/components/admin/site-profile-form";
import { SiteSceneForm } from "@/components/admin/site-scene-form";
import { AdminHeader, adminCard } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Site content" };

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "about", label: "About" },
  { id: "groups", label: "Expertise groups" },
  { id: "contact-copy", label: "Contact copy" },
  { id: "scene", label: "Footer scene" },
] as const;

export default async function AdminSitePage(): Promise<ReactElement> {
  await requireUser();
  const [profile, about, groups, contact, scene] = await Promise.all([
    getPublicProfile(),
    getAbout(),
    getGroups(),
    getContactMessage(),
    getScene(),
  ]);

  return (
    <>
      <AdminHeader
        eyebrow="Content"
        title="Site content"
        description="Edit the copy, portraits and links that shape the public site. Changes are published as soon as each section is saved."
      />

      <nav aria-label="Site content sections" className="mb-6 flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            {section.label}
          </a>
        ))}
      </nav>

      <div className="space-y-6">
        <section id="profile" className={`${adminCard} scroll-mt-24`} aria-labelledby="site-profile-heading">
          <p className="label text-ember">01 · Profile</p>
          <h2 id="site-profile-heading" className="display mt-2 text-3xl">
            Profile
          </h2>
          <p className="mt-2 mb-6 max-w-3xl text-sm text-muted">
            Name, role, portrait, contact email and social links used in the hero, header, footer and
            contact section. The placeholder-email flag is derived from the address you enter.
          </p>
          <SiteProfileForm profile={profile} />
        </section>

        <section id="about" className={`${adminCard} scroll-mt-24`} aria-labelledby="site-about-heading">
          <p className="label text-ember">02 · About</p>
          <h2 id="site-about-heading" className="display mt-2 text-3xl">
            About
          </h2>
          <p className="mt-2 mb-6 max-w-3xl text-sm text-muted">
            The lede, story paragraphs, timeline, Now card and toolbox shown on the about page and home intro.
          </p>
          <SiteAboutForm about={about} />
        </section>

        <section id="groups" className={`${adminCard} scroll-mt-24`} aria-labelledby="site-groups-heading">
          <p className="label text-ember">03 · Expertise</p>
          <h2 id="site-groups-heading" className="display mt-2 text-3xl">
            Expertise groups
          </h2>
          <p className="mt-2 mb-6 max-w-3xl text-sm text-muted">
            The two halves of the practice shown in the hero and on the expertise page. Each group holds up to
            four disciplines; existing discipline ids are preserved, and new ones are generated from the title.
          </p>
          <SiteGroupsForm groups={groups} />
        </section>

        <section id="contact-copy" className={`${adminCard} scroll-mt-24`} aria-labelledby="site-contact-heading">
          <p className="label text-ember">04 · Contact</p>
          <h2 id="site-contact-heading" className="display mt-2 text-3xl">
            Contact copy
          </h2>
          <p className="mt-2 mb-6 max-w-3xl text-sm text-muted">
            The short invitation shown beside the email button in the contact section. The contact form
            itself is always available on the contact page.
          </p>
          <SiteContactForm message={contact} />
        </section>

        <section id="scene" className={`${adminCard} scroll-mt-24`} aria-labelledby="site-scene-heading">
          <p className="label text-ember">05 · Footer</p>
          <h2 id="site-scene-heading" className="display mt-2 text-3xl">
            Footer scene links
          </h2>
          <p className="mt-2 mb-6 max-w-3xl text-sm text-muted">
            Links behind the hotspots in the footer studio scene. Empty fields show a “coming soon” card.
          </p>
          <SiteSceneForm scene={scene} />
        </section>
      </div>
    </>
  );
}
