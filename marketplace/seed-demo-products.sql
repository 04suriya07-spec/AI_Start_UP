-- ============================================================
-- AI Marketplace — Demo Product Seed Script
-- ============================================================
-- Bypass FK constraint so demo profiles can be inserted without real auth.users rows
SET session_replication_role = 'replica';
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New Query)
--
-- IMPORTANT: profiles.id has a FK → auth.users(id).
-- To bypass in dev/demo mode, run as service_role or temporarily:
--   SET session_replication_role = 'replica';
--   ... run this script ...
--   SET session_replication_role = 'origin';
-- ============================================================

-- ============================================================
-- SECTION 1 — Demo Seller Profile
-- ============================================================
INSERT INTO public.profiles (id, email, full_name, bio, role, stripe_onboarding_complete)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'demo@aimarketplace.com',
  'AI Builder Pro',
  'Verified builder with 15+ production AI projects. Full-stack developer specializing in AI tools, automation workflows, and SaaS templates. Every project ships with complete source code, a setup guide, and deployment instructions.',
  'seller',
  false
) ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio;

-- ============================================================
-- SECTION 2 — Demo Buyer Profiles (for reviews)
-- ============================================================
INSERT INTO public.profiles (id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-000000000010', 'buyer1@example.com', 'Rahul Sharma',  'buyer'),
  ('00000000-0000-0000-0000-000000000011', 'buyer2@example.com', 'Priya Mehta',   'buyer'),
  ('00000000-0000-0000-0000-000000000012', 'buyer3@example.com', 'Arjun Nair',    'buyer'),
  ('00000000-0000-0000-0000-000000000013', 'buyer4@example.com', 'Sneha Patel',   'buyer'),
  ('00000000-0000-0000-0000-000000000014', 'buyer5@example.com', 'Vikram Singh',  'buyer')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SECTION 3 — 15 Demo Products
-- Prices in paise (INR × 100).  ₹999 = 99900, ₹1999 = 199900
-- ============================================================

-- 1. AI Chatbot with Memory
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'AI Chatbot with Memory',
  'ai-chatbot-memory',
  'Full-stack AI chatbot with Next.js 15, OpenAI streaming, and Supabase persistent conversation memory.',
  $desc$## AI Chatbot with Memory

A production-ready chatbot that gives users a true persistent memory experience — every conversation is saved to Supabase so users can pick up exactly where they left off, across any device.

### Features
- **Streaming responses** — real-time typing effect via OpenAI streaming API, no waiting for full response
- **Session sidebar** — list of all past conversations, switch between them instantly
- **Model selector** — toggle between GPT-4o Mini (fast & cheap) and GPT-4o (most capable)
- **Dark mode UI** built with Tailwind CSS, fully responsive
- **Supabase schema** — two-table setup (chat_sessions + chat_messages) with indexes and cascade deletes

### Who This Is For
Developers adding a chatbot to their SaaS, freelancers building client tools, or founders launching an AI-first product quickly. No prior AI experience required — just add your OpenAI key and deploy.

### What You Get
Full Next.js 15 source code: streaming API route, sessions API, session sidebar UI, Supabase SQL schema, `.env.example`, and a README to go from zero to deployed on Vercel in under 30 minutes.$desc$,
  'chatbot',
  ARRAY['nextjs','openai','supabase','typescript','streaming','chatbot'],
  199900, 149900,
  ARRAY['Next.js 15','OpenAI GPT-4o','Supabase','TypeScript','Tailwind CSS'],
  'intermediate', 'approved',
  '/thumbnails/01-ai-chatbot-memory.svg',
  ARRAY['/thumbnails/01-ai-chatbot-memory.svg'],
  47, 312, 4.80, 12, true
) ON CONFLICT (slug) DO NOTHING;

-- 2. n8n Lead Nurturing Automation
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  'n8n Lead Nurturing Automation',
  'n8n-lead-nurturing',
  'Ready-to-import n8n workflow that captures leads via webhook, saves to Google Sheets, and sends AI-personalized email sequences automatically.',
  $desc$## n8n Lead Nurturing Automation

Stop manually following up with leads. This n8n workflow runs 24/7 — captures incoming leads, filters out personal emails, and sends an AI-personalized email sequence with zero manual work.

