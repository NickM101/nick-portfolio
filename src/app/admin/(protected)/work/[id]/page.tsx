import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProjectById } from "@/lib/data/projects";
import { AdminHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/project-form";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

// Static metadata: never read draft content before the layout's auth check has run.
export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params, searchParams }: EditProjectPageProps): Promise<ReactElement> {
  await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;
  const project = await getProjectById(id);
  if (!project) notFound();

  return (
    <>
      <AdminHeader
        eyebrow="Work"
        title="Edit project"
        description={`Last updated ${new Date(project.updatedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}.`}
      />
      <ProjectForm project={project} saved={saved === "1"} />
    </>
  );
}
