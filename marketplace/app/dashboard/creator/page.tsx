import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, TrendingUp, Package, DollarSign, Eye, ExternalLink } from "lucide-react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Project, Purchase } from "@/types";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";

export default async function CreatorDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/dashboard/creator");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || (profile.role !== "creator" && profile.role !== "admin")) {
    redirect("/sell");
  }

  const { data: projectsData } = await supabase
    .from("projects")
    .select("*")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false });
  const projects = (projectsData ?? []) as Project[];

  const projectIds = projects.map((p) => p.id);
  let recentSales: (Purchase & { project: Project })[] = [];
  let totalRevenue = 0;
  let totalSales = 0;

  if (projectIds.length > 0) {
    const { data: purchasesData } = await supabase
      .from("purchases")
      .select("*, project:projects(*)")
      .in("project_id", projectIds)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(10);
    recentSales = (purchasesData ?? []) as (Purchase & { project: Project })[];
    totalSales = recentSales.length;
    totalRevenue = recentSales.reduce((sum, p) => sum + p.creator_amount, 0);
  }

  const publishedCount = projects.filter((p) => p.status === "published").length;
  const totalViews = projects.reduce((sum, p) => sum + p.views, 0);

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: "88px", paddingBottom: "40px" }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white">Creator Dashboard</h1>
              <p className="mt-1 text-slate-400">Manage your projects and earnings</p>
            </div>
            <Button className="bg-violet-600 hover:bg-violet-700" render={<Link href="/dashboard/creator/upload" />}>
              <Plus className="mr-2 h-4 w-4" /> Upload Project
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-10">
            {[
              { label: "Total Revenue", value: `₹${(totalRevenue / 100).toLocaleString("en-IN")}`, icon: DollarSign, color: "text-green-400" },
              { label: "Total Sales", value: totalSales, icon: TrendingUp, color: "text-blue-400" },
              { label: "Published", value: publishedCount, icon: Package, color: "text-violet-400" },
              { label: "Total Views", value: totalViews.toLocaleString(), icon: Eye, color: "text-yellow-400" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-slate-900 p-5">
                <stat.icon className={`h-5 w-5 mb-3 ${stat.color}`} />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="mt-1 text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Razorpay payout info banner */}
          <div className="mb-8 rounded-xl border border-violet-500/20 bg-violet-500/5 p-5 flex items-center justify-between">
            <div>
              <div className="font-semibold text-violet-300">Payouts via Razorpay</div>
              <div className="text-sm text-violet-400/70 mt-0.5">
                You earn 80% of every sale. Payouts are processed automatically to your bank account.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Projects list */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold text-white mb-4">Your Projects</h2>
              {projects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/20 p-12 text-center">
                  <div className="text-4xl mb-3">🚀</div>
                  <h3 className="text-lg font-semibold text-white">No projects yet</h3>
                  <p className="mt-2 text-slate-400 text-sm">Upload your first AI project and start earning</p>
                  <Button className="mt-4 bg-violet-600 hover:bg-violet-700" render={<Link href="/dashboard/creator/upload" />}>
                    Upload Project
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {projects.map((project) => (
                    <div key={project.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-slate-900 p-4">
                      <div className="text-3xl">{CATEGORY_ICONS[project.category]}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-white truncate">{project.title}</div>
                        <div className="text-sm text-slate-400">
                          {CATEGORY_LABELS[project.category]} · {project.sales_count} sales · {project.views} views
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className={`text-xs border-0 ${
                          project.status === "published" ? "bg-green-900/50 text-green-400" :
                          project.status === "pending" ? "bg-yellow-900/50 text-yellow-400" :
                          project.status === "rejected" ? "bg-red-900/50 text-red-400" :
                          "bg-slate-800 text-slate-400"
                        }`}>
                          {project.status}
                        </Badge>
                        <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white" render={<Link href={`/dashboard/creator/edit/${project.id}`} />}>
                          Edit
                        </Button>
                        {project.status === "published" && (
                          <Link href={`/projects/${project.slug}`} className="text-slate-400 hover:text-white">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent sales */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Recent Sales</h2>
              {recentSales.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-slate-900 p-6 text-center text-slate-400 text-sm">
                  No sales yet. Share your projects to get your first buyer!
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-slate-900 divide-y divide-white/5">
                  {recentSales.map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-4">
                      <div className="text-sm">
                        <div className="text-white font-medium truncate max-w-[150px]">
                          {sale.project?.title}
                        </div>
                        <div className="text-slate-500 text-xs">
                          {new Date(sale.created_at).toLocaleDateString("en-IN")}
                        </div>
                      </div>
                      <div className="text-green-400 font-semibold text-sm">
                        +₹{(sale.creator_amount / 100).toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
