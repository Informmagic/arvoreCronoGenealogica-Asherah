-- Migration 003: Genealogical enrichment v2 (names, partial dates, bio/sources,
-- single-parent filiation, union types including non-conjugal, and registral/adoptive filiation)
-- Target: Supabase PostgreSQL 17 (Asherah-DB, sa-east-1)
-- Contract: docs/contracts/supabase_tree_repository.yaml v2.0.0 (US-011)

-- ============================================================
-- 1. Enrich public.people (all new columns nullable or with safe defaults)
-- ============================================================
alter table public.people
  add column if not exists birth_name text null
    check (birth_name is null or length(birth_name) <= 120),
  add column if not exists married_name text null
    check (married_name is null or length(married_name) <= 120),
  add column if not exists nickname text null
    check (nickname is null or length(nickname) <= 80),
  add column if not exists display_name_preference text not null default 'current'
    check (display_name_preference in ('current', 'birth', 'nickname')),
  add column if not exists birth_precision text not null default 'exact'
    check (birth_precision in ('exact', 'year_only', 'approx', 'before', 'after')),
  add column if not exists death_precision text not null default 'exact'
    check (death_precision in ('exact', 'year_only', 'approx', 'before', 'after')),
  add column if not exists birth_place text null
    check (birth_place is null or length(birth_place) <= 160),
  add column if not exists death_place text null
    check (death_place is null or length(death_place) <= 160),
  add column if not exists occupation text null
    check (occupation is null or length(occupation) <= 120),
  add column if not exists notes text null
    check (notes is null or length(notes) <= 4000),
  add column if not exists sources jsonb not null default '[]'::jsonb
    check (jsonb_typeof(sources) = 'array'),
  add column if not exists single_parent_id uuid null,
  add column if not exists filiation_type text not null default 'biologica'
    check (filiation_type in ('biologica', 'adotiva', 'socioafetiva', 'registral')),
  add column if not exists raised_by_marriage_id uuid null,
  add column if not exists raised_by_person_id uuid null;

-- Self-reference and mutual exclusivity checks (BR24)
alter table public.people
  add constraint people_single_parent_not_self_check
    check (single_parent_id is null or single_parent_id <> id),
  add constraint people_single_or_marriage_parent_check
    check (not (parent_marriage_id is not null and single_parent_id is not null)),
  add constraint people_raised_by_not_self_check
    check (raised_by_person_id is null or raised_by_person_id <> id),
  add constraint people_raised_by_exclusive_check
    check (not (raised_by_marriage_id is not null and raised_by_person_id is not null));

-- Deferred FKs for batch/transactional replacement (BR12 / BR22)
alter table public.people
  add constraint people_single_parent_id_fkey
    foreign key (single_parent_id)
    references public.people (id)
    on delete set null
    deferrable initially deferred,
  add constraint people_raised_by_marriage_id_fkey
    foreign key (raised_by_marriage_id)
    references public.marriages (id)
    on delete set null
    deferrable initially deferred,
  add constraint people_raised_by_person_id_fkey
    foreign key (raised_by_person_id)
    references public.people (id)
    on delete set null
    deferrable initially deferred;

-- Partial indexes on new FK columns (supabase-postgres-best-practices)
create index if not exists people_single_parent_id_idx
  on public.people (single_parent_id)
  where single_parent_id is not null;

create index if not exists people_raised_by_marriage_id_idx
  on public.people (raised_by_marriage_id)
  where raised_by_marriage_id is not null;

create index if not exists people_raised_by_person_id_idx
  on public.people (raised_by_person_id)
  where raised_by_person_id is not null;

-- ============================================================
-- 2. Enrich public.marriages (union types, optional date for non-conjugal, bio/sources)
-- ============================================================
alter table public.marriages
  alter column marriage_date drop not null;

alter table public.marriages
  add column if not exists union_type text not null default 'casamento'
    check (union_type in ('casamento', 'uniao_estavel', 'relacionamento_nao_conjugal')),
  add column if not exists marriage_precision text not null default 'exact'
    check (marriage_precision in ('exact', 'year_only', 'approx', 'before', 'after')),
  add column if not exists separation_precision text not null default 'exact'
    check (separation_precision in ('exact', 'year_only', 'approx', 'before', 'after')),
  add column if not exists marriage_place text null
    check (marriage_place is null or length(marriage_place) <= 160),
  add column if not exists spouse_a_name_after text null
    check (spouse_a_name_after is null or length(spouse_a_name_after) <= 120),
  add column if not exists spouse_b_name_after text null
    check (spouse_b_name_after is null or length(spouse_b_name_after) <= 120),
  add column if not exists notes text null
    check (notes is null or length(notes) <= 4000),
  add column if not exists sources jsonb not null default '[]'::jsonb
    check (jsonb_typeof(sources) = 'array');

