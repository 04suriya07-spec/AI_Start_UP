"use client";

import { useState, useRef } from "react";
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
import Navbar from "@/components/shared/Navbar";
import { Loader2, ArrowLeft, Upload, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types";
import type { ProjectCategory, DifficultyLevel } from "@/types";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function UploadProjectPage() {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ProjectCategory>("saas-template");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("beginner");
  const [price, setPrice] = useState("0");
  const [techStack, setTechStack] = useState("");
  const [tags, setTags] = useState("");
  const [demoVideoUrl, setDemoVideoUrl] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Thumbnail must be under 5MB");
      return;
    }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  }

  function removeThumbnail() {
    setThumbnailFile(null);
    setThumbnailPreview(null);
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    const priceInPaise = Math.round(parseFloat(price) * 100);
    if (isNaN(priceInPaise) || priceInPaise < 0) {
      toast.error("Invalid price");
      return;
    }

    setLoading(true);

    let thumbnailUrl: string | null = null;

    // Upload thumbnail if provided
    if (thumbnailFile) {
      const ext = thumbnailFile.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("thumbnails")
        .upload(path, thumbnailFile, { upsert: true });

      if (uploadError) {
        toast.error("Thumbnail upload failed: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("thumbnails")
        .getPublicUrl(path);
      thumbnailUrl = publicData.publicUrl;
    }

    const slug = `${slugify(title)}-${Date.now().toString(36)}`;

    const { error } = await supabase.from("projects").insert({
      creator_id: user.id,
      title,
      slug,
      short_description: shortDesc,
      description,
      category,
      difficulty,
      price: priceInPaise,
      tech_stack: techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      tags: tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      demo_video_url: demoVideoUrl || null,
      thumbnail_url: thumbnailUrl,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Project submitted for review!");
    router.push("/dashboard/creator");
  }

  const categories = Object.keys(CATEGORY_LABELS) as ProjectCategory[];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-black min-h-screen">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" style={{ paddingTop: "88px" }}>
          <div className="mb-8 flex items-center gap-4">
            <Link href="/dashboard/creator" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">Submit a Project</h1>
              <p className="text-sm text-slate-400">
                Fill in the details — our team will review and publish it
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Thumbnail */}
            <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Thumbnail</h2>
              <p className="text-xs text-slate-500">
                A clear thumbnail helps your project get noticed. PNG or JPG, max 5MB.
              </p>

              {thumbnailPreview ? (
                <div className="relative w-full aspect-video max-w-sm rounded-xl overflow-hidden border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeThumbnail}
                    className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="flex w-full max-w-sm flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 py-10 text-slate-500 transition-all hover:border-violet-500/50 hover:text-violet-400"
                >
                  <ImagePlus className="h-8 w-8" />
                  <span className="text-sm font-medium">Click to upload thumbnail</span>
                  <span className="text-xs">1280×720 recommended</span>
                </button>
              )}

              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleThumbnailChange}
              />
            </div>

            {/* Basic info */}
            <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white">Basic Information</h2>

              <div>
                <Label className="text-slate-300">Project Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Customer Support Bot"
                  required
                  className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <Label className="text-slate-300">
                  Short Description *{" "}
                  <span className="text-slate-500 text-xs">(1–2 sentences)</span>
                </Label>
                <Input
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="What does this project do in one sentence?"
                  required
                  maxLength={150}
                  className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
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
                  placeholder="Describe your project in detail. What problem does it solve? How does it work? What's included?"
                  required
                  rows={8}
                  className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500 resize-none"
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
                <Label className="text-slate-300">
                  Price (₹) — Enter 0 for free
                </Label>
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
                    You earn ₹{(parseFloat(price) * 0.8).toFixed(0)} per sale
                    (80% revenue share)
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
                  placeholder="Next.js, Supabase, OpenAI, Tailwind"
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
                  placeholder="ai, chatbot, automation, openai"
                  className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <Label className="text-slate-300">
                  Demo Video URL{" "}
                  <span className="text-slate-500 text-xs">
                    (YouTube or Loom, optional)
                  </span>
                </Label>
                <Input
                  type="url"
                  value={demoVideoUrl}
                  onChange={(e) => setDemoVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Review notice */}
            <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
              <div className="flex gap-3">
                <span className="text-xl">🔍</span>
                <div>
                  <div className="font-semibold text-yellow-300 text-sm">
                    Review Process
                  </div>
                  <p className="mt-1 text-sm text-yellow-400/80">
                    Our team will review your submission for quality, originality, and
                    completeness. We typically review within 1–2 business days. Once
                    approved, your project goes live and buyers can purchase it.
                  </p>
                </div>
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
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Submit for Review
              </Button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
