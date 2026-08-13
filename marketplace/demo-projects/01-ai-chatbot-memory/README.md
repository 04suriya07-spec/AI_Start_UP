# AI Chatbot with Memory

A full-stack AI chatbot built with Next.js 15, OpenAI, and Supabase that persists conversation history across sessions.

## Features
- Streaming AI responses (real-time typing effect)
- Persistent memory — conversations saved to Supabase
- Session sidebar — switch between past conversations
- Model selector — GPT-4o Mini or GPT-4o
- Dark mode UI built with Tailwind CSS

## Setup

1. Clone and install:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your keys:
   - Get OpenAI key: https://platform.openai.com/api-keys
   - Create free Supabase project: https://supabase.com

3. Run the database schema:
   - Go to Supabase Dashboard > SQL Editor
   - Paste and run the contents of `supabase/schema.sql`

4. Start dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Deploy to Vercel
```bash
npx vercel --prod
```
Add your env vars in the Vercel dashboard under Settings > Environment Variables.

## Customization
- Change the system prompt in `src/app/api/chat/route.ts`
- Add more models in the model selector in `src/app/page.tsx`
- Update session title logic (auto-generate from first message)
- Add user authentication with Supabase Auth

## File Structure
```
src/
  app/
    api/
      chat/route.ts          # Streaming chat endpoint
      sessions/
        route.ts             # List + create sessions
        [sessionId]/
          messages/route.ts  # Load messages for session
    page.tsx                 # Main chat UI
    layout.tsx
  lib/
    supabase.ts              # Supabase client
    types.ts                 # TypeScript types
supabase/
  schema.sql                 # Database tables
```

## Tech Stack
- Next.js 15 (App Router)
- OpenAI API (streaming)
- Supabase (PostgreSQL)
- Tailwind CSS
- TypeScript
