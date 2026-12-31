import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getResumeEntryById } from "@/lib/data/resume";
import { ResumeEntryForm } from "@/components/admin/resume-entry-form";
import { AdminHeader, adminButtonGhost, adminCard } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit resume entry" };

interface EditResumeEntryPageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default async function EditResumeEntryPage({ params }: EditResumeEntryPageProps): Promise<ReactElement> {
  await requireUser();
  const { id } = await params;
  const entry = await getResumeEntryById(id);
  if (!entry) notFound();

  return (
    <>
      <AdminHeader
        eyebrow="Resume"
        title="Edit entry"
        description="Update this resume entry. Changes are saved to your admin record immediately."
        actions={
          <Link href="/admin/resume" className={adminButtonGhost}>
            <ArrowLeft size={15} aria-hidden /> Back to resume
          </Link>
        }
      />
      <div className={`${adminCard} max-w-3xl`}>
        <ResumeEntryForm entry={entry} />
      </div>
    </>
  );
}
