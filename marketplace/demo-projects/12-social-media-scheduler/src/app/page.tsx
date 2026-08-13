"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Twitter,
  Instagram,
  Linkedin,
  Facebook,
  Plus,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  TrendingUp,
  FileText,
} from "lucide-react";
import { ScheduledPost, Platform } from "@/lib/types";
import { formatDistanceToNow, format, isAfter } from "date-fns";

const PLATFORM_ICONS: Record<Platform, React.ReactNode> = {
  twitter: <Twitter size={14} />,
  instagram: <Instagram size={14} />,
  linkedin: <Linkedin size={14} />,
  facebook: <Facebook size={14} />,
};

const PLATFORM_COLORS: Record<Platform, string> = {
  twitter: "bg-sky-500",
  instagram: "bg-pink-500",
  linkedin: "bg-blue-700",
  facebook: "bg-blue-600",
};

const STATUS_CONFIG = {
  scheduled: { icon: <Clock size={14} />, label: "Scheduled", color: "bg-amber-100 text-amber-700" },
  published: { icon: <CheckCircle size={14} />, label: "Published", color: "bg-green-100 text-green-700" },
  failed: { icon: <AlertCircle size={14} />, label: "Failed", color: "bg-red-100 text-red-700" },
  draft: { icon: <FileText size={14} />, label: "Draft", color: "bg-gray-100 text-gray-700" },
};

interface Stats {
  total: number;
  scheduled: number;
  published: number;
  failed: number;
  scheduledThisWeek: number;
}

export default function DashboardPage() {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, scheduled: 0, published: 0, failed: 0, scheduledThisWeek: 0 });
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/schedule");
      const data = await res.json();
      setPosts(data.posts ?? []);

      // Compute stats client-side
      const now = new Date();
      const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const all = data.posts ?? [];
      setStats({
        total: all.length,
        scheduled: all.filter((p: ScheduledPost) => p.status === "scheduled").length,
        published: all.filter((p: ScheduledPost) => p.status === "published").length,
        failed: all.filter((p: ScheduledPost) => p.status === "failed").length,
        scheduledThisWeek: all.filter(
          (p: ScheduledPost) =>
            p.status === "scheduled" &&
            isAfter(new Date(p.scheduledAt), now) &&
            new Date(p.scheduledAt) <= oneWeekFromNow
        ).length,
      });
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const deletePost = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    setDeletingId(id);
    try {
      await fetch(`/api/schedule?id=${id}`, { method: "DELETE" });
      await fetchPosts();
    } finally {
      setDeletingId(null);
    }
  };

  const getPreviewText = (post: ScheduledPost) => {
    for (const platform of post.platforms) {
      if (post.content[platform]) {
        return post.content[platform]!.slice(0, 120) + (post.content[platform]!.length > 120 ? "..." : "");
      }
    }
    return post.topic;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Social Media Scheduler</h1>
            <p className="text-gray-500 mt-1">AI-powered content scheduling</p>
          </div>
          <Link
            href="/create"
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5
                       rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={20} />
            Create Post
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Calendar size={16} />
              <span className="text-xs font-medium uppercase tracking-wide">This Week</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.scheduledThisWeek}</div>
            <div className="text-xs text-gray-500">Scheduled</div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <CheckCircle size={16} />
              <span className="text-xs font-medium uppercase tracking-wide">Published</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{stats.published}</div>
            <div className="text-xs text-gray-500">All time</div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Clock size={16} />
              <span className="text-xs font-medium uppercase tracking-wide">Scheduled</span>
            </div>
            <div className="text-2xl font-bold text-amber-600">{stats.scheduled}</div>
            <div className="text-xs text-gray-500">Upcoming</div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <TrendingUp size={16} />
              <span className="text-xs font-medium uppercase tracking-wide">Total</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-xs text-gray-500">All posts</div>
          </div>
        </div>

        {/* Posts List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Scheduled Posts</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">📅</div>
              <h3 className="font-semibold text-gray-900 mb-1">No posts yet</h3>
              <p className="text-gray-500 text-sm mb-4">Create your first AI-generated post</p>
              <Link
                href="/create"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white
                           px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                <Plus size={16} />
                Create Post
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {posts.map((post) => {
                const statusConf = STATUS_CONFIG[post.status];
                const isPast = new Date(post.scheduledAt) < new Date();

                return (
                  <div
                    key={post.id}
                    className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-start gap-4"
                  >
                    {/* Platform Icons */}
                    <div className="flex gap-1 mt-1 flex-shrink-0">
                      {post.platforms.map((platform) => (
                        <span
                          key={platform}
                          className={`${PLATFORM_COLORS[platform]} text-white p-1.5 rounded-md`}
                          title={platform}
                        >
                          {PLATFORM_ICONS[platform]}
                        </span>
                      ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm mb-0.5 truncate">
                        {post.topic}
                      </div>
                      <div className="text-gray-500 text-sm line-clamp-2">
                        {getPreviewText(post)}
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusConf.color}`}>
                          {statusConf.icon}
                          {statusConf.label}
                        </span>
                        <span className="text-xs text-gray-400">
                          {post.status === "scheduled" && !isPast
                            ? `Scheduled ${formatDistanceToNow(new Date(post.scheduledAt), { addSuffix: true })}`
                            : format(new Date(post.scheduledAt), "MMM d, yyyy 'at' h:mm a")}
                        </span>
                      </div>
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => deletePost(post.id)}
                      disabled={deletingId === post.id}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50
                                 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0"
                      title="Delete post"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
