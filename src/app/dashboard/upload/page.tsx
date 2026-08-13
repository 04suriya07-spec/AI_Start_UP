import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UploadForm from "@/components/upload/UploadForm";

export const metadata = { title: "Upload Project" };

export default async function UploadPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?redirect=/dashboard/upload");

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Upload a Project</h1>
        <p className="text-[var(--muted-foreground)] mt-2">
          Fill in the details below. Your project will be reviewed within 24–48 hours before going live.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 px-6 py-4 mb-8">
        <h3 className="text-sm font-semibold text-[var(--primary)] mb-2">What we check during review</h3>
        <ul className="text-sm text-[var(--muted-foreground)] space-y-1 list-disc list-inside">
          <li>Project actually works as described</li>
          <li>Demo matches the actual product</li>
          <li>Documentation is clear and complete</li>
          <li>No malicious code or obvious plagiarism</li>
        </ul>
      </div>

      <UploadForm />
    </div>
  );
}
