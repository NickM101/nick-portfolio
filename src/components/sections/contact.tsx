import type { ReactElement } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Profile } from "@/content/types";
import { Magnetic } from "../ui/magnetic";
import { Reveal } from "../ui/reveal";
import { CopyEmail } from "./copy-email";

interface ContactProps {
  profile: Profile;
  message: string;
}

export function Contact({ profile, message }: ContactProps): ReactElement {
  return (
    <section id="contact" className="rounded-t-[2.5rem] bg-night text-paper">
      <div className="shell pt-20 pb-16 md:pt-32">
        <Reveal>
          <p className="label text-ember-soft">(05) Have a good problem?</p>
          <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="display text-[clamp(3.25rem,9.5vw,9rem)]">
              Let’s make
              <br />
              <em className="font-normal text-ember-soft">something useful.</em>
            </h2>
            <Magnetic strength={0.4} className="shrink-0">
              <a
                href={`mailto:${profile.email}`}
                className="group grid size-40 place-content-center justify-items-center gap-2 rounded-full bg-ember text-center font-medium transition-colors duration-300 hover:bg-paper hover:text-ink md:size-48"
              >
                <ArrowUpRight size={32} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                <span className="max-w-24 leading-tight">Start a conversation</span>
              </a>
            </Magnetic>
          </div>
          <div className="mt-14 flex flex-col gap-8 border-t border-paper/15 pt-8 md:flex-row md:items-center md:justify-between">
            <p className="max-w-sm text-lg text-paper/70">{message}</p>
            <div>
              <CopyEmail email={profile.email} />
              {profile.emailIsPlaceholder ? <p className="label mt-3 pl-5 text-paper/50">Placeholder email</p> : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
