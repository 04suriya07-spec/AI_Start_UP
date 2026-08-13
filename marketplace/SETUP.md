# VibeMarket — Setup Guide

## 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`
3. Run the SQL migrations in **SQL Editor**:
   - Paste contents of `supabase/migrations/001_initial.sql`
   - Paste contents of `supabase/migrations/002_functions.sql`
4. In **Authentication → Providers**, enable Google OAuth
5. In **Storage**, create a bucket called `project-files` (private)

## 2. Stripe

1. Create an account at [stripe.com](https://stripe.com)
2. Go to **Developers → API keys** and copy:
   - Publishable key → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Secret key → `STRIPE_SECRET_KEY`
3. Enable **Stripe Connect** (Express accounts) in your dashboard
4. For webhooks, run `stripe listen --forward-to localhost:3000/api/stripe/webhook`
   then copy the signing secret → `STRIPE_WEBHOOK_SECRET`

## 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in all values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 4. Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 5. Deploy (Vercel)

```bash
npx vercel
```

Set all env vars in Vercel dashboard. Update `NEXT_PUBLIC_APP_URL` to your production URL.

---

## Platform Flow

### Creator flow
1. Sign up → Go to `/sell` or `/dashboard/creator`
2. Connect Stripe (`/dashboard/creator/connect`)
3. Upload project (`/dashboard/creator/upload`)
4. Wait for review → Published!
5. Earn 80% on every sale (auto-payout via Stripe)

### Buyer flow
1. Browse projects → `/projects`
2. Click buy → Stripe Checkout
3. Download files → `/dashboard/buyer`

### Admin flow
- Log into Supabase and set `role = 'admin'` in `profiles` table for admin users
- Review pending projects: update `status` from `pending` to `published`
