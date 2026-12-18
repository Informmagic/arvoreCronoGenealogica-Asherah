-- Migration 001: Initial relational schema for Árvore Crono-Genealógica - Asherah
-- Target: Supabase PostgreSQL 17 (Asherah-DB, sa-east-1)
-- Contract: docs/contracts/supabase_tree_repository.yaml (US-007)

-- 1. Trigger function for updated_at (SECURITY INVOKER + fixed empty search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- 2. Trees table (1 default tree per user, ready for future multi-tree support)
create table public.trees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0 and length(name) <= 120),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trees_id_user_id_key unique (id, user_id)
);

-- BR13: at most one default tree per user
create unique index trees_one_default_per_user_idx
  on public.trees (user_id)
  where is_default;

-- NFR07: RLS lookup index
create index trees_user_id_idx
  on public.trees (user_id);

create trigger trees_set_updated_at
  before update on public.trees
  for each row
  execute function public.set_updated_at();

-- 3. People table
create table public.people (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0 and length(name) <= 120),
  birth date not null,
  death date null check (death is null or death >= birth),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  parent_marriage_id uuid null,
  is_lateral boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint people_tree_owner_fkey
    foreign key (tree_id, user_id)
    references public.trees (id, user_id)
    on delete cascade
);

create index people_tree_id_idx on public.people (tree_id);
create index people_user_id_idx on public.people (user_id);
create index people_tree_user_idx on public.people (tree_id, user_id);

create trigger people_set_updated_at
  before update on public.people
  for each row
  execute function public.set_updated_at();

-- 4. Marriages table
create table public.marriages (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  spouse_a_id uuid not null references public.people(id) on delete cascade,
  spouse_b_id uuid not null references public.people(id) on delete cascade,
  marriage_date date not null,
  separation_date date null check (separation_date is null or separation_date > marriage_date),
  color_override text null check (color_override is null or color_override ~ '^#[0-9A-Fa-f]{6}$'),
  status text not null default 'ativo' check (status in ('ativo', 'separado', 'viuvo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marriages_distinct_spouses_check check (spouse_a_id <> spouse_b_id),
  constraint marriages_tree_owner_fkey
    foreign key (tree_id, user_id)
    references public.trees (id, user_id)
    on delete cascade
);

create index marriages_tree_id_idx on public.marriages (tree_id);
create index marriages_user_id_idx on public.marriages (user_id);
create index marriages_tree_user_idx on public.marriages (tree_id, user_id);
create index marriages_spouse_a_id_idx on public.marriages (spouse_a_id);
create index marriages_spouse_b_id_idx on public.marriages (spouse_b_id);

create trigger marriages_set_updated_at
  before update on public.marriages
  for each row
  execute function public.set_updated_at();

-- 5. Circular FK (people.parent_marriage_id -> marriages.id) as DEFERRABLE INITIALLY DEFERRED
alter table public.people
  add constraint people_parent_marriage_id_fkey
  foreign key (parent_marriage_id)
  references public.marriages(id)
  on delete set null
  deferrable initially deferred;

create index people_parent_marriage_id_idx
  on public.people (parent_marriage_id)
  where parent_marriage_id is not null;

-- 6. Enable Row-Level Security immediately on all exposed tables (policies in 002_rls_and_rpc.sql)
alter table public.trees enable row level security;
alter table public.people enable row level security;
alter table public.marriages enable row level security;

-- Revoke anon access explicitly (authenticated-only access model)
revoke all on public.trees, public.people, public.marriages from anon;
grant select, insert, update, delete on public.trees, public.people, public.marriages to authenticated;
