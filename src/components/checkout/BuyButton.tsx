"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Download, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import type { User } from "@supabase/supabase-js";

interface Props {
  product: Product;
  user: User | null;
  hasPurchased: boolean;
}

export default function BuyButton({ product, user, hasPurchased }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleBuy() {
    if (!user) {
      router.push(`/auth/login?redirect=/products/${product.slug}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    setLoading(true);
    try {
      const res = await fetch(`/api/download/${product.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Download failed");
      window.open(data.url, "_blank");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed");
    } finally {
      setLoading(false);
    }
  }

  if (hasPurchased) {
    return (
      <div className="space-y-3">
        <button
          onClick={handleDownload}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-green-600 py-3.5 text-sm font-semibold text-white hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download Your Files
        </button>
        <div className="flex items-center justify-center gap-1.5 text-xs text-green-400">
          <Check className="h-3.5 w-3.5" />
          Already purchased
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleBuy}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-3.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      {user ? "Buy Now" : "Sign in to Buy"}
    </button>
  );
}
