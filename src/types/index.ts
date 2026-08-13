export type ProductStatus = "draft" | "pending_review" | "approved" | "rejected";
export type ProductCategory =
  | "chatbot"
  | "automation"
  | "saas_template"
  | "prompt_pack"
  | "workflow"
  | "trading_tool"
  | "data_tool"
  | "other";
export type DifficultyLevel = "beginner" | "intermediate" | "advanced";
export type UserRole = "buyer" | "seller" | "both";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  stripe_account_id: string | null;
  stripe_onboarding_complete: boolean;
  total_sales: number;
  total_revenue: number;
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  category: ProductCategory;
  tags: string[];
  price: number;
  discount_price: number | null;
  tech_stack: string[];
  difficulty_level: DifficultyLevel;
  status: ProductStatus;
  thumbnail_url: string | null;
  preview_images: string[];
  demo_url: string | null;
  demo_video_url: string | null;
  file_path: string | null;
  file_size_bytes: number | null;
  download_count: number;
  view_count: number;
  average_rating: number;
  review_count: number;
  featured: boolean;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  seller?: Profile;
}

export interface Bundle {
  id: string;
  seller_id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  original_price: number;
  thumbnail_url: string | null;
  status: ProductStatus;
  created_at: string;
  products?: Product[];
}

export interface Purchase {
  id: string;
  buyer_id: string;
  product_id: string | null;
  bundle_id: string | null;
  amount_paid: number;
  platform_fee: number;
  seller_amount: number;
  stripe_payment_intent_id: string;
  stripe_transfer_id: string | null;
  download_token: string;
  download_expires_at: string;
  created_at: string;
  product?: Product;
  bundle?: Bundle;
}

export interface Review {
  id: string;
  product_id: string;
  reviewer_id: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
  reviewer?: Profile;
}

export interface AdminReviewQueue {
  id: string;
  product_id: string;
  reviewed_by: string | null;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  product?: Product;
}
