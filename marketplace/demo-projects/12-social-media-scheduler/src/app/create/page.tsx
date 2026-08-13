"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import {
  Twitter,
  Instagram,
  Linkedin,
  Facebook,
  Sparkles,
  Calendar,
  Send,
  ArrowLeft,
  Hash,
  Smile,
} from "lucide-react";
import { Platform, Tone, PlatformContent } from "@/lib/types";

const PLATFORMS: { id: Platform; label: string; icon: React.ReactNode; color: string }[] = [
  { id: "twitter", label: "Twitter / X", icon: <Twitter size={18} />, color: "bg-sky-500" },
  { id: "instagram", label: "Instagram", icon: <Instagram size={18} />, color: "bg-pink-500" },
  { id: "linkedin", label: "LinkedIn", icon: <Linkedin size={18} />, color: "bg-blue-700" },
  { id: "facebook", label: "Facebook", icon: <Facebook size={18} />, color: "bg-blue-600" },
];

const TONES: { id: Tone; label: string; description: string }[] = [
  { id: "professional", label: "Professional", description: "Formal, authoritative" },
  { id: "casual", label: "Casual", description: "Friendly, conversational" },
  { id: "viral", label: "Viral", description: "Bold, attention-grabbing" },
];

const schema = z.object({
  topic: z.string().min(5, "Topic must be at least 5 characters"),
  tone: z.enum(["professional", "casual", "viral"]),
  includeEmojis: z.boolean(),
  includeHashtags: z.boolean(),
  scheduledAt: z.string().min(1, "Please select a date and time"),
});

type FormData = z.infer<typeof schema>;

