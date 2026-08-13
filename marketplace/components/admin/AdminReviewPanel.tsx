"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X, ExternalLink, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import type { Project, Profile } from "@/types";

interface Props {
  project: Project & { creator: Pick<Profile, "full_name" | "email"> };
  categoryLabel: string;
  categoryIcon: string;
}

export default function AdminReviewPanel({
  project,
  categoryLabel,
  categoryIcon,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState<"publish" | "reject" | null>(null);
  const router = useRouter();

  async function handleAction(action: "publish" | "reject") {
    setLoading(action);
    const res = await fetch("/api/admin/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id, action }),
    });
    setLoading(null);
    if (res.ok) {
      toast.success(
        action === "publish"
          ? `"${project.title}" is now live!`
          : `"${project.title}" has been rejected.`
      );
      router.refresh();
    } else {
      const err = await res.json();
      toast.error(err.error ?? "Something went wrong");
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900 overflow-hidden">
      {/* Header row */}
      <div className="flex items-center gap-4 p-5">
        {/* Thumbnail */}
        <div className="shrink-0 h-16 w-28 rounded-lg overflow-hidden bg-slate-800 border border-white/10">
          {project.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.thumbnail_url}
              alt={project.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl">
              {categoryIcon}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-semibold text-white truncate">{project.title}</div>
          <div className="mt-0.5 text-xs text-slate-400">
            by{" "}
            <span className="text-slate-300">
              {project.creator?.full_name ?? project.creator?.email}
            </span>{" "}
            · {categoryLabel} ·{" "}
            <span className="text-violet-400">
              {project.price === 0
                ? "Free"
                : `₹${(project.price / 100).toLocaleString("en-IN")}`}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Submitted {new Date(project.created_at).toLocaleDateString("en-IN")}
          </div>
        </div>

        {/* Actions */}
        <div className="shrink-0 flex items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            Details
          </button>
          <Button
            size="sm"
            className="bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30"
            disabled={loading !== null}
            onClick={() => handleAction("reject")}
          >
            {loading === "reject" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
            <span className="ml-1.5">Reject</span>
          </Button>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white"
            disabled={loading !== null}
            onClick={() => handleAction("publish")}
          >
            {loading === "publish" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            <span className="ml-1.5">Publish</span>
          </Button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div
          className="border-t px-5 py-5 space-y-4"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
              Short Description
            </div>
            <p className="text-sm text-slate-300">{project.short_description}</p>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
              Full Description
            </div>
            <p className="text-sm text-slate-400 whitespace-pre-wrap leading-relaxed">
              {project.description}
            </p>
          </div>

          {project.tech_stack?.length > 0 && (
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                Tech Stack
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.tech_stack.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300 border border-white/10"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.demo_video_url && (
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                Demo Video
              </div>
              <Link
                href={project.demo_video_url}
                target="_blank"
                className="inline-flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300"
              >
                {project.demo_video_url}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1 bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30"
              disabled={loading !== null}
              onClick={() => handleAction("reject")}
            >
              {loading === "reject" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <X className="mr-2 h-4 w-4" />
              )}
              Reject Submission
            </Button>
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              disabled={loading !== null}
              onClick={() => handleAction("publish")}
            >
              {loading === "publish" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              Approve & Publish
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
