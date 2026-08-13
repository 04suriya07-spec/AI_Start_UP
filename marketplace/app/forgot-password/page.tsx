"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft } from "lucide-react";
import VibrixLogo from "@/components/shared/VibrixLogo";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <VibrixLogo size={32} showWordmark={true} />
        </Link>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-8">
          {sent ? (
            <div className="text-center">
              <div className="mb-4 text-5xl">📬</div>
              <h1 className="text-xl font-bold text-white">Check your email</h1>
              <p className="mt-2 text-sm text-slate-400">
                We sent a password reset link to{" "}
                <span className="text-white">{email}</span>. Click it to set a
                new password.
              </p>
              <Button
                className="mt-6 w-full bg-violet-600 hover:bg-violet-700"
                render={<Link href="/login" />}
              >
                Back to Sign in
              </Button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign in
              </Link>
              <h1 className="text-2xl font-bold text-white">Forgot password?</h1>
              <p className="mt-1 text-sm text-slate-400">
                Enter your email and we&apos;ll send a reset link.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="email" className="text-slate-300">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1 border-white/10 bg-slate-800 text-white placeholder:text-slate-500"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-violet-600 hover:bg-violet-700"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Send reset link
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
