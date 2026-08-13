import { createClient } from "@/lib/supabase/server";
import NavbarServer from "@/components/shared/NavbarServer";
import Footer from "@/components/shared/Footer";
import HeroSection from "@/components/marketplace/HeroSection";
import FeaturedProjects from "@/components/marketplace/FeaturedProjects";
import TrendingProjects from "@/components/marketplace/TrendingProjects";
import CategoryGrid from "@/components/marketplace/CategoryGrid";
import { DEMO_PROJECTS } from "@/lib/demo-projects";
import type { Project } from "@/types";

export const revalidate = 60;

async function getFeaturedProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("*, creator:profiles(*)")
      .eq("status", "published")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(8);
    return (data ?? []) as Project[];
  } catch {
    return [];
  }
}

async function getTrendingProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("*, creator:profiles(*)")
      .eq("status", "published")
      .order("sales_count", { ascending: false })
      .limit(8);
    return (data ?? []) as Project[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featuredData, trendingData] = await Promise.all([
    getFeaturedProjects(),
    getTrendingProjects(),
  ]);

  const featured =
    featuredData.length > 0
      ? featuredData
      : DEMO_PROJECTS.filter((p) => p.featured).slice(0, 4);

  const trending =
    trendingData.length > 0
      ? trendingData
      : [...DEMO_PROJECTS]
          .sort((a, b) => b.sales_count - a.sales_count)
          .slice(0, 4);

  return (
    <>
      <NavbarServer />
      <main className="flex-1">
        <HeroSection />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FeaturedProjects projects={featured} />
          <TrendingProjects projects={trending} />
          <CategoryGrid />
        </div>
      </main>
      <Footer />
    </>
  );
}
