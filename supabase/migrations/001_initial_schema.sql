-- ============================================================
-- AI Marketplace — Initial Schema
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for full-text search

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  bio text,
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'both')),
  stripe_account_id text unique,
  stripe_onboarding_complete boolean not null default false,
  total_sales integer not null default 0,
  total_revenue integer not null default 0, -- stored in paise/cents
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- CATEGORIES
-- ============================================================
create table public.categories (
  id text primary key,
  label text not null,
  description text,
  icon text,
  sort_order integer not null default 0
);

insert into public.categories (id, label, description, icon, sort_order) values
  ('chatbot', 'AI Chatbots', 'Conversational AI tools and bots', 'MessageSquare', 1),
  ('automation', 'Automation', 'Workflow and task automation', 'Zap', 2),
  ('saas_template', 'SaaS Templates', 'Full SaaS starter kits', 'Layout', 3),
  ('prompt_pack', 'Prompt Packs', 'Curated prompt collections', 'Sparkles', 4),
  ('workflow', 'Workflows', 'n8n, Make, Zapier templates', 'GitBranch', 5),
  ('trading_tool', 'Trading Tools', 'Algo trading and analysis', 'TrendingUp', 6),
  ('data_tool', 'Data Tools', 'Scrapers, analyzers, pipelines', 'Database', 7),
  ('other', 'Other', 'Everything else', 'Package', 8);

-- ============================================================
-- PRODUCTS (core marketplace listings)
-- ============================================================
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text not null unique,
  short_description text not null,
  full_description text not null default '',
  category text not null references public.categories(id),
  tags text[] not null default '{}',
  price integer not null, -- in paise (INR×100) or cents
  discount_price integer,
  tech_stack text[] not null default '{}',
  difficulty_level text not null default 'beginner'
    check (difficulty_level in ('beginner', 'intermediate', 'advanced')),
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'approved', 'rejected')),
  thumbnail_url text,
  preview_images text[] not null default '{}',
  demo_url text,
  demo_video_url text,
  file_path text,        -- path in Supabase Storage
  file_size_bytes bigint,
  download_count integer not null default 0,
  view_count integer not null default 0,
  average_rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  featured boolean not null default false,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_seller_idx on public.products(seller_id);
create index products_category_idx on public.products(category);
create index products_status_idx on public.products(status);
create index products_slug_idx on public.products(slug);
create index products_featured_idx on public.products(featured) where featured = true;
create index products_search_idx on public.products
  using gin(to_tsvector('english', title || ' ' || short_description));

alter table public.products enable row level security;

create policy "Approved products viewable by everyone"
  on public.products for select
  using (status = 'approved' or seller_id = auth.uid());

create policy "Sellers can insert own products"
  on public.products for insert
  with check (seller_id = auth.uid());

create policy "Sellers can update own products"
  on public.products for update
  using (seller_id = auth.uid());

-- ============================================================
-- BUNDLES
-- ============================================================
create table public.bundles (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null,
  price integer not null,
  original_price integer not null,
  thumbnail_url text,
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table public.bundle_products (
  bundle_id uuid references public.bundles(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  primary key (bundle_id, product_id)
);

alter table public.bundles enable row level security;

create policy "Approved bundles viewable by everyone"
  on public.bundles for select
  using (status = 'approved' or seller_id = auth.uid());

create policy "Sellers can manage own bundles"
  on public.bundles for all
  using (seller_id = auth.uid());

-- ============================================================
-- PURCHASES (transaction records)
-- ============================================================
create table public.purchases (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references public.profiles(id),
  product_id uuid references public.products(id),
  bundle_id uuid references public.bundles(id),
  amount_paid integer not null,
  platform_fee integer not null,
  seller_amount integer not null,
  stripe_payment_intent_id text not null unique,
  stripe_transfer_id text,
  download_token text not null unique default uuid_generate_v4()::text,
  download_expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  constraint must_have_product_or_bundle
    check (product_id is not null or bundle_id is not null)
);

create index purchases_buyer_idx on public.purchases(buyer_id);
create index purchases_product_idx on public.purchases(product_id);
create index purchases_token_idx on public.purchases(download_token);

alter table public.purchases enable row level security;

create policy "Buyers can view own purchases"
  on public.purchases for select
  using (buyer_id = auth.uid());

create policy "Service role can insert purchases"
  on public.purchases for insert
  with check (true); -- controlled via service role in API

-- ============================================================
-- REVIEWS
-- ============================================================
create table public.reviews (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id),
  rating integer not null check (rating >= 1 and rating <= 5),
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  unique(product_id, reviewer_id) -- one review per purchase
);

create index reviews_product_idx on public.reviews(product_id);

alter table public.reviews enable row level security;

create policy "Reviews viewable by everyone"
  on public.reviews for select using (true);

create policy "Buyers can insert reviews for purchased products"
  on public.reviews for insert
  with check (
    reviewer_id = auth.uid() and
    exists (
      select 1 from public.purchases
      where buyer_id = auth.uid()
        and product_id = reviews.product_id
    )
  );

-- Update product rating on review insert/delete
create or replace function public.update_product_rating()
returns trigger language plpgsql security definer
as $$
declare
  v_avg numeric;
  v_count integer;
begin
  select avg(rating), count(*) into v_avg, v_count
  from public.reviews
  where product_id = coalesce(new.product_id, old.product_id);

  update public.products
  set average_rating = coalesce(v_avg, 0),
      review_count = v_count
  where id = coalesce(new.product_id, old.product_id);

  return new;
end;
$$;

create trigger on_review_change
  after insert or update or delete on public.reviews
  for each row execute procedure public.update_product_rating();

-- ============================================================
-- ADMIN REVIEW QUEUE (Trust & Quality System)
-- ============================================================
create table public.review_queue (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade unique,
  reviewed_by uuid references public.profiles(id),
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.review_queue enable row level security;
-- Only service role accesses this table (admin operations)

-- Auto-add to review queue when product submitted
create or replace function public.handle_product_submission()
returns trigger language plpgsql security definer
as $$
begin
  if new.status = 'pending_review' and (old.status is null or old.status != 'pending_review') then
    insert into public.review_queue (product_id)
    values (new.id)
    on conflict (product_id) do update set status = 'pending', notes = null;
  end if;
  return new;
end;
$$;

create trigger on_product_submitted
  after insert or update on public.products
  for each row execute procedure public.handle_product_submission();

-- ============================================================
-- STORAGE BUCKETS (run separately in Supabase dashboard)
-- ============================================================
-- bucket: product-files (private) — ZIPs, source code
-- bucket: product-media (public) — thumbnails, screenshots, videos

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Increment view count
create or replace function public.increment_view_count(product_slug text)
returns void language plpgsql security definer
as $$
begin
  update public.products
  set view_count = view_count + 1
  where slug = product_slug and status = 'approved';
end;
$$;

-- Check if user purchased a product
create or replace function public.has_purchased(p_buyer_id uuid, p_product_id uuid)
returns boolean language sql security definer
as $$
  select exists (
    select 1 from public.purchases
    where buyer_id = p_buyer_id
      and (product_id = p_product_id
        or bundle_id in (
          select bundle_id from public.bundle_products
          where product_id = p_product_id
        ))
  );
$$;

-- updated_at trigger for products
create or replace function public.handle_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on public.products
  for each row execute procedure public.handle_updated_at();
