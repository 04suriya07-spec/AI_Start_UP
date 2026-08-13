import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/types";

const MARQUEE_TAGS = [
  "🚀 SaaS Templates",
  "⚡ Automations",
  "📈 Trading Tools",
  "🎨 Content Tools",
  "💬 Prompt Packs",
  "🔄 Clone Business",
  "🤖 Chatbots",
  "🔗 Workflows",
  "🚀 SaaS Templates",
  "⚡ Automations",
  "📈 Trading Tools",
  "🎨 Content Tools",
  "💬 Prompt Packs",
  "🔄 Clone Business",
  "🤖 Chatbots",
  "🔗 Workflows",
];

export default function TrendingProjects({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="py-16 border-t border-white/[0.05]">
      {/* Scrolling marquee */}
      <div className="relative mb-10 overflow-hidden">
        <div className="flex gap-3 animate-marquee-x whitespace-nowrap">
          {MARQUEE_TAGS.map((tag, i) => (
            <span
              key={i}
              className="inline-flex shrink-0 items-center rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-xs text-slate-500"
            >
              {tag}
            </span>
          ))}
        </div>
        {/* Fade edges */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#0a0a0f] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#0a0a0f] to-transparent" />
      </div>

      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">
            THIS WEEK
          </p>
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-400" />
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Trending Now</h2>
          </div>
          <p className="mt-1 text-slate-400">Most popular this week</p>
        </div>
        <Link
          href="/projects?sort=trending"
          className="flex shrink-0 items-center gap-1.5 text-sm text-violet-400 transition-colors hover:text-violet-300"
        >
          See all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
