"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2, Download, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@/types";

interface BuyButtonProps {
  project: Project;
  userId: string | null;
  hasPurchased: boolean;
}

/* Load Razorpay checkout.js once */
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as unknown as Record<string, unknown>).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BuyButton({ project, userId, hasPurchased }: BuyButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleBuy() {
    if (!userId) {
      router.push(`/login?redirectTo=/projects/${project.slug}`);
      return;
    }

    /* ── Free project ── */
    if (project.price === 0) {
      setLoading(true);
      const res = await fetch("/api/projects/claim-free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: project.id }),
      });
      setLoading(false);
      if (res.ok) {
        toast.success("Added to your library!");
        router.refresh();
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      return;
    }

    /* ── Paid project — Razorpay flow ── */
    setLoading(true);

    // 1. Load Razorpay script
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error("Payment gateway failed to load. Check your internet connection.");
      setLoading(false);
      return;
    }

    // 2. Create order on server
    const orderRes = await fetch("/api/razorpay/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id }),
    });

    if (!orderRes.ok) {
      const err = await orderRes.json();
      toast.error(err.error ?? "Could not initiate payment");
      setLoading(false);
      return;
    }

    const { orderId, amount, currency, projectTitle } = await orderRes.json();

    // 3. Open Razorpay checkout modal
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rzp = new (window as any).Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount,
      currency,
      order_id: orderId,
      name: "Vibrix",
      description: projectTitle,
      image: "/logo.png",
      theme: { color: "#7c3aed" },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        // 4. Verify payment on server
        const verifyRes = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            projectId: project.id,
          }),
        });

        if (verifyRes.ok) {
          toast.success("Payment successful! 🎉");
          router.push(`/purchase/success?project=${project.slug}`);
        } else {
          toast.error("Payment verification failed. Contact support.");
        }
        setLoading(false);
      },
      modal: {
        ondismiss: () => {
          toast.info("Payment cancelled.");
          setLoading(false);
        },
      },
    });

    rzp.open();
  }

  /* ── Already purchased ── */
  if (hasPurchased) {
    return (
      <Button
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
        render={<Link href={`/dashboard/buyer/downloads/${project.id}`} />}
      >
        <Download className="mr-2 h-4 w-4" />
        Download Files
      </Button>
    );
  }

  return (
    <Button
      className="w-full bg-violet-600 hover:bg-violet-700 text-white"
      onClick={handleBuy}
      disabled={loading}
      size="lg"
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <ShoppingCart className="mr-2 h-4 w-4" />
      )}
      {project.price === 0
        ? "Get for Free"
        : `Buy · ₹${(project.price / 100).toLocaleString("en-IN")}`}
    </Button>
  );
}
