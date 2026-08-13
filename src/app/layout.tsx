import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "AI Marketplace — Buy & Sell AI Projects",
    template: "%s | AI Marketplace",
  },
  description:
    "The marketplace for ready-made AI projects, automations, chatbots, SaaS templates, and prompt packs. Built by AI builders, for everyone.",
  keywords: ["AI projects", "automation", "chatbot", "SaaS template", "prompts", "marketplace"],
  openGraph: {
    type: "website",
    title: "AI Marketplace",
    description: "Buy and sell ready-made AI projects and automations.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--card)",
              border: "1px solid var(--card-border)",
              color: "var(--foreground)",
            },
          }}
        />
      </body>
    </html>
  );
}
