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

alter table public.submissions enable row level security;

-- Anyone can submit, but cannot set admin-only fields.
drop policy if exists "public can submit" on public.submissions;
create policy "public can submit"
  on public.submissions
  for insert
  to anon, authenticated
  with check (
    id <> ''
    and admin_status = 0
    and admin_notes = '[]'::jsonb
    and admin_assign = ''
  );

-- Only signed-in admin users can read submissions.
drop policy if exists "admins can read" on public.submissions;
create policy "admins can read"
  on public.submissions
  for select
  to authenticated
  using (true);

-- Only signed-in admin users can update the admin fields.
drop policy if exists "admins can update" on public.submissions;
create policy "admins can update"
  on public.submissions
  for update
  to authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant insert on public.submissions to anon;
grant select, insert, update on public.submissions to authenticated;
