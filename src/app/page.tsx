export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowRight, Zap, Shield, Download, Star, TrendingUp, Users, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import type { Product } from "@/types";

const categories = [
  { id: "chatbot", label: "AI Chatbots", icon: "💬", color: "from-purple-500/20 to-purple-500/5" },
  { id: "automation", label: "Automation", icon: "⚡", color: "from-yellow-500/20 to-yellow-500/5" },
  { id: "saas_template", label: "SaaS Templates", icon: "🚀", color: "from-blue-500/20 to-blue-500/5" },
  { id: "prompt_pack", label: "Prompt Packs", icon: "✨", color: "from-pink-500/20 to-pink-500/5" },
  { id: "workflow", label: "Workflows", icon: "🔄", color: "from-green-500/20 to-green-500/5" },
  { id: "trading_tool", label: "Trading Tools", icon: "📈", color: "from-red-500/20 to-red-500/5" },
  { id: "data_tool", label: "Data Tools", icon: "🗄️", color: "from-cyan-500/20 to-cyan-500/5" },
  { id: "other", label: "Other", icon: "📦", color: "from-gray-500/20 to-gray-500/5" },
];

const features = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Instant Download",
    desc: "Get your files immediately after purchase. No waiting.",
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: "Reviewed & Safe",
    desc: "Every project is manually reviewed before listing.",
  },
  {
    icon: <Download className="h-5 w-5" />,
    title: "Full Source Code",
    desc: "You own it. No subscriptions. Deploy it yourself.",
  },
  {
    icon: <Star className="h-5 w-5" />,
    title: "Buyer Reviews",
    desc: "Real ratings from real buyers. No fake reviews.",
  },
];

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, seller:profiles(*)")
    .eq("status", "approved")
    .eq("featured", true)
    .order("download_count", { ascending: false })
    .limit(8);
  return (data as Product[]) ?? [];
}

async function getLatestProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, seller:profiles(*)")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(8);
  return (data as Product[]) ?? [];
}

export default async function HomePage() {
  const [featured, latest] = await Promise.all([
    getFeaturedProducts(),
    getLatestProducts(),
  ]);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-4 py-1.5 text-sm text-[var(--muted-foreground)] mb-8">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            New projects added daily by AI builders
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6">
            Buy Ready-Made{" "}
            <span className="gradient-text">AI Projects</span>
            <br />
            Ship Faster. Build Less.
          </h1>

          <p className="text-lg sm:text-xl text-[var(--muted-foreground)] max-w-2xl mx-auto mb-10">
            Chatbots, automations, SaaS templates, prompt packs — built by AI
            builders, sold to everyone who wants to launch without starting from zero.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-8 py-3.5 text-base font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
            >
              Browse Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth/login?tab=signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--card-border)] px-8 py-3.5 text-base font-semibold hover:border-[var(--primary)] transition-colors"
            >
              Sell Your Project
              <TrendingUp className="h-4 w-4" />
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { label: "Projects", value: "500+", icon: <Package className="h-4 w-4" /> },
              { label: "Creators", value: "120+", icon: <Users className="h-4 w-4" /> },
              { label: "Downloads", value: "10k+", icon: <Download className="h-4 w-4" /> },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-[var(--muted-foreground)] mb-1">
                  {stat.icon}
                  <span className="text-xs">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold gradient-text">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold mb-8">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className={`flex flex-col items-center gap-2 rounded-xl border border-[var(--card-border)] bg-gradient-to-b ${cat.color} p-4 text-center card-hover`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-xs font-medium leading-tight">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">Featured Projects</h2>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  Top picks from our creators
                </p>
              </div>
              <Link
                href="/products?featured=true"
                className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LATEST PRODUCTS */}
      {latest.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">Just Added</h2>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">
                  Fresh projects from the community
                </p>
              </div>
              <Link
                href="/products"
                className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
              >
                Browse all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {latest.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 border-t border-[var(--card-border)]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why AI Marketplace?</h2>
            <p className="text-[var(--muted-foreground)] max-w-xl mx-auto">
              Built for the vibe-coding generation. Fast, safe, and fair.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — Seller */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center rounded-2xl border border-[var(--primary)]/30 bg-gradient-to-b from-[var(--primary)]/10 to-transparent p-12">
          <h2 className="text-3xl font-bold mb-4">
            You built something great.
            <br />
            Now sell it.
          </h2>
          <p className="text-[var(--muted-foreground)] mb-8 max-w-lg mx-auto">
            Upload your AI project, set your price, and start earning. We handle
            payments, delivery, and reviews. You keep 80%.
          </p>
          <Link
            href="/auth/login?tab=signup"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-8 py-3.5 text-base font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
          >
            Start Selling Free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-xs text-[var(--muted)]">
            No listing fee. 20% commission only on sales.
          </p>
        </div>
      </section>
    </div>
  );
}
