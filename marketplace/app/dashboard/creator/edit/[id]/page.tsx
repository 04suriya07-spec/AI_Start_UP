import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import EditProjectForm from "@/components/creator/EditProjectForm";
import type { Project } from "@/types";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("creator_id", user.id)
    .single();

  if (!project) notFound();

  return (
    <>
      <NavbarServer />
      <main className="min-h-screen bg-black" style={{ paddingTop: "80px" }}>
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">Edit Project</h1>
            <p className="mt-1 text-slate-400">
              Update your project details. Changes go live immediately if already published.
            </p>
          </div>
          <EditProjectForm project={project as Project} />
        </div>
      </main>
    </>
  );
}
