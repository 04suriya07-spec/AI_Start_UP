"use client";

import { useRouter, useSearchParams } from "next/navigation";

const TABS = [
  { label: "All", category: null },
  { label: "Web pages", category: "saas-template" },
  { label: "Chat bots", category: "chatbot" },
  { label: "Automations", category: "automation" },
  { label: "Algo's", category: "trading-tool" },
  { label: "Crazy projects", category: "other" },
] as const;

export default function CategoryFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("category");

  function setCategory(cat: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (cat) params.set("category", cat);
    else params.delete("category");
    params.delete("page");
    router.push(`/projects?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const isActive = tab.category === null ? !active : active === tab.category;
        return (
          <button
            key={tab.label}
            onClick={() => setCategory(tab.category)}
            className="rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150"
            style={{
              background: isActive
                ? "linear-gradient(135deg, #8b5cf6, #6d28d9)"
                : "rgba(255,255,255,0.05)",
              color: isActive ? "#ffffff" : "#94a3b8",
              border: isActive
                ? "1px solid rgba(139,92,246,0.5)"
                : "1px solid rgba(255,255,255,0.07)",
              boxShadow: isActive ? "0 0 14px rgba(139,92,246,0.3)" : "none",
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