export default function CreatePostPage() {
  const router = useRouter();
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(["twitter"]);
  const [generatedCaptions, setGeneratedCaptions] = useState<PlatformContent>({});
  const [editedCaptions, setEditedCaptions] = useState<PlatformContent>({});
  const [activeTab, setActiveTab] = useState<Platform>("twitter");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      tone: "professional",
      includeEmojis: true,
      includeHashtags: true,
    },
  });

  const togglePlatform = (platform: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const generateCaptions = async (data: FormData) => {
    if (selectedPlatforms.length === 0) {
      setError("Select at least one platform");
      return;
    }
    setIsGenerating(true);
    setError("");

    try {
      const res = await fetch("/api/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic,
          platforms: selectedPlatforms,
          tone: data.tone,
          includeEmojis: data.includeEmojis,
          includeHashtags: data.includeHashtags,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error);

      setGeneratedCaptions(json.captions);
      setEditedCaptions(json.captions);
      setActiveTab(selectedPlatforms[0]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate captions");
    } finally {
      setIsGenerating(false);
    }
  };

  const schedulePost = async (data: FormData) => {
    const contentToSchedule = editedCaptions;
    const hasContent = selectedPlatforms.some((p) => contentToSchedule[p]);

    if (!hasContent) {
      setError("Generate captions first");
      return;
    }

    setIsScheduling(true);
    setError("");

    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic,
          platforms: selectedPlatforms,
          content: contentToSchedule,
          scheduledAt: new Date(data.scheduledAt).toISOString(),
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error);

      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to schedule post");
    } finally {
      setIsScheduling(false);
    }
  };

  const minDateTime = new Date(Date.now() + 5 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  const charCount = (platform: Platform) => editedCaptions[platform]?.length ?? 0;
  const charLimit = platform === "twitter" ? 280 : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => router.push("/")}
            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Post</h1>
            <p className="text-gray-500 text-sm">AI-generated captions for every platform</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(generateCaptions)} className="space-y-6">
          {/* Platform Selection */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-900 mb-4">Platforms</h2>
            <div className="grid grid-cols-2 gap-3">
              {PLATFORMS.map(({ id, label, icon, color }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => togglePlatform(id)}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                    selectedPlatforms.includes(id)
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className={`${color} text-white p-1.5 rounded-md`}>{icon}</span>
                  <span className="font-medium text-sm">{label}</span>
                  {selectedPlatforms.includes(id) && (
                    <span className="ml-auto w-2 h-2 bg-indigo-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Topic & Tone */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
            <h2 className="font-semibold text-gray-900">Content</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Topic / Idea
              </label>
              <textarea
                {...register("topic")}
                placeholder="e.g., We just launched a new AI feature that saves 5 hours/week..."
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              {errors.topic && (
                <p className="text-red-500 text-xs mt-1">{errors.topic.message}</p>
              )}
            </div>

            {/* Tone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tone</label>
              <div className="grid grid-cols-3 gap-2">
                {TONES.map(({ id, label, description }) => (
                  <label key={id} className="cursor-pointer">
                    <input
                      {...register("tone")}
                      type="radio"
                      value={id}
                      className="sr-only"
                    />
                    <div
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        watch("tone") === id
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="font-medium text-sm">{label}</div>
                      <div className="text-xs text-gray-500">{description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("includeEmojis")}
                  className="w-4 h-4 accent-indigo-600"
                />
                <Smile size={16} className="text-gray-500" />
                <span className="text-sm text-gray-700">Include emojis</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("includeHashtags")}
                  className="w-4 h-4 accent-indigo-600"
                />
                <Hash size={16} className="text-gray-500" />
                <span className="text-sm text-gray-700">Include hashtags</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isGenerating || selectedPlatforms.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r
                       from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-xl
                       font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Sparkles size={20} />
            {isGenerating ? "Generating..." : "✨ Generate Captions"}
          </button>
        </form>

        {/* Generated Captions */}
        {Object.keys(generatedCaptions).length > 0 && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Generated Captions</h2>
              <p className="text-sm text-gray-500">Review and edit before scheduling</p>
            </div>

            {/* Platform Tabs */}
            <div className="flex border-b border-gray-100">
              {selectedPlatforms.map((platform) => {
                const p = PLATFORMS.find((x) => x.id === platform)!;
                return (
                  <button
                    key={platform}
                    onClick={() => setActiveTab(platform)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === platform
                        ? "border-indigo-500 text-indigo-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <span className={`${p.color} text-white p-0.5 rounded`}>{p.icon}</span>
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4">
              {selectedPlatforms.map((platform) => (
                <div key={platform} className={activeTab === platform ? "block" : "hidden"}>
                  <textarea
                    value={editedCaptions[platform] ?? ""}
                    onChange={(e) =>
                      setEditedCaptions((prev) => ({
                        ...prev,
                        [platform]: e.target.value,
                      }))
                    }
                    rows={8}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                               focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">
                      {platform === "twitter" && charCount(platform) > 280
                        ? "⚠️ Over Twitter's 280 char limit"
                        : "Edit freely"}
                    </span>
                    <span
                      className={`text-xs font-mono ${
                        platform === "twitter" && charCount(platform) > 280
                          ? "text-red-500"
                          : "text-gray-400"
                      }`}
                    >
                      {charCount(platform)} chars
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Schedule Section */}
            <div className="p-4 border-t border-gray-100">
              <form onSubmit={handleSubmit(schedulePost)}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} className="inline mr-1" />
                  Schedule Date & Time
                </label>
                <input
                  type="datetime-local"
                  min={minDateTime}
                  {...register("scheduledAt")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm
                             focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                />
                {errors.scheduledAt && (
                  <p className="text-red-500 text-xs mb-3">{errors.scheduledAt.message}</p>
                )}

                <button
                  type="submit"
                  disabled={isScheduling}
                  className="w-full flex items-center justify-center gap-2 bg-green-600
                             text-white py-3 px-6 rounded-xl font-semibold hover:bg-green-700
                             disabled:opacity-50 transition-colors"
                >
                  <Send size={18} />
                  {isScheduling ? "Scheduling..." : "Schedule Post"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
