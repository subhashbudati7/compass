-- Compass: run this once in your Supabase project (SQL Editor > New query > Run).
-- Every table is locked to the signed-in user with row level security.

create table if not exists public.daily (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day date not null,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, day, kind)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.kv (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  key text not null,
  value jsonb not null default '{}'::jsonb,
  primary key (user_id, key)
);

alter table public.daily enable row level security;
alter table public.items enable row level security;
alter table public.kv enable row level security;

drop policy if exists "own rows" on public.daily;
drop policy if exists "own rows" on public.items;
drop policy if exists "own rows" on public.kv;

create policy "own rows" on public.daily for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.items for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.kv for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists items_user_kind on public.items (user_id, kind);
