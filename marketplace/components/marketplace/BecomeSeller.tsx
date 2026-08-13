"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  isLoggedIn: boolean;
  size?: "default" | "lg" | "sm";
}

export default function BecomeSeller({ isLoggedIn, size = "lg" }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Guest → sign up as creator
  if (!isLoggedIn) {
    return (
      <Button
        size={size}
        className="bg-violet-600 px-8 hover:bg-violet-700"
        render={<Link href="/signup?role=creator" />}
      >
        Start Selling Free <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    );
  }

  // Logged-in buyer → upgrade role to creator
  async function handleBecomeSeller() {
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
      .update({ role: "creator" })
      .eq("id", user.id);

    if (error) {
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    toast.success("You're now a seller! Redirecting to your dashboard...");
    router.refresh();
    router.push("/dashboard/creator");
  }

  return (
    <Button
      size={size}
      className="bg-violet-600 px-8 hover:bg-violet-700"
      onClick={handleBecomeSeller}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <ArrowRight className="mr-2 h-4 w-4" />
      )}
      Become a Seller
    </Button>
  );
}
