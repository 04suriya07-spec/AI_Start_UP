import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { Upload, Edit, Eye } from "lucide-react";

export const metadata = { title: "My Sales" };

const statusColors: Record<string, string> = {
  approved: "text-green-400 bg-green-400/10 border-green-400/20",
  pending_review: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  draft: "text-[var(--muted-foreground)] bg-[var(--card-border)]/30 border-[var(--card-border)]",
  rejected: "text-red-400 bg-red-400/10 border-red-400/20",
};

export default async function SalesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  const totalRevenue = (products ?? []).reduce((sum: number, p: any) => sum + (p.download_count * (p.price / 100) * 0.8), 0);
  const totalDownloads = (products ?? []).reduce((sum: number, p: any) => sum + p.download_count, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">My Projects</h1>
        <Link
          href="/dashboard/upload"
          className="flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          <Upload className="h-4 w-4" />
          Upload New
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5">
          <p className="text-xs text-[var(--muted-foreground)] mb-1">Total Projects</p>
          <p className="text-2xl font-bold">{products?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5">
          <p className="text-xs text-[var(--muted-foreground)] mb-1">Total Downloads</p>
          <p className="text-2xl font-bold">{totalDownloads}</p>
        </div>
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5">
          <p className="text-xs text-[var(--muted-foreground)] mb-1">Est. Revenue</p>
          <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
        </div>
      </div>

      {/* Products table */}
      {!products || products.length === 0 ? (
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-16 text-center">
          <p className="text-4xl mb-4">📦</p>
          <h3 className="font-semibold mb-2">No projects yet</h3>
          <p className="text-sm text-[var(--muted-foreground)] mb-6">
            Upload your first AI project to start selling.
          </p>
          <Link href="/dashboard/upload" className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors">
            <Upload className="h-4 w-4" />
            Upload Project
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--card-border)] text-xs text-[var(--muted-foreground)] uppercase tracking-wider">
                <th className="text-left px-6 py-4">Project</th>
                <th className="text-left px-6 py-4">Status</th>
                <th className="text-right px-6 py-4">Price</th>
                <th className="text-right px-6 py-4">Downloads</th>
                <th className="text-right px-6 py-4">Rating</th>
                <th className="text-right px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]">
              {products.map((product: any) => (
                <tr key={product.id} className="hover:bg-[var(--background)]/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-sm">{product.title}</p>
                      <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                        {formatDate(product.created_at)}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${statusColors[product.status]}`}>
                      {product.status.replace("_", " ")}
                    </span>
                    {product.rejection_reason && (
                      <p className="text-xs text-red-400 mt-1 max-w-xs truncate">{product.rejection_reason}</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    {formatPrice(product.price / 100)}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">{product.download_count}</td>
                  <td className="px-6 py-4 text-right text-sm">
                    {product.average_rating > 0 ? `⭐ ${product.average_rating.toFixed(1)}` : "–"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {product.status === "approved" && (
                        <Link href={`/products/${product.slug}`} className="p-1.5 rounded-lg hover:bg-[var(--card-border)] transition-colors">
                          <Eye className="h-4 w-4 text-[var(--muted-foreground)]" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
