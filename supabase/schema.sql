-- Do It For Me — database schema
-- Run this in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  raw_voice_text text not null,
  -- Editable notes. Starts out identical to raw_voice_text but can be
  -- rewritten by the user without losing the original transcription.
  notes text not null default '',
  parsed_actions jsonb not null default '[]'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_id_created_at_idx
  on public.tasks (user_id, created_at desc);

alter table public.tasks enable row level security;

-- NOTE: This demo app does not yet have real authentication wired up,
-- so every task is attributed to a single fixed DEMO_USER_ID and these
-- policies allow full anonymous CRUD on that user's rows. Once you add
-- real auth, tighten these to `using (auth.uid() = user_id)`.
drop policy if exists "Demo: anyone can read tasks" on public.tasks;
create policy "Demo: anyone can read tasks"
  on public.tasks for select
  using (true);

drop policy if exists "Demo: anyone can insert tasks" on public.tasks;
create policy "Demo: anyone can insert tasks"
  on public.tasks for insert
  with check (true);

drop policy if exists "Demo: anyone can update tasks" on public.tasks;
create policy "Demo: anyone can update tasks"
  on public.tasks for update
  using (true);

drop policy if exists "Demo: anyone can delete tasks" on public.tasks;
create policy "Demo: anyone can delete tasks"
  on public.tasks for delete
  using (true);

-- ---------------------------------------------------------------------------
-- Demo user so the app works out of the box before real auth exists.
-- ---------------------------------------------------------------------------
insert into public.profiles (id, display_name)
values ('00000000-0000-0000-0000-000000000001', 'Demo User')
on conflict (id) do nothing;
