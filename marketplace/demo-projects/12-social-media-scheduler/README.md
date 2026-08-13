# AI Social Media Scheduler

A Next.js app that generates platform-optimized social media captions using GPT-4o-mini and schedules them for automated publishing. Supports Twitter/X, Instagram, LinkedIn, and Facebook.

## Features

- **AI Caption Generation** — per-platform optimized content (character limits, tone, hashtags)
- **Multi-Platform Support** — Twitter, Instagram, LinkedIn, Facebook
- **Three Tones** — Professional, Casual, Viral
- **Auto-Scheduling** — Vercel cron triggers publishing every minute
- **Dashboard** — view all posts with stats (scheduled, published, failed)
- **Edit Before Posting** — review and tweak AI-generated captions

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
# Add your OpenAI API key
```

### 3. Run development server
```bash
npm run dev
# Open http://localhost:3000
```

---

## Connect Real Social Media APIs

The cron job (`/src/app/api/cron/route.ts`) currently logs with `[PUBLISH]` prefix. Replace with real API calls:

### Twitter API v2

1. Apply for developer access at [developer.twitter.com](https://developer.twitter.com)
2. Create a project and app, get Bearer Token + OAuth 2.0 credentials
3. Install: `npm install twitter-api-v2`

```typescript
import { TwitterApi } from 'twitter-api-v2';
const client = new TwitterApi(process.env.TWITTER_BEARER_TOKEN!);
const rwClient = client.readWrite;
await rwClient.v2.tweet(content);
```

Add to `.env.local`:
```
TWITTER_API_KEY=...
TWITTER_API_SECRET=...
TWITTER_ACCESS_TOKEN=...
TWITTER_ACCESS_SECRET=...
```

### Instagram Graph API

1. Create a Meta Developer App at [developers.facebook.com](https://developers.facebook.com)
2. Connect an Instagram Business/Creator account
3. Get a long-lived Page Access Token

```typescript
// Step 1: Create media container
const mediaRes = await fetch(
  `https://graph.facebook.com/v19.0/${IG_USER_ID}/media`,
  {
    method: 'POST',
    body: JSON.stringify({
      caption: content,
      image_url: imageUrl,  // Required for Instagram
      access_token: process.env.IG_ACCESS_TOKEN,
    }),
  }
);
const { id: creationId } = await mediaRes.json();

// Step 2: Publish
await fetch(`https://graph.facebook.com/v19.0/${IG_USER_ID}/media_publish`, {
  method: 'POST',
  body: JSON.stringify({ creation_id: creationId, access_token: process.env.IG_ACCESS_TOKEN }),
});
```

### LinkedIn API

1. Create app at [linkedin.com/developers](https://www.linkedin.com/developers)
2. Request `w_member_social` permission
3. Get OAuth 2.0 access token

```typescript
await fetch('https://api.linkedin.com/v2/ugcPosts', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    author: `urn:li:person:${process.env.LINKEDIN_PERSON_ID}`,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: content },
        shareMediaCategory: 'NONE',
      },
    },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
  }),
});
```

### Facebook Pages API

1. Create Meta Developer App
2. Get Page Access Token for your Facebook Page

```typescript
await fetch(`https://graph.facebook.com/v19.0/${FB_PAGE_ID}/feed`, {
  method: 'POST',
  body: JSON.stringify({
    message: content,
    access_token: process.env.FB_PAGE_TOKEN,
  }),
});
```

---

## Vercel Deployment & Cron

```bash
npm run build
vercel deploy
```

The `vercel.json` configures a cron job that runs every minute:
```json
{"crons": [{"path": "/api/cron", "schedule": "* * * * *"}]}
```

**Important:** Vercel cron is only available on paid plans (Pro+). For free tier, set up an external cron using [cron-job.org](https://cron-job.org) to call `GET https://yoursite.vercel.app/api/cron`.

---

## File Structure

```
src/
├── app/
│   ├── page.tsx                    # Dashboard
│   ├── create/page.tsx             # Create post page
│   └── api/
│       ├── generate-caption/       # AI caption generation
│       ├── schedule/               # CRUD for scheduled posts
│       └── cron/                   # Publishing cron job
└── lib/
    ├── types.ts                    # TypeScript types
    └── db.ts                       # JSON file database
```

---

## Extending the Database

The demo uses a JSON file (`posts.json`). For production, upgrade to a real database:

### PostgreSQL with Prisma
```bash
npm install prisma @prisma/client
npx prisma init
```

### SQLite with Drizzle
```bash
npm install drizzle-orm better-sqlite3
npm install -D drizzle-kit
```

Replace the functions in `src/lib/db.ts` with your ORM calls — the API routes don't need to change.
