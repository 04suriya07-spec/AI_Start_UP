import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import NavbarServer from "@/components/shared/NavbarServer";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Upload, Users, DollarSign, Zap } from "lucide-react";
import BecomeSeller from "@/components/marketplace/BecomeSeller";

export default async function SellPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    // Already a creator → skip this page
    if (profile?.role === "creator" || profile?.role === "admin") {
      redirect("/dashboard/creator");
    }
  }

  return (
    <>
      <NavbarServer />
      <main className="flex-1 bg-black" style={{ paddingTop: "72px" }}>
        {/* Hero */}
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-5xl font-bold text-white sm:text-6xl">
              Turn Your AI Projects Into{" "}
              <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
                Income
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto">
              Upload your AI apps, automations, templates, and workflows. Reach
              thousands of Indian buyers who want to launch fast.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {/* Smart CTA — becomes a seller if logged in, otherwise sign up */}
              <BecomeSeller isLoggedIn={!!user} />
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                render={<Link href="/projects" />}
              >
                Browse Projects
              </Button>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 border-t border-white/5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-white text-center mb-4">
              How it works
            </h2>
            <p className="text-slate-400 text-center mb-12">
              Start earning in 3 simple steps
            </p>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {[
                {
                  icon: Upload,
                  step: "01",
                  title: "Submit your project",
                  desc: "Upload your AI app, automation, or template with a thumbnail and price. Our team reviews it within 1–2 business days.",
                  color: "text-violet-400",
                },
                {
                  icon: Users,
                  step: "02",
                  title: "We review & publish",
                  desc: "Once approved, your project goes live on the marketplace for thousands of buyers to discover.",
                  color: "text-blue-400",
                },
                {
                  icon: DollarSign,
                  step: "03",
                  title: "Earn 80%",
                  desc: "Keep 80% of every sale. Automatic payouts via Razorpay. No caps, no hidden fees.",
                  color: "text-green-400",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-white/10 bg-slate-900 p-8"
                >
                  <div className="absolute top-6 right-6 text-5xl font-bold text-white/5">
                    {item.step}
                  </div>
                  <item.icon className={`h-8 w-8 mb-4 ${item.color}`} />
                  <h3 className="text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What to sell */}
        <section className="py-16 border-t border-white/5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-white text-center mb-4">
              What you can sell
            </h2>
            <p className="text-slate-400 text-center mb-10">
              Any AI-powered product that delivers value
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { icon: "🚀", label: "SaaS Templates" },
                { icon: "⚡", label: "Automations" },
                { icon: "🤖", label: "Chatbots" },
                { icon: "💬", label: "Prompt Packs" },
                { icon: "🔄", label: "Clone Businesses" },
                { icon: "📈", label: "Trading Tools" },
                { icon: "🎨", label: "Content Tools" },
                { icon: "🔗", label: "Workflows" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-slate-900 p-4 flex items-center gap-3"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-sm font-medium text-white">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 border-t border-white/5">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <div className="rounded-2xl border border-violet-500/30 bg-violet-600/10 p-12">
              <Zap className="h-10 w-10 text-violet-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white">
                Ready to monetize your builds?
              </h2>
              <p className="mt-3 text-slate-400">
                Join AI creators already earning on Vibrix.
              </p>
              <div className="mt-8">
                <BecomeSeller isLoggedIn={!!user} size="lg" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
