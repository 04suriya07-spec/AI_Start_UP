"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import Navbar from "@/components/shared/Navbar";

function ConnectContent() {
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const refresh = searchParams.get("refresh");

  async function startOnboarding() {
    setLoading(true);
    const res = await fetch("/api/stripe/connect", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (data.url) window.location.href = data.url;
  }

  if (success) {
    return (
      <>
        <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white">Stripe Connected!</h1>
        <p className="mt-2 text-slate-400">
          You can now receive payments. Start uploading projects to earn.
        </p>
        <Button className="mt-6 bg-violet-600 hover:bg-violet-700 w-full" render={<Link href="/dashboard/creator" />}>
          Go to Dashboard
        </Button>
      </>
    );
  }

  if (refresh) {
    return (
      <>
        <AlertCircle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white">Onboarding Incomplete</h1>
        <p className="mt-2 text-slate-400">
          Please complete your Stripe account setup to start receiving payments.
        </p>
        <Button className="mt-6 bg-violet-600 hover:bg-violet-700 w-full" onClick={startOnboarding} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ExternalLink className="mr-2 h-4 w-4" />}
          Continue Setup
        </Button>
      </>
    );
  }

  return (
    <>
      <div className="text-5xl mb-4">💳</div>
      <h1 className="text-2xl font-bold text-white">Connect Stripe</h1>
      <p className="mt-2 text-slate-400">
        To sell on Vibrix, connect a Stripe account. Payouts are sent automatically after each sale.
      </p>
      <div className="mt-6 rounded-xl bg-slate-800 p-4 text-left space-y-2 text-sm text-slate-300">
        <div className="flex items-center gap-2"><span className="text-green-400">✓</span> 80% of every sale goes to you</div>
        <div className="flex items-center gap-2"><span className="text-green-400">✓</span> Automatic payouts to your bank</div>
        <div className="flex items-center gap-2"><span className="text-green-400">✓</span> Powered by Stripe Express</div>
      </div>
      <Button className="mt-6 bg-violet-600 hover:bg-violet-700 w-full" onClick={startOnboarding} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ExternalLink className="mr-2 h-4 w-4" />}
        Set Up Payouts
      </Button>
    </>
  );
}

export default function ConnectStripePage() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-black min-h-screen px-4">
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
          <Suspense fallback={<div className="h-40 animate-pulse bg-slate-800 rounded-xl" />}>
            <ConnectContent />
          </Suspense>
        </div>
      </main>
    </>
  );
}
