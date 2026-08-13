export type UserRole = "buyer" | "creator" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  website: string | null;
  twitter: string | null;
  stripe_account_id: string | null;
  stripe_onboarding_complete: boolean;
  created_at: string;
}

export type ProjectCategory =
  | "saas-template"
  | "automation"
  | "trading-tool"
  | "content-tool"
  | "prompt-pack"
  | "clone-business"
  | "chatbot"
  | "workflow"
  | "other";

export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export type ProjectStatus = "draft" | "pending" | "published" | "rejected";

export interface Project {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  category: ProjectCategory;
  price: number; // in paise/cents (smallest currency unit)
  tech_stack: string[];
  difficulty: DifficultyLevel;
  status: ProjectStatus;
  featured: boolean;
  thumbnail_url: string | null;
  demo_video_url: string | null;
  screenshots: string[];
  tags: string[];
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  sales_count: number;
  views: number;
  created_at: string;
  updated_at: string;
  // Joined
  creator?: Profile;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  project_id: string;
  amount: number;
  platform_fee: number;
  creator_amount: number;
  stripe_payment_intent_id: string;
  stripe_transfer_id: string | null;
  status: "pending" | "completed" | "refunded";
  created_at: string;
  // Joined
  project?: Project;
  buyer?: Profile;
}

export interface Review {
  id: string;
  project_id: string;
  reviewer_id: string;
  rating: number; // 1-5
  comment: string | null;
  created_at: string;
  reviewer?: Profile;
}

export interface ProjectFile {
  id: string;
  project_id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  created_at: string;
}

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  "saas-template": "SaaS Template",
  automation: "Automation",
  "trading-tool": "Trading Tool",
  "content-tool": "Content Tool",
  "prompt-pack": "Prompt Pack",
  "clone-business": "Clone Business",
  chatbot: "Chatbot",
  workflow: "Workflow",
  other: "Other",
};

export const CATEGORY_ICONS: Record<ProjectCategory, string> = {
  "saas-template": "🚀",
  automation: "⚡",
  "trading-tool": "📈",
  "content-tool": "🎨",
  "prompt-pack": "💬",
  "clone-business": "🔄",
  chatbot: "🤖",
  workflow: "🔗",
  other: "📦",
};

export const PLATFORM_FEE_PERCENT = 20;
