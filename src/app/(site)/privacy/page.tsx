import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { SlideDeck } from "@/components/layout/slide-deck";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Nick Munene handles contact messages and visitor data on this site.",
};

export default async function PrivacyPage(): Promise<ReactElement> {
  const { profile } = await getSiteContent();
  const name = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <SlideDeck
      ariaLabel="Privacy"
      slides={[
        {
          id: "privacy",
          label: "Privacy",
          className: "bg-paper",
          content: (
            <article className="shell max-w-3xl py-12 md:py-20">
              <p className="label text-ember">Privacy</p>
              <h1 className="display mt-6 text-[clamp(3rem,8vw,5.5rem)]">
                A short, plain <em className="font-normal text-ember">privacy note.</em>
              </h1>
              <p className="mt-8 text-lg leading-relaxed text-muted">
                This site belongs to {name}. It is a personal portfolio, not an advertising product, and it
                collects as little as possible.
              </p>

              <div className="mt-12 flex flex-col gap-10 border-t border-line pt-10">
                <section className="flex flex-col gap-3">
                  <h2 className="display text-3xl">What the contact form stores</h2>
                  <p className="leading-relaxed text-muted">
                    When you send a message through the contact form, the site stores the name, email address,
                    subject and message you provide in its own database. Nothing else is attached to that
                    submission.
                  </p>
                </section>

                <section className="flex flex-col gap-3">
                  <h2 className="display text-3xl">Why it is stored</h2>
                  <p className="leading-relaxed text-muted">
                    The message is kept only so {name} can read it and reply to you. It is not sold, shared,
                    used for marketing or added to a mailing list.
                  </p>
                </section>
              </div>
            </article>
          ),
        },
        {
          id: "privacy-controls",
          label: "Your data",
          className: "bg-paper",
          content: (
            <article className="shell max-w-3xl py-12 md:py-20">
              <div className="flex flex-col gap-10 border-line md:border-t md:pt-10">
                <section className="flex flex-col gap-3">
                  <h2 className="display text-3xl">Cookies and analytics</h2>
                  <p className="leading-relaxed text-muted">
                    This site does not use tracking cookies, third-party analytics or advertising pixels by
                    default. If that ever changes, this note will be updated before any such tool is enabled.
                  </p>
                </section>

                <section className="flex flex-col gap-3">
                  <h2 className="display text-3xl">Requesting deletion</h2>
                  <p className="leading-relaxed text-muted">
                    You can ask for your contact message to be deleted at any time. Email{" "}
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent("Privacy request")}`}
                      className="text-ember underline underline-offset-4 hover:text-ink"
                    >
                      {profile.email}
                    </a>{" "}
                    from the address you used to get in touch, and your message and details will be removed.
                  </p>
                </section>
              </div>
            </article>
          ),
        },
      ]}
    />
  );
}
