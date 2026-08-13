import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, ExternalLink, ShoppingBag } from "lucide-react";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/types";
import type { Purchase, Project } from "@/types";

export default async function BuyerDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/dashboard/buyer");

  const { data: purchasesData } = await supabase
    .from("purchases")
    .select("*, project:projects(*)")
    .eq("buyer_id", user.id)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  const purchases = (purchasesData ?? []) as (Purchase & { project: Project })[];

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: "88px", paddingBottom: "40px" }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">My Library</h1>
            <p className="mt-1 text-slate-400">All your purchased AI projects</p>
          </div>

          {purchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <ShoppingBag className="h-12 w-12 text-slate-600 mb-4" />
              <h3 className="text-xl font-semibold text-white">No purchases yet</h3>
              <p className="mt-2 text-slate-400">Discover and buy AI projects to get started</p>
              <Button className="mt-6 bg-violet-600 hover:bg-violet-700" render={<Link href="/projects" />}>
                Browse Projects
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => {
                const project = purchase.project;
                if (!project) return null;
                const paid = purchase.amount === 0 ? "Free" : `₹${(purchase.amount / 100).toLocaleString("en-IN")}`;
                return (
                  <div key={purchase.id} className="rounded-xl border border-white/10 bg-slate-900 p-5 flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl shrink-0">{CATEGORY_ICONS[project.category]}</div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate">{project.title}</h3>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{project.short_description}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs border-0">
                            {CATEGORY_LABELS[project.category]}
                          </Badge>
                          <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs border-0">
                            {paid}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500">
                      Purchased {new Date(purchase.created_at).toLocaleDateString("en-IN", {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </div>

                    <div className="flex gap-2 mt-auto">
                      <Button size="sm" className="flex-1 bg-violet-600 hover:bg-violet-700" render={<Link href={`/dashboard/buyer/downloads/${project.id}`} />}>
                        <Download className="mr-1.5 h-3.5 w-3.5" />
                        Download
                      </Button>
                      <Link href={`/projects/${project.slug}`} className="flex items-center justify-center w-8 h-7 rounded-md border border-white/20 text-slate-400 hover:text-white text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
