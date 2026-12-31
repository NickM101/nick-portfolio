import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { Contact } from "@/components/sections/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Nick Munene about engineering roles, collaborations or a good problem.",
};

export default async function ContactPage(): Promise<ReactElement> {
  const { profile, contact } = await getSiteContent();

  return (
    <div className="pt-18">
      <Contact profile={profile} message={contact} />
    </div>
  );
}