### How It Works
1. **Webhook** receives a new lead (name, email, company, source)
2. **Google Sheets** logs the lead automatically
3. **Smart filter** skips personal email addresses (@gmail, @yahoo, @hotmail)
4. **OpenAI** generates a personalized first email using the lead's name and company
5. **Gmail** sends the welcome email immediately
6. **3-day wait**, then another AI-generated follow-up is sent

### What's Included
- Complete n8n workflow JSON (import in one click)
- 2 professional HTML email templates (welcome + follow-up)
- Step-by-step setup guide with credential walkthrough
- Curl test commands to verify the webhook

### Who This Is For
Founders, sales teams, and agencies who want automated lead nurturing without paying $200/month for HubSpot. Saves 5–10 hours of manual setup time.

### Requirements
n8n v1.x (self-hosted or n8n Cloud), Google account, OpenAI API key.$desc$,
  'workflow',
  ARRAY['n8n','automation','email','lead-generation','openai','gmail'],
  149900, NULL,
  ARRAY['n8n','OpenAI','Google Sheets','Gmail','Webhook'],
  'beginner', 'approved',
  '/thumbnails/02-n8n-lead-nurturing.svg',
  ARRAY['/thumbnails/02-n8n-lead-nurturing.svg'],
  89, 543, 4.90, 23, true
) ON CONFLICT (slug) DO NOTHING;

-- 3. AI Blog Post Generator
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000001',
  'AI Blog Post Generator',
  'ai-blog-generator',
  'Next.js app that generates SEO-optimized blog posts in real-time using Claude API with tone selection, keyword targeting, and markdown export.',
  $desc$## AI Blog Post Generator

Generate complete, SEO-optimized blog posts in under 30 seconds. Powered by Anthropic Claude with streaming output — you watch the post write itself in real time.

### Features
- **Smart form** — enter topic, target audience, tone (professional/casual/humorous), word count (500–2000), and target keywords
- **Live streaming** — post appears word by word as Claude writes it, with a live word counter
- **Structured output** — every post includes SEO title, meta description, 5 H2-structured sections, and a conclusion with CTA
- **Markdown preview** — rendered preview with copy to clipboard and download as .md
- **History** — past generations saved in localStorage

### What You Get
Full Next.js 15 source code: streaming API route using Anthropic SDK, form with Zod validation, split-pane live preview. Ship as a standalone micro-SaaS product with minimal changes.

### Tech Stack
Next.js 15, Anthropic Claude API (streaming), TypeScript, Tailwind CSS, React Hook Form.$desc$,
  'saas_template',
  ARRAY['nextjs','claude','anthropic','seo','content','blog','typescript'],
  149900, 99900,
  ARRAY['Next.js 15','Anthropic Claude','TypeScript','Tailwind CSS'],
  'beginner', 'approved',
  '/thumbnails/03-ai-blog-generator.svg',
  ARRAY['/thumbnails/03-ai-blog-generator.svg'],
  134, 891, 4.70, 31, true
) ON CONFLICT (slug) DO NOTHING;

-- 4. YouTube Video Summarizer
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000001',
  'YouTube Video Summarizer',
  'youtube-summarizer',
  'Python FastAPI tool that fetches YouTube transcripts and generates structured AI summaries with TL;DR, key points, and main takeaways.',
  $desc$## YouTube Video Summarizer

Paste any YouTube URL and get a structured summary in seconds — no more watching 45-minute videos to find the 3 minutes that matter.

### Output Structure
Every summary includes:
- **TL;DR** — 2-sentence overview
- **Key Points** — 5 numbered takeaways
- **Main Insights** — deeper analysis bullets
- **Notable Quotes** — best quotes from the speaker
- **HTML Report** — beautiful exportable report you can save or share

### Three Ways to Use It
1. **CLI**: `python main.py https://youtube.com/watch?v=...` — instant terminal output
2. **API**: `GET /summarize?url=...` — integrate into any app
3. **Batch**: `POST /batch` — summarize multiple videos at once

### Technical Details
Handles long videos by chunking transcripts (>4,000 tokens split and summarized separately then combined). Costs approximately ₹0.05–0.20 per video with GPT-4o-mini.

### Tech Stack
Python, FastAPI, OpenAI GPT-4o-mini, youtube-transcript-api, Jinja2, Click.$desc$,
  'automation',
  ARRAY['python','youtube','fastapi','openai','summarizer','automation'],
  99900, NULL,
  ARRAY['Python','FastAPI','OpenAI GPT-4o-mini','YouTube Transcript API'],
  'beginner', 'approved',
  '/thumbnails/04-youtube-summarizer.svg',
  ARRAY['/thumbnails/04-youtube-summarizer.svg'],
  203, 1204, 4.60, 44, true
) ON CONFLICT (slug) DO NOTHING;

