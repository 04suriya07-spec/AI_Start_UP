import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlogAI — Generate SEO Blog Posts in 30 Seconds",
  description:
    "AI-powered blog post generator. Get fully structured, SEO-optimized articles in under a minute using Claude claude-opus-4-5.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
