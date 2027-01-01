import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { ContactIntro } from "@/components/sections/contact-intro";
import { ContactForm } from "@/components/sections/contact-form";
import { ContactWorkingTogether } from "@/components/sections/contact-working-together";
import { SlideDeck } from "@/components/layout/slide-deck";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Nick Munene about engineering roles, collaborations or a good problem.",
};

export default async function ContactPage(): Promise<ReactElement> {
  const { profile, contact } = await getSiteContent();

  return (
    <div className="bg-paper">
      <SlideDeck
        ariaLabel="Contact"
        slides={[
          {
            id: "contact-page",
            label: "Contact",
            className: "bg-paper",
            content: <ContactIntro profile={profile} message={contact} />,
          },
          {
            id: "contact-working-together",
            label: "Working together",
            className: "bg-paper-deep",
            content: <ContactWorkingTogether profile={profile} />,
          },
          {
            id: "contact-form-slide",
            label: "Send a note",
            className: "bg-night",
            content: (
              <section
                id="send-a-note"
                aria-labelledby="send-a-note-title"
                className="relative overflow-hidden rounded-t-[2.5rem] bg-night text-paper"
              >
                <div
                  aria-hidden
                  className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.045]"
                />
                <div className="shell relative py-16 md:py-24">
                  <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                      <p className="label text-ember-soft">(07) Start a conversation</p>
                      <h2
                        id="send-a-note-title"
                        className="display mt-5 text-balance text-[clamp(2.5rem,5vw,4.25rem)]"
                      >
                        Answer a few <em className="font-normal text-ember-soft">quick questions.</em>
                      </h2>
                      <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/70">
                        One question at a time, like a conversation. It takes about a minute, and you can go back and
                        edit any answer before sending.
                      </p>

                      <ul className="mt-8 space-y-3 text-sm text-paper/70">
                        <li className="flex items-start gap-3">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ember-soft" />
                          No account, attachments or long forms
                        </li>
                        <li className="flex items-start gap-3">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ember-soft" />
                          Your contact details are only used to reply
                        </li>
                        <li className="flex items-start gap-3">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ember-soft" />
                          Prefer email? Write to{" "}
                          <a
                            href={`mailto:${profile.email}`}
                            className="font-medium text-paper underline decoration-paper/30 underline-offset-2 transition-colors hover:decoration-paper"
                          >
                            {profile.email}
                          </a>
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-[2rem] border border-paper/12 bg-paper/[0.04] p-6 sm:p-8 md:p-10">
                      <ContactForm />
                    </div>
                  </div>
                </div>
              </section>
            ),
          },
        ]}
      />
    </div>
  );
}
