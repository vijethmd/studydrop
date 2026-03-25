create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#4C9B8B',
  icon text,
  archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid not null references public.folders(id) on delete cascade,
  type text not null check (type in ('text', 'reminder', 'link', 'image', 'checklist')),
  content text not null default '',
  attachment jsonb,
  reminder_title text,
  reminder_datetime timestamptz,
  reminder_priority text check (reminder_priority in ('low', 'medium', 'high')),
  reminder_status text check (reminder_status in ('pending', 'completed')),
  checklist_items jsonb,
  tags text[] not null default '{}',
  is_pinned boolean not null default false,
  is_favorite boolean not null default false,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists folders_user_id_idx on public.folders(user_id);
create index if not exists notes_user_id_idx on public.notes(user_id);
create index if not exists notes_folder_id_idx on public.notes(folder_id);
create index if not exists notes_type_idx on public.notes(type);
create index if not exists notes_created_at_idx on public.notes(created_at desc);
create index if not exists notes_tags_idx on public.notes using gin(tags);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row
execute function public.handle_updated_at();

drop trigger if exists folders_updated_at on public.folders;
create trigger folders_updated_at
before update on public.folders
for each row
execute function public.handle_updated_at();

drop trigger if exists notes_updated_at on public.notes;
create trigger notes_updated_at
before update on public.notes
for each row
execute function public.handle_updated_at();

alter table public.profiles enable row level security;
alter table public.folders enable row level security;
alter table public.notes enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "folders_manage_own" on public.folders;
create policy "folders_manage_own"
on public.folders for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "notes_manage_own" on public.notes;
create policy "notes_manage_own"
on public.notes for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('note-attachments', 'note-attachments', true)
on conflict (id) do nothing;

drop policy if exists "attachments_public_read" on storage.objects;
create policy "attachments_public_read"
on storage.objects for select
using (bucket_id = 'note-attachments');

drop policy if exists "attachments_insert_own" on storage.objects;
create policy "attachments_insert_own"
on storage.objects for insert
with check (
  bucket_id = 'note-attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "attachments_update_own" on storage.objects;
create policy "attachments_update_own"
on storage.objects for update
using (
  bucket_id = 'note-attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "attachments_delete_own" on storage.objects;
create policy "attachments_delete_own"
on storage.objects for delete
using (
  bucket_id = 'note-attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);
