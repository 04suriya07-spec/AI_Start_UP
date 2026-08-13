import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, formatDate } from "@/lib/utils";
import { Download, CheckCircle } from "lucide-react";

export const metadata = { title: "My Purchases" };

export default async function PurchasesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const params = await searchParams;

  const { data: purchases } = await supabase
    .from("purchases")
    .select("*, product:products(id, title, slug, thumbnail_url, category, short_description)")
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold mb-8">My Purchases</h1>

      {params.success && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-5 mb-8 flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm text-green-400">Purchase successful!</p>
            <p className="text-sm text-[var(--muted-foreground)]">Your download is ready below.</p>
          </div>
        </div>
      )}

      {!purchases || purchases.length === 0 ? (
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-16 text-center">
          <p className="text-4xl mb-4">🛍️</p>
          <h3 className="font-semibold mb-2">No purchases yet</h3>
          <p className="text-sm text-[var(--muted-foreground)] mb-6">
            Browse our marketplace to find your next AI project.
          </p>
          <Link href="/products" className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors">
            Browse Projects
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {purchases.map((purchase: any) => (
            <div
              key={purchase.id}
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                {purchase.product?.thumbnail_url ? (
                  <div className="relative h-16 w-24 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={purchase.product.thumbnail_url}
                      alt={purchase.product.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-24 rounded-lg bg-[var(--background)] flex items-center justify-center flex-shrink-0 text-2xl">
                    📦
                  </div>
                )}
                <div>
                  <Link
                    href={`/products/${purchase.product?.slug}`}
                    className="font-semibold hover:text-[var(--primary)] transition-colors"
                  >
                    {purchase.product?.title ?? "Bundle"}
                  </Link>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5 capitalize">
                    {purchase.product?.category?.replace("_", " ")} · {formatDate(purchase.created_at)}
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    {formatPrice(purchase.amount_paid / 100)}
                  </p>
                </div>
              </div>

              <DownloadButton productId={purchase.product_id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DownloadButton({ productId }: { productId: string }) {
  return (
    <a
      href={`/api/download/${productId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex-shrink-0 flex items-center gap-2 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 px-4 py-2.5 text-sm font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
    >
      <Download className="h-4 w-4" />
      Download
    </a>
  );
}
