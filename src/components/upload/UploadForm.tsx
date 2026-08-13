"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import { Upload, X, Plus, Loader2, ImagePlus, FileArchive } from "lucide-react";

const schema = z.object({
  title: z.string().min(5, "Min 5 characters").max(100),
  short_description: z.string().min(20, "Min 20 characters").max(200),
  full_description: z.string().min(100, "Min 100 characters"),
  category: z.enum(["chatbot", "automation", "saas_template", "prompt_pack", "workflow", "trading_tool", "data_tool", "other"]),
  difficulty_level: z.enum(["beginner", "intermediate", "advanced"]),
  price: z.number().min(49, "Minimum ₹49").max(99999),
  discount_price: z.number().optional(),
  demo_url: z.string().url().optional().or(z.literal("")),
  demo_video_url: z.string().url().optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

const categories = [
  { id: "chatbot", label: "AI Chatbot" },
  { id: "automation", label: "Automation" },
  { id: "saas_template", label: "SaaS Template" },
  { id: "prompt_pack", label: "Prompt Pack" },
  { id: "workflow", label: "Workflow" },
  { id: "trading_tool", label: "Trading Tool" },
  { id: "data_tool", label: "Data Tool" },
  { id: "other", label: "Other" },
];

export default function UploadForm() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [step, setStep] = useState(1);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: "chatbot", difficulty_level: "beginner" },
  });

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t) && tags.length < 10) {
      setTags([...tags, t]);
      setTagInput("");
    }
  }

  function addTech() {
    const t = techInput.trim();
    if (t && !techStack.includes(t) && techStack.length < 15) {
      setTechStack([...techStack, t]);
      setTechInput("");
    }
  }

  async function onSubmit(data: FormData) {
    if (!projectFile) {
      toast.error("Please upload your project ZIP file");
      return;
    }
    if (projectFile.size > 500 * 1024 * 1024) {
      toast.error("File too large. Max 500MB");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const slug = slugify(data.title) + "-" + Date.now().toString(36);
      const productId = crypto.randomUUID();

      // 1. Upload project file
      const fileExt = projectFile.name.split(".").pop();
      const filePath = `${user.id}/${productId}/source.${fileExt}`;
      const { error: fileError } = await supabase.storage
        .from("product-files")
        .upload(filePath, projectFile, { upsert: false });
      if (fileError) throw new Error("File upload failed: " + fileError.message);

      // 2. Upload thumbnail
      let thumbnailUrl: string | null = null;
      if (thumbnail) {
        const thumbPath = `${user.id}/${productId}/thumbnail.${thumbnail.name.split(".").pop()}`;
        const { data: thumbData, error: thumbError } = await supabase.storage
          .from("product-media")
          .upload(thumbPath, thumbnail, { upsert: false });
        if (!thumbError && thumbData) {
          const { data: { publicUrl } } = supabase.storage
            .from("product-media")
            .getPublicUrl(thumbPath);
          thumbnailUrl = publicUrl;
        }
      }

      // 3. Upload screenshots
      const screenshotUrls: string[] = [];
      for (const [i, ss] of screenshots.entries()) {
        const ssPath = `${user.id}/${productId}/screenshot-${i}.${ss.name.split(".").pop()}`;
        const { error: ssError } = await supabase.storage
          .from("product-media")
          .upload(ssPath, ss, { upsert: false });
        if (!ssError) {
          const { data: { publicUrl } } = supabase.storage
            .from("product-media")
            .getPublicUrl(ssPath);
          screenshotUrls.push(publicUrl);
        }
      }

      // 4. Insert product record
      const { error: dbError } = await supabase.from("products").insert({
        id: productId,
        seller_id: user.id,
        title: data.title,
        slug,
        short_description: data.short_description,
        full_description: data.full_description,
        category: data.category,
        difficulty_level: data.difficulty_level,
        price: Math.round(data.price * 100),
        discount_price: data.discount_price ? Math.round(data.discount_price * 100) : null,
        tags,
        tech_stack: techStack,
        thumbnail_url: thumbnailUrl,
        preview_images: screenshotUrls,
        demo_url: data.demo_url || null,
        demo_video_url: data.demo_video_url || null,
        file_path: filePath,
        file_size_bytes: projectFile.size,
        status: "pending_review",
      });

      if (dbError) throw new Error("Failed to save product: " + dbError.message);

      toast.success("Project submitted for review! We'll notify you within 48 hours.");
      router.push("/dashboard/sales");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  const title = watch("title");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold ${s <= step ? "bg-[var(--primary)] text-white" : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--muted)]"}`}>
              {s}
            </div>
            {s < 3 && <div className={`h-0.5 w-12 ${s < step ? "bg-[var(--primary)]" : "bg-[var(--card-border)]"}`} />}
          </div>
        ))}
        <span className="ml-2 text-sm text-[var(--muted-foreground)]">
          {step === 1 ? "Basic Info" : step === 2 ? "Details & Pricing" : "Files & Media"}
        </span>
      </div>

      {/* STEP 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Project Title *</label>
            <input
              {...register("title")}
              placeholder="e.g. AI WhatsApp Chatbot with GPT-4"
              className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
            {title && (
              <p className="text-xs text-[var(--muted)] mt-1">
                Slug: {slugify(title)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Short Description * <span className="text-[var(--muted)]">(shown in cards)</span></label>
            <input
              {...register("short_description")}
              placeholder="One-line hook that sells the product"
              className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
            {errors.short_description && <p className="text-xs text-red-400 mt-1">{errors.short_description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Full Description * <span className="text-[var(--muted)]">(HTML supported)</span></label>
            <textarea
              {...register("full_description")}
              rows={8}
              placeholder="Describe what it does, who it's for, what's included, how to set it up..."
              className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-3 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none resize-none"
            />
            {errors.full_description && <p className="text-xs text-red-400 mt-1">{errors.full_description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Category *</label>
              <select
                {...register("category")}
                className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Difficulty *</label>
              <select
                {...register("difficulty_level")}
                className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <button type="button" onClick={() => setStep(2)} className="w-full rounded-xl bg-[var(--primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors">
            Continue →
          </button>
        </div>
      )}

      {/* STEP 2: Details & Pricing */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Tags */}
          <div>
            <label className="block text-sm font-medium mb-2">Tags <span className="text-[var(--muted)]">(up to 10)</span></label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1 text-xs">
                  #{tag}
                  <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))}>
                    <X className="h-3 w-3 text-[var(--muted)]" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                placeholder="chatbot, gpt4, whatsapp..."
                className="flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
              />
              <button type="button" onClick={addTag} className="rounded-lg border border-[var(--card-border)] px-3 py-2.5 hover:border-[var(--primary)] transition-colors">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <label className="block text-sm font-medium mb-2">Tech Stack</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {techStack.map((tech) => (
                <span key={tech} className="flex items-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-1.5 text-xs">
                  {tech}
                  <button type="button" onClick={() => setTechStack(techStack.filter((t) => t !== tech))}>
                    <X className="h-3 w-3 text-[var(--muted)]" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTech())}
                placeholder="Next.js, Python, OpenAI API..."
                className="flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
              />
              <button type="button" onClick={addTech} className="rounded-lg border border-[var(--card-border)] px-3 py-2.5 hover:border-[var(--primary)] transition-colors">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Price (₹) *</label>
              <input
                type="number"
                {...register("price", { valueAsNumber: true })}
                placeholder="499"
                className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
              />
              {errors.price && <p className="text-xs text-red-400 mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sale Price (₹) <span className="text-[var(--muted)]">optional</span></label>
              <input
                type="number"
                {...register("discount_price", { valueAsNumber: true })}
                placeholder="299"
                className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Demo Links */}
          <div>
            <label className="block text-sm font-medium mb-2">Live Demo URL <span className="text-[var(--muted)]">optional</span></label>
            <input
              {...register("demo_url")}
              placeholder="https://demo.yourproject.com"
              className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Demo Video URL <span className="text-[var(--muted)]">optional, YouTube/Loom</span></label>
            <input
              {...register("demo_video_url")}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="flex-1 rounded-xl border border-[var(--card-border)] py-3 text-sm font-semibold hover:border-[var(--primary)] transition-colors">
              ← Back
            </button>
            <button type="button" onClick={() => setStep(3)} className="flex-1 rounded-xl bg-[var(--primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors">
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Files & Media */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Project ZIP */}
          <div>
            <label className="block text-sm font-medium mb-2">Project File (ZIP/RAR) *</label>
            <label className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors ${projectFile ? "border-green-500/50 bg-green-500/5" : "border-[var(--card-border)] hover:border-[var(--primary)]"}`}>
              {projectFile ? (
                <>
                  <FileArchive className="h-8 w-8 text-green-400" />
                  <span className="text-sm font-medium">{projectFile.name}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {(projectFile.size / 1024 / 1024).toFixed(1)} MB
                  </span>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-[var(--muted)]" />
                  <span className="text-sm text-[var(--muted-foreground)]">Click to upload ZIP file</span>
                  <span className="text-xs text-[var(--muted)]">Max 500MB · ZIP, RAR, 7Z</span>
                </>
              )}
              <input
                type="file"
                accept=".zip,.rar,.7z,.tar.gz"
                className="hidden"
                onChange={(e) => setProjectFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium mb-2">Thumbnail Image <span className="text-[var(--muted)]">(recommended: 1280×720)</span></label>
            <label className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 cursor-pointer transition-colors ${thumbnail ? "border-[var(--primary)]/50 bg-[var(--primary)]/5" : "border-[var(--card-border)] hover:border-[var(--primary)]"}`}>
              {thumbnail ? (
                <>
                  <ImagePlus className="h-6 w-6 text-[var(--primary)]" />
                  <span className="text-sm font-medium">{thumbnail.name}</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-6 w-6 text-[var(--muted)]" />
                  <span className="text-sm text-[var(--muted-foreground)]">Upload thumbnail</span>
                  <span className="text-xs text-[var(--muted)]">PNG, JPG, WebP · Max 5MB</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {/* Screenshots */}
          <div>
            <label className="block text-sm font-medium mb-2">Screenshots <span className="text-[var(--muted)]">(up to 6)</span></label>
            <label className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 cursor-pointer transition-colors border-[var(--card-border)] hover:border-[var(--primary)]`}>
              <ImagePlus className="h-6 w-6 text-[var(--muted)]" />
              <span className="text-sm text-[var(--muted-foreground)]">
                {screenshots.length > 0 ? `${screenshots.length} image(s) selected` : "Add screenshots"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []).slice(0, 6);
                  setScreenshots(files);
                }}
              />
            </label>
          </div>

          <div className="rounded-lg bg-[var(--card)] border border-[var(--card-border)] p-4 text-sm text-[var(--muted-foreground)]">
            <p className="font-medium text-[var(--foreground)] mb-1">After you submit:</p>
            <p>Our team will review your project within 24–48 hours. You'll receive an email when it's approved or if we have questions.</p>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(2)} className="flex-1 rounded-xl border border-[var(--card-border)] py-3 text-sm font-semibold hover:border-[var(--primary)] transition-colors">
              ← Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-3 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Submit for Review
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
