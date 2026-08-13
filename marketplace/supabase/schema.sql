-- ============================================================
-- VIBRIX — Complete Database Schema
-- Run this entire file in:
-- Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";


-- ============================================================
-- TABLES
-- ============================================================

-- 1. Profiles (extends auth.users — auto-created on signup)
create table if not exists public.profiles (
  id                        uuid references auth.users on delete cascade primary key,
  email                     text not null,
  full_name                 text,
  avatar_url                text,
  role                      text not null default 'buyer'
                              check (role in ('buyer', 'creator', 'admin')),
  bio                       text,
  website                   text,
  twitter                   text,
  stripe_account_id         text,
  stripe_onboarding_complete boolean not null default false,
  razorpay_account_id       text,
  created_at                timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id                  uuid default uuid_generate_v4() primary key,
  creator_id          uuid references public.profiles(id) on delete cascade not null,
  title               text not null,
  slug                text unique not null,
  description         text not null default '',
  short_description   text not null default '',
  category            text not null
                        check (category in (
                          'saas-template','automation','trading-tool','content-tool',
                          'prompt-pack','clone-business','chatbot','workflow','other'
                        )),
  price               integer not null default 0,  -- stored in paise
  tech_stack          text[]   not null default '{}',
  difficulty          text not null default 'beginner'
                        check (difficulty in ('beginner','intermediate','advanced')),
  status              text not null default 'draft'
                        check (status in ('draft','pending','published','rejected')),
  featured            boolean not null default false,
  thumbnail_url       text,
  demo_video_url      text,
  screenshots         text[]   not null default '{}',
  tags                text[]   not null default '{}',
  stripe_product_id   text,
  stripe_price_id     text,
  sales_count         integer  not null default 0,
  views               integer  not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- 3. Purchases
create table if not exists public.purchases (
  id                        uuid default uuid_generate_v4() primary key,
  buyer_id                  uuid references public.profiles(id) not null,
  project_id                uuid references public.projects(id) not null,
  amount                    integer not null,
  platform_fee              integer not null default 0,
  creator_amount            integer not null default 0,
  razorpay_order_id         text,
  razorpay_payment_id       text,
  stripe_payment_intent_id  text,
  stripe_transfer_id        text,
  status                    text not null default 'pending'
                              check (status in ('pending','completed','refunded')),
  created_at                timestamptz not null default now(),
  unique (buyer_id, project_id)
);

-- 4. Reviews
create table if not exists public.reviews (
  id           uuid default uuid_generate_v4() primary key,
  project_id   uuid references public.projects(id) on delete cascade not null,
  reviewer_id  uuid references public.profiles(id) not null,
  rating       integer not null check (rating between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now(),
  unique (project_id, reviewer_id)
);

-- 5. Project files
create table if not exists public.project_files (
  id          uuid default uuid_generate_v4() primary key,
  project_id  uuid references public.projects(id) on delete cascade not null,
  file_name   text not null,
  file_url    text not null,
  file_size   integer not null default 0,
  created_at  timestamptz not null default now()
);


-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-create profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Increment project sales count (called by payment webhook)
create or replace function public.increment_sales_count(project_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.projects
  set sales_count = sales_count + 1
  where id = project_id;
end;
$$;

-- Auto-update updated_at on project changes
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ============================================================
-- TRIGGERS
-- ============================================================

-- Create profile automatically on new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Auto-update projects.updated_at
drop trigger if exists on_project_updated on public.projects;
create trigger on_project_updated
  before update on public.projects
  for each row execute function public.set_updated_at();


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

alter table public.profiles      enable row level security;
alter table public.projects      enable row level security;
alter table public.purchases     enable row level security;
alter table public.reviews       enable row level security;
alter table public.project_files enable row level security;


-- ── Profiles policies ──
create policy "Anyone can view profiles"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);


-- ── Projects policies ──
create policy "Anyone can view published projects"
  on public.projects for select
  using (status = 'published' or creator_id = auth.uid());

create policy "Creators can insert their own projects"
  on public.projects for insert
  with check (auth.uid() = creator_id);

create policy "Creators can update their own projects"
  on public.projects for update
  using (auth.uid() = creator_id);

create policy "Creators can delete their own projects"
  on public.projects for delete
  using (auth.uid() = creator_id);


-- ── Purchases policies ──
create policy "Users can view their own purchases"
  on public.purchases for select
  using (auth.uid() = buyer_id);

create policy "Authenticated users can insert purchases"
  on public.purchases for insert
  with check (auth.uid() = buyer_id);


-- ── Reviews policies ──
create policy "Anyone can view reviews"
  on public.reviews for select using (true);

create policy "Buyers can create reviews for purchased projects"
  on public.reviews for insert
  with check (
    auth.uid() = reviewer_id
    and exists (
      select 1 from public.purchases
      where buyer_id = auth.uid()
      and project_id = reviews.project_id
      and status = 'completed'
    )
  );


-- ── Project files policies ──
create policy "Buyers can access files for purchased projects"
  on public.project_files for select
  using (
    exists (
      select 1 from public.purchases
      where buyer_id = auth.uid()
      and project_id = project_files.project_id
      and status = 'completed'
    )
    or exists (
      select 1 from public.projects
      where id = project_files.project_id
      and creator_id = auth.uid()
    )
  );

create policy "Creators can manage their project files"
  on public.project_files for insert
  with check (
    exists (
      select 1 from public.projects
      where id = project_files.project_id
      and creator_id = auth.uid()
    )
  );


-- ============================================================
-- STORAGE BUCKET (run separately if needed)
-- ============================================================
-- insert into storage.buckets (id, name, public)
-- values ('project-files', 'project-files', false)
-- on conflict do nothing;
