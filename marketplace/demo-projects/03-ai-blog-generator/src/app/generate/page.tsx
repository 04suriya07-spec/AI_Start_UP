"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import ReactMarkdown from "react-markdown";
import { Loader2, Copy, Download, CheckCheck, FileText } from "lucide-react";

const schema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  audience: z.string().min(2, "Please specify an audience"),
  tone: z.enum(["professional", "casual", "authoritative", "conversational", "educational"]),
  wordCount: z.enum(["500", "1000", "1500", "2000"]),
  keywords: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function GeneratePage() {
  const [output, setOutput] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wordCountLive, setWordCountLive] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      tone: "professional",
      wordCount: "1000",
    },
  });

  async function onSubmit(data: FormData) {
    setIsGenerating(true);
    setOutput("");
    setMetaDesc("");
    setWordCountLive(0);

    const keywords = data.keywords
      ? data.keywords.split(",").map((k) => k.trim()).filter(Boolean)
      : [];

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, keywords }),
    });

    if (!res.ok) {
      setOutput("Error generating content. Check your API key.");
      setIsGenerating(false);
      return;
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = decoder.decode(value).split("\n");
      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          try {
            const { text } = JSON.parse(line.slice(6));
            fullContent += text;

            // Parse meta and content sections
            if (fullContent.includes("[CONTENT]:")) {
              const parts = fullContent.split("[CONTENT]:");
              const meta = parts[0].replace("[META]:", "").trim();
              const content = parts[1]?.trim() || "";
              setMetaDesc(meta);
              setOutput(content);
              setWordCountLive(content.split(/\s+/).filter(Boolean).length);
            } else {
              setOutput(fullContent);
            }
          } catch {
            // skip
          }
        }
      }
    }
    setIsGenerating(false);
  }

  async function copyToClipboard() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadMarkdown() {
    const fullMd = metaDesc
      ? `<!-- Meta Description: ${metaDesc} -->\n\n${output}`
      : output;
    const blob = new Blob([fullMd], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "blog-post.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <FileText size={20} className="text-indigo-400" />
          <span className="font-semibold text-lg">AI Blog Generator</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Panel */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 h-fit">
          <h2 className="text-xl font-bold mb-6">Generate Blog Post</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Topic */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Topic <span className="text-red-400">*</span>
              </label>
              <input
                {...register("topic")}
                placeholder="e.g. How to use AI to automate your business"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              />
              {errors.topic && (
                <p className="text-red-400 text-xs mt-1">{errors.topic.message}</p>
              )}
            </div>

            {/* Audience */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Target Audience <span className="text-red-400">*</span>
              </label>
              <input
                {...register("audience")}
                placeholder="e.g. Small business owners, SaaS founders"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              />
              {errors.audience && (
                <p className="text-red-400 text-xs mt-1">{errors.audience.message}</p>
              )}
            </div>

            {/* Tone */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tone
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["professional", "casual", "authoritative", "conversational", "educational"] as const).map(
                  (t) => (
                    <label
                      key={t}
                      className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 cursor-pointer hover:border-indigo-500 transition has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-950"
                    >
                      <input
                        type="radio"
                        value={t}
                        {...register("tone")}
                        className="accent-indigo-500"
                      />
                      <span className="text-sm capitalize">{t}</span>
                    </label>
                  )
                )}
              </div>
            </div>

            {/* Word Count */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Word Count
              </label>
              <select
                {...register("wordCount")}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="500">~500 words (Quick read)</option>
                <option value="1000">~1,000 words (Standard)</option>
                <option value="1500">~1,500 words (In-depth)</option>
                <option value="2000">~2,000 words (Comprehensive)</option>
              </select>
            </div>

            {/* Keywords */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                SEO Keywords{" "}
                <span className="text-gray-500 font-normal">(optional, comma-separated)</span>
              </label>
              <input
                {...register("keywords")}
                placeholder="e.g. AI automation, business efficiency, workflow"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Generating...
                </>
              ) : (
                "Generate Blog Post"
              )}
            </button>
          </form>
        </div>

        {/* Output Panel */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Preview</span>
              {wordCountLive > 0 && (
                <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                  {wordCountLive.toLocaleString()} words
                </span>
              )}
            </div>
            {output && (
              <div className="flex gap-2">
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                >
                  {copied ? <CheckCheck size={14} className="text-green-400" /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={downloadMarkdown}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                >
                  <Download size={14} /> Download .md
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {metaDesc && (
              <div className="mb-4 bg-indigo-950 border border-indigo-800 rounded-lg p-3">
                <p className="text-xs font-semibold text-indigo-400 mb-1">
                  META DESCRIPTION ({metaDesc.length} chars)
                </p>
                <p className="text-sm text-gray-300">{metaDesc}</p>
              </div>
            )}

            {output ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{output}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-600">
                <FileText size={40} className="mb-3 opacity-30" />
                <p className="text-sm">
                  {isGenerating ? "Generating your blog post..." : "Your blog post will appear here"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
