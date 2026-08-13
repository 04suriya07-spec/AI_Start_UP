import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { Upload, ShoppingBag, TrendingUp, Package, ArrowRight, AlertCircle } from "lucide-react";
import StripeConnectButton from "@/components/dashboard/StripeConnectButton";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ stripe?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?redirect=/dashboard");

  const params = await searchParams;

  const [profileRes, myProductsRes, purchasesRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("products")
      .select("id, title, slug, status, price, download_count, average_rating, review_count, created_at")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("purchases")
      .select("*, product:products(title, slug, thumbnail_url)")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const profile = profileRes.data;
  const myProducts = myProductsRes.data ?? [];
  const purchases = purchasesRes.data ?? [];

  const statusColors: Record<string, string> = {
    approved: "text-green-400 bg-green-400/10",
    pending_review: "text-yellow-400 bg-yellow-400/10",
    draft: "text-[var(--muted-foreground)] bg-[var(--card-border)]/30",
    rejected: "text-red-400 bg-red-400/10",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Welcome */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {profile?.full_name?.split(" ")[0] ?? "Builder"} 👋
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">{user.email}</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          <Upload className="h-4 w-4" />
          Upload Project
        </Link>
      </div>

      {/* Stripe connect banner */}
      {!profile?.stripe_onboarding_complete && myProducts.some((p: any) => p.status === "approved") && (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5 mb-8 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Connect Stripe to receive payouts</p>
              <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
                Your projects are live but you won't receive payments until you connect Stripe.
              </p>
            </div>
          </div>
          <StripeConnectButton />
        </div>
      )}

      {params.stripe === "success" && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 mb-8 text-sm text-green-400">
          Stripe connected successfully. You can now receive payouts.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total Sales", value: profile?.total_sales ?? 0, icon: <ShoppingBag className="h-5 w-5" />, suffix: "" },
          { label: "Revenue (80%)", value: formatPrice((profile?.total_revenue ?? 0) / 100), icon: <TrendingUp className="h-5 w-5" />, suffix: "" },
          { label: "My Projects", value: myProducts.length, icon: <Package className="h-5 w-5" />, suffix: "" },
          { label: "Purchases", value: purchases.length, icon: <ShoppingBag className="h-5 w-5" />, suffix: "" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5">
            <div className="flex items-center gap-2 text-[var(--muted-foreground)] mb-2">
              {stat.icon}
              <span className="text-xs">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* My Products */}
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold">My Projects</h2>
            <Link href="/dashboard/sales" className="text-sm text-[var(--primary)] flex items-center gap-1 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {myProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-3">📦</p>
              <p className="text-sm text-[var(--muted-foreground)] mb-4">No projects yet</p>
              <Link href="/dashboard/upload" className="text-sm text-[var(--primary)] hover:underline">
                Upload your first project
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myProducts.map((product: any) => (
                <div key={product.id} className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)] last:border-0">
                  <div className="min-w-0">
                    <Link href={`/products/${product.slug}`} className="text-sm font-medium hover:text-[var(--primary)] transition-colors truncate block">
                      {product.title}
                    </Link>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      {product.download_count} downloads · {formatDate(product.created_at)}
                    </p>
                  </div>
                  <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs capitalize ${statusColors[product.status]}`}>
                    {product.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Purchases */}
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold">My Purchases</h2>
            <Link href="/dashboard/purchases" className="text-sm text-[var(--primary)] flex items-center gap-1 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {purchases.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-3">🛍️</p>
              <p className="text-sm text-[var(--muted-foreground)] mb-4">No purchases yet</p>
              <Link href="/products" className="text-sm text-[var(--primary)] hover:underline">
                Browse projects
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {purchases.map((purchase: any) => (
                <div key={purchase.id} className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)] last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {purchase.product?.title ?? "Bundle"}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      {formatDate(purchase.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-semibold">
                      {formatPrice(purchase.amount_paid / 100)}
                    </span>
                    {purchase.product && (
                      <Link
                        href={`/api/download/${purchase.product_id}`}
                        className="text-xs text-[var(--primary)] hover:underline"
                        target="_blank"
                      >
                        Download
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
