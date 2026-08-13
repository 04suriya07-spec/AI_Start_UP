import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, TrendingUp } from "lucide-react";
import type { Project, ProjectCategory } from "@/types";

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
}

// Clean gradient backgrounds per category — no emoji
const CATEGORY_COLORS: Record<ProjectCategory, { bg: string; accent: string; label: string }> = {
  "saas-template":  { bg: "from-violet-950 to-slate-950", accent: "#8b5cf6", label: "Web page" },
  "clone-business": { bg: "from-blue-950 to-slate-950",   accent: "#3b82f6", label: "Web page" },
  chatbot:          { bg: "from-cyan-950 to-slate-950",    accent: "#06b6d4", label: "Chat bot" },
  automation:       { bg: "from-orange-950 to-slate-950",  accent: "#f97316", label: "Automation" },
  workflow:         { bg: "from-amber-950 to-slate-950",   accent: "#f59e0b", label: "Automation" },
  "trading-tool":   { bg: "from-green-950 to-slate-950",   accent: "#22c55e", label: "Algo" },
  "content-tool":   { bg: "from-pink-950 to-slate-950",    accent: "#ec4899", label: "Crazy" },
  "prompt-pack":    { bg: "from-indigo-950 to-slate-950",  accent: "#6366f1", label: "Crazy" },
  other:            { bg: "from-rose-950 to-slate-950",    accent: "#f43f5e", label: "Crazy" },
};

export default function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const price =
    project.price === 0
      ? "Free"
      : `₹${(project.price / 100).toLocaleString("en-IN")}`;

  const meta = CATEGORY_COLORS[project.category] ?? CATEGORY_COLORS.other;
  const isTrending = project.sales_count > 150;

  const creatorName =
    project.creator?.full_name?.split(" ")[0] ?? "Creator";

  return (
    <Link href={`/projects/${project.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0d0d14] transition-all duration-200 hover:border-white/[0.14] hover:-translate-y-1 hover:shadow-[0_24px_64px_rgba(0,0,0,0.6)]">

        {/* Thumbnail */}
        <div className="relative h-40 w-full overflow-hidden">
          {project.thumbnail_url ? (
            <Image
              src={project.thumbnail_url}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full items-end bg-gradient-to-br ${meta.bg} p-3`}
            >
              {/* Decorative accent bar instead of emoji */}
              <div
                className="h-1 w-10 rounded-full opacity-60"
                style={{ background: meta.accent }}
              />
            </div>
          )}

          {/* Overlay badges */}
          <div className="absolute inset-0 flex items-start justify-between p-2.5 pointer-events-none">
            {featured ? (
              <span className="rounded-md bg-violet-600/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                Featured
              </span>
            ) : (
              <span />
            )}
            {isTrending && (
              <span className="flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-orange-400 backdrop-blur-sm border border-orange-500/20">
                <TrendingUp className="h-2.5 w-2.5" />
                Hot
              </span>
            )}
          </div>
        </div>

        {/* Card body */}
        <div className="p-4">
          {/* Category pill — text only, no emoji */}
          <span
            className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{
              background: `${meta.accent}18`,
              color: meta.accent,
              border: `1px solid ${meta.accent}30`,
            }}
          >
            {meta.label}
          </span>

          {/* Title */}
          <h3 className="mt-2 text-sm font-semibold leading-snug text-white group-hover:text-violet-300 transition-colors line-clamp-2">
            {project.title}
          </h3>

          {/* Description */}
          <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {project.short_description}
          </p>

          {/* Tech stack pills */}
          {project.tech_stack?.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {project.tech_stack.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-500 border border-white/[0.04]"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.05] pt-3">
            {/* Creator */}
            <div className="flex items-center gap-1.5">
              <div
                className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white shrink-0"
                style={{ background: `linear-gradient(135deg, ${meta.accent}80, ${meta.accent}40)` }}
              >
                {creatorName[0]?.toUpperCase()}
              </div>
              <span className="text-xs text-slate-500 truncate max-w-[80px]">
                {creatorName}
              </span>
            </div>

            {/* Sales + Price */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="flex items-center gap-0.5 text-[11px] text-slate-600">
                <ShoppingBag className="h-3 w-3" />
                {project.sales_count}
              </span>
              <span
                className={`text-sm font-bold ${
                  project.price === 0 ? "text-emerald-400" : "text-white"
                }`}
              >
                {price}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
