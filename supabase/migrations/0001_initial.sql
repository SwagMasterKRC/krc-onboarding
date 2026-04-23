-- KRC Onboarding — Initial schema
-- Run this in Supabase SQL Editor after creating the project.

-- ============================================================
-- PROFILES (extends Supabase's built-in auth.users)
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text,                       -- e.g. "Intern", "Controls Engineer"
  is_admin boolean not null default false,
  start_date date,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'New Hire')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- MODULES — the top-level training units
-- ============================================================
create table public.modules (
  id text primary key,             -- e.g. 'm1', 'safety-basics'
  title text not null,
  category text not null,          -- 'Orientation', 'Safety', 'Technical', 'Process'
  duration_label text,             -- human-readable like "45 min"
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- MODULE ITEMS — videos, decks, PDFs, quizzes within a module
-- ============================================================
create table public.module_items (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  item_type text not null check (item_type in ('video', 'deck', 'pdf', 'quiz')),
  title text not null,
  duration_label text,
  content_ref text,                -- YouTube ID, storage path, or quiz ID
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index module_items_module_idx on public.module_items(module_id, sort_order);

-- ============================================================
-- USER PROGRESS — one row per (user, item) completion
-- ============================================================
create table public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.module_items(id) on delete cascade,
  completed_at timestamptz not null default now(),
  quiz_score int,                  -- percentage, nullable for non-quizzes
  primary key (user_id, item_id)
);

create index user_progress_user_idx on public.user_progress(user_id);

-- ============================================================
-- ROW-LEVEL SECURITY
-- This is critical — without it, anyone could read/write anything.
-- ============================================================
alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.module_items enable row level security;
alter table public.user_progress enable row level security;

-- Profiles: users can read their own; admins can read all
create policy "users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "admins read all profiles"
  on public.profiles for select
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

create policy "users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Modules & items: everyone authenticated can read
create policy "authed read modules"
  on public.modules for select
  to authenticated
  using (is_published = true);

create policy "authed read items"
  on public.module_items for select
  to authenticated
  using (true);

-- Progress: users see their own; admins see all
create policy "users read own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "admins read all progress"
  on public.user_progress for select
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

create policy "users insert own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "users delete own progress"
  on public.user_progress for delete
  using (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET for PPTX/PDF files
-- Run this separately in Supabase dashboard → Storage:
--   1. Create bucket named "training-content"
--   2. Set to Private (not public)
--   3. Add RLS policy: authenticated users can SELECT
-- ============================================================
