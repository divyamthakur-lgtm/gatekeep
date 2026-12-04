-- Run this once in your Supabase Dashboard -> SQL Editor
-- Creates the per-user cloud progress table with strict Row Level Security (RLS)

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stats jsonb not null default '{}'::jsonb,
  daily_date text,
  daily_state jsonb,
  updated_at timestamptz not null default now()
);

alter table public.player_progress enable row level security;

create policy "Users can read own progress"
  on public.player_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own progress"
  on public.player_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on public.player_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
