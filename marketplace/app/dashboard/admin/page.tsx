import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import AdminReviewPanel from "@/components/admin/AdminReviewPanel";
import type { Project, Profile } from "@/types";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/dashboard/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  // Fetch pending projects with creator info
  const { data: pending } = await supabase
    .from("projects")
    .select("*, creator:profiles(full_name, email)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  // Fetch recent published/rejected
  const { data: reviewed } = await supabase
    .from("projects")
    .select("*, creator:profiles(full_name, email)")
    .in("status", ["published", "rejected"])
    .order("updated_at", { ascending: false })
    .limit(20);

  const pendingProjects = (pending ?? []) as (Project & {
    creator: Pick<Profile, "full_name" | "email">;
  })[];
  const reviewedProjects = (reviewed ?? []) as (Project & {
    creator: Pick<Profile, "full_name" | "email">;
  })[];

  return (
    <>
      <NavbarServer />
      <main
        className="min-h-screen bg-black"
        style={{ paddingTop: "72px" }}
      >
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="mt-1 text-slate-400">
              Review and approve seller submissions
            </p>
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: "Pending Review",
                value: pendingProjects.length,
                color: "text-yellow-400",
                bg: "bg-yellow-500/10 border-yellow-500/20",
              },
              {
                label: "Published",
                value: reviewedProjects.filter((p) => p.status === "published")
                  .length,
                color: "text-green-400",
                bg: "bg-green-500/10 border-green-500/20",
              },
              {
                label: "Rejected",
                value: reviewedProjects.filter((p) => p.status === "rejected")
                  .length,
                color: "text-red-400",
                bg: "bg-red-500/10 border-red-500/20",
              },
              {
                label: "Total Reviewed",
                value: reviewedProjects.length,
                color: "text-violet-400",
                bg: "bg-violet-500/10 border-violet-500/20",
              },
            ].map((s) => (
              <div
                key={s.label}
                className={`rounded-xl border p-5 ${s.bg}`}
              >
                <div className={`text-2xl font-bold ${s.color}`}>
                  {s.value}
                </div>
                <div className="mt-1 text-sm text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Pending queue */}
          <div className="mb-10">
            <h2 className="mb-4 text-xl font-semibold text-white">
              Pending Review
              {pendingProjects.length > 0 && (
                <span className="ml-2 rounded-full bg-yellow-500/20 px-2 py-0.5 text-sm text-yellow-400">
                  {pendingProjects.length}
                </span>
              )}
            </h2>

            {pendingProjects.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-slate-900 p-12 text-center">
                <div className="text-4xl mb-3">✅</div>
                <p className="text-slate-400">All caught up! No pending submissions.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingProjects.map((project) => (
                  <AdminReviewPanel
                    key={project.id}
                    project={project}
                    categoryLabel={CATEGORY_LABELS[project.category]}
                    categoryIcon={CATEGORY_ICONS[project.category]}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Recently reviewed */}
          <div>
            <h2 className="mb-4 text-xl font-semibold text-white">
              Recently Reviewed
            </h2>
            {reviewedProjects.length === 0 ? (
              <p className="text-sm text-slate-500">Nothing reviewed yet.</p>
            ) : (
              <div className="rounded-xl border border-white/10 bg-slate-900 divide-y divide-white/5">
                {reviewedProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center gap-4 p-4"
                  >
                    <div className="text-2xl">
                      {CATEGORY_ICONS[project.category]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white truncate">
                        {project.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        by {project.creator?.full_name ?? project.creator?.email} ·{" "}
                        {CATEGORY_LABELS[project.category]} · ₹
                        {(project.price / 100).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-medium ${
                        project.status === "published"
                          ? "bg-green-900/50 text-green-400"
                          : "bg-red-900/50 text-red-400"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
