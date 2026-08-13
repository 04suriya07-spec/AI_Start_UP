import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import { Download, ArrowLeft, FileText } from "lucide-react";
import type { ProjectFile } from "@/types";

interface PageProps {
  params: Promise<{ projectId: string }>;
}

export default async function DownloadsPage({ params }: PageProps) {
  const { projectId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: purchase } = await supabase
    .from("purchases")
    .select("id")
    .eq("buyer_id", user.id)
    .eq("project_id", projectId)
    .eq("status", "completed")
    .single();

  if (!purchase) notFound();

  const [{ data: project }, { data: filesData }] = await Promise.all([
    supabase.from("projects").select("title, slug").eq("id", projectId).single(),
    supabase.from("project_files").select("*").eq("project_id", projectId),
  ]);

  const files = (filesData ?? []) as ProjectFile[];

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black min-h-screen">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="mb-8 flex items-center gap-4">
            <Link href="/dashboard/buyer" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">{project?.title}</h1>
              <p className="text-sm text-slate-400">Your downloads</p>
            </div>
          </div>

          {files.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900 p-12 text-center">
              <FileText className="h-10 w-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">No files yet</h3>
              <p className="mt-2 text-sm text-slate-400">
                The creator hasn&apos;t uploaded files yet. Check back soon or contact them.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <div key={file.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-slate-900 p-4">
                  <FileText className="h-8 w-8 text-violet-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white truncate">{file.file_name}</div>
                    <div className="text-xs text-slate-500">{(file.file_size / 1024).toFixed(0)} KB</div>
                  </div>
                  <a
                    href={file.file_url}
                    download={file.file_name}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-md bg-violet-600 hover:bg-violet-700 px-3 py-1.5 text-sm text-white font-medium shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