-- 5. AI Resume Builder Pro
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000001',
  'AI Resume Builder Pro',
  'ai-resume-builder',
  'React app with AI-powered bullet point enhancement, professional resume templates, and one-click PDF export. Multi-step wizard interface.',
  $desc$## AI Resume Builder Pro

A polished resume builder that uses AI to transform weak bullet points into powerful achievement statements — then exports a pixel-perfect PDF instantly.

### The AI Enhancement Feature
Click "Enhance with AI" on any work experience section. The AI rewrites your bullet points using the STAR method, adds quantifiable achievements where possible, and optimizes for ATS keyword matching. What used to take hours takes 10 seconds.

### Features
- **5-step wizard** — Personal Info → Work Experience → Education → Skills → Preview & Export
- **Live preview** — real-time resume preview updates as you type
- **ATS-compatible design** — clean layout that passes applicant tracking systems
- **PDF export** — one-click download via html2pdf.js (client-side, no server needed)
- **Multiple sections** — add unlimited jobs, education entries, skills by category

### What's Included
Full React + Vite source code. No backend required — runs entirely in the browser. Deploy for free on Netlify or Vercel.

### Tech Stack
React 18, TypeScript, Vite, Tailwind CSS, html2pdf.js, Framer Motion, React Hook Form.$desc$,
  'saas_template',
  ARRAY['react','ai','resume','pdf','typescript','career'],
  249900, 199900,
  ARRAY['React 18','TypeScript','Vite','Tailwind CSS','html2pdf.js','Framer Motion'],
  'intermediate', 'approved',
  '/thumbnails/05-ai-resume-builder.svg',
  ARRAY['/thumbnails/05-ai-resume-builder.svg'],
  67, 445, 4.90, 18, true
) ON CONFLICT (slug) DO NOTHING;

-- 6. Crypto Price Alert Telegram Bot
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000006',
  '00000000-0000-0000-0000-000000000001',
  'Crypto Price Alert Telegram Bot',
  'crypto-telegram-bot',
  'Python Telegram bot that sends real-time crypto price alerts. Set alerts for any coin, get notified the instant your target is hit.',
  $desc$## Crypto Price Alert Telegram Bot

Never miss a breakout or a dip again. Set price alerts directly in Telegram — get notified the moment your target is hit, whether you are sleeping, working, or offline.

### Commands
- `/price BTC` — current price with 24h change percentage
- `/alert BTC 70000 above` — notify when BTC crosses $70,000
- `/alert ETH 2000 below` — notify when ETH drops below $2,000
- `/alerts` — view all your active alerts with IDs
- `/cancel 3` — remove alert number 3
- `/top10` — live prices of the top 10 coins

### How It Works
A background scheduler runs every 60 seconds, checks all active alerts against live prices from CoinGecko's free API. When a condition triggers, an immediate Telegram notification is sent. Alerts persist in SQLite across bot restarts.

### Supported Coins
BTC, ETH, BNB, SOL, XRP, ADA, DOGE, AVAX, MATIC, DOT, and 30+ more. Adding new coins is one line of code.

### Deploy for Free
Railway.app free tier — add your TELEGRAM_BOT_TOKEN and it runs 24/7 at zero cost.

### Tech Stack
Python, python-telegram-bot v21, APScheduler, CoinGecko API (free), SQLite.$desc$,
  'trading_tool',
  ARRAY['python','telegram','crypto','bitcoin','bot','alerts','trading'],
  149900, NULL,
  ARRAY['Python','python-telegram-bot','CoinGecko API','APScheduler','SQLite'],
  'beginner', 'approved',
  '/thumbnails/06-crypto-telegram-bot.svg',
  ARRAY['/thumbnails/06-crypto-telegram-bot.svg'],
  156, 987, 4.70, 36, true
) ON CONFLICT (slug) DO NOTHING;

-- 7. AI Invoice Generator
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000007',
  '00000000-0000-0000-0000-000000000001',
  'AI Invoice Generator',
  'ai-invoice-generator',
  'Next.js invoice builder with AI line-item suggestions, multi-currency support (USD/EUR/GBP/INR), and professional PDF export.',
  $desc$## AI Invoice Generator

