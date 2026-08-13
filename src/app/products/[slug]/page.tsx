import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, formatDate } from "@/lib/utils";
import BuyButton from "@/components/checkout/BuyButton";
import { Star, Download, Eye, Package, Code2, Layers, ExternalLink, PlayCircle } from "lucide-react";
import type { Product, Review } from "@/types";

async function getProduct(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, seller:profiles(*)")
    .eq("slug", slug)
    .eq("status", "approved")
    .single();

  if (data) {
    await supabase.rpc("increment_view_count", { product_slug: slug });
  }
  return data as Product | null;
}

async function getReviews(productId: string): Promise<Review[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reviews")
    .select("*, reviewer:profiles(full_name, avatar_url)")
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(20);
  return (data as Review[]) ?? [];
}

async function getRelated(productId: string, category: string): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, seller:profiles(*)")
    .eq("status", "approved")
    .eq("category", category)
    .neq("id", productId)
    .limit(4);
  return (data as Product[]) ?? [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Not Found" };
  return {
    title: product.title,
    description: product.short_description,
    openGraph: { images: product.thumbnail_url ? [product.thumbnail_url] : [] },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, reviews, supabase] = await Promise.all([
    getProduct(slug),
    getProduct(slug).then((p) => p ? getReviews(p.id) : []),
    createClient(),
  ]);

  if (!product) notFound();

  const related = await getRelated(product.id, product.category);
  const { data: { user } } = await supabase.auth.getUser();

  // Check if already purchased
  let hasPurchased = false;
  if (user) {
    const { data } = await supabase.rpc("has_purchased", {
      p_buyer_id: user.id,
      p_product_id: product.id,
    });
    hasPurchased = !!data;
  }

  const displayPrice = product.discount_price ?? product.price;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Hero image */}
          {product.thumbnail_url && (
            <div className="relative rounded-xl overflow-hidden aspect-video border border-[var(--card-border)]">
              <Image
                src={product.thumbnail_url}
                alt={product.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Title + meta */}
          <div>
            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] mb-3">
              <Link href={`/products?category=${product.category}`} className="hover:text-[var(--primary)] transition-colors capitalize">
                {product.category.replace("_", " ")}
              </Link>
              <span>·</span>
              <span className="capitalize">{product.difficulty_level}</span>
              <span>·</span>
              <span>{formatDate(product.created_at)}</span>
            </div>
            <h1 className="text-3xl font-bold mb-4">{product.title}</h1>
            <p className="text-[var(--muted-foreground)] text-lg leading-relaxed">
              {product.short_description}
            </p>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-6 py-4 border-y border-[var(--card-border)]">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{product.average_rating > 0 ? product.average_rating.toFixed(1) : "No ratings"}</span>
              {product.review_count > 0 && (
                <span className="text-[var(--muted-foreground)] text-sm">({product.review_count} reviews)</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
              <Download className="h-4 w-4" />
              <span className="text-sm">{product.download_count} downloads</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
              <Eye className="h-4 w-4" />
              <span className="text-sm">{product.view_count} views</span>
            </div>
          </div>

          {/* Full description */}
          <div>
            <h2 className="text-xl font-bold mb-4">About this project</h2>
            <div
              className="prose prose-invert prose-sm max-w-none text-[var(--muted-foreground)] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.full_description }}
            />
          </div>

          {/* Tech stack */}
          {product.tech_stack.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Code2 className="h-5 w-5 text-[var(--primary)]" />
                Tech Stack
              </h2>
              <div className="flex flex-wrap gap-2">
                {product.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-1.5 text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/products?search=${tag}`}
                  className="rounded-full border border-[var(--card-border)] px-3 py-1 text-xs text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Screenshots */}
          {product.preview_images.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Screenshots</h2>
              <div className="grid grid-cols-2 gap-3">
                {product.preview_images.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-lg overflow-hidden border border-[var(--card-border)]">
                    <Image src={img} alt={`Screenshot ${i + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold mb-6">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-[var(--muted-foreground)] text-sm">
                No reviews yet. Be the first to buy and review.
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[var(--primary)]/20 flex items-center justify-center text-sm font-semibold text-[var(--primary)]">
                          {(review.reviewer as any)?.full_name?.[0]?.toUpperCase() ?? "?"}
                        </div>
                        <span className="font-medium text-sm">
                          {(review.reviewer as any)?.full_name ?? "Anonymous"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-[var(--muted)]"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm mb-1">{review.title}</h4>
                    <p className="text-sm text-[var(--muted-foreground)]">{review.body}</p>
                    <p className="text-xs text-[var(--muted)] mt-3">{formatDate(review.created_at)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Purchase sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6 space-y-6">
            {/* Price */}
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{formatPrice(displayPrice / 100)}</span>
                {product.discount_price && (
                  <span className="text-[var(--muted-foreground)] line-through text-lg">
                    {formatPrice(product.price / 100)}
                  </span>
                )}
              </div>
              {product.discount_price && (
                <p className="text-green-400 text-sm mt-1">
                  You save {formatPrice((product.price - product.discount_price) / 100)}
                </p>
              )}
            </div>

            {/* Buy button */}
            <BuyButton
              product={product}
              user={user}
              hasPurchased={hasPurchased}
            />

            {/* Demo links */}
            {(product.demo_url || product.demo_video_url) && (
              <div className="space-y-2">
                {product.demo_url && (
                  <a
                    href={product.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full rounded-lg border border-[var(--card-border)] py-2.5 text-sm hover:border-[var(--primary)] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                )}
                {product.demo_video_url && (
                  <a
                    href={product.demo_video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full rounded-lg border border-[var(--card-border)] py-2.5 text-sm hover:border-[var(--primary)] transition-colors"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Watch Demo
                  </a>
                )}
              </div>
            )}

            {/* What you get */}
            <div className="rounded-lg bg-[var(--background)] p-4 space-y-2">
              <h4 className="text-sm font-semibold mb-3">What's included</h4>
              {[
                { icon: <Package className="h-4 w-4" />, text: "Full source code (ZIP)" },
                { icon: <Layers className="h-4 w-4" />, text: "Documentation & setup guide" },
                { icon: <Download className="h-4 w-4" />, text: "Instant download after purchase" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                  <span className="text-[var(--primary)]">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>

            {/* Seller */}
            {product.seller && (
              <div className="flex items-center gap-3 pt-2 border-t border-[var(--card-border)]">
                <div className="h-10 w-10 rounded-full bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] font-bold">
                  {(product.seller as any).full_name?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div>
                  <p className="text-sm font-semibold">{(product.seller as any).full_name ?? "Creator"}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {(product.seller as any).total_sales} sales
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xl font-bold mb-6">Similar Projects</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="group block rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4 card-hover">
                <h3 className="font-semibold text-sm mb-1 group-hover:text-[var(--primary)] transition-colors">{p.title}</h3>
                <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mb-3">{p.short_description}</p>
                <p className="font-bold text-sm">{formatPrice((p.discount_price ?? p.price) / 100)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
