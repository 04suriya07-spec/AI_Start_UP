export type Platform = "twitter" | "instagram" | "linkedin" | "facebook";

export type PostStatus = "scheduled" | "published" | "failed" | "draft";

export type Tone = "professional" | "casual" | "viral";

export interface PlatformContent {
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  facebook?: string;
}

export interface ScheduledPost {
  id: string;
  topic: string;
  platforms: Platform[];
  content: PlatformContent;
  scheduledAt: string; // ISO date string
  status: PostStatus;
  createdAt: string;   // ISO date string
}

export interface CreatePostInput {
  topic: string;
  platforms: Platform[];
  content: PlatformContent;
  scheduledAt: string;
}

export interface GenerateCaptionInput {
  topic: string;
  platforms: Platform[];
  tone: Tone;
  includeEmojis: boolean;
  includeHashtags: boolean;
}

export interface GenerateCaptionOutput {
  captions: PlatformContent;
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  twitter: "Twitter / X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
};

export const PLATFORM_CHAR_LIMITS: Partial<Record<Platform, number>> = {
  twitter: 280,
};
