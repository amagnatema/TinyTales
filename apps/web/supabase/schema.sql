-- TinyTales MVP schema for Supabase
-- Run this in Supabase SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  title text not null,
  summary text not null,
  theme text not null,
  animal text not null,
  child_name text not null,
  child_age text null,
  purpose text null,
  photos text[] not null default '{}',
  cover_url text null,
  pdf_url text null,
  child_profile text null,
  status_message text null,
  progress int not null default 0,
  error_message text null,
  payment_status text not null default 'unpaid',
  paid_at timestamptz null,
  stripe_session_id text null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  page_index int not null,
  page_text text not null,
  prompt text not null,
  image_url text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_books_created_at on public.books (created_at desc);
create index if not exists idx_pages_book_id on public.pages (book_id);
create index if not exists idx_pages_book_page on public.pages (book_id, page_index);

alter table public.books enable row level security;
alter table public.pages enable row level security;

-- Service role key bypasses RLS.
-- If you need client-side read/write later, add explicit policies.