Create and send professional invoices in under 2 minutes. The AI "Suggest Items" feature eliminates the tedious part — describe your project and it auto-fills realistic line items with appropriate rates.

### Key Features
- **AI line-item suggestions** — describe your project, get 4–6 realistic line items with descriptions and rates automatically filled in
- **Live preview** — invoice updates in real time as you type
- **Multi-currency** — USD, EUR, GBP, INR with proper symbols and formatting
- **PDF export** — professional A4 PDF via @react-pdf/renderer
- **Dashboard** — track all invoices, view totals, filter by paid/pending status
- **Auto invoice numbers** — sequential numbering (INV-0001, INV-0002...)

### What You Get
Complete Next.js 15 source code. No database required for the demo (localStorage). Code is structured to easily swap in Supabase for production. Ship as a standalone micro-SaaS with Stripe payment links.

### Tech Stack
Next.js 15, @react-pdf/renderer, OpenAI GPT-4o-mini, React Hook Form, TypeScript, Tailwind CSS.$desc$,
  'saas_template',
  ARRAY['nextjs','invoice','pdf','openai','business','typescript'],
  199900, 149900,
  ARRAY['Next.js 15','OpenAI','@react-pdf/renderer','TypeScript','Tailwind CSS'],
  'intermediate', 'approved',
  '/thumbnails/07-ai-invoice-generator.svg',
  ARRAY['/thumbnails/07-ai-invoice-generator.svg'],
  78, 523, 4.80, 19, false
) ON CONFLICT (slug) DO NOTHING;

-- 8. SEO Audit Tool
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000008',
  '00000000-0000-0000-0000-000000000001',
  'SEO Audit Tool',
  'seo-audit-tool',
  'FastAPI SEO auditor that checks 10+ on-page factors and generates AI-powered prioritized fix recommendations with effort and impact scores.',
  $desc$## SEO Audit Tool

Give any URL a full SEO health check in seconds. Runs 10+ automated checks, scores the page 0–100, then uses GPT-4o-mini to generate a prioritized fix list with effort and impact ratings.

### What It Checks
- Title tag (exists, optimal 50–60 character length)
- Meta description (exists, 150–160 chars)
- H1 structure (exactly one H1)
- H2–H6 heading hierarchy
- Image alt texts (percentage with descriptive alt)
- Internal vs external link ratio
- Page load time (<1s pass, 1–3s warning, >3s fail)
- Mobile viewport meta tag
- Canonical URL tag
- Open Graph tags (og:title, og:description, og:image)
- JSON-LD schema markup presence

### AI Recommendations
After automated checks, GPT-4o-mini generates 5–8 specific recommendations — each with priority (high/medium/low), effort estimate (easy/medium/hard), and expected impact.

### Interface
Dark-mode single-page web UI: URL input, animated score gauge, color-coded checklist, recommendations with priority badges. Also accessible as a REST API.

### Tech Stack
Python, FastAPI, BeautifulSoup4, httpx, OpenAI GPT-4o-mini, Pydantic v2.$desc$,
  'data_tool',
  ARRAY['python','seo','fastapi','openai','audit','beautifulsoup'],
  249900, NULL,
  ARRAY['Python','FastAPI','BeautifulSoup4','OpenAI','httpx'],
  'intermediate', 'approved',
  '/thumbnails/08-seo-audit-tool.svg',
  ARRAY['/thumbnails/08-seo-audit-tool.svg'],
  91, 612, 4.60, 22, false
) ON CONFLICT (slug) DO NOTHING;

-- 9. WhatsApp AI Assistant
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000009',
  '00000000-0000-0000-0000-000000000001',
  'WhatsApp AI Assistant',
  'whatsapp-ai-assistant',
  'Node.js WhatsApp bot powered by OpenAI GPT-4o and Twilio. Maintains per-contact memory, generates DALL-E 3 images, deploys in 10 minutes.',
  $desc$## WhatsApp AI Assistant

Add a GPT-4o powered AI assistant to any WhatsApp number in minutes. Your contacts text it like a regular person — it remembers context, answers questions, and generates images on demand.

### Commands & Features
- **Regular chat** — full GPT-4o conversation with per-contact memory (last 20 messages stored in SQLite, survives restarts)
- `!image a sunset over mountains` — generates image with DALL-E 3, sends back as WhatsApp media
- `!clear` — clears conversation history for a fresh start
- `!help` — shows available commands
- **Customizable system prompt** — set the bot's personality via `.env`

