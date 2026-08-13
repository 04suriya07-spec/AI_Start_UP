# AI Blog Generator

Generate fully structured, SEO-optimized blog posts in ~30 seconds using Anthropic's Claude claude-opus-4-5. Built with Next.js 15, streaming output, and a live markdown preview.

## Features
- Real-time streaming output (watch it write)
- SEO meta description auto-generated
- 5 tone options: professional, casual, authoritative, conversational, educational
- Word count selector: 500 / 1,000 / 1,500 / 2,000 words
- Live word count display
- Copy to clipboard
- Download as Markdown (.md)
- Landing page + generator page

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

3. Add your Anthropic API key:
   - Get one at: https://console.anthropic.com/
   - Edit `.env.local`: `ANTHROPIC_API_KEY=sk-ant-...`

4. Run the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Deploy

```bash
npx vercel --prod
```
Set `ANTHROPIC_API_KEY` in Vercel dashboard > Settings > Environment Variables.

## File Structure

```
src/
  app/
    api/generate/route.ts   # Streaming Anthropic API endpoint
    page.tsx                # Landing page
    generate/page.tsx       # Blog generator form + preview
    layout.tsx
    globals.css
```

## Customization

**Change the AI model** — edit `src/app/api/generate/route.ts`:
```ts
model: "claude-3-5-haiku-20241022"  // Faster, cheaper
model: "claude-opus-4-5"         // Best quality (default)
```

**Customize the output structure** — edit the `systemPrompt` in the route file to change headings, add/remove sections, change formatting.

**Add more tone options** — update the `z.enum(...)` in `generate/page.tsx` and update the schema.

**Integrate with a CMS** — after generation, add a "Publish to WordPress" button that calls the WordPress REST API with the markdown content.

## Cost Estimate (Anthropic)
- ~1,000 word post: ~$0.015 (claude-opus-4-5)
- ~1,000 word post: ~$0.001 (claude-3-5-haiku)

## Tech Stack
- Next.js 15 (App Router)
- Anthropic SDK (streaming)
- React Hook Form + Zod
- react-markdown
- Tailwind CSS
- TypeScript
