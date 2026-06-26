-- ============================================================
-- Teacher Daily Record System — Supabase Database Setup
-- Run this entire script in your Supabase SQL Editor:
--   https://supabase.com/dashboard → Your Project → SQL Editor
-- ============================================================

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text,
  email        text,
  employee_id  text,
  department   text,
  phone        text,
  created_at   timestamptz default now()
);

-- 2. RECORDS TABLE
create table if not exists public.records (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  teacher_name         text,
  academic_year        text,
  pu_year              text,
  college_name         text,
  lecturer_name        text,
  record_date          date,
  month                text,
  subject              text,
  hour                 text,
  topic                text,
  chapter_completed    text,
  reason_not_completed text,
  remarks              text,
  signature_url        text,
  created_at           timestamptz default now()
);

-- 3. ROW LEVEL SECURITY — enable it
alter table public.profiles enable row level security;
alter table public.records  enable row level security;

-- 4. PROFILES POLICIES
drop policy if exists "Users can view their own profile"   on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 5. RECORDS POLICIES
drop policy if exists "Users can view their own records"   on public.records;
drop policy if exists "Users can insert their own records" on public.records;
drop policy if exists "Users can update their own records" on public.records;
drop policy if exists "Users can delete their own records" on public.records;

create policy "Users can view their own records"
  on public.records for select
  using (auth.uid() = user_id);

create policy "Users can insert their own records"
  on public.records for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own records"
  on public.records for update
  using (auth.uid() = user_id);

create policy "Users can delete their own records"
  on public.records for delete
  using (auth.uid() = user_id);

-- 6. AUTO-CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 7. STORAGE BUCKET FOR SIGNATURES
insert into storage.buckets (id, name, public)
values ('signatures', 'signatures', true)
on conflict (id) do nothing;

drop policy if exists "Anyone can upload signatures"      on storage.objects;
drop policy if exists "Anyone can view signatures"        on storage.objects;

create policy "Anyone can upload signatures"
  on storage.objects for insert
  with check (bucket_id = 'signatures' and auth.role() = 'authenticated');

create policy "Anyone can view signatures"
  on storage.objects for select
  using (bucket_id = 'signatures');
