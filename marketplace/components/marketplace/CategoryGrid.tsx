import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";
import type { ProjectCategory } from "@/types";

interface CategoryMeta {
  cat: ProjectCategory;
  desc: string;
  count: number;
  badge: "trending" | "new" | null;
  accent: string;
  accentBg: string;
  hoverBorder: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    cat: "saas-template",
    desc: "Clone and launch full SaaS products",
    count: 89,
    badge: "trending",
    accent: "#8b5cf6",
    accentBg: "rgba(139,92,246,0.15)",
    hoverBorder: "hover:border-violet-500/40",
  },
  {
    cat: "automation",
    desc: "WhatsApp, email & workflow bots",
    count: 134,
    badge: "trending",
    accent: "#f97316",
    accentBg: "rgba(249,115,22,0.15)",
    hoverBorder: "hover:border-orange-500/40",
  },
  {
    cat: "trading-tool",
    desc: "Journals, analyzers & risk tools",
    count: 47,
    badge: null,
    accent: "#22c55e",
    accentBg: "rgba(34,197,94,0.15)",
    hoverBorder: "hover:border-green-500/40",
  },
  {
    cat: "content-tool",
    desc: "Reels, captions, thumbnails",
    count: 96,
    badge: "new",
    accent: "#ec4899",
    accentBg: "rgba(236,72,153,0.15)",
    hoverBorder: "hover:border-pink-500/40",
  },
  {
    cat: "prompt-pack",
    desc: "Curated prompt libraries",
    count: 212,
    badge: "trending",
    accent: "#3b82f6",
    accentBg: "rgba(59,130,246,0.15)",
    hoverBorder: "hover:border-blue-500/40",
  },
  {
    cat: "clone-business",
    desc: "ChatGPT clones, AI wrappers & more",
    count: 34,
    badge: null,
    accent: "#06b6d4",
    accentBg: "rgba(6,182,212,0.15)",
    hoverBorder: "hover:border-cyan-500/40",
  },
  {
    cat: "chatbot",
    desc: "Customer support & lead gen bots",
    count: 71,
    badge: "trending",
    accent: "#f59e0b",
    accentBg: "rgba(245,158,11,0.15)",
    hoverBorder: "hover:border-amber-500/40",
  },
  {
    cat: "workflow",
    desc: "n8n, Make & Zapier workflows",
    count: 58,
    badge: null,
    accent: "#10b981",
    accentBg: "rgba(16,185,129,0.15)",
    hoverBorder: "hover:border-emerald-500/40",
  },
];

export default function CategoryGrid() {
  return (
    <section className="py-16 border-t border-white/[0.05]">
      {/* Section header */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">
          EXPLORE CATEGORIES
        </p>
        <h2 className="text-2xl font-bold text-white sm:text-3xl">Find What You Need</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map(({ cat, desc, count, badge, accent, accentBg, hoverBorder }) => (
          <Link
            key={cat}
            href={`/projects?category=${cat}`}
            className={`group relative rounded-xl border border-white/[0.07] bg-[#111118] p-5 transition-all duration-200 cursor-pointer hover:bg-[#18181f] ${hoverBorder}`}
          >
            {/* Icon */}
            <div
              className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-xl"
              style={{ background: accentBg }}
            >
              {CATEGORY_ICONS[cat]}
            </div>

            {/* Name */}
            <div className="text-sm font-semibold text-white group-hover:text-white transition-colors">
              {CATEGORY_LABELS[cat]}
            </div>

            {/* Description */}
            <div className="mt-0.5 text-xs text-slate-500 leading-relaxed">{desc}</div>

            {/* Bottom row */}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-600">{count} products</span>
              {badge === "trending" && (
                <span className="flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-medium text-orange-400">
                  🔥 Trending
                </span>
              )}
              {badge === "new" && (
                <span className="flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-400">
                  New
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