### Real Use Cases
- Personal AI assistant on WhatsApp (cheapest way to access GPT-4o)
- Customer support bot for a business WhatsApp number
- Internal FAQ bot for a team

### Setup in 10 Minutes
1. Get a free Twilio WhatsApp sandbox number (no business account needed)
2. Add `OPENAI_API_KEY` to `.env`
3. Deploy to Railway free tier — get a public URL
4. Point Twilio webhook at your URL

### Tech Stack
Node.js, TypeScript, Express, Twilio API, OpenAI GPT-4o + DALL-E 3, better-sqlite3.$desc$,
  'chatbot',
  ARRAY['nodejs','whatsapp','twilio','openai','typescript','bot','dalle'],
  299900, 249900,
  ARRAY['Node.js','TypeScript','Express','Twilio','OpenAI GPT-4o','DALL-E 3'],
  'intermediate', 'approved',
  '/thumbnails/09-whatsapp-ai-assistant.svg',
  ARRAY['/thumbnails/09-whatsapp-ai-assistant.svg'],
  43, 389, 4.90, 11, false
) ON CONFLICT (slug) DO NOTHING;

-- 10. LinkedIn Lead Scraper
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000010',
  '00000000-0000-0000-0000-000000000001',
  'LinkedIn Lead Scraper + AI Enrichment',
  'linkedin-lead-scraper',
  'Python Playwright scraper that extracts LinkedIn leads and enriches them with AI-generated pain points, outreach angles, and personalized openers.',
  $desc$## LinkedIn Lead Scraper + AI Enrichment

Extract targeted leads from LinkedIn and enrich each one with AI-powered sales intelligence — pain points, outreach angle, and a personalized first-line opener. Export to CSV, JSON, or Notion.

### What It Does
1. **Search** any query ("VP Sales fintech London", "CTO startup under 50 people")
2. **Scrape** name, title, company, location, profile URL, connection degree
3. **AI Enrichment** — for each lead GPT-4o-mini generates:
   - Likely pain points based on role and company type
   - Best outreach angle and product-fit reasoning
   - Personalized first-line email opener
   - Company size estimate (small/medium/large)
4. **Export** to CSV (for email tools), JSON, or Notion database

### CLI Usage
```
python main.py "CEO fintech India" --limit 50 --enrich --output leads.csv
python main.py "Head of Marketing B2B" --limit 30 --enrich --notion
```

### Note
Uses your own LinkedIn account via persistent Playwright browser profile. Includes polite rate limiting. Use responsibly and in accordance with LinkedIn's Terms of Service.

### Tech Stack
Python, Playwright (Chromium), OpenAI GPT-4o-mini, Pandas, Notion API, Click.$desc$,
  'data_tool',
  ARRAY['python','linkedin','playwright','scraper','openai','leads','notion'],
  349900, NULL,
  ARRAY['Python','Playwright','OpenAI GPT-4o-mini','Pandas','Notion API'],
  'advanced', 'approved',
  '/thumbnails/10-linkedin-lead-scraper.svg',
  ARRAY['/thumbnails/10-linkedin-lead-scraper.svg'],
  34, 298, 4.70, 9, false
) ON CONFLICT (slug) DO NOTHING;

-- 11. AI Image Alt Text Generator
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000011',
  '00000000-0000-0000-0000-000000000001',
  'AI Image Alt Text Generator',
  'ai-image-alt-generator',
  'Batch-generate SEO-friendly alt texts using OpenAI Vision. Includes WordPress auto-sync, local folder processing, and a REST API.',
  $desc$## AI Image Alt Text Generator

Missing alt texts hurt your SEO and accessibility scores. This tool generates concise, keyword-rich alt text for every image on your site — in bulk, automatically, with WordPress sync built in.

### Three Ways to Use It
1. **WordPress Sync** — connect your WP site, run one command, it finds every image missing alt text, generates optimized descriptions, and updates WordPress via REST API automatically
2. **Folder Processing** — `python cli.py folder ./images --output alt-texts.json` — processes a local folder of images
3. **REST API** — `POST /generate` with an image URL — integrate into any workflow or CMS pipeline

### Alt Text Quality
Under 125 characters, no "image of" prefix, keywords included naturally. WCAG 2.1 compliant. Powered by GPT-4o-mini vision model.

### Cost Estimate
Approximately ₹0.07–0.15 per image with GPT-4o-mini. Processing 100 images costs roughly ₹10–15 total.

