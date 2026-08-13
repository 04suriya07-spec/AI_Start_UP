import Link from "next/link";
import Image from "next/image";
import { Star, Download, ExternalLink } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface Props {
  product: Product;
  compact?: boolean;
}

const difficultyColors = {
  beginner: "text-green-400 bg-green-400/10",
  intermediate: "text-yellow-400 bg-yellow-400/10",
  advanced: "text-red-400 bg-red-400/10",
};

export default function ProductCard({ product, compact = false }: Props) {
  const displayPrice = product.discount_price ?? product.price;
  const hasDiscount = product.discount_price !== null && product.discount_price < product.price;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] overflow-hidden card-hover h-full flex flex-col">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-[var(--background)] overflow-hidden">
          {product.thumbnail_url ? (
            <Image
              src={product.thumbnail_url}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-4xl opacity-30">
                {product.category === "chatbot" ? "💬" :
                 product.category === "automation" ? "⚡" :
                 product.category === "saas_template" ? "🚀" :
                 product.category === "prompt_pack" ? "✨" : "📦"}
              </div>
            </div>
          )}
          {product.featured && (
            <div className="absolute top-2 left-2 rounded-full bg-[var(--primary)] px-2 py-0.5 text-xs font-medium text-white">
              Featured
            </div>
          )}
          {hasDiscount && (
            <div className="absolute top-2 right-2 rounded-full bg-green-500 px-2 py-0.5 text-xs font-medium text-white">
              Sale
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-4">
          {/* Category + Difficulty */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-[var(--muted-foreground)] capitalize">
              {product.category.replace("_", " ")}
            </span>
            <span className="text-[var(--muted)]">·</span>
            <span className={`text-xs px-1.5 py-0.5 rounded capitalize ${difficultyColors[product.difficulty_level]}`}>
              {product.difficulty_level}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-sm leading-snug mb-1 line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
            {product.title}
          </h3>

          {!compact && (
            <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mb-3 flex-1">
              {product.short_description}
            </p>
          )}

          {/* Meta */}
          <div className="mt-auto pt-3 border-t border-[var(--card-border)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Rating */}
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs text-[var(--muted-foreground)]">
                  {product.average_rating > 0
                    ? product.average_rating.toFixed(1)
                    : "New"}
                </span>
              </div>
              {/* Downloads */}
              <div className="flex items-center gap-1">
                <Download className="h-3 w-3 text-[var(--muted)]" />
                <span className="text-xs text-[var(--muted-foreground)]">
                  {product.download_count}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="text-right">
              {hasDiscount && (
                <span className="text-xs text-[var(--muted)] line-through mr-1">
                  {formatPrice(product.price / 100)}
                </span>
              )}
              <span className="font-bold text-sm text-[var(--foreground)]">
                {formatPrice(displayPrice / 100)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
