import Link from "next/link";
import { ShoppingBag } from "lucide-react";

const links = {
  Marketplace: [
    { label: "Browse All", href: "/products" },
    { label: "AI Chatbots", href: "/products?category=chatbot" },
    { label: "Automation", href: "/products?category=automation" },
    { label: "SaaS Templates", href: "/products?category=saas_template" },
    { label: "Prompt Packs", href: "/products?category=prompt_pack" },
  ],
  Sellers: [
    { label: "Start Selling", href: "/auth/login?tab=signup" },
    { label: "Upload Project", href: "/dashboard/upload" },
    { label: "Seller Dashboard", href: "/dashboard/sales" },
    { label: "Pricing & Fees", href: "/pricing" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-[var(--card-border)] bg-[var(--card)] mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)]">
                <ShoppingBag className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-lg">
                <span className="gradient-text">AI</span>Market
              </span>
            </Link>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              The marketplace for ready-made AI projects. Built by builders, for everyone.
            </p>
            <p className="mt-4 text-xs text-[var(--muted)]">
              20% platform fee. Instant payouts via Stripe.
            </p>
          </div>

          {/* Links */}
          {Object.entries(links).map(([group, items]) => (
            <div key={group}>
              <h3 className="text-sm font-semibold mb-4">{group}</h3>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[var(--card-border)] flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-[var(--muted)]">
            © 2025 AI Marketplace. All rights reserved.
          </p>
          <p className="text-xs text-[var(--muted)]">
            Made for builders who build with AI.
          </p>
        </div>
      </div>
    </footer>
  );
}
