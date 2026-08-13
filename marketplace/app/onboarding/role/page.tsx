"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2, ShoppingBag, Rocket, Check } from "lucide-react";
import VibrixLogo from "@/components/shared/VibrixLogo";
import { toast } from "sonner";

type Role = "buyer" | "creator";

export default function OnboardingRolePage() {
  const [role, setRole] = useState<Role>("buyer");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleContinue() {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to save your role. Please try again.");
      setLoading(false);
      return;
    }

    router.refresh();
    router.push(role === "creator" ? "/dashboard/creator" : "/dashboard/buyer");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 flex justify-center">
          <VibrixLogo size={32} showWordmark={true} />
        </div>

        <h1 className="text-2xl font-bold text-white">
          How will you use Vibrix?
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Choose your role to get started
        </p>

        <div className="mt-8 flex gap-4">
          {(["buyer", "creator"] as Role[]).map((r) => {
            const isSeller = r === "creator";
            const selected = role === r;
            return (
              <button
                key={r}
                onClick={() => setRole(r)}
                className="relative flex-1 rounded-xl border-2 p-6 text-left transition-all duration-200"
                style={{
                  borderColor: selected ? "#8b5cf6" : "rgba(255,255,255,0.1)",
                  background: selected
                    ? "rgba(139,92,246,0.12)"
                    : "rgba(255,255,255,0.02)",
                }}
              >
                {selected && (
                  <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600">
                    <Check className="h-3 w-3 text-white" />
                  </span>
                )}
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{
                    background: isSeller
                      ? "rgba(139,92,246,0.2)"
                      : "rgba(16,185,129,0.15)",
                  }}
                >
                  {isSeller ? (
                    <Rocket className="h-6 w-6 text-violet-400" />
                  ) : (
                    <ShoppingBag className="h-6 w-6 text-emerald-400" />
                  )}
                </div>
                <div className="font-semibold text-white">
                  {isSeller ? "Seller" : "Buyer"}
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  {isSeller
                    ? "Sell AI tools & templates"
                    : "Buy ready-made AI projects"}
                </div>
              </button>
            );
          })}
        </div>

        <Button
          className="mt-6 w-full bg-violet-600 hover:bg-violet-700"
          onClick={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Continue as {role === "creator" ? "Seller" : "Buyer"}
        </Button>
      </div>
    </div>
  );
}