### Tech Stack
Python, FastAPI, OpenAI GPT-4o-mini (Vision), httpx, WordPress REST API, Click, Pillow.$desc$,
  'automation',
  ARRAY['python','openai','vision','wordpress','seo','accessibility','fastapi'],
  99900, NULL,
  ARRAY['Python','OpenAI Vision','FastAPI','WordPress REST API','Pillow'],
  'beginner', 'approved',
  '/thumbnails/11-ai-image-alt-generator.svg',
  ARRAY['/thumbnails/11-ai-image-alt-generator.svg'],
  112, 734, 4.50, 28, false
) ON CONFLICT (slug) DO NOTHING;

-- 12. Social Media Post Scheduler
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000012',
  '00000000-0000-0000-0000-000000000001',
  'Social Media Post Scheduler',
  'social-media-scheduler',
  'Next.js app with AI caption generation for Twitter, Instagram, LinkedIn, and Facebook. Schedule posts and auto-publish via Vercel cron jobs.',
  $desc$## Social Media Post Scheduler

Plan your social content once, publish everywhere automatically. Enter a topic, select your platforms, choose a tone — the AI generates platform-optimized captions for each network instantly.

### AI Caption Generation Per Platform
- **Twitter/X**: Punchy, under 280 chars, 2–3 relevant hashtags
- **Instagram**: Engaging copy, line breaks, 5+ hashtags, call to action
- **LinkedIn**: Professional, no hashtags, 150–300 words, thought leadership angle
- **Facebook**: Conversational, medium-length, optimized for engagement

### Features
- Multi-platform scheduling in one workflow
- AI generates captions for all selected platforms simultaneously
- Edit any caption before scheduling
- Dashboard with scheduled post list and status tracking
- Vercel Cron Job auto-publishes posts at scheduled time
- Status flow: Draft → Scheduled → Published

### Extend It
The publish step is pre-wired with clear comments showing where to plug in Twitter API v2, Instagram Graph API, LinkedIn API, or Facebook Graph API.

### Tech Stack
Next.js 15, OpenAI, TypeScript, Tailwind CSS, Vercel Cron Jobs, date-fns.$desc$,
  'automation',
  ARRAY['nextjs','social-media','openai','scheduler','twitter','instagram','linkedin'],
  249900, 199900,
  ARRAY['Next.js 15','OpenAI','TypeScript','Vercel Cron','Tailwind CSS'],
  'intermediate', 'approved',
  '/thumbnails/12-social-media-scheduler.svg',
  ARRAY['/thumbnails/12-social-media-scheduler.svg'],
  57, 412, 4.60, 14, false
) ON CONFLICT (slug) DO NOTHING;

-- 13. AI Code Review GitHub Action
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000013',
  '00000000-0000-0000-0000-000000000001',
  'AI Code Review GitHub Action',
  'github-code-reviewer',
  'GitHub Action that automatically reviews every PR with GPT-4o. Posts inline comments, detects bugs and security issues, and scores each PR.',
  $desc$## AI Code Review GitHub Action

Every pull request gets a GPT-4o code review — inline comments on specific lines, security issue detection, and an overall score. Ships in 5 minutes: copy one workflow file to your repo.

### What It Reviews
- **Bugs** — logic errors, off-by-one errors, unhandled edge cases
- **Security** — hardcoded secrets, SQL injection risks, XSS vulnerabilities
- **Performance** — N+1 queries, unnecessary re-renders, inefficient algorithms
- **Code quality** — naming, function complexity, duplication, missing error handling
- **Improvements** — cleaner patterns, modern syntax, better library choices

### How It Works
1. PR opened or updated — Action triggers automatically
2. Fetches PR diff (changed files only, filtered by type)
3. GPT-4o reviews each file, returns structured JSON with line-level comments
4. Inline review comments posted directly on the diff
5. Summary comment posted: overall score (0–10), files reviewed table, top 3 issues

### Setup
Copy `.github/workflows/ai-review.yml` to your repo. Add `OPENAI_API_KEY` to GitHub repo secrets. Every future PR is reviewed automatically.

### Supports
Python, TypeScript, JavaScript, Go, Java, Rust, C++. Configurable max files, severity threshold, and file type filters.

