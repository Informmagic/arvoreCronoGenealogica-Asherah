-- Migration 004: Private Supabase Storage bucket (tree-media), storage.objects RLS,
-- and public.media_items metadata table with composite ownership FK and strict RLS
-- Target: Supabase PostgreSQL 17 (Asherah-DB, sa-east-1)
-- Contract: docs/contracts/supabase_tree_repository.yaml v2.1.0 (US-016)

-- ============================================================
-- 1. Private Storage Bucket: tree-media (NFR14 / BR20)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tree-media',
  'tree-media',
  false,
  524288,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ============================================================
-- 2. Strict Per-User RLS Policies on storage.objects for tree-media
-- Path convention: ${auth.uid()}/${tree_id}/${media_id}.${ext}
-- ============================================================
drop policy if exists "tree_media_select_own" on storage.objects;
create policy "tree_media_select_own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'tree-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "tree_media_insert_own" on storage.objects;
create policy "tree_media_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'tree-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "tree_media_update_own" on storage.objects;
create policy "tree_media_update_own"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'tree-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'tree-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "tree_media_delete_own" on storage.objects;
create policy "tree_media_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'tree-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ============================================================
-- 3. Metadata Table: public.media_items
-- ============================================================
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  person_id uuid null references public.people(id) on delete cascade,
  marriage_id uuid null references public.marriages(id) on delete cascade,
  kind text not null check (kind in ('avatar', 'gallery')),
  storage_path text not null unique check (length(btrim(storage_path)) > 0 and length(storage_path) <= 500),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 524288),
  caption text null check (caption is null or length(caption) <= 300),
  taken_date date null,
  taken_precision text not null default 'exact' check (taken_precision in ('exact', 'year_only', 'approx', 'before', 'after')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_items_tree_owner_fkey
    foreign key (tree_id, user_id)
    references public.trees (id, user_id)
    on delete cascade,
  constraint media_items_target_check
    check ((person_id is not null and marriage_id is null) or (person_id is null and marriage_id is not null)),
  constraint media_items_avatar_requires_person_check
    check (kind <> 'avatar' or person_id is not null),
  constraint media_items_path_matches_owner_check
    check (storage_path like user_id::text || '/' || tree_id::text || '/%')
);

-- At most 1 avatar per person
create unique index if not exists media_items_one_avatar_per_person_idx
  on public.media_items (person_id)
  where kind = 'avatar' and person_id is not null;

-- RLS & FK lookup indexes
create index if not exists media_items_tree_user_idx on public.media_items (tree_id, user_id);
create index if not exists media_items_user_id_idx on public.media_items (user_id);
create index if not exists media_items_person_id_idx on public.media_items (person_id) where person_id is not null;
create index if not exists media_items_marriage_id_idx on public.media_items (marriage_id) where marriage_id is not null;

create trigger media_items_set_updated_at
  before update on public.media_items
  for each row
  execute function public.set_updated_at();

alter table public.media_items enable row level security;
revoke all on public.media_items from anon;

create policy "media_items_select_own"
  on public.media_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "media_items_insert_own"
  on public.media_items
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "media_items_update_own"
  on public.media_items
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "media_items_delete_own"
  on public.media_items
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
