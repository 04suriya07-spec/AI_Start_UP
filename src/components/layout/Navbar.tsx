"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { ShoppingBag, Upload, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_, session) => setUser(session?.user ?? null)
    );
    return () => subscription.unsubscribe();
  }, [supabase]);

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--card-border)] bg-[var(--background)]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)]">
              <ShoppingBag className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="gradient-text">AI</span>Market
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/products"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Browse
            </Link>
            <Link
              href="/products?category=chatbot"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Chatbots
            </Link>
            <Link
              href="/products?category=automation"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              Automation
            </Link>
            <Link
              href="/products?category=saas_template"
              className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              SaaS
            </Link>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard/upload"
                  className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  Sell
                </Link>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 rounded-lg border border-[var(--card-border)] px-3 py-1.5 text-sm hover:border-[var(--primary)] transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={signOut}
                  className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--danger)] transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/login?tab=signup"
                  className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] transition-colors"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden border-t border-[var(--card-border)] bg-[var(--background)] overflow-hidden transition-all duration-200",
          mobileOpen ? "max-h-screen py-4" : "max-h-0"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 flex flex-col gap-4">
          <Link href="/products" className="text-sm" onClick={() => setMobileOpen(false)}>Browse</Link>
          <Link href="/products?category=chatbot" className="text-sm" onClick={() => setMobileOpen(false)}>Chatbots</Link>
          <Link href="/products?category=automation" className="text-sm" onClick={() => setMobileOpen(false)}>Automation</Link>
          {user ? (
            <>
              <Link href="/dashboard/upload" className="text-sm" onClick={() => setMobileOpen(false)}>Sell a Project</Link>
              <Link href="/dashboard" className="text-sm" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button onClick={signOut} className="text-sm text-left text-[var(--danger)]">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm" onClick={() => setMobileOpen(false)}>Sign in</Link>
              <Link href="/auth/login?tab=signup" className="text-sm font-medium text-[var(--primary)]" onClick={() => setMobileOpen(false)}>Get started free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