### Tech Stack
Python, GitHub Actions YAML, OpenAI GPT-4o, GitHub REST API.$desc$,
  'automation',
  ARRAY['github-actions','python','openai','code-review','devops','pr','ci-cd'],
  199900, NULL,
  ARRAY['Python','GitHub Actions','OpenAI GPT-4o','GitHub REST API'],
  'beginner', 'approved',
  '/thumbnails/13-github-code-reviewer.svg',
  ARRAY['/thumbnails/13-github-code-reviewer.svg'],
  76, 534, 4.80, 17, false
) ON CONFLICT (slug) DO NOTHING;

-- 14. 100 Business Prompt Pack
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000014',
  '00000000-0000-0000-0000-000000000001',
  '100 Battle-Tested Business Prompts',
  'chatgpt-prompt-pack-100',
  'Copy-paste ready prompts for Marketing, Sales, Content, Coding, and Business strategy. Each prompt includes customization notes and an example output.',
  $desc$## 100 Battle-Tested Business Prompts

Skip the trial and error. These 100 prompts are refined, structured, and ready to use with ChatGPT, Claude, or any LLM — covering every common business task across 5 categories.

### What's Inside (5 Categories × 20 Prompts)

**Marketing (20)** — Cold email sequence, Facebook ad copy (3 variants), landing page hero, product launch announcement, re-engagement campaign, competitor comparison, seasonal promotions, and more.

**Sales (20)** — Discovery call script, objection handling (price/timing/competitor), 3-email follow-up sequence, LinkedIn outreach, upsell pitch, win-back email, proposal executive summary.

**Content (20)** — Blog post outline, YouTube script structure, Twitter thread, newsletter issue, podcast outline, LinkedIn thought leadership post, case study, FAQ page.

**Coding (20)** — Code review checklist, refactor legacy code, write unit tests, API documentation, debug error message, architecture review, database schema, security audit, create README.

**Business Strategy (20)** — One-page business plan, SWOT analysis, investor pitch email, competitive analysis, pricing strategy, OKRs, quarterly review, meeting agenda, job description.

### What Makes These Different
Every prompt includes: (1) the full copy-paste text, (2) a "Customize:" note explaining what to change, (3) an "Example Output:" showing real results. No vague templates — production-tested prompts.

### Works With
ChatGPT (GPT-4o), Claude (Sonnet/Opus), Gemini, or any chat-based LLM.$desc$,
  'prompt_pack',
  ARRAY['prompts','chatgpt','claude','marketing','sales','content','business','productivity'],
  99900, NULL,
  ARRAY['ChatGPT','Claude','Prompt Engineering'],
  'beginner', 'approved',
  '/thumbnails/14-chatgpt-prompt-pack.svg',
  ARRAY['/thumbnails/14-chatgpt-prompt-pack.svg'],
  289, 1876, 4.70, 67, false
) ON CONFLICT (slug) DO NOTHING;

-- 15. AI Customer Support Bot
INSERT INTO public.products (
  id, seller_id, title, slug, short_description, full_description,
  category, tags, price, discount_price, tech_stack, difficulty_level,
  status, thumbnail_url, preview_images,
  download_count, view_count, average_rating, review_count, featured
) VALUES (
  '10000000-0000-0000-0000-000000000015',
  '00000000-0000-0000-0000-000000000001',
  'AI Customer Support Bot',
  'ai-customer-support-bot',
  'FastAPI RAG chatbot trained on your knowledge base. Embeddable widget, automatic human handoff, PDF/URL ingestion, and full session memory.',
  $desc$## AI Customer Support Bot

Deploy a fully trained customer support chatbot in an afternoon. Feed it your docs, FAQs, and product pages — it answers questions accurately using RAG, with automatic escalation to a human when not confident.

### How the RAG Pipeline Works
1. **Ingest** your knowledge base: paste a URL, upload a PDF, or add text directly
2. Content is chunked and embedded with OpenAI text-embedding-3-small
3. Embeddings stored in FAISS (local vector DB, no external service needed)
4. User question → top 5 relevant chunks retrieved → GPT-4o-mini answers using only your content
5. No hallucinations about things you didn't tell it

### Human Handoff
Detects escalation triggers ("speak to a human", "complaint", "refund", "urgent") and flags the conversation for human review. Sends webhook or email notification.

### Embeddable Widget
Single HTML file chat widget — add to any website with one script tag. Floating button, smooth open/close animation, typing indicator. Fully customizable CSS.

### Knowledge Base Sources
- URLs (fetches and processes any webpage)
- PDFs (PyPDF2 text extraction)
- Raw text (paste directly)
- Sitemaps (bulk ingest entire website)

### Tech Stack
Python, FastAPI, OpenAI (GPT-4o-mini + text-embedding-3-small), FAISS, BeautifulSoup4, PyPDF2, SQLite.$desc$,
  'chatbot',
  ARRAY['python','rag','fastapi','openai','customer-support','faiss','embeddings','widget'],
  399900, 349900,
  ARRAY['Python','FastAPI','OpenAI','FAISS','BeautifulSoup4','SQLite'],
  'advanced', 'approved',
  '/thumbnails/15-ai-customer-support-bot.svg',
  ARRAY['/thumbnails/15-ai-customer-support-bot.svg'],
  28, 267, 4.90, 8, false
) ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SECTION 4 — Demo Reviews for Products 1, 2, 3
-- NOTE: The normal RLS policy requires buyer to have purchased.
-- These direct inserts work only when run as service_role (SQL Editor).
-- ============================================================

