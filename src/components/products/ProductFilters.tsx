"use client";

import { useRouter, usePathname } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

interface FilterState {
  category?: string;
  search?: string;
  sort?: string;
  difficulty?: string;
  min_price?: string;
  max_price?: string;
  featured?: string;
}

interface Props {
  current: FilterState;
}

const categories = [
  { id: "", label: "All Categories" },
  { id: "chatbot", label: "💬 AI Chatbots" },
  { id: "automation", label: "⚡ Automation" },
  { id: "saas_template", label: "🚀 SaaS Templates" },
  { id: "prompt_pack", label: "✨ Prompt Packs" },
  { id: "workflow", label: "🔄 Workflows" },
  { id: "trading_tool", label: "📈 Trading Tools" },
  { id: "data_tool", label: "🗄️ Data Tools" },
  { id: "other", label: "📦 Other" },
];

const difficulties = [
  { id: "", label: "Any Level" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

const sortOptions = [
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Most Popular" },
  { id: "rating", label: "Top Rated" },
  { id: "price_asc", label: "Price: Low to High" },
  { id: "price_desc", label: "Price: High to Low" },
];

export default function ProductFilters({ current }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(current.search ?? "");

  function apply(updates: FilterState) {
    const merged = { ...current, ...updates, page: "1" };
    const params = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    apply({ search });
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <form onSubmit={handleSearch}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] pl-9 pr-4 py-2.5 text-sm placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
      </form>

      {/* Sort */}
      <div>
        <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
          Sort By
        </label>
        <select
          value={current.sort ?? "newest"}
          onChange={(e) => apply({ sort: e.target.value })}
          className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
        >
          {sortOptions.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
          Category
        </label>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => apply({ category: cat.id })}
              className={`w-full text-left rounded-lg px-3 py-2 text-sm transition-colors ${
                (current.category ?? "") === cat.id
                  ? "bg-[var(--primary)]/20 text-[var(--primary)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
          Difficulty
        </label>
        <div className="space-y-1">
          {difficulties.map((d) => (
            <button
              key={d.id}
              onClick={() => apply({ difficulty: d.id })}
              className={`w-full text-left rounded-lg px-3 py-2 text-sm transition-colors ${
                (current.difficulty ?? "") === d.id
                  ? "bg-[var(--primary)]/20 text-[var(--primary)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
          Price (₹)
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={current.min_price}
            onBlur={(e) => apply({ min_price: e.target.value })}
            className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={current.max_price}
            onBlur={(e) => apply({ max_price: e.target.value })}
            className="w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Featured */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={current.featured === "true"}
          onChange={(e) => apply({ featured: e.target.checked ? "true" : "" })}
          className="rounded border-[var(--card-border)] accent-[var(--primary)]"
        />
        <span className="text-sm">Featured only</span>
      </label>

      {/* Clear filters */}
      {(current.category || current.difficulty || current.search || current.featured || current.min_price || current.max_price) && (
        <button
          onClick={() => apply({ category: "", difficulty: "", search: "", featured: "", min_price: "", max_price: "" })}
          className="w-full rounded-lg border border-[var(--card-border)] py-2 text-sm text-[var(--muted-foreground)] hover:border-[var(--danger)] hover:text-[var(--danger)] transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
