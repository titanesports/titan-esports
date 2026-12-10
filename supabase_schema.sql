-- Run this entire script in Supabase Dashboard > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin'))
);
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  mode text not null check (mode in ('Solo','Squad')),
  entry_type text not null check (entry_type in ('Free','Paid')),
  entry_fee integer not null default 0 check (entry_fee >= 0),
  max_slots integer not null default 48 check (max_slots > 0),
  match_at timestamptz not null,
  description text default '',
  created_at timestamptz not null default now()
);
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  team_name text not null,
  captain_name text not null,
  contact text not null,
  captain_uid text not null,
  player2 text default '',
  player3 text default '',
  player4 text default '',
  created_at timestamptz not null default now()
);
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  player_team text not null,
  tournament_name text not null,
  points integer not null default 0 check (points >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.registrations enable row level security;
alter table public.results enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "public read tournaments" on public.tournaments;
create policy "public read tournaments" on public.tournaments for select to anon, authenticated using (true);
drop policy if exists "admins manage tournaments" on public.tournaments;
create policy "admins manage tournaments" on public.tournaments for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public submit registrations" on public.registrations;
create policy "public submit registrations" on public.registrations for insert to anon, authenticated with check (
  char_length(team_name) between 1 and 60 and char_length(captain_name) between 1 and 60
  and char_length(contact) between 5 and 20 and char_length(captain_uid) between 1 and 30
);
drop policy if exists "admins read registrations" on public.registrations;
create policy "admins read registrations" on public.registrations for select to authenticated using (public.is_admin());
drop policy if exists "admins delete registrations" on public.registrations;
create policy "admins delete registrations" on public.registrations for delete to authenticated using (public.is_admin());

drop policy if exists "public read results" on public.results;
create policy "public read results" on public.results for select to anon, authenticated using (true);
drop policy if exists "admins manage results" on public.results;
create policy "admins manage results" on public.results for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- IMPORTANT: after creating your admin user in Authentication > Users,
-- replace the UUID below with that user's UUID and run:
-- insert into public.profiles (id, role) values ('YOUR-ADMIN-USER-UUID', 'admin')
-- on conflict (id) do update set role = 'admin';
