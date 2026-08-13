-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'buyer' check (role in ('buyer', 'creator', 'admin')),
  bio text,
  website text,
  twitter text,
  stripe_account_id text,
  stripe_onboarding_complete boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Projects table
create table public.projects (
  id uuid default uuid_generate_v4() primary key,
  creator_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  slug text unique not null,
  description text not null,
  short_description text not null,
  category text not null check (category in (
    'saas-template','automation','trading-tool','content-tool',
    'prompt-pack','clone-business','chatbot','workflow','other'
  )),
  price integer not null default 0, -- in smallest currency unit
  tech_stack text[] default '{}',
  difficulty text not null default 'beginner' check (difficulty in ('beginner','intermediate','advanced')),
  status text not null default 'draft' check (status in ('draft','pending','published','rejected')),
  featured boolean default false,
  thumbnail_url text,
  demo_video_url text,
  screenshots text[] default '{}',
  tags text[] default '{}',
  stripe_product_id text,
  stripe_price_id text,
  sales_count integer default 0,
  views integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.projects enable row level security;

create policy "Published projects are viewable by everyone"
  on public.projects for select
  using (status = 'published' or creator_id = auth.uid());

create policy "Creators can insert their own projects"
  on public.projects for insert
  with check (creator_id = auth.uid());

create policy "Creators can update their own projects"
  on public.projects for update
  using (creator_id = auth.uid());

-- Purchases table
create table public.purchases (
  id uuid default uuid_generate_v4() primary key,
  buyer_id uuid references public.profiles(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  amount integer not null,
  platform_fee integer not null,
  creator_amount integer not null,
  stripe_payment_intent_id text unique not null,
  stripe_transfer_id text,
  status text not null default 'pending' check (status in ('pending','completed','refunded')),
  created_at timestamptz default now(),
  unique(buyer_id, project_id)
);

alter table public.purchases enable row level security;

create policy "Users can view their own purchases"
  on public.purchases for select
  using (buyer_id = auth.uid());

create policy "Creators can view purchases of their projects"
  on public.purchases for select
  using (
    exists (
      select 1 from public.projects
      where id = project_id and creator_id = auth.uid()
    )
  );

-- Reviews table
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  reviewer_id uuid references public.profiles(id) on delete cascade not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now(),
  unique(project_id, reviewer_id)
);

alter table public.reviews enable row level security;

create policy "Reviews are viewable by everyone"
  on public.reviews for select using (true);

create policy "Buyers can review purchased projects"
  on public.reviews for insert
  with check (
    reviewer_id = auth.uid() and
    exists (
      select 1 from public.purchases
      where buyer_id = auth.uid() and project_id = reviews.project_id and status = 'completed'
    )
  );

-- Project files (downloadable assets, only accessible after purchase)
create table public.project_files (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  file_name text not null,
  file_url text not null,
  file_size integer not null default 0,
  created_at timestamptz default now()
);

alter table public.project_files enable row level security;

create policy "Buyers can access files for purchased projects"
  on public.project_files for select
  using (
    exists (
      select 1 from public.projects where id = project_id and creator_id = auth.uid()
    ) or
    exists (
      select 1 from public.purchases
      where buyer_id = auth.uid() and project_id = project_files.project_id and status = 'completed'
    )
  );

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: update updated_at on projects
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_project_updated
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

-- Indexes for performance
create index projects_category_idx on public.projects(category);
create index projects_status_idx on public.projects(status);
create index projects_creator_idx on public.projects(creator_id);
create index projects_featured_idx on public.projects(featured);
create index purchases_buyer_idx on public.purchases(buyer_id);
create index purchases_project_idx on public.purchases(project_id);
