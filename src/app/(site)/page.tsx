import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { Hero } from "@/components/hero/hero";
import { HomeIntro } from "@/components/home/home-intro";
import { SelectedWork } from "@/components/home/selected-work";
import { Intro } from "@/components/intro";
import { Contact } from "@/components/sections/contact";
import { Marquee } from "@/components/ui/marquee";
import { SlideDeck } from "@/components/layout/slide-deck";

export default async function Home(): Promise<ReactElement> {
  const { profile, groups, projects, about, contact } = await getSiteContent();
  const disciplines = groups.flatMap((group) => group.disciplines);

  return (
    <>
      <Intro name={`${profile.firstName} ${profile.lastName}`} />
      <SlideDeck
        ariaLabel="Home"
        slides={[
          {
            id: "home-top",
            label: "Intro",
            bleed: true,
            content: <Hero profile={profile} groups={groups} />,
          },
          {
            id: "home-about",
            label: "Who I am",
            className: "bg-paper",
            content: (
              <>
                <div aria-hidden className="bg-ink py-5 text-paper">
                  <Marquee seconds={36}>
                    {["a", "b"].map((copy) =>
                      disciplines.map((discipline) => (
                        <span
                          key={`${copy}-${discipline.id}`}
                          className="display flex items-center gap-8 pr-8 text-3xl whitespace-nowrap italic md:text-4xl"
                        >
                          {discipline.title}
                          <span className="text-2xl text-ember-soft not-italic">✳</span>
                        </span>
                      )),
                    )}
                  </Marquee>
                </div>
                <HomeIntro about={about} profile={profile} />
              </>
            ),
          },
          {
            id: "home-work",
            label: "Selected work",
            className: "bg-paper-deep",
            content: <SelectedWork projects={projects} />,
          },
          {
            id: "home-contact",
            label: "Contact",
            className: "bg-night",
            content: <Contact profile={profile} message={contact} />,
          },
        ]}
      />
    </>
  );
}
