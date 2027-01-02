import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import type { Profile } from "@/content/types";
import { Reveal } from "../ui/reveal";
import { SocialIcon } from "../ui/social-icon";
import { CopyEmail } from "./copy-email";

interface ContactProps {
  profile: Profile;
  message: string;
}

export function Contact({ profile, message }: ContactProps): ReactElement {
  const whatsappNumber = profile.whatsapp.replace(/\D/g, "");

  return (
    <section id="contact" className="rounded-t-[2.5rem] bg-night text-paper">
      <div className="shell pt-10 pb-10 md:pt-12 md:pb-12">
        <Reveal className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start lg:gap-12">
          <div>
            <p className="label flex items-center gap-2.5 text-ember-soft">
              <span aria-hidden className="pulse-dot size-2 shrink-0 rounded-full bg-[#6fcf8f]" />
              (05) Let’s talk
            </p>
            <h2 className="display mt-5 max-w-xl text-[clamp(2.25rem,4.5vw,4rem)]">
              Good work starts with <em className="font-normal text-ember-soft">a conversation.</em>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/70">{message}</p>
            <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              <div>
                <dt className="label text-paper/70">Open to</dt>
                <dd className="mt-1.5 text-paper/80">Roles, collaborations &amp; consulting</dd>
              </div>
              <div>
                <dt className="label text-paper/70">Based in</dt>
                <dd className="mt-1.5 text-paper/80">{profile.location}</dd>
              </div>
              <div>
                <dt className="label text-paper/70">Replies</dt>
                <dd className="mt-1.5 text-paper/80">Usually within 2 business days</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-paper/12 bg-paper/[0.05] p-6 md:p-7">
            <p className="label text-paper/70">Start here</p>
            <Link
              href="/contact"
              className="group mt-4 flex items-center justify-between gap-4 rounded-2xl bg-ember px-5 py-4 text-lg font-medium text-paper transition-colors duration-300 hover:bg-paper hover:text-ink"
            >
              <span>Start a conversation</span>
              <ArrowUpRight
                size={22}
                aria-hidden
                className="shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-45"
              />
            </Link>

            <div className="mt-5 border-t border-paper/10 pt-5">
              <p className="label text-paper/70">Or reach out directly</p>
              <div className="mt-3">
                <CopyEmail email={profile.email} />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-paper/20 px-4 text-sm font-medium text-paper/85 transition-colors duration-300 hover:border-paper/60 hover:bg-paper hover:text-ink"
              >
                <Mail size={15} aria-hidden className="shrink-0" />
                Send an email
              </a>
              {whatsappNumber ? (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-paper/20 px-4 text-sm font-medium text-paper/85 transition-colors duration-300 hover:border-paper/60 hover:bg-paper hover:text-ink"
                >
                  <SocialIcon label="WhatsApp" size={15} />
                  WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
