import type { ReactElement } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage(): Promise<ReactElement> {
  await requireUser();
  return (
    <>
      <AdminHeader
        eyebrow="Work"
        title="New project"
        description="Write a new case study. You can save it as a draft, schedule it, or publish it right away."
      />
      <ProjectForm />
    </>
  );
}
