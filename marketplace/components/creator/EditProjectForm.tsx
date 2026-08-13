"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Save, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";
import type { Project, ProjectCategory, DifficultyLevel } from "@/types";

interface Props {
  project: Project;
}

export default function EditProjectForm({ project }: Props) {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [shortDesc, setShortDesc] = useState(project.short_description);
  const [description, setDescription] = useState(project.description);
  const [category, setCategory] = useState<ProjectCategory>(project.category);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(project.difficulty);
  const [price, setPrice] = useState(String(project.price / 100));
  const [techStack, setTechStack] = useState(project.tech_stack?.join(", ") ?? "");
  const [tags, setTags] = useState(project.tags?.join(", ") ?? "");
  const [demoVideoUrl, setDemoVideoUrl] = useState(project.demo_video_url ?? "");
  const router = useRouter();

  const categories = Object.keys(CATEGORY_LABELS) as ProjectCategory[];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const priceInPaise = Math.round(parseFloat(price) * 100);
    if (isNaN(priceInPaise) || priceInPaise < 0) {
      toast.error("Invalid price");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("projects")
      .update({
        title,
        short_description: shortDesc,
        description,
        category,
        difficulty,
        price: priceInPaise,
        tech_stack: techStack.split(",").map((t) => t.trim()).filter(Boolean),
        tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
        demo_video_url: demoVideoUrl || null,
      })
      .eq("id", project.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Project updated!");
    router.push("/dashboard/creator");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Status badge */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/creator" className="text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            project.status === "published"
              ? "bg-green-900/50 text-green-400"
              : project.status === "pending"
              ? "bg-yellow-900/50 text-yellow-400"
              : project.status === "rejected"
              ? "bg-red-900/50 text-red-400"
              : "bg-slate-800 text-slate-400"
          }`}
        >
          {project.status}
        </span>
        {project.status === "rejected" && (
          <span className="text-xs text-slate-500">
            Editing will re-submit for review
          </span>
        )}
      </div>

      {/* Basic info */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">Basic Information</h2>

        <div>
          <Label className="text-slate-300">Project Title *</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 border-white/10 bg-slate-800 text-white"
          />
        </div>

        <div>
          <Label className="text-slate-300">Short Description *</Label>
          <Input
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            required
            maxLength={150}
            className="mt-1 border-white/10 bg-slate-800 text-white"
          />
          <div className="mt-1 text-right text-xs text-slate-500">
            {shortDesc.length}/150
          </div>
        </div>

        <div>
          <Label className="text-slate-300">Full Description *</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={8}
            className="mt-1 border-white/10 bg-slate-800 text-white resize-none"
          />
        </div>
      </div>

      {/* Details */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">Details & Pricing</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-slate-300">Category *</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as ProjectCategory)}
            >
              <SelectTrigger className="mt-1 border-white/10 bg-slate-800 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-slate-800 text-white">
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-slate-300">Difficulty *</Label>
            <Select
              value={difficulty}
              onValueChange={(v) => setDifficulty(v as DifficultyLevel)}
            >
              <SelectTrigger className="mt-1 border-white/10 bg-slate-800 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-slate-800 text-white">
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-slate-300">Price (₹)</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              ₹
            </span>
            <Input
              type="number"
              min="0"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="pl-7 border-white/10 bg-slate-800 text-white"
            />
          </div>
          {parseFloat(price) > 0 && (
            <p className="mt-1 text-xs text-slate-500">
              You earn ₹{(parseFloat(price) * 0.8).toFixed(0)} per sale (80%)
            </p>
          )}
        </div>

        <div>
          <Label className="text-slate-300">
            Tech Stack{" "}
            <span className="text-slate-500 text-xs">(comma-separated)</span>
          </Label>
          <Input
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            placeholder="Next.js, Supabase, OpenAI"
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
          />
        </div>

        <div>
          <Label className="text-slate-300">
            Tags{" "}
            <span className="text-slate-500 text-xs">(comma-separated)</span>
          </Label>
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="ai, chatbot, automation"
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
          />
        </div>

        <div>
          <Label className="text-slate-300">Demo Video URL</Label>
          <Input
            type="url"
            value={demoVideoUrl}
            onChange={(e) => setDemoVideoUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10"
          render={<Link href="/dashboard/creator" />}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 bg-violet-600 hover:bg-violet-700"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>
    </form>
  );
}
