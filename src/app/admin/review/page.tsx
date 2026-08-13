import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import ReviewActions from "@/components/admin/ReviewActions";

export const metadata = { title: "Review Queue — Admin" };

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "04suriya07@gmail.com").split(",");

export default async function AdminReviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || !ADMIN_EMAILS.includes(user.email ?? "")) {
    redirect("/");
  }

  const serviceClient = await createServiceClient();
  const { data: queue } = await serviceClient
    .from("review_queue")
    .select(`
      *,
      product:products(
        id, title, slug, short_description, category,
        difficulty_level, price, thumbnail_url, file_path,
        demo_url, demo_video_url, tech_stack, tags,
        seller:profiles(full_name, email, total_sales)
      )
    `)
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Review Queue</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          {queue?.length ?? 0} projects pending review
        </p>
      </div>

      {!queue || queue.length === 0 ? (
        <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-16 text-center">
          <p className="text-4xl mb-4">✅</p>
          <h3 className="font-semibold">All clear! No pending reviews.</h3>
        </div>
      ) : (
        <div className="space-y-6">
          {queue.map((item: any) => (
            <div key={item.id} className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Product Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{item.product?.title}</h3>
                      <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
                        by {item.product?.seller?.full_name ?? "Unknown"} · {item.product?.seller?.email}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--muted-foreground)] flex-shrink-0">
                      Submitted {formatDate(item.created_at)}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--muted-foreground)] mb-4">
                    {item.product?.short_description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="rounded-full border border-[var(--card-border)] px-3 py-1 text-xs capitalize">
                      {item.product?.category?.replace("_", " ")}
                    </span>
                    <span className="rounded-full border border-[var(--card-border)] px-3 py-1 text-xs capitalize">
                      {item.product?.difficulty_level}
                    </span>
                    {item.product?.tech_stack?.map((t: string) => (
                      <span key={t} className="rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 px-3 py-1 text-xs text-[var(--primary)]">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {item.product?.demo_url && (
                      <a
                        href={item.product.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[var(--primary)] hover:underline"
                      >
                        → Live Demo
                      </a>
                    )}
                    {item.product?.demo_video_url && (
                      <a
                        href={item.product.demo_video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[var(--primary)] hover:underline"
                      >
                        → Demo Video
                      </a>
                    )}
                    {item.product?.slug && (
                      <Link href={`/products/${item.product.slug}`} target="_blank" className="text-sm text-[var(--muted-foreground)] hover:underline">
                        → Preview Page
                      </Link>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="lg:w-72 flex-shrink-0">
                  <ReviewActions
                    queueId={item.id}
                    productId={item.product?.id}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
