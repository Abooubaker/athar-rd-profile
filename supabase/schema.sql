-- ATHAR R&D submissions table.
-- Run this once in Supabase -> SQL Editor.

create table if not exists public.submissions (
  id text primary key,
  created_at timestamptz not null default now(),
  submitted_at date,
  name text,
  phone text,
  major text,
  year text,
  primary_direction text,
  secondary_direction text,
  basis int,
  commitment int,
  hours_per_week int,
  competitions int,
  learn_complementary int,
  single_direction int,
  interest_summary text,
  skills text,
  experience_types text,
  experience text,
  admin_status int not null default 0,
  admin_notes jsonb not null default '[]'::jsonb,
  admin_assign text not null default '',
  data jsonb not null
);

create index if not exists submissions_created_at_idx
  on public.submissions (created_at desc);

create index if not exists submissions_phone_idx
  on public.submissions (phone);

-- Access is controlled with table grants instead of RLS:
-- - public can only INSERT
-- - authenticated admins can SELECT + UPDATE
alter table public.submissions disable row level security;

drop policy if exists "public can submit" on public.submissions;
drop policy if exists "admins can read" on public.submissions;
drop policy if exists "admins can update" on public.submissions;

revoke all on public.submissions from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant insert on public.submissions to public;
grant select, update on public.submissions to authenticated;