alter table public.marriages
  add constraint marriages_date_required_for_conjugal_check
    check (union_type = 'relacionamento_nao_conjugal' or marriage_date is not null),
  add constraint marriages_separation_requires_conjugal_date_check
    check (
      separation_date is null
      or (union_type <> 'relacionamento_nao_conjugal' and marriage_date is not null and separation_date > marriage_date)
    );

-- ============================================================
-- 3. Update atomic RPC replace_user_tree (SECURITY INVOKER, backward-compatible v1/v2)
-- ============================================================
create or replace function public.replace_user_tree(
  p_tree_id uuid,
  p_people jsonb,
  p_marriages jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.trees
    where id = p_tree_id and user_id = v_uid
  ) then
    raise exception 'TREE_ACCESS_DENIED' using errcode = '42501';
  end if;

  delete from public.marriages where tree_id = p_tree_id and user_id = v_uid;
  delete from public.people where tree_id = p_tree_id and user_id = v_uid;

  insert into public.people (
    id, tree_id, user_id, name,
    birth_name, married_name, nickname, display_name_preference,
    birth, birth_precision, death, death_precision,
    color, parent_marriage_id, single_parent_id,
    filiation_type, raised_by_marriage_id, raised_by_person_id,
    is_lateral, birth_place, death_place, occupation, notes, sources
  )
  select
    (elem->>'id')::uuid,
    p_tree_id,
    v_uid,
    elem->>'name',
    nullif(elem->>'birth_name', ''),
    nullif(elem->>'married_name', ''),
    nullif(elem->>'nickname', ''),
    coalesce(nullif(elem->>'display_name_preference', ''), 'current'),
    (elem->>'birth')::date,
    coalesce(nullif(elem->>'birth_precision', ''), 'exact'),
    nullif(elem->>'death', '')::date,
    coalesce(nullif(elem->>'death_precision', ''), 'exact'),
    elem->>'color',
    nullif(elem->>'parent_marriage_id', '')::uuid,
    nullif(elem->>'single_parent_id', '')::uuid,
    coalesce(nullif(elem->>'filiation_type', ''), 'biologica'),
    nullif(elem->>'raised_by_marriage_id', '')::uuid,
    nullif(elem->>'raised_by_person_id', '')::uuid,
    coalesce((elem->>'is_lateral')::boolean, false),
    nullif(elem->>'birth_place', ''),
    nullif(elem->>'death_place', ''),
    nullif(elem->>'occupation', ''),
    nullif(elem->>'notes', ''),
    coalesce(elem->'sources', '[]'::jsonb)
  from pg_catalog.jsonb_array_elements(coalesce(p_people, '[]'::jsonb)) as elem;

  insert into public.marriages (
    id, tree_id, user_id, spouse_a_id, spouse_b_id,
    union_type, marriage_date, marriage_precision,
    separation_date, separation_precision,
    marriage_place, spouse_a_name_after, spouse_b_name_after,
    notes, sources, color_override, status
  )
  select
    (elem->>'id')::uuid,
    p_tree_id,
    v_uid,
    (elem->>'spouse_a_id')::uuid,
    (elem->>'spouse_b_id')::uuid,
    coalesce(nullif(elem->>'union_type', ''), 'casamento'),
    nullif(elem->>'marriage_date', '')::date,
    coalesce(nullif(elem->>'marriage_precision', ''), 'exact'),
    nullif(elem->>'separation_date', '')::date,
    coalesce(nullif(elem->>'separation_precision', ''), 'exact'),
    nullif(elem->>'marriage_place', ''),
    nullif(elem->>'spouse_a_name_after', ''),
    nullif(elem->>'spouse_b_name_after', ''),
    nullif(elem->>'notes', ''),
    coalesce(elem->'sources', '[]'::jsonb),
    nullif(elem->>'color_override', ''),
    coalesce(nullif(elem->>'status', ''), 'ativo')
  from pg_catalog.jsonb_array_elements(coalesce(p_marriages, '[]'::jsonb)) as elem;
end;
$$;

revoke all on function public.replace_user_tree(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.replace_user_tree(uuid, jsonb, jsonb) to authenticated;
