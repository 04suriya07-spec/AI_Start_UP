import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import Footer from "@/components/shared/Footer";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import BuyButton from "@/components/marketplace/BuyButton";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";
import { Star, ShoppingBag, Eye, Calendar, Code2, Layers } from "lucide-react";
import type { Project, Review } from "@/types";
import Image from "next/image";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("title, short_description")
      .eq("slug", slug)
      .single();
    if (!data) return {};
    return { title: data.title, description: data.short_description };
  } catch {
    return {};
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  let project: Project | null = null;
  let user = null;
  let hasPurchased = false;
  let reviews: Review[] = [];

  try {
    const supabase = await createClient();

    const [{ data: projectData }, { data: { user: u } }] = await Promise.all([
      supabase
        .from("projects")
        .select("*, creator:profiles(*)")
        .eq("slug", slug)
        .eq("status", "published")
        .single(),
      supabase.auth.getUser(),
    ]);

    if (!projectData) notFound();
    project = projectData as Project;
    user = u;

    // Increment view count (fire-and-forget)
    supabase
      .from("projects")
      .update({ views: project.views + 1 })
      .eq("id", project.id)
      .then(() => {});

    // Check if buyer already purchased
    if (user) {
      const { data: purchase } = await supabase
        .from("purchases")
        .select("id")
        .eq("buyer_id", user.id)
        .eq("project_id", project.id)
        .eq("status", "completed")
        .single();
      hasPurchased = !!purchase;
    }

    // Get reviews
    const { data: reviewsData } = await supabase
      .from("reviews")
      .select("*, reviewer:profiles(*)")
      .eq("project_id", project.id)
      .order("created_at", { ascending: false })
      .limit(10);
    reviews = (reviewsData ?? []) as Review[];
  } catch {
    notFound();
  }

  if (!project) notFound();

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const price =
    project.price === 0
      ? "Free"
      : `₹${(project.price / 100).toLocaleString("en-IN")}`;

  const creatorName = project.creator?.full_name ?? "Creator";
  const creatorInitials = creatorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black">
        <div className="mx-auto max-w-7xl px-4 pt-24 pb-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Left: main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Thumbnail */}
              <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-2xl bg-slate-800">
                {project.thumbnail_url ? (
                  <Image
                    src={project.thumbnail_url}
                    alt={project.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-7xl">
                    {CATEGORY_ICONS[project.category]}
                  </div>
                )}
              </div>

              {/* Title & badges */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge className="bg-violet-600 text-white">
                    {CATEGORY_ICONS[project.category]} {CATEGORY_LABELS[project.category]}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={`border-0 text-xs ${
                      project.difficulty === "beginner"
                        ? "bg-green-900/50 text-green-400"
                        : project.difficulty === "intermediate"
                        ? "bg-yellow-900/50 text-yellow-400"
                        : "bg-red-900/50 text-red-400"
                    }`}
                  >
                    {project.difficulty}
                  </Badge>
                  {project.featured && (
                    <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">
                      ⭐ Featured
                    </Badge>
                  )}
                </div>

                <h1 className="text-3xl font-bold text-white sm:text-4xl">{project.title}</h1>
                <p className="mt-3 text-lg text-slate-400">{project.short_description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <ShoppingBag className="h-4 w-4" /> {project.sales_count} sales
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" /> {project.views} views
                  </span>
                  {avgRating > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      {avgRating.toFixed(1)} ({reviews.length} reviews)
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(project.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>

              <Separator className="bg-white/10" />

              {/* Description */}
              <div>
                <h2 className="text-xl font-semibold text-white mb-4">About this project</h2>
                <div className="prose prose-invert prose-slate max-w-none text-slate-300 whitespace-pre-wrap">
                  {project.description}
                </div>
              </div>

              {/* Tech stack */}
              {project.tech_stack.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-semibold text-white mb-4">
                    <Code2 className="h-5 w-5 text-violet-400" /> Tech Stack
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-sm text-violet-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {project.tags.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-semibold text-white mb-4">
                    <Layers className="h-5 w-5 text-slate-400" /> Tags
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-400">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {reviews.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-white mb-4">
                    Reviews ({reviews.length})
                  </h2>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="rounded-xl border border-white/10 bg-slate-900 p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={review.reviewer?.avatar_url ?? ""} />
                            <AvatarFallback className="bg-violet-700 text-xs text-white">
                              {review.reviewer?.full_name?.[0] ?? "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-sm font-medium text-white">
                              {review.reviewer?.full_name ?? "User"}
                            </div>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-slate-600"}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-slate-400">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: purchase panel */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-5">
                {/* Creator */}
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={project.creator?.avatar_url ?? ""} />
                    <AvatarFallback className="bg-violet-700 text-sm text-white">
                      {creatorInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-xs text-slate-500">Created by</div>
                    <div className="font-medium text-white">{creatorName}</div>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                {/* Price */}
                <div>
                  <div className="text-4xl font-bold text-white">{price}</div>
                  {project.price > 0 && (
                    <div className="mt-1 text-xs text-slate-500">One-time purchase. Lifetime access.</div>
                  )}
                </div>

                {/* What's included */}
                <div className="rounded-xl bg-slate-800 p-4 space-y-2">
                  <div className="text-sm font-medium text-white mb-3">What&apos;s included:</div>
                  {[
                    "Full source code",
                    "Setup & deployment guide",
                    "Lifetime updates",
                    "Community support",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-green-400">✓</span> {item}
                    </div>
                  ))}
                </div>

                {/* Buy button */}
                <BuyButton
                  project={project}
                  userId={user?.id ?? null}
                  hasPurchased={hasPurchased}
                />

                <p className="text-center text-xs text-slate-500">
                  Secure payment via Stripe
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
