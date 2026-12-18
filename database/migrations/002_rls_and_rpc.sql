-- Migration 002: Strict per-user RLS policies and atomic SECURITY INVOKER RPC
-- Target: Supabase PostgreSQL 17 (Asherah-DB, sa-east-1)
-- Contract: docs/contracts/supabase_tree_repository.yaml (US-008)

-- ============================================================
-- 1. RLS Policies: public.trees
-- ============================================================
create policy "trees_select_own"
  on public.trees
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "trees_insert_own"
  on public.trees
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "trees_update_own"
  on public.trees
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "trees_delete_own"
  on public.trees
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- 2. RLS Policies: public.people
-- ============================================================
create policy "people_select_own"
  on public.people
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "people_insert_own"
  on public.people
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "people_update_own"
  on public.people
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "people_delete_own"
  on public.people
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- 3. RLS Policies: public.marriages
-- ============================================================
create policy "marriages_select_own"
  on public.marriages
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "marriages_insert_own"
  on public.marriages
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "marriages_update_own"
  on public.marriages
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "marriages_delete_own"
  on public.marriages
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- 4. Atomic Tree Replacement RPC (SECURITY INVOKER — honors RLS)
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

  -- Clear current tree contents in reverse FK order
  delete from public.marriages where tree_id = p_tree_id and user_id = v_uid;
  delete from public.people where tree_id = p_tree_id and user_id = v_uid;

  -- Insert people (parent_marriage_id FK is DEFERRABLE INITIALLY DEFERRED)
  insert into public.people (
    id, tree_id, user_id, name, birth, death, color, parent_marriage_id, is_lateral
  )
  select
    (elem->>'id')::uuid,
    p_tree_id,
    v_uid,
    elem->>'name',
    (elem->>'birth')::date,
    nullif(elem->>'death', '')::date,
    elem->>'color',
    nullif(elem->>'parent_marriage_id', '')::uuid,
    coalesce((elem->>'is_lateral')::boolean, false)
  from pg_catalog.jsonb_array_elements(coalesce(p_people, '[]'::jsonb)) as elem;

  -- Insert marriages
  insert into public.marriages (
    id, tree_id, user_id, spouse_a_id, spouse_b_id, marriage_date, separation_date, color_override, status
  )
  select
    (elem->>'id')::uuid,
    p_tree_id,
    v_uid,
    (elem->>'spouse_a_id')::uuid,
    (elem->>'spouse_b_id')::uuid,
    (elem->>'marriage_date')::date,
    nullif(elem->>'separation_date', '')::date,
    nullif(elem->>'color_override', ''),
    coalesce(nullif(elem->>'status', ''), 'ativo')
  from pg_catalog.jsonb_array_elements(coalesce(p_marriages, '[]'::jsonb)) as elem;
end;
$$;

revoke all on function public.replace_user_tree(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.replace_user_tree(uuid, jsonb, jsonb) to authenticated;
