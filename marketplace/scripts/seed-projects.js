const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://jfmmzgrhkaawonnqwgcp.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmbW16Z3Joa2Fhd29ubnF3Z2NwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTM4MzA0MiwiZXhwIjoyMDk0OTU5MDQyfQ.EbPDFV2dOGHWQb93skdZwHwvKoCMphoyChYA1AzCheY'
);

const CREATOR_ID = '484f4753-b551-4bfb-b858-91acb4d4df60';

const projects = [
  { title:'AI SaaS Starter Kit', slug:'ai-saas-starter-kit', short_description:'Full-stack Next.js SaaS with auth, billing, and AI endpoints ready to go.', description:'Production-ready SaaS boilerplate built with Next.js 15, Supabase, Razorpay, and OpenAI. Includes dashboard, user management, subscription billing, and an AI chat module. Deploy to Vercel in minutes.', category:'saas-template', price:299900, difficulty:'intermediate', tech_stack:['Next.js','Supabase','OpenAI','Tailwind'], tags:['saas','nextjs','ai','boilerplate'], sales_count:214, views:3200 },
  { title:'Notion Clone with AI', slug:'notion-clone-ai', short_description:'A beautiful Notion-style editor with AI writing assistant built in.', description:'Full Notion clone with blocks, slash commands, drag-and-drop, and an integrated GPT-4 writing assistant. Built with Next.js, Convex DB, and TipTap editor.', category:'clone-business', price:149900, difficulty:'advanced', tech_stack:['Next.js','Convex','TipTap','OpenAI'], tags:['notion','editor','ai','clone'], sales_count:89, views:1800 },
  { title:'AI Link-in-Bio Builder', slug:'ai-link-in-bio', short_description:'Generate a stunning link-in-bio page in seconds using AI.', description:'Users describe their brand in one sentence and AI generates a complete link-in-bio page with color scheme, copy, and layout. Built with Next.js and GPT-4.', category:'saas-template', price:79900, difficulty:'beginner', tech_stack:['Next.js','OpenAI','Tailwind'], tags:['linkinbio','saas','creator'], sales_count:156, views:2900 },
  { title:'Stripe Dashboard Clone', slug:'stripe-dashboard-clone', short_description:'A pixel-perfect Stripe-style analytics dashboard template.', description:'Dark-mode analytics dashboard inspired by Stripe. Includes revenue charts, transaction tables, user growth metrics, and real-time updates. Built with Next.js, Recharts, and Supabase.', category:'saas-template', price:59900, difficulty:'intermediate', tech_stack:['Next.js','Recharts','Supabase'], tags:['dashboard','analytics','stripe'], sales_count:67, views:1100 },
  { title:'WhatsApp AI Support Bot', slug:'whatsapp-ai-support-bot', short_description:'Deploy a GPT-4 powered customer support bot on WhatsApp in one click.', description:'Plug-and-play WhatsApp bot using the official Meta Cloud API and GPT-4. Handles FAQs, order tracking, and live handoff to human agents.', category:'chatbot', price:199900, difficulty:'intermediate', tech_stack:['Node.js','WhatsApp API','OpenAI','MongoDB'], tags:['whatsapp','chatbot','support','gpt4'], sales_count:302, views:5600 },
  { title:'AI Website Chatbot Widget', slug:'ai-website-chatbot-widget', short_description:'Drop in one script tag and get a fully trained AI chatbot on your site.', description:'Embed a smart chatbot on any website with a single script. Train it on your docs, FAQs, or any URL. Supports dark/light mode and custom branding.', category:'chatbot', price:99900, difficulty:'beginner', tech_stack:['Next.js','OpenAI','Pinecone'], tags:['chatbot','embed','widget','rag'], sales_count:178, views:3400 },
  { title:'Telegram Study Buddy Bot', slug:'telegram-study-buddy-bot', short_description:'An AI Telegram bot that quizzes you, explains topics, and tracks progress.', description:'Spaced-repetition study bot for Telegram. Upload any PDF or paste a topic and the bot creates flashcards, conducts quizzes, and tracks your scores over time.', category:'chatbot', price:49900, difficulty:'beginner', tech_stack:['Python','Aiogram','Claude API','PostgreSQL'], tags:['telegram','study','education','ai'], sales_count:445, views:7200 },
  { title:'LinkedIn Lead Gen Automation', slug:'linkedin-lead-gen-automation', short_description:'Auto-scrape LinkedIn profiles, enrich with AI, and push to your CRM.', description:'n8n workflow that scrapes LinkedIn search results, enriches profiles with AI-generated summaries and email guesses, and automatically creates leads in HubSpot or Airtable.', category:'automation', price:189900, difficulty:'intermediate', tech_stack:['n8n','OpenAI','HubSpot','Phantombuster'], tags:['linkedin','leads','crm','n8n'], sales_count:521, views:8900 },
  { title:'AI Social Media Auto Poster', slug:'ai-social-media-poster', short_description:'Repurpose one blog post into 30 days of social content automatically.', description:'Paste a blog URL and this Make.com automation generates 30 unique posts for Twitter/X, LinkedIn, and Instagram. Posts on schedule and tracks engagement.', category:'automation', price:89900, difficulty:'beginner', tech_stack:['Make.com','OpenAI','Buffer','Airtable'], tags:['social','automation','content','scheduling'], sales_count:388, views:6100 },
  { title:'Invoice Processing Workflow', slug:'invoice-processing-workflow', short_description:'AI reads invoices from email and syncs data to your accounting software.', description:'Fully automated invoice pipeline: Gmail to GPT-4 Vision extraction to QuickBooks or Tally. Handles PDFs, images, and scanned docs. Reduces manual data entry by 95%.', category:'workflow', price:129900, difficulty:'intermediate', tech_stack:['n8n','OpenAI','Gmail API','QuickBooks'], tags:['invoice','accounting','ocr','automation'], sales_count:93, views:1700 },
  { title:'YouTube to Blog Automation', slug:'youtube-to-blog-automation', short_description:'Turn any YouTube video into an SEO-optimised blog post automatically.', description:'Paste a YouTube URL. The workflow transcribes audio, generates a structured article, adds internal links, and publishes to WordPress or Ghost. Saves 3 hours per article.', category:'automation', price:69900, difficulty:'beginner', tech_stack:['Make.com','Whisper','GPT-4','WordPress'], tags:['youtube','blog','seo','repurpose'], sales_count:267, views:4800 },
  { title:'Crypto Scalping Bot', slug:'crypto-scalping-bot', short_description:'High-frequency BTC/ETH scalping bot with live Binance integration.', description:'Python trading bot using RSI, MACD, and Bollinger Bands on 1-minute candles. Backtested on 3 years of data with Sharpe ratio of 1.8. Comes with a Streamlit dashboard to monitor trades live.', category:'trading-tool', price:499900, difficulty:'advanced', tech_stack:['Python','Binance API','TA-Lib','Streamlit'], tags:['crypto','trading','bot','binance'], sales_count:134, views:9800 },
  { title:'NSE Stock Screener with AI', slug:'nse-stock-screener-ai', short_description:'Scan all NSE stocks using 50+ technical indicators and AI ranking.', description:'Screens all 1700 NSE stocks every morning. Ranks them by momentum, volume spike, and fundamental quality using a custom ML model. Sends WhatsApp alerts for top picks.', category:'trading-tool', price:299900, difficulty:'advanced', tech_stack:['Python','NSEpy','Pandas','scikit-learn'], tags:['nse','stocks','screener','india'], sales_count:88, views:4300 },
  { title:'AI Resume Roaster', slug:'ai-resume-roaster', short_description:'Upload your resume and get brutally honest AI feedback and a laugh.', description:'GPT-4 tears apart your resume with savage humour then rebuilds it properly. Also generates a tailored cover letter. Viral format with 50k+ resumes roasted.', category:'other', price:29900, difficulty:'beginner', tech_stack:['Next.js','OpenAI','PDF.js'], tags:['resume','fun','viral','gpt4'], sales_count:892, views:21000 },
  { title:'10,000 ChatGPT Mega Prompt Pack', slug:'chatgpt-mega-prompt-pack', short_description:'10,000 hand-crafted prompts across 120 categories — the only pack you need.', description:'Massive prompt library covering coding, marketing, SEO, design, finance, fitness, legal, and 113 more categories. Includes a searchable Notion database. Updated monthly.', category:'prompt-pack', price:19900, difficulty:'beginner', tech_stack:['Notion','ChatGPT','Claude'], tags:['prompts','chatgpt','productivity','mega'], sales_count:2341, views:45000 },
  { title:'AI Cold Email Generator', slug:'ai-cold-email-generator', short_description:'Generate hyper-personalised cold emails that actually get replies.', description:'Paste a prospect LinkedIn URL and your offer — GPT-4 writes a 3-email sequence personalised to their exact role and company news. Tested at 38% open rate and 12% reply rate.', category:'content-tool', price:89900, difficulty:'beginner', tech_stack:['Next.js','OpenAI','LinkedIn API'], tags:['email','sales','outreach','personalization'], sales_count:445, views:8700 },
];

async function main() {
  for (const p of projects) {
    const { error } = await supabase.from('projects').upsert({
      creator_id: CREATOR_ID,
      title: p.title, slug: p.slug,
      short_description: p.short_description,
      description: p.description,
      category: p.category, price: p.price,
      difficulty: p.difficulty,
      tech_stack: p.tech_stack, tags: p.tags,
      status: 'published', featured: false,
      sales_count: p.sales_count, views: p.views
    }, { onConflict: 'slug' });
    if (error) console.error('Error on', p.title, ':', error.message);
    else console.log('OK:', p.title);
  }
  console.log('Seeding complete!');
}

main();
