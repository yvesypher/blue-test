-- BLUE test leaderboard: run this once in Supabase (SQL Editor > New query > Run).
-- Stores one row per browser: a random id and the latest type code. No names, answers or personal details.

create table if not exists public.results (
  client_id  uuid primary key,
  type_code  text not null check (type_code ~ '^([TA][BF][DM][IJ][CU]|H0|R3)$'),
  updated_at timestamptz not null default now()
);

-- Lock the table: with RLS on and no policies, visitors cannot read or change rows directly.
alter table public.results enable row level security;

-- Visitors can only do two things, through these functions.

-- 1. Save (or replace) their own latest result.
create or replace function public.submit_result(cid uuid, code text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.results (client_id, type_code)
  values (cid, code)
  on conflict (client_id)
  do update set type_code = excluded.type_code, updated_at = now();
$$;

-- 2. Read the counts per type (never individual rows).
create or replace function public.get_counts()
returns table (type_code text, n integer)
language sql
security definer
stable
set search_path = public
as $$
  select r.type_code, count(*)::int as n
  from public.results r
  group by r.type_code;
$$;

revoke all on function public.submit_result(uuid, text) from public;
revoke all on function public.get_counts() from public;
grant execute on function public.submit_result(uuid, text) to anon, authenticated;
grant execute on function public.get_counts() to anon, authenticated;

-- Handy later:
--   See the counts:            select * from public.get_counts() order by n desc;
--   Reset before launch day:   truncate public.results;
