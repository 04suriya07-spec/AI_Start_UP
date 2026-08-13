/**
 * File-based JSON "database" for demo purposes.
 * In production, replace with a real database (PostgreSQL, SQLite, etc.)
 */

import fs from "fs";
import path from "path";
import { ScheduledPost, CreatePostInput } from "./types";

const DB_PATH = path.join(process.cwd(), "posts.json");

function readDB(): ScheduledPost[] {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
    return [];
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as ScheduledPost[];
  } catch {
    return [];
  }
}

function writeDB(posts: ScheduledPost[]): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(posts, null, 2));
}

function generateId(): string {
  return `post_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getPosts(): ScheduledPost[] {
  return readDB().sort(
    (a, b) =>
      new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );
}

export function getPostById(id: string): ScheduledPost | undefined {
  return readDB().find((p) => p.id === id);
}

export function createPost(data: CreatePostInput): ScheduledPost {
  const posts = readDB();
  const newPost: ScheduledPost = {
    id: generateId(),
    topic: data.topic,
    platforms: data.platforms,
    content: data.content,
    scheduledAt: data.scheduledAt,
    status: "scheduled",
    createdAt: new Date().toISOString(),
  };
  posts.push(newPost);
  writeDB(posts);
  return newPost;
}

export function updatePost(
  id: string,
  data: Partial<ScheduledPost>
): ScheduledPost | null {
  const posts = readDB();
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) return null;

  posts[index] = { ...posts[index], ...data };
  writeDB(posts);
  return posts[index];
}

export function deletePost(id: string): boolean {
  const posts = readDB();
  const filtered = posts.filter((p) => p.id !== id);
  if (filtered.length === posts.length) return false;
  writeDB(filtered);
  return true;
}

export function getDuePosts(): ScheduledPost[] {
  const now = new Date();
  return readDB().filter(
    (p) => p.status === "scheduled" && new Date(p.scheduledAt) <= now
  );
}

export function getStats() {
  const posts = readDB();
  const now = new Date();
  const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return {
    total: posts.length,
    scheduled: posts.filter((p) => p.status === "scheduled").length,
    published: posts.filter((p) => p.status === "published").length,
    failed: posts.filter((p) => p.status === "failed").length,
    scheduledThisWeek: posts.filter(
      (p) =>
        p.status === "scheduled" &&
        new Date(p.scheduledAt) >= now &&
        new Date(p.scheduledAt) <= oneWeekFromNow
    ).length,
  };
}