-- Reviews: AI Chatbot with Memory
INSERT INTO public.reviews (product_id, reviewer_id, rating, title, body) VALUES
(
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000010',
  5,
  'Exactly what I needed for my SaaS',
  'Integrated this into my existing Next.js app in about 2 hours. The Supabase schema is clean, streaming works perfectly, and the session sidebar is a nice touch. Code quality is great — well-typed TypeScript throughout.'
),
(
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000011',
  5,
  'Saved me weeks of work',
  'Was about to spend 3 weeks building something similar from scratch. Bought this, deployed to Vercel in 20 minutes, customized the system prompt and UI over the weekend. Now it''s live with 200+ users. Worth every rupee.'
),
(
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000012',
  4,
  'Great foundation, minor setup hiccups',
  'The code itself is excellent. Had a small issue with the Supabase RLS policies initially but the seller helped me fix it within an hour. The streaming implementation is especially clean and easy to extend.'
)
ON CONFLICT (product_id, reviewer_id) DO NOTHING;

-- Reviews: n8n Lead Nurturing
INSERT INTO public.reviews (product_id, reviewer_id, rating, title, body) VALUES
(
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000013',
  5,
  'Running for 3 months, zero issues',
  'Set it up for a client''s B2B lead gen campaign. Running continuously for 3 months — captured and nurtured 400+ leads with a 34% open rate on the AI emails. The personalization makes a real difference vs generic sequences.'
),
(
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000014',
  5,
  'Non-technical founder approved',
  'I''m not a developer but the setup guide was so detailed I got it working on my own in 45 minutes. The email templates are already beautiful. My lead response rate went from 8% to 19%.'
),
(
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000010',
  5,
  'Best automation purchase I''ve made',
  'Bought dozens of n8n workflows. This is the most polished — proper error handling, the IF node correctly filters personal emails, and the wait node timing is configurable. Already forked it for two other use cases.'
)
ON CONFLICT (product_id, reviewer_id) DO NOTHING;

-- Reviews: AI Blog Generator
INSERT INTO public.reviews (product_id, reviewer_id, rating, title, body) VALUES
(
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000011',
  5,
  'Shipped it as a SaaS in one week',
  'Bought it on Monday, customized the UI and prompt, added a Stripe paywall, and launched as my own product by the following Monday. Already have 12 paying users at ₹499/month. Best ₹999 I have ever spent.'
),
(
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000012',
  4,
  'Clean code, great starting point',
  'The streaming implementation with the Anthropic SDK is really well done — smooth real-time output, proper error handling, clean abort logic. Added a WordPress auto-publish feature on top in a single day.'
),
(
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000013',
  5,
  'My content team uses this daily',
  'We generate first drafts for all blog posts with this tool now. The keyword targeting in the system prompt actually works — posts rank better than ones we wrote manually. Team saves 3–4 hours per post.'
)
ON CONFLICT (product_id, reviewer_id) DO NOTHING;

-- ============================================================
-- SECTION 5 — Verification Queries (uncomment to run)
-- ============================================================
-- SELECT COUNT(*) AS total_products FROM public.products WHERE seller_id = '00000000-0000-0000-0000-000000000001';
-- SELECT COUNT(*) AS total_reviews FROM public.reviews;
-- SELECT title, price/100 AS price_inr, status, featured FROM public.products ORDER BY price DESC;

-- Re-enable FK checks
SET session_replication_role = 'origin';
