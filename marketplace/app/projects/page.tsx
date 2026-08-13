import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import Footer from "@/components/shared/Footer";
import ProjectCard from "@/components/marketplace/ProjectCard";
import CategoryFilter from "@/components/marketplace/CategoryFilter";
import FilterDropdown from "@/components/marketplace/FilterDropdown";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project, ProjectCategory } from "@/types";

interface PageProps {
  searchParams: Promise<{ category?: string; filter?: string; q?: string }>;
}

// "Crazy projects" tab covers multiple DB categories
const CRAZY_CATEGORIES = ["other", "content-tool", "prompt-pack"];

// Human-readable heading per category value
const CATEGORY_HEADINGS: Record<string, string> = {
  "saas-template": "Web pages",
  chatbot: "Chat bots",
  automation: "Automations",
  workflow: "Automations",
  "trading-tool": "Algo's",
  "content-tool": "Crazy projects",
  "prompt-pack": "Crazy projects",
  other: "Crazy projects",
  "clone-business": "Web pages",
};

async function ProjectsGrid({
  category,
  filter,
  q,
}: {
  category?: string;
  filter?: string;
  q?: string;
}) {
  let projects: Project[] = [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("projects")
      .select("*, creator:profiles(*)")
      .eq("status", "published");

    // Category filter — "other" tab shows all crazy categories
    if (category) {
      if (category === "other") {
        query = query.in("category", CRAZY_CATEGORIES as ProjectCategory[]);
      } else {
        query = query.eq("category", category as ProjectCategory);
      }
    }

    if (q) query = query.ilike("title", `%${q}%`);

    // Filter options
    if (filter === "free") query = query.eq("price", 0);
    else if (filter === "paid") query = query.gt("price", 0);
    else if (filter === "popular") query = query.order("sales_count", { ascending: false });
    else if (filter === "price-asc") query = query.order("price", { ascending: true });
    else if (filter === "price-desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const { data } = await query.limit(48);
    projects = (data ?? []) as Project[];
  } catch {
    projects = [];
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-white">No projects found</h3>
        <p className="mt-2 text-slate-400">
          Try a different filter or check back soon
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}

function ProjectsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-white/10 bg-slate-900 overflow-hidden"
        >
          <Skeleton className="h-44 w-full bg-slate-800" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-24 bg-slate-800" />
            <Skeleton className="h-5 w-full bg-slate-800" />
            <Skeleton className="h-4 w-3/4 bg-slate-800" />
            <Skeleton className="h-8 w-full bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function ProjectsPage({ searchParams }: PageProps) {
  const { category, filter, q } = await searchParams;

  const heading = category
    ? (CATEGORY_HEADINGS[category] ?? "Projects")
    : "Explore All";

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black">
        <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">{heading}</h1>
            <p className="mt-1 text-slate-400">
              Discover launch-ready AI projects built by Indian creators
            </p>
          </div>

          {/* Filters row */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Suspense
              fallback={
                <div className="h-9 w-64 animate-pulse rounded-full bg-slate-800" />
              }
            >
              <CategoryFilter />
            </Suspense>

            <Suspense fallback={null}>
              <FilterDropdown currentFilter={filter} />
            </Suspense>
          </div>

          {/* Grid */}
          <Suspense fallback={<ProjectsGridSkeleton />}>
            <ProjectsGrid category={category} filter={filter} q={q} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
