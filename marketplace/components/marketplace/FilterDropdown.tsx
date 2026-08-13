"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

const OPTIONS = [
  { value: "", label: "Latest first" },
  { value: "popular", label: "Most popular" },
  { value: "free", label: "Free only" },
  { value: "paid", label: "Paid only" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
];

interface Props {
  currentFilter?: string;
}

export default function FilterDropdown({ currentFilter }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) params.set("filter", e.target.value);
    else params.delete("filter");
    router.push(`/projects?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <SlidersHorizontal className="h-4 w-4 text-slate-500" />
      <select
        value={currentFilter ?? ""}
        onChange={handleChange}
        className="rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-sm text-slate-300 outline-none cursor-pointer hover:border-white/20 transition-colors"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
