import Link from "next/link";
import VibrixLogo from "@/components/shared/VibrixLogo";

const FOOTER_LINKS = {
  Marketplace: [
    { label: "Browse All", href: "/projects" },
    { label: "SaaS Templates", href: "/projects?category=saas-template" },
    { label: "Automations", href: "/projects?category=automation" },
    { label: "Prompt Packs", href: "/projects?category=prompt-pack" },
    { label: "Chatbots", href: "/projects?category=chatbot" },
    { label: "Workflows", href: "/projects?category=workflow" },
  ],
  Creators: [
    { label: "Start Selling", href: "/sell" },
    { label: "Creator Dashboard", href: "/dashboard/creator" },
    { label: "Upload Project", href: "/dashboard/creator/upload" },
    { label: "Pricing", href: "/pricing" },
    { label: "Creator Guide", href: "/guide" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Changelog", href: "/changelog" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Contact", href: "/contact" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0a0a0f]">
      {/* CTA Banner */}
      <div className="border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950/30 to-transparent px-8 py-8">
            {/* Glow */}
            <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-violet-600/10 blur-3xl" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-white sm:text-xl">
                  Ready to sell your first AI product?
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Join 2,000+ creators. Keep 80% of every sale.
                </p>
              </div>
              <Link
                href="/sell"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-violet-500 hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
              >
                Start selling →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer columns */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/">
              <VibrixLogo size={26} showWordmark={true} />
            </Link>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              The marketplace for launch-ready AI products. Built for Indian AI creators.
            </p>
            <div className="mt-4 flex items-center gap-4">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-500 transition-colors hover:text-white"
              >
                𝕏 Twitter
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-500 transition-colors hover:text-white"
              >
                GH GitHub
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-500 transition-colors hover:text-white"
              >
                Discord
              </a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-sm font-semibold text-white">{heading}</h4>
              <ul className="mt-3 space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-white/[0.06] pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Vibrix. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <p className="text-xs text-slate-500">Creators keep 80% of every sale.</p>
            <p className="text-xs text-slate-600">Made with ♥ for AI builders</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
