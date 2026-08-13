import Link from "next/link";
import { Zap, Search, Palette, Clock, FileText, TrendingUp, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "AI-Powered Writing",
    description: "Claude claude-opus-4-5 generates publication-ready blog posts with proper structure, flow, and depth.",
  },
  {
    icon: Search,
    title: "SEO Optimized",
    description: "Automatically weaves in your target keywords, writes compelling meta descriptions, and structures content for search engines.",
  },
  {
    icon: Palette,
    title: "Multiple Tones",
    description: "Choose from professional, casual, authoritative, conversational, or educational — matches your brand voice.",
  },
  {
    icon: Clock,
    title: "30 Seconds",
    description: "What takes a writer 2-3 hours is done in under a minute. Stream results in real time as it writes.",
  },
  {
    icon: FileText,
    title: "Export Ready",
    description: "Copy to clipboard or download as Markdown. Paste directly into WordPress, Ghost, or any CMS.",
  },
  {
    icon: TrendingUp,
    title: "Word Count Control",
    description: "Generate 500-word quick reads or 2,000-word comprehensive guides. You control the depth.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-indigo-400" />
            <span className="font-bold text-lg">BlogAI</span>
          </div>
          <Link
            href="/generate"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium transition"
          >
            Try it free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-950 border border-indigo-800 rounded-full px-4 py-1.5 text-sm text-indigo-300 mb-8">
          <Zap size={14} /> Powered by Claude claude-opus-4-5
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
          Generate SEO Blog Posts
          <br />
          <span className="text-indigo-400">in 30 Seconds</span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Stop spending hours writing blog posts. Describe your topic, pick a tone, and get a fully structured, SEO-optimized article — ready to publish.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/generate"
            className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-semibold text-lg transition"
          >
            Generate a Blog Post <ArrowRight size={20} />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-xl font-semibold text-lg transition"
          >
            See how it works
          </a>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16 pt-8 border-t border-gray-800">
          {[
            { value: "~30s", label: "Generation time" },
            { value: "2000+", label: "Max word count" },
            { value: "5", label: "Tone options" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold text-indigo-400">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div id="features" className="bg-gray-900 border-y border-gray-800 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything you need for content at scale
          </h2>
          <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto">
            Not just a text generator — a complete blog writing workflow that handles SEO, structure, and readability automatically.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-gray-950 border border-gray-800 rounded-xl p-6 hover:border-indigo-800 transition"
              >
                <div className="w-10 h-10 bg-indigo-950 rounded-lg flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-indigo-400" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to write faster?</h2>
        <p className="text-gray-400 mb-8 text-lg">
          Your first blog post is one click away. No credit card required.
        </p>
        <Link
          href="/generate"
          className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-semibold text-lg transition"
        >
          Try it free <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
}
