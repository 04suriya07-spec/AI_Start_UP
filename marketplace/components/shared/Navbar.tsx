"use client";

import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Menu, X } from "lucide-react";
import VibrixLogo from "@/components/shared/VibrixLogo";
import type { Profile } from "@/types";

const NAV_LINKS = [
  { label: "Web pages", href: "/projects?category=saas-template" },
  { label: "Chat bots", href: "/projects?category=chatbot" },
  { label: "Automations", href: "/projects?category=automation" },
  { label: "Algo's", href: "/projects?category=trading-tool" },
  { label: "Crazy projects", href: "/projects?category=other" },
  { label: "Sell", href: "/sell" },
];

interface NavbarProps {
  initialUser?: Profile | null;
}

// Isolated component so useSearchParams doesn't bust static pages
function NavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");

  return (
    <div className="hidden md:flex items-center gap-0.5 flex-1">
      {NAV_LINKS.map((link) => {
        const [linkPath, linkQuery] = link.href.split("?");
        const linkParams = new URLSearchParams(linkQuery ?? "");
        const linkCategory = linkParams.get("category");
        const isActive =
          (link.href === "/sell" && pathname === "/sell") ||
          (pathname === linkPath &&
            (linkCategory ? currentCategory === linkCategory : !currentCategory));

        return (
          <Link
            key={link.href}
            href={link.href}
            className="relative flex items-center px-3 py-1.5 rounded-xl transition-all duration-150"
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: isActive ? "#ffffff" : "#94a3b8",
              background: isActive ? "rgba(255,255,255,0.07)" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLElement).style.color = "#ffffff";
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                (e.currentTarget as HTMLElement).style.background = "transparent";
              }
            }}
          >
            {link.label}
            {isActive && (
              <span
                className="absolute -bottom-px left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full"
                style={{ background: "linear-gradient(90deg, #8b5cf6, #6366f1)" }}
              />
            )}
          </Link>
        );
      })}
    </div>
  );
}

export default function Navbar({ initialUser = null }: NavbarProps) {
  const [user, setUser] = useState<Profile | null>(initialUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const supabaseRef = useRef<SupabaseClient | null>(null);

  function getSupabase() {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  }

  // Keep server-rendered initial state in sync if it changes
  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    const supabase = getSupabase();

    // Validate session and fetch/upsert profile
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) { setUser(null); return; }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (profile) {
        setUser(profile as Profile);
      } else {
        // Profile missing (edge case) — create it
        await supabase.from("profiles").upsert({
          id: authUser.id,
          email: authUser.email ?? "",
          full_name: authUser.user_metadata?.full_name ?? authUser.user_metadata?.name ?? null,
          avatar_url: authUser.user_metadata?.avatar_url ?? null,
          role: "buyer",
        });
        const { data: newProfile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (newProfile) setUser(newProfile as Profile);
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!session?.user) {
        setUser(null);
        return;
      }
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (data) setUser(data as Profile);
      }
    });
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signOut() {
    setUser(null);
    await getSupabase().auth.signOut();
    // Full reload clears all server-side session caches reliably
    window.location.href = "/";
  }

  const initials =
    user?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() ?? "U";

  return (
    <>
      {/* Floating navbar */}
      <nav className="fixed top-3 inset-x-0 z-50 px-3 sm:px-5">
        <div className="mx-auto max-w-[1120px]">
          <div
            className="flex h-[52px] items-center gap-3 rounded-2xl px-3"
            style={{
              background: "rgba(10, 10, 18, 0.88)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.07)",
              boxShadow:
                "0 8px 32px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.04) inset, 0 0 0 1px rgba(0,0,0,0.3)",
            }}
          >
            {/* ── Logo ── */}
            <Link href="/" className="shrink-0 transition-opacity duration-150 hover:opacity-85">
              <VibrixLogo size={28} showWordmark={true} />
            </Link>

            {/* ── Separator ── */}
            <div className="h-5 w-px shrink-0" style={{ background: "rgba(255,255,255,0.07)" }} />

            {/* ── Desktop nav ── */}
            <Suspense fallback={<div className="flex-1" />}>
              <NavLinks />
            </Suspense>

            {/* ── Right actions ── */}
            <div className="flex items-center gap-1.5 ml-auto">
              {/* Search */}
              <Link
                href="/projects"
                className="hidden md:flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-150"
                style={{ color: "#64748b" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.color = "#ffffff";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.color = "#64748b";
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
              >
                <Search className="h-[15px] w-[15px]" />
              </Link>

              {user ? (
                <>
                  <Link
                    href={
                      user.role === "creator" || user.role === "admin"
                        ? "/dashboard/creator"
                        : "/dashboard/buyer"
                    }
                    className="hidden md:flex items-center px-3 py-1.5 rounded-xl transition-all duration-150"
                    style={{ fontSize: "13px", fontWeight: 500, color: "#94a3b8" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "#ffffff";
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }}
                  >
                    Dashboard
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="outline-none">
                      <Avatar
                        className="h-7 w-7 cursor-pointer"
                        style={{ boxShadow: "0 0 0 2px rgba(139,92,246,0.45)" }}
                      >
                        <AvatarImage src={user.avatar_url ?? ""} />
                        <AvatarFallback
                          className="text-[10px] font-semibold text-white"
                          style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}
                        >
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-48 text-slate-200"
                      style={{
                        background: "#0f0f1a",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      <DropdownMenuItem render={<Link href="/dashboard/buyer" />}>
                        My Purchases
                      </DropdownMenuItem>
                      {(user.role === "creator" || user.role === "admin") && (
                        <DropdownMenuItem render={<Link href="/dashboard/creator" />}>
                          Seller Dashboard
                        </DropdownMenuItem>
                      )}
                      {user.role === "admin" && (
                        <DropdownMenuItem render={<Link href="/dashboard/admin" />}>
                          Admin Panel
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem render={<Link href="/settings" />}>
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator style={{ background: "rgba(255,255,255,0.07)" }} />
                      <DropdownMenuItem
                        onClick={signOut}
                        className="text-red-400 focus:text-red-300"
                      >
                        Sign out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden md:flex items-center px-3 py-1.5 rounded-xl transition-all duration-150"
                    style={{ fontSize: "13px", fontWeight: 500, color: "#94a3b8" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "#ffffff";
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "#94a3b8";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    className="hidden md:flex items-center h-8 rounded-xl px-4 font-semibold text-white transition-all duration-200 hover:opacity-90"
                    style={{
                      fontSize: "13px",
                      background: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
                      boxShadow:
                        "0 0 18px rgba(139,92,246,0.38), 0 1px 0 rgba(255,255,255,0.12) inset",
                    }}
                  >
                    Get started
                  </Link>
                </>
              )}

              {/* Mobile hamburger */}
              <button
                className="flex md:hidden h-8 w-8 items-center justify-center rounded-xl transition-all duration-150"
                style={{ color: "#64748b" }}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4 text-white" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div
          className="fixed top-[68px] inset-x-3 z-40 rounded-2xl sm:inset-x-5 md:hidden overflow-hidden"
          style={{
            background: "rgba(10, 10, 18, 0.97)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.65)",
          }}
        >
          <div className="p-3 flex flex-col gap-0.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl transition-all duration-150"
                style={{ fontSize: "14px", fontWeight: 500, color: "#94a3b8" }}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <div
                className="mt-2 pt-3 flex flex-col gap-2"
                style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl transition-colors"
                  style={{ fontSize: "14px", color: "#94a3b8" }}
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center h-11 rounded-xl font-semibold text-white"
                  style={{
                    fontSize: "14px",
                    background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
                  }}
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
