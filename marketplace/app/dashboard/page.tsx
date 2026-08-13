import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import { ShoppingBag, Rocket, Shield, Plus, ArrowRight } from "lucide-react";

export default async function DashboardLanding() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/dashboard");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/onboarding/role");

  const firstName = profile.full_name?.split(" ")[0] ?? "there";
  const isSeller = profile.role === "creator" || profile.role === "admin";
  const isAdmin = profile.role === "admin";

  // Fetch quick stats
  const { count: purchaseCount } = await supabase
    .from("purchases")
    .select("*", { count: "exact", head: true })
    .eq("buyer_id", user.id)
    .eq("status", "completed");

  let projectCount = 0;
  if (isSeller) {
    const { count } = await supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("creator_id", user.id);
    projectCount = count ?? 0;
  }

  let pendingCount = 0;
  if (isAdmin) {
    const { count } = await supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    pendingCount = count ?? 0;
  }

  return (
    <>
      <NavbarServer />
      <main className="min-h-screen bg-black" style={{ paddingTop: "80px" }}>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          {/* Greeting */}
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-white">
              Hey {firstName} 👋
            </h1>
            <p className="mt-1 text-slate-400">
              Where would you like to go?
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Buyer card — always shown */}
            <Link
              href="/dashboard/buyer"
              className="group relative flex flex-col rounded-2xl border border-white/10 bg-slate-900 p-6 transition-all duration-200 hover:border-emerald-500/40 hover:bg-slate-800"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15">
                <ShoppingBag className="h-6 w-6 text-emerald-400" />
              </div>
              <div className="font-semibold text-white text-lg">My Purchases</div>
              <div className="mt-1 text-sm text-slate-400">
                Access your bought projects and downloads
              </div>
              <div className="mt-4 flex items-center gap-1.5">
                <span className="text-2xl font-bold text-white">
                  {purchaseCount ?? 0}
                </span>
                <span className="text-sm text-slate-500">
                  {purchaseCount === 1 ? "purchase" : "purchases"}
                </span>
              </div>
              <ArrowRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-600 transition-all group-hover:text-emerald-400 group-hover:translate-x-0.5" />
            </Link>

            {/* Seller card — always shown (upgrade prompt if buyer) */}
            {isSeller ? (
              <Link
                href="/dashboard/creator"
                className="group relative flex flex-col rounded-2xl border border-white/10 bg-slate-900 p-6 transition-all duration-200 hover:border-violet-500/40 hover:bg-slate-800"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15">
                  <Rocket className="h-6 w-6 text-violet-400" />
                </div>
                <div className="font-semibold text-white text-lg">Seller Dashboard</div>
                <div className="mt-1 text-sm text-slate-400">
                  Manage your listings, sales, and earnings
                </div>
                <div className="mt-4 flex items-center gap-1.5">
                  <span className="text-2xl font-bold text-white">{projectCount}</span>
                  <span className="text-sm text-slate-500">
                    {projectCount === 1 ? "project" : "projects"}
                  </span>
                </div>
                <ArrowRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-600 transition-all group-hover:text-violet-400 group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <Link
                href="/sell"
                className="group relative flex flex-col rounded-2xl border border-dashed border-white/15 bg-transparent p-6 transition-all duration-200 hover:border-violet-500/40 hover:bg-violet-500/5"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10">
                  <Rocket className="h-6 w-6 text-violet-500/60 group-hover:text-violet-400 transition-colors" />
                </div>
                <div className="font-semibold text-slate-400 text-lg group-hover:text-white transition-colors">
                  Become a Seller
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  Start selling your AI projects and earn 80%
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs text-violet-500">
                  <Plus className="h-3 w-3" />
                  Start selling free
                </div>
                <ArrowRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-700 transition-all group-hover:text-violet-400 group-hover:translate-x-0.5" />
              </Link>
            )}

            {/* Admin card */}
            {isAdmin && (
              <Link
                href="/dashboard/admin"
                className="group relative flex flex-col rounded-2xl border border-white/10 bg-slate-900 p-6 transition-all duration-200 hover:border-red-500/30 hover:bg-slate-800"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
                  <Shield className="h-6 w-6 text-red-400" />
                </div>
                <div className="font-semibold text-white text-lg">Admin Panel</div>
                <div className="mt-1 text-sm text-slate-400">
                  Review and approve seller submissions
                </div>
                {pendingCount > 0 && (
                  <div className="mt-4 flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs font-bold text-black">
                      {pendingCount}
                    </span>
                    <span className="text-sm text-yellow-400">awaiting review</span>
                  </div>
                )}
                <ArrowRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-600 transition-all group-hover:text-red-400 group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>

          {/* Quick actions */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-slate-900/50 p-6">
            <div className="text-sm font-medium text-slate-400 mb-4">Quick actions</div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="rounded-xl border border-white/10 bg-slate-800 px-4 py-2 text-sm text-slate-300 hover:border-white/20 hover:text-white transition-all"
              >
                Browse marketplace
              </Link>
              {isSeller && (
                <Link
                  href="/dashboard/creator/upload"
                  className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-400 hover:bg-violet-500/20 transition-all"
                >
                  + Submit new project
                </Link>
              )}
              <Link
                href="/settings"
                className="rounded-xl border border-white/10 bg-slate-800 px-4 py-2 text-sm text-slate-300 hover:border-white/20 hover:text-white transition-all"
              >
                Edit profile
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
