import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import VibrixLogo from "@/components/shared/VibrixLogo";

export default function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: "#08080f", paddingTop: "100px", paddingBottom: "80px" }}
    >
      {/* Subtle dot-grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.022) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Gradient orbs — purposeful, not random blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Violet top-left */}
        <div
          className="absolute"
          style={{
            width: "680px",
            height: "680px",
            top: "-220px",
            left: "-120px",
            background:
              "radial-gradient(circle, rgba(109,40,217,0.14) 0%, rgba(109,40,217,0.04) 45%, transparent 70%)",
          }}
        />
        {/* Blue bottom-right */}
        <div
          className="absolute"
          style={{
            width: "540px",
            height: "540px",
            bottom: "-180px",
            right: "-80px",
            background:
              "radial-gradient(circle, rgba(37,99,235,0.1) 0%, rgba(37,99,235,0.03) 50%, transparent 70%)",
          }}
        />
      </div>

      {/* ── Main grid ── */}
      <div className="relative mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_440px]">

          {/* ── LEFT: Content ── */}
          <div>

            {/* Brand mark — anchors visual identity before headline */}
            <div className="mb-7">
              <VibrixLogo size={48} showWordmark={false} />
            </div>

            {/* Eyebrow */}
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5"
              style={{
                background: "rgba(109,40,217,0.09)",
                border: "1px solid rgba(109,40,217,0.22)",
              }}
            >
              <Sparkles className="h-3 w-3 text-violet-400" />
              <span
                className="font-medium text-violet-300"
                style={{ fontSize: "12px", letterSpacing: "0.01em" }}
              >
                2,147 creators are already earning
              </span>
            </div>

            {/* Headline */}
            <h1
              className="font-bold text-white"
              style={{
                fontSize: "clamp(40px, 5.2vw, 62px)",
                lineHeight: 1.04,
                letterSpacing: "-0.03em",
              }}
            >
              Turn AI code
              <br />
              <span
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #a78bfa 0%, #818cf8 40%, #60a5fa 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                into real income.
              </span>
            </h1>

            {/* Subheading */}
            <p
              className="mt-5 text-slate-400 leading-[1.65]"
              style={{ fontSize: "15px", maxWidth: "460px" }}
            >
              The marketplace where serious AI builders list SaaS templates,
              automations, chatbots, and workflows.{" "}
              <span className="text-slate-200 font-medium">Keep 80% of every sale.</span>
            </p>

            {/* CTAs */}
            <div className="mt-7 flex items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl font-semibold text-white transition-opacity duration-150 hover:opacity-88"
                style={{
                  fontSize: "14px",
                  padding: "10px 20px",
                  background: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
                  boxShadow:
                    "0 0 22px rgba(139,92,246,0.38), 0 1px 0 rgba(255,255,255,0.1) inset",
                }}
              >
                Browse Marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 rounded-xl font-semibold text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.07] transition-all duration-150"
                style={{
                  fontSize: "14px",
                  padding: "10px 20px",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                Start Selling
              </Link>
            </div>

            {/* Trust bar */}
            <div className="mt-7 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {[
                  { i: "R", c: "#7c3aed" },
                  { i: "P", c: "#1d4ed8" },
                  { i: "A", c: "#be185d" },
                  { i: "D", c: "#b45309" },
                  { i: "M", c: "#065f46" },
                ].map(({ i, c }, idx) => (
                  <div
                    key={idx}
                    className="flex h-[28px] w-[28px] items-center justify-center rounded-full font-bold text-white"
                    style={{
                      background: c,
                      border: "2px solid #08080f",
                      fontSize: "10px",
                    }}
                  >
                    {i}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: "13px", color: "#64748b" }}>
                <span className="text-slate-200 font-semibold">2,000+</span> creators already building
              </p>
            </div>

            {/* Stats row */}
            <div
              className="mt-8 flex items-center gap-8 pt-7"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
            >
              {[
                { value: "500+", label: "Products Listed" },
                { value: "₹12L+", label: "Paid to Creators" },
                { value: "80%", label: "Creator Payout" },
              ].map((s) => (
                <div key={s.label}>
                  <div
                    className="font-bold text-white"
                    style={{ fontSize: "22px", letterSpacing: "-0.025em" }}
                  >
                    {s.value}
                  </div>
                  <div
                    className="mt-0.5 text-slate-500 uppercase"
                    style={{ fontSize: "10px", letterSpacing: "0.09em" }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Dashboard mockup ── */}
          <div className="relative hidden lg:block">
            {/* Ambient halo behind panel */}
            <div
              className="absolute pointer-events-none"
              style={{
                inset: "-32px",
                background:
                  "radial-gradient(ellipse at 60% 40%, rgba(109,40,217,0.14) 0%, transparent 65%)",
              }}
            />

            {/* Panel */}
            <div
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: "#0c0c16",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow:
                  "0 40px 100px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.02) inset",
                animation: "float 7s ease-in-out infinite",
              }}
            >

              {/* ── Revenue header ── */}
              <div
                className="px-5 pt-5 pb-4"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(109,40,217,0.07) 0%, transparent 100%)",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div className="flex items-start justify-between mb-3.5">
                  <div>
                    <p
                      className="text-slate-500 font-medium uppercase"
                      style={{ fontSize: "10px", letterSpacing: "0.09em" }}
                    >
                      Creator Revenue · May 2025
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span
                        className="font-bold text-white"
                        style={{ fontSize: "28px", letterSpacing: "-0.025em" }}
                      >
                        ₹1,24,000
                      </span>
                      <span
                        className="font-semibold text-emerald-400 rounded-md px-1.5 py-0.5"
                        style={{ fontSize: "11px", background: "rgba(52,211,153,0.1)" }}
                      >
                        ↑ 34%
                      </span>
                    </div>
                  </div>
                  {/* Live badge */}
                  <div
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-1"
                    style={{
                      background: "rgba(52,211,153,0.08)",
                      border: "1px solid rgba(52,211,153,0.14)",
                    }}
                  >
                    <div
                      className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                      style={{ animation: "glow-pulse 2s ease-in-out infinite" }}
                    />
                    <span
                      className="font-semibold text-emerald-400 uppercase"
                      style={{ fontSize: "9px", letterSpacing: "0.1em" }}
                    >
                      Live
                    </span>
                  </div>
                </div>

                {/* Mini bar chart */}
                <div
                  className="flex items-end gap-[3px]"
                  style={{ height: "44px" }}
                >
                  {[32, 48, 40, 62, 55, 70, 78].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-[3px]"
                      style={{
                        height: `${h}%`,
                        background:
                          i === 6
                            ? "linear-gradient(180deg, #8b5cf6 0%, #6d28d9 100%)"
                            : "rgba(139,92,246,0.13)",
                        boxShadow: i === 6 ? "0 0 8px rgba(139,92,246,0.45)" : "none",
                      }}
                    />
                  ))}
                </div>
                <div
                  className="mt-1.5 flex justify-between text-slate-600"
                  style={{ fontSize: "9px" }}
                >
                  <span>Nov</span>
                  <span>May</span>
                </div>
              </div>

              {/* ── Product mini-cards ── */}
              <div className="grid grid-cols-2 gap-2.5 p-4">
                {[
                  {
                    title: "GPT-5 SaaS Kit",
                    price: "₹2,999",
                    sales: "247 sold",
                    gradient:
                      "linear-gradient(135deg, rgba(109,40,217,0.28) 0%, rgba(37,99,235,0.14) 100%)",
                    emoji: "🚀",
                    rating: "4.9",
                  },
                  {
                    title: "WhatsApp Bot Pro",
                    price: "₹1,499",
                    sales: "183 sold",
                    gradient:
                      "linear-gradient(135deg, rgba(234,88,12,0.28) 0%, rgba(217,119,6,0.14) 100%)",
                    emoji: "⚡",
                    rating: "4.8",
                  },
                ].map((p) => (
                  <div
                    key={p.title}
                    className="overflow-hidden rounded-xl"
                    style={{
                      background: "#121220",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {/* Thumbnail */}
                    <div
                      className="relative flex items-center justify-center"
                      style={{ height: "70px", background: p.gradient }}
                    >
                      <span style={{ fontSize: "22px" }}>{p.emoji}</span>
                      {/* Rating chip */}
                      <div
                        className="absolute bottom-1.5 right-1.5 font-semibold text-yellow-400 rounded-md px-1 py-px"
                        style={{ fontSize: "9px", background: "rgba(234,179,8,0.12)" }}
                      >
                        ⭐ {p.rating}
                      </div>
                    </div>
                    {/* Info */}
                    <div className="p-2.5">
                      <p
                        className="font-semibold text-white leading-tight"
                        style={{ fontSize: "11px" }}
                      >
                        {p.title}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span
                          className="font-bold text-white"
                          style={{ fontSize: "12px" }}
                        >
                          {p.price}
                        </span>
                        <span className="text-slate-500" style={{ fontSize: "9px" }}>
                          {p.sales}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ── Live activity ── */}
              <div
                className="px-4 pt-0 pb-4"
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div
                  className="flex items-center justify-between"
                  style={{ paddingTop: "12px", paddingBottom: "10px" }}
                >
                  <span
                    className="font-semibold text-slate-500 uppercase"
                    style={{ fontSize: "10px", letterSpacing: "0.08em" }}
                  >
                    Live activity
                  </span>
                  <div
                    className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                    style={{ animation: "glow-pulse 2.5s ease-in-out infinite" }}
                  />
                </div>
                <div className="flex flex-col gap-2.5">
                  {[
                    {
                      initials: "AS",
                      name: "Arjun S.",
                      action: "purchased WhatsApp Bot",
                      time: "2m",
                      color: "#7c3aed",
                    },
                    {
                      initials: "PK",
                      name: "Priya K.",
                      action: "earned ₹4,200 today",
                      time: "5m",
                      color: "#1d4ed8",
                    },
                    {
                      initials: "DM",
                      name: "Dev M.",
                      action: "uploaded SaaS Kit v2",
                      time: "11m",
                      color: "#ea580c",
                    },
                  ].map((a) => (
                    <div key={a.initials} className="flex items-center gap-2.5">
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded-full font-bold text-white shrink-0"
                        style={{ background: a.color, fontSize: "9px" }}
                      >
                        {a.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span
                          className="font-medium text-white"
                          style={{ fontSize: "11px" }}
                        >
                          {a.name}{" "}
                        </span>
                        <span className="text-slate-500" style={{ fontSize: "11px" }}>
                          {a.action}
                        </span>
                      </div>
                      <span className="text-slate-600 shrink-0" style={{ fontSize: "10px" }}>
                        {a.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
