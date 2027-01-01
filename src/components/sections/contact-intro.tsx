import type { ReactElement } from "react";
import { ArrowUpRight, Clock3, Mail, MapPin } from "lucide-react";
import type { Profile } from "@/content/types";
import { createQrMatrix } from "@/lib/qr";
import { absoluteUrl } from "@/lib/site";
import { vcardFilename } from "@/lib/vcard";
import { Reveal } from "../ui/reveal";
import { SocialIcon } from "../ui/social-icon";
import { ContactQr } from "./contact-qr";
import { CopyEmail } from "./copy-email";

interface ContactIntroProps {
  profile: Profile;
  message: string;
}

export function ContactIntro({ profile, message }: ContactIntroProps): ReactElement {
  const whatsappNumber = profile.whatsapp.replace(/\D/g, "");
  const socials = profile.socials.flatMap((social) =>
    social.href ? [{ label: social.label, href: social.href }] : [],
  );
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const contactPath = "/connect";
  const qrMatrix = createQrMatrix(absoluteUrl(contactPath));
  const downloadBase = vcardFilename(profile).replace(/\.vcf$/, "");

  return (
    <section id="contact" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-[-12%] size-[30rem] rounded-full border border-dashed border-ink/10"
      />
      <div className="shell relative pt-8 pb-16 md:pt-12 md:pb-24">
        <Reveal className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="label flex items-center gap-2.5 text-muted">
              <span aria-hidden className="size-2 rounded-full bg-ember" />
              (05) Contact
            </p>
            <h1 className="display mt-5 max-w-3xl text-balance text-[clamp(2.75rem,7vw,5.75rem)]">
              Good work starts with <em className="font-normal text-ember">a conversation.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">{message}</p>

            <dl className="mt-9 grid gap-5 border-t border-current/15 pt-6 sm:grid-cols-3">
              <div>
                <dt className="label text-muted">Availability</dt>
                <dd className="mt-2 flex items-start gap-2 text-sm text-ink/85">
                  <span
                    aria-hidden
                    className="pulse-dot mt-1.5 size-2 shrink-0 rounded-full bg-[#3f8f5a]"
                  />
                  {profile.availability}
                </dd>
              </div>
              <div>
                <dt className="label text-muted">Based in</dt>
                <dd className="mt-2 flex items-center gap-2 text-sm text-ink/85">
                  <MapPin size={15} aria-hidden className="shrink-0 text-muted" />
                  {profile.location}
                </dd>
              </div>
              <div>
                <dt className="label text-muted">Replies</dt>
                <dd className="mt-2 flex items-center gap-2 text-sm text-ink/85">
                  <Clock3 size={15} aria-hidden className="shrink-0 text-muted" />
                  Usually within 2 business days
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[2rem] bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-7">
              <p className="label text-muted">Rather skip the questions?</p>
              <p className="mt-3 text-xl leading-snug">Email works just as well. I read every message myself.</p>

              <div className="mt-5">
                <CopyEmail email={profile.email} tone="light" />
              </div>
              {profile.emailIsPlaceholder ? (
                <p className="label mt-3 text-muted">Placeholder email</p>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <Mail size={15} aria-hidden />
                  Send an email
                </a>
                {whatsappNumber ? (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <SocialIcon label="WhatsApp" size={15} />
                    WhatsApp
                  </a>
                ) : null}
              </div>

              <ContactQr
                matrix={qrMatrix}
                href={contactPath}
                name={fullName}
                downloadBase={downloadBase}
              />

              {socials.length > 0 ? (
                <div className="mt-5 border-t border-current/10 pt-5">
                  <p className="label text-muted">Elsewhere</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <SocialIcon label={social.label} size={14} />
                        {social.label}
                        <ArrowUpRight size={13} aria-hidden />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
