import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://jfmmzgrhkaawonnqwgcp.supabase.co";
const SERVICE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmbW16Z3Joa2Fhd29ubnF3Z2NwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTM4MzA0MiwiZXhwIjoyMDk0OTU5MDQyfQ.EbPDFV2dOGHWQb93skdZwHwvKoCMphoyChYA1AzCheY";

// Your own user ID — you are the seller for all demo projects
const SELLER_ID = "484f4753-b551-4bfb-b858-91acb4d4df60";

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const projects = [
  {
    creator_id: SELLER_ID,
    title: "AI Chatbot with Memory",
    slug: "ai-chatbot-memory",
    short_description:
      "Full-stack AI chatbot with Next.js 15, OpenAI streaming, and Supabase persistent conversation memory.",
    description: `## AI Chatbot with Memory

A production-ready chatbot that gives users a true persistent memory experience — every conversation is saved to Supabase so users can pick up exactly where they left off.

### Features
- **Streaming responses** — real-time typing effect via OpenAI streaming API
- **Session sidebar** — list of all past conversations, switch between them instantly
- **Model selector** — toggle between GPT-4o Mini and GPT-4o per conversation
- **Dark mode UI** built with Tailwind CSS, fully responsive
- **Supabase schema** — two-table setup with indexes and cascade deletes

### What You Get
Full Next.js 15 source code: streaming API route, sessions API, Supabase SQL schema, and a README to go from zero to deployed on Vercel in under 30 minutes.

### Tech Stack
Next.js 15, OpenAI API, Supabase, TypeScript, Tailwind CSS.`,
    category: "chatbot",
    tags: ["nextjs", "openai", "supabase", "typescript", "streaming"],
    price: 199900,
    tech_stack: ["Next.js 15", "OpenAI GPT-4o", "Supabase", "TypeScript", "Tailwind CSS"],
    difficulty: "intermediate",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/01-ai-chatbot-memory.svg",
    screenshots: ["/thumbnails/01-ai-chatbot-memory.svg"],
    sales_count: 47,
    views: 312,
  },
  {
    creator_id: SELLER_ID,
    title: "n8n Lead Nurturing Automation",
    slug: "n8n-lead-nurturing",
    short_description:
      "Ready-to-import n8n workflow that captures leads via webhook, saves to Google Sheets, and sends AI-personalized email sequences.",
    description: `## n8n Lead Nurturing Automation

Stop manually following up with leads. This n8n workflow runs 24/7 — captures incoming leads, filters out personal emails, and sends an AI-personalized email sequence automatically.

### How It Works
1. Webhook receives a new lead (name, email, company)
2. Google Sheets logs the lead automatically
3. Smart filter skips personal email addresses (@gmail, @yahoo)
4. OpenAI generates a personalized first email using the lead's name and company
5. Gmail sends the welcome email immediately
6. 3-day wait, then an AI-generated follow-up is sent

### What's Included
- Complete n8n workflow JSON (import in one click)
- 2 professional HTML email templates (welcome + follow-up)
- Step-by-step setup guide

### Requirements
n8n v1.x, Google account, OpenAI API key.`,
    category: "workflow",
    tags: ["n8n", "automation", "email", "lead-generation", "openai"],
    price: 149900,
    tech_stack: ["n8n", "OpenAI", "Google Sheets", "Gmail"],
    difficulty: "beginner",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/02-n8n-lead-nurturing.svg",
    screenshots: ["/thumbnails/02-n8n-lead-nurturing.svg"],
    sales_count: 89,
    views: 543,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Blog Post Generator",
    slug: "ai-blog-generator",
    short_description:
      "Next.js app that generates SEO-optimized blog posts in real-time using Claude API with tone selection and keyword targeting.",
    description: `## AI Blog Post Generator

Generate complete, SEO-optimized blog posts in under 30 seconds. Powered by Anthropic Claude with streaming output — you watch the post write itself in real time.

### Features
- Smart form: topic, audience, tone, word count, keywords
- Live streaming — post appears word by word with live word counter
- Structured output — SEO title, meta description, 5 H2 sections, conclusion with CTA
- Markdown preview with copy and download as .md
- History saved in localStorage

### What You Get
Full Next.js 15 source code. Ship as a standalone micro-SaaS product with minimal changes.

### Tech Stack
Next.js 15, Anthropic Claude API (streaming), TypeScript, Tailwind CSS.`,
    category: "saas-template",
    tags: ["nextjs", "claude", "anthropic", "seo", "content", "blog"],
    price: 149900,
    tech_stack: ["Next.js 15", "Anthropic Claude", "TypeScript", "Tailwind CSS"],
    difficulty: "beginner",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/03-ai-blog-generator.svg",
    screenshots: ["/thumbnails/03-ai-blog-generator.svg"],
    sales_count: 134,
    views: 891,
  },
  {
    creator_id: SELLER_ID,
    title: "YouTube Video Summarizer",
    slug: "youtube-summarizer",
    short_description:
      "Python FastAPI tool that fetches YouTube transcripts and generates structured AI summaries with TL;DR, key points, and takeaways.",
    description: `## YouTube Video Summarizer

Paste any YouTube URL and get a structured summary in seconds — no more watching 45-minute videos to find the 3 minutes that matter.

### Output Structure
- TL;DR — 2-sentence overview
- Key Points — 5 numbered takeaways
- Main Insights — deeper analysis bullets
- Notable Quotes — best quotes from the speaker
- HTML Report — exportable report you can save or share

### Usage Modes
1. CLI: python main.py https://youtube.com/watch?v=...
2. API: GET /summarize?url=...
3. Batch: POST /batch — summarize multiple videos at once

### Cost
~₹0.05–0.20 per video with GPT-4o-mini.

### Tech Stack
Python, FastAPI, OpenAI GPT-4o-mini, youtube-transcript-api, Jinja2.`,
    category: "automation",
    tags: ["python", "youtube", "fastapi", "openai", "summarizer"],
    price: 99900,
    tech_stack: ["Python", "FastAPI", "OpenAI GPT-4o-mini", "youtube-transcript-api"],
    difficulty: "beginner",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/04-youtube-summarizer.svg",
    screenshots: ["/thumbnails/04-youtube-summarizer.svg"],
    sales_count: 203,
    views: 1204,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Resume Builder Pro",
    slug: "ai-resume-builder",
    short_description:
      "React app with AI-powered bullet point enhancement, professional resume templates, and one-click PDF export.",
    description: `## AI Resume Builder Pro

A polished resume builder that uses AI to transform weak bullet points into powerful achievement statements — then exports a pixel-perfect PDF instantly.

### The AI Enhancement Feature
Click "Enhance with AI" on any work experience section. The AI rewrites your bullet points using the STAR method, adds quantifiable achievements, and optimizes for ATS keyword matching.

### Features
- 5-step wizard — Personal Info → Experience → Education → Skills → Export
- Live preview — real-time resume preview as you type
- ATS-compatible design
- PDF export via html2pdf.js (client-side, no server needed)
- Add unlimited jobs, education entries, skills

### What's Included
Full React + Vite source code. No backend required — runs entirely in the browser. Deploy free on Netlify or Vercel.

### Tech Stack
React 18, TypeScript, Vite, Tailwind CSS, html2pdf.js, Framer Motion.`,
    category: "saas-template",
    tags: ["react", "ai", "resume", "pdf", "typescript"],
    price: 249900,
    tech_stack: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "html2pdf.js"],
    difficulty: "intermediate",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/05-ai-resume-builder.svg",
    screenshots: ["/thumbnails/05-ai-resume-builder.svg"],
    sales_count: 67,
    views: 445,
  },
  {
    creator_id: SELLER_ID,
    title: "Crypto Price Alert Telegram Bot",
    slug: "crypto-telegram-bot",
    short_description:
      "Python Telegram bot that sends real-time crypto price alerts. Set alerts for any coin, get notified the instant your target is hit.",
    description: `## Crypto Price Alert Telegram Bot

Never miss a breakout or a dip again. Set price alerts directly in Telegram and get notified the moment your target is hit.

### Commands
- /price BTC — current price with 24h change
- /alert BTC 70000 above — notify when BTC crosses $70,000
- /alert ETH 2000 below — notify when ETH drops to $2,000
- /alerts — view all your active alerts
- /cancel 3 — remove alert number 3
- /top10 — live prices of top 10 coins

### How It Works
Background scheduler checks all active alerts every 60 seconds against live CoinGecko prices. When triggered, immediate Telegram notification sent. Alerts persist in SQLite across restarts.

### Deploy Free
Railway.app free tier — just add TELEGRAM_BOT_TOKEN.

### Tech Stack
Python, python-telegram-bot v21, APScheduler, CoinGecko API, SQLite.`,
    category: "trading-tool",
    tags: ["python", "telegram", "crypto", "bitcoin", "bot", "alerts"],
    price: 149900,
    tech_stack: ["Python", "python-telegram-bot", "CoinGecko API", "APScheduler"],
    difficulty: "beginner",
    status: "published",
    featured: true,
    thumbnail_url: "/thumbnails/06-crypto-telegram-bot.svg",
    screenshots: ["/thumbnails/06-crypto-telegram-bot.svg"],
    sales_count: 156,
    views: 987,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Invoice Generator",
    slug: "ai-invoice-generator",
    short_description:
      "Next.js invoice builder with AI line-item suggestions, multi-currency support, and professional PDF export.",
    description: `## AI Invoice Generator

Create professional invoices in under 2 minutes. The AI "Suggest Items" feature auto-fills realistic line items with rates just from a project description.

### Key Features
- AI line-item suggestions — describe your project, get 4-6 items auto-filled
- Live preview — invoice updates in real time
- Multi-currency — USD, EUR, GBP, INR
- PDF export — professional A4 PDF via @react-pdf/renderer
- Dashboard — track all invoices, view totals
- Auto invoice numbers (INV-0001, INV-0002...)

### What You Get
Complete Next.js 15 source code. Ship as a micro-SaaS with Stripe payment links.

### Tech Stack
Next.js 15, @react-pdf/renderer, OpenAI, TypeScript, Tailwind CSS.`,
    category: "saas-template",
    tags: ["nextjs", "invoice", "pdf", "openai", "business"],
    price: 199900,
    tech_stack: ["Next.js 15", "OpenAI", "@react-pdf/renderer", "TypeScript"],
    difficulty: "intermediate",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/07-ai-invoice-generator.svg",
    screenshots: ["/thumbnails/07-ai-invoice-generator.svg"],
    sales_count: 78,
    views: 523,
  },
  {
    creator_id: SELLER_ID,
    title: "SEO Audit Tool",
    slug: "seo-audit-tool",
    short_description:
      "FastAPI SEO auditor that checks 10+ on-page factors and generates AI-powered prioritized fix recommendations.",
    description: `## SEO Audit Tool

Give any URL a full SEO health check in seconds. Runs 10+ automated checks, scores the page 0-100, then generates a prioritized AI fix list with effort and impact ratings.

### What It Checks
Title tag, meta description, H1 structure, image alt texts, internal/external links, page speed, mobile viewport, canonical tag, Open Graph tags, JSON-LD schema.

### AI Recommendations
GPT-4o-mini generates 5-8 specific recommendations — each with priority (high/medium/low), effort (easy/medium/hard), and expected impact.

### Interface
Dark-mode single-page web UI: URL input, score gauge, color-coded checklist, AI recommendations. Also available as a REST API.

### Tech Stack
Python, FastAPI, BeautifulSoup4, httpx, OpenAI GPT-4o-mini.`,
    category: "content-tool",
    tags: ["python", "seo", "fastapi", "openai", "audit"],
    price: 249900,
    tech_stack: ["Python", "FastAPI", "BeautifulSoup4", "OpenAI"],
    difficulty: "intermediate",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/08-seo-audit-tool.svg",
    screenshots: ["/thumbnails/08-seo-audit-tool.svg"],
    sales_count: 91,
    views: 612,
  },
  {
    creator_id: SELLER_ID,
    title: "WhatsApp AI Assistant",
    slug: "whatsapp-ai-assistant",
    short_description:
      "Node.js WhatsApp bot powered by OpenAI GPT-4o and Twilio. Maintains per-contact memory and generates DALL-E 3 images.",
    description: `## WhatsApp AI Assistant

Add a GPT-4o powered AI assistant to any WhatsApp number in minutes. Your contacts text it like a regular person — it remembers context and generates images on demand.

### Commands & Features
- Regular chat — GPT-4o with per-contact memory (last 20 messages in SQLite)
- !image a sunset — generates DALL-E 3 image, sends back via WhatsApp
- !clear — clears conversation history
- !help — shows commands
- Customizable system prompt via .env

### Setup in 10 Minutes
1. Get free Twilio WhatsApp sandbox number
2. Add OPENAI_API_KEY to .env
3. Deploy to Railway free tier
4. Point Twilio webhook at your URL

### Tech Stack
Node.js, TypeScript, Express, Twilio, OpenAI GPT-4o + DALL-E 3, better-sqlite3.`,
    category: "chatbot",
    tags: ["nodejs", "whatsapp", "twilio", "openai", "typescript", "bot"],
    price: 299900,
    tech_stack: ["Node.js", "TypeScript", "Express", "Twilio", "OpenAI GPT-4o"],
    difficulty: "intermediate",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/09-whatsapp-ai-assistant.svg",
    screenshots: ["/thumbnails/09-whatsapp-ai-assistant.svg"],
    sales_count: 43,
    views: 389,
  },
  {
    creator_id: SELLER_ID,
    title: "LinkedIn Lead Scraper + AI Enrichment",
    slug: "linkedin-lead-scraper",
    short_description:
      "Python Playwright scraper that extracts LinkedIn leads and enriches them with AI pain points, outreach angles, and Notion export.",
    description: `## LinkedIn Lead Scraper + AI Enrichment

Extract targeted leads from LinkedIn and enrich each one with AI-powered sales intelligence — pain points, outreach angle, and a personalized email opener.

### What It Does
1. Search any query ("VP Sales fintech London")
2. Scrape name, title, company, location, profile URL
3. AI Enrichment — for each lead GPT-4o-mini generates:
   - Likely pain points based on role and company
   - Best outreach angle
   - Personalized first-line email opener
   - Company size estimate
4. Export to CSV, JSON, or Notion database

### CLI Usage
python main.py "CEO fintech India" --limit 50 --enrich --output leads.csv

### Note
Uses your own LinkedIn account via persistent Playwright browser profile. Includes polite rate limiting.

### Tech Stack
Python, Playwright, OpenAI GPT-4o-mini, Pandas, Notion API.`,
    category: "automation",
    tags: ["python", "linkedin", "playwright", "scraper", "openai", "leads"],
    price: 349900,
    tech_stack: ["Python", "Playwright", "OpenAI GPT-4o-mini", "Pandas", "Notion API"],
    difficulty: "advanced",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/10-linkedin-lead-scraper.svg",
    screenshots: ["/thumbnails/10-linkedin-lead-scraper.svg"],
    sales_count: 34,
    views: 298,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Image Alt Text Generator",
    slug: "ai-image-alt-generator",
    short_description:
      "Batch-generate SEO-friendly alt texts using OpenAI Vision. WordPress auto-sync, folder processing, and REST API included.",
    description: `## AI Image Alt Text Generator

Missing alt texts hurt SEO and accessibility. This tool generates keyword-rich alt text for every image on your site — in bulk, automatically, with WordPress sync built in.

### Three Ways to Use It
1. WordPress Sync — connect your WP site, it finds every image missing alt text, generates and updates them via REST API
2. Folder Processing — process a local folder of images, export JSON
3. REST API — POST /generate with an image URL

### Alt Text Quality
Under 125 characters, no "image of" prefix, WCAG 2.1 compliant. Powered by GPT-4o-mini vision.

### Cost
~₹0.07-0.15 per image. 100 images costs ₹10-15 total.

### Tech Stack
Python, FastAPI, OpenAI Vision, WordPress REST API, Pillow.`,
    category: "automation",
    tags: ["python", "openai", "vision", "wordpress", "seo", "accessibility"],
    price: 99900,
    tech_stack: ["Python", "OpenAI Vision", "FastAPI", "WordPress REST API"],
    difficulty: "beginner",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/11-ai-image-alt-generator.svg",
    screenshots: ["/thumbnails/11-ai-image-alt-generator.svg"],
    sales_count: 112,
    views: 734,
  },
  {
    creator_id: SELLER_ID,
    title: "Social Media Post Scheduler",
    slug: "social-media-scheduler",
    short_description:
      "Next.js app with AI caption generation for Twitter, Instagram, LinkedIn, and Facebook. Auto-publishes via Vercel cron jobs.",
    description: `## Social Media Post Scheduler

Plan your content once, publish everywhere automatically. Enter a topic, select platforms, pick a tone — AI generates platform-optimized captions instantly.

### AI Per Platform
- Twitter/X: Punchy, under 280 chars, 2-3 hashtags
- Instagram: Engaging, line breaks, 5+ hashtags
- LinkedIn: Professional, 150-300 words, thought leadership
- Facebook: Conversational, optimized for engagement

### Features
- Multi-platform scheduling in one workflow
- Edit AI captions before scheduling
- Dashboard with post list and status tracking
- Vercel Cron auto-publishes at scheduled time

### Extend It
Comments show exactly where to plug in Twitter API v2, Instagram Graph API, LinkedIn API.

### Tech Stack
Next.js 15, OpenAI, TypeScript, Tailwind CSS, Vercel Cron.`,
    category: "automation",
    tags: ["nextjs", "social-media", "openai", "scheduler", "twitter", "instagram"],
    price: 249900,
    tech_stack: ["Next.js 15", "OpenAI", "TypeScript", "Vercel Cron"],
    difficulty: "intermediate",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/12-social-media-scheduler.svg",
    screenshots: ["/thumbnails/12-social-media-scheduler.svg"],
    sales_count: 57,
    views: 412,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Code Review GitHub Action",
    slug: "github-code-reviewer",
    short_description:
      "GitHub Action that auto-reviews every PR with GPT-4o. Posts inline comments, detects bugs and security issues, scores each PR.",
    description: `## AI Code Review GitHub Action

Every pull request gets a GPT-4o code review — inline comments on specific lines, security issue detection, and an overall score. Ships in 5 minutes.

### What It Reviews
- Bugs — logic errors, unhandled edge cases
- Security — hardcoded secrets, SQL injection, XSS
- Performance — N+1 queries, inefficient algorithms
- Code quality — naming, complexity, duplication
- Improvements — cleaner patterns, modern syntax

### How It Works
1. PR opened → Action triggers
2. Fetches diff (changed files only)
3. GPT-4o reviews each file, returns JSON with line-level comments
4. Inline review comments posted on the diff
5. Summary comment: overall score, table of files, top 3 issues

### Setup
Copy .github/workflows/ai-review.yml to your repo. Add OPENAI_API_KEY to secrets. Done.

### Tech Stack
Python, GitHub Actions, OpenAI GPT-4o, GitHub REST API.`,
    category: "automation",
    tags: ["github-actions", "python", "openai", "code-review", "devops"],
    price: 199900,
    tech_stack: ["Python", "GitHub Actions", "OpenAI GPT-4o", "GitHub REST API"],
    difficulty: "beginner",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/13-github-code-reviewer.svg",
    screenshots: ["/thumbnails/13-github-code-reviewer.svg"],
    sales_count: 76,
    views: 534,
  },
  {
    creator_id: SELLER_ID,
    title: "100 Battle-Tested Business Prompts",
    slug: "chatgpt-prompt-pack-100",
    short_description:
      "Copy-paste ready prompts for Marketing, Sales, Content, Coding, and Business strategy. Each includes customization notes and example outputs.",
    description: `## 100 Battle-Tested Business Prompts

Skip the trial and error. 100 refined, structured, copy-paste ready prompts covering every common business task across 5 categories.

### What's Inside (5 × 20 Prompts)

**Marketing (20)** — Cold email sequence, Facebook ad copy, landing page hero, product launch, re-engagement campaign, competitor comparison.

**Sales (20)** — Discovery call script, objection handling, follow-up sequence, LinkedIn outreach, upsell pitch, win-back email, proposal summary.

**Content (20)** — Blog post outline, YouTube script, Twitter thread, newsletter, podcast outline, LinkedIn thought leadership, case study.

**Coding (20)** — Code review, refactor legacy code, write tests, API docs, debug errors, architecture review, security audit, README.

**Business Strategy (20)** — Business plan, SWOT analysis, investor pitch, competitive analysis, pricing strategy, OKRs, job description.

### What Makes These Different
Every prompt: (1) full copy-paste text, (2) Customize: note, (3) Example Output: showing real results.

### Works With
ChatGPT (GPT-4o), Claude (Sonnet/Opus), Gemini.`,
    category: "prompt-pack",
    tags: ["prompts", "chatgpt", "claude", "marketing", "sales", "content", "business"],
    price: 99900,
    tech_stack: ["ChatGPT", "Claude", "Prompt Engineering"],
    difficulty: "beginner",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/14-chatgpt-prompt-pack.svg",
    screenshots: ["/thumbnails/14-chatgpt-prompt-pack.svg"],
    sales_count: 289,
    views: 1876,
  },
  {
    creator_id: SELLER_ID,
    title: "AI Customer Support Bot",
    slug: "ai-customer-support-bot",
    short_description:
      "FastAPI RAG chatbot trained on your knowledge base. Embeddable widget, automatic human handoff, PDF/URL ingestion, session memory.",
    description: `## AI Customer Support Bot

Deploy a trained customer support chatbot in an afternoon. Feed it your docs and FAQs — it answers accurately using RAG, with automatic human escalation when not confident.

### How the RAG Pipeline Works
1. Ingest your knowledge base: URL, PDF, or text
2. Content chunked and embedded with OpenAI text-embedding-3-small
3. Stored in FAISS (local vector DB, no cloud needed)
4. User asks question → top 5 chunks retrieved → GPT-4o-mini answers using only your content

### Human Handoff
Detects "speak to a human", "complaint", "refund", "urgent" — flags conversation and sends notification.

### Embeddable Widget
Single HTML file — add to any website with one script tag. Floating button, typing indicator, customizable CSS.

### Knowledge Base Sources
URLs, PDFs, raw text, sitemaps (bulk ingest).

### Tech Stack
Python, FastAPI, OpenAI (GPT-4o-mini + embeddings), FAISS, BeautifulSoup4, SQLite.`,
    category: "chatbot",
    tags: ["python", "rag", "fastapi", "openai", "customer-support", "faiss"],
    price: 399900,
    tech_stack: ["Python", "FastAPI", "OpenAI", "FAISS", "BeautifulSoup4"],
    difficulty: "advanced",
    status: "published",
    featured: false,
    thumbnail_url: "/thumbnails/15-ai-customer-support-bot.svg",
    screenshots: ["/thumbnails/15-ai-customer-support-bot.svg"],
    sales_count: 28,
    views: 267,
  },
];

async function seed() {
  console.log(`\n🚀 Seeding ${projects.length} projects...\n`);
  let inserted = 0;
  let skipped = 0;

  for (const project of projects) {
    const { data, error } = await supabase
      .from("projects")
      .upsert(project, { onConflict: "slug", ignoreDuplicates: false })
      .select("id, title");

    if (error) {
      console.error(`❌ ${project.title}: ${error.message}`);
    } else {
      console.log(`✅ ${project.title}`);
      inserted++;
    }
  }

  console.log(`\n✅ Done — ${inserted} projects seeded, ${skipped} skipped.\n`);

  // Verify
  const { data: all, error: e2 } = await supabase
    .from("projects")
    .select("title, price, status, featured")
    .eq("creator_id", SELLER_ID)
    .order("created_at", { ascending: false });

  if (all) {
    console.log("📦 All your projects in the marketplace:\n");
    all.forEach((p) => {
      const price = `₹${(p.price / 100).toLocaleString("en-IN")}`;
      const feat = p.featured ? "⭐" : "  ";
      console.log(`  ${feat} ${p.title.padEnd(45)} ${price}`);
    });
  }
}

seed().catch(console.error);
