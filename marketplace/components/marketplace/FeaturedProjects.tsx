import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/types";

interface FeaturedProjectsProps {
  projects: Project[];
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
}

export default function FeaturedProjects({
  projects,
  title = "Featured Projects",
  subtitle = "Hand-picked by our team",
  viewAllHref = "/projects",
}: FeaturedProjectsProps) {
  if (projects.length === 0) return null;

  return (
    <section className="py-16">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2">
            HAND-PICKED
          </p>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{title}</h2>
          <p className="mt-1 text-slate-400">{subtitle}</p>
        </div>
        <Link
          href={viewAllHref}
          className="flex shrink-0 items-center gap-1.5 text-sm text-violet-400 transition-colors hover:text-violet-300"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} featured />
        ))}
      </div>
    </section>
  );
}
