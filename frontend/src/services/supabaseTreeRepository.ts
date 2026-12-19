import type { SupabaseClient } from '@supabase/supabase-js'
import { mapSupabaseError, RepositoryError } from './supabaseErrors'
import {
  spouseIds,
  validateTreeData,
  type DatePrecision,
  type DisplayNamePreference,
  type FiliationType,
  type Marriage,
  type Person,
  type SourceReference,
  type TreeData,
  type TreeRepository,
  type UnionType,
} from './treeRepository'

export interface TreeRecord {
  id: string
  user_id: string
  name: string
  is_default: boolean
}

export interface PersonRecord {
  id: string
  tree_id: string
  user_id: string
  name: string
  birth_name?: string | null
  married_name?: string | null
  nickname?: string | null
  display_name_preference?: DisplayNamePreference
  birth: string
  birth_precision?: DatePrecision
  death: string | null
  death_precision?: DatePrecision
  color: string
  parent_marriage_id: string | null
  single_parent_id?: string | null
  filiation_type?: FiliationType
  raised_by_marriage_id?: string | null
  raised_by_person_id?: string | null
  is_lateral: boolean
  birth_place?: string | null
  death_place?: string | null
  occupation?: string | null
  notes?: string | null
  sources?: SourceReference[]
}

export interface MarriageRecord {
  id: string
  tree_id: string
  user_id: string
  spouse_a_id: string
  spouse_b_id: string
  union_type?: UnionType
  marriage_date: string | null
  marriage_precision?: DatePrecision
  separation_date: string | null
  separation_precision?: DatePrecision
  marriage_place?: string | null
  spouse_a_name_after?: string | null
  spouse_b_name_after?: string | null
  notes?: string | null
  sources?: SourceReference[]
  color_override: string | null
  status: 'ativo' | 'separado' | 'viuvo'
}

const PERSON_SELECT = [
  'id', 'tree_id', 'user_id', 'name',
  'birth_name', 'married_name', 'nickname', 'display_name_preference',
  'birth', 'birth_precision', 'death', 'death_precision',
  'color', 'parent_marriage_id', 'single_parent_id',
  'filiation_type', 'raised_by_marriage_id', 'raised_by_person_id',
  'is_lateral', 'birth_place', 'death_place', 'occupation', 'notes', 'sources',
].join(', ')

const MARRIAGE_SELECT = [
  'id', 'tree_id', 'user_id', 'spouse_a_id', 'spouse_b_id',
  'union_type', 'marriage_date', 'marriage_precision',
  'separation_date', 'separation_precision',
  'marriage_place', 'spouse_a_name_after', 'spouse_b_name_after',
  'notes', 'sources', 'color_override', 'status',
].join(', ')

export function personFromRecord(r: PersonRecord): Person {
  const person: Person = {
    id: r.id,
    name: r.name,
    birth: r.birth,
    death: r.death ?? undefined,
    color: r.color,
    parentMarriageId: r.parent_marriage_id ?? undefined,
    lateral: r.is_lateral ? true : undefined,
  }
  if (r.birth_name) person.birthName = r.birth_name
  if (r.married_name) person.marriedName = r.married_name
  if (r.nickname) person.nickname = r.nickname
  if (r.display_name_preference && r.display_name_preference !== 'current') {
    person.displayNamePreference = r.display_name_preference
  }
  if (r.birth_precision && r.birth_precision !== 'exact') person.birthPrecision = r.birth_precision
  if (r.death && r.death_precision && r.death_precision !== 'exact') person.deathPrecision = r.death_precision
  if (r.single_parent_id) person.singleParentId = r.single_parent_id
  if (r.filiation_type && r.filiation_type !== 'biologica') person.filiationType = r.filiation_type
  if (r.raised_by_marriage_id) person.raisedByMarriageId = r.raised_by_marriage_id
  if (r.raised_by_person_id) person.raisedByPersonId = r.raised_by_person_id
  if (r.birth_place) person.birthPlace = r.birth_place
  if (r.death_place) person.deathPlace = r.death_place
  if (r.occupation) person.occupation = r.occupation
  if (r.notes) person.notes = r.notes
  if (Array.isArray(r.sources) && r.sources.length > 0) person.sources = r.sources
  return person
}

export function personToRecord(p: Person, treeId: string, userId: string): PersonRecord {
  return {
    id: p.id,
    tree_id: treeId,
    user_id: userId,
    name: p.name.trim(),
    birth_name: p.birthName ?? null,
    married_name: p.marriedName ?? null,
    nickname: p.nickname ?? null,
    display_name_preference: p.displayNamePreference ?? 'current',
    birth: p.birth,
    birth_precision: p.birthPrecision ?? 'exact',
    death: p.death ?? null,
    death_precision: p.death ? (p.deathPrecision ?? 'exact') : 'exact',
    color: p.color,
    parent_marriage_id: p.parentMarriageId ?? null,
    single_parent_id: p.singleParentId ?? null,
    filiation_type: p.filiationType ?? 'biologica',
    raised_by_marriage_id: p.raisedByMarriageId ?? null,
    raised_by_person_id: p.raisedByPersonId ?? null,
    is_lateral: Boolean(p.lateral),
    birth_place: p.birthPlace ?? null,
    death_place: p.deathPlace ?? null,
    occupation: p.occupation ?? null,
    notes: p.notes ?? null,
    sources: p.sources ?? [],
  }
}

export function marriageFromRecord(r: MarriageRecord): Marriage {
  const marriage: Marriage = {
    id: r.id,
    spouseAId: r.spouse_a_id,
    spouseBId: r.spouse_b_id,
    date: r.marriage_date ?? undefined,
    separation: r.separation_date ?? undefined,
    colorOverride: r.color_override ?? undefined,
    status: r.status,
  }
  if (r.union_type && r.union_type !== 'casamento') marriage.unionType = r.union_type
  if (r.marriage_date && r.marriage_precision && r.marriage_precision !== 'exact') {
    marriage.datePrecision = r.marriage_precision
  }
  if (r.separation_date && r.separation_precision && r.separation_precision !== 'exact') {
    marriage.separationPrecision = r.separation_precision
  }
  if (r.marriage_place) marriage.marriagePlace = r.marriage_place
  if (r.spouse_a_name_after) marriage.spouseANameAfter = r.spouse_a_name_after
  if (r.spouse_b_name_after) marriage.spouseBNameAfter = r.spouse_b_name_after
  if (r.notes) marriage.notes = r.notes
  if (Array.isArray(r.sources) && r.sources.length > 0) marriage.sources = r.sources
  return marriage
}

export function marriageToRecord(m: Marriage, treeId: string, userId: string): MarriageRecord {
  return {
    id: m.id,
    tree_id: treeId,
    user_id: userId,
    spouse_a_id: m.spouseAId,
    spouse_b_id: m.spouseBId,
    union_type: m.unionType ?? 'casamento',
    marriage_date: m.date ?? null,
    marriage_precision: m.date ? (m.datePrecision ?? 'exact') : 'exact',
    separation_date: m.separation ?? null,
    separation_precision: m.separation ? (m.separationPrecision ?? 'exact') : 'exact',
    marriage_place: m.marriagePlace ?? null,
    spouse_a_name_after: m.spouseANameAfter ?? null,
    spouse_b_name_after: m.spouseBNameAfter ?? null,
    notes: m.notes ?? null,
    sources: m.sources ?? [],
    color_override: m.colorOverride ?? null,
    status: m.status,
  }
}

function upsertItem<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(x => x.id === item.id) ? items.map(x => (x.id === item.id ? item : x)) : [...items, item]
}

export class SupabaseTreeRepository implements TreeRepository {
  private cachedTree: TreeRecord | null = null

  constructor(
    private readonly client: Pick<SupabaseClient, 'from' | 'rpc'>,
    private readonly userId: string,
  ) {}

  private assertAuthenticated() {
    if (!this.userId) {
      throw new RepositoryError(
        'AUTH_REQUIRED',
        'Autenticação necessária',
        'Sua sessão expirou ou não está ativa. Entre novamente para continuar.',
        401,
      )
    }
  }

  async ensureDefaultTree(defaultName = 'Minha árvore familiar'): Promise<TreeRecord> {
    this.assertAuthenticated()
    if (this.cachedTree && this.cachedTree.user_id === this.userId) {
      return this.cachedTree
    }

    const { data: existing, error: selectErr } = await this.client
      .from('trees')
      .select('id, user_id, name, is_default')
      .eq('user_id', this.userId)
      .eq('is_default', true)
      .maybeSingle()

    if (selectErr) throw mapSupabaseError(selectErr)
    if (existing) {
      this.cachedTree = existing as TreeRecord
      return this.cachedTree
    }

    const { data: created, error: insertErr } = await this.client
      .from('trees')
      .insert({ user_id: this.userId, name: defaultName, is_default: true })
      .select('id, user_id, name, is_default')
      .single()

    if (insertErr) {
      if ((insertErr as { code?: string }).code === '23505') {
        const { data: retry, error: retryErr } = await this.client
          .from('trees')
          .select('id, user_id, name, is_default')
          .eq('user_id', this.userId)
          .eq('is_default', true)
          .single()
        if (retryErr || !retry) throw mapSupabaseError(retryErr ?? insertErr)
        this.cachedTree = retry as TreeRecord
        return this.cachedTree
      }
      throw mapSupabaseError(insertErr)
    }

    this.cachedTree = created as TreeRecord
    return this.cachedTree
  }

  async renameDefaultTree(name: string): Promise<TreeRecord> {
    const trimmed = name.trim()
    if (!trimmed) {
      throw new RepositoryError('TREE_VALIDATION_ERROR', 'Nome inválido', 'Informe um nome válido para a árvore.', 422)
    }
    const tree = await this.ensureDefaultTree()
    const { data, error } = await this.client
      .from('trees')
      .update({ name: trimmed })
      .eq('id', tree.id)
      .eq('user_id', this.userId)
      .select('id, user_id, name, is_default')
      .single()

    if (error) throw mapSupabaseError(error)
    this.cachedTree = data as TreeRecord
    return this.cachedTree
  }

  async listAll(): Promise<TreeData> {
    const tree = await this.ensureDefaultTree()
    const [peopleRes, marriagesRes] = await Promise.all([
      this.client
        .from('people')
        .select(PERSON_SELECT)
        .eq('tree_id', tree.id)
        .eq('user_id', this.userId)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true }),
      this.client
        .from('marriages')
        .select(MARRIAGE_SELECT)
        .eq('tree_id', tree.id)
        .eq('user_id', this.userId)
        .order('marriage_date', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true }),
    ])

    if (peopleRes.error) throw mapSupabaseError(peopleRes.error)
    if (marriagesRes.error) throw mapSupabaseError(marriagesRes.error)

    const people = ((peopleRes.data ?? []) as unknown as PersonRecord[]).map(personFromRecord)
    const marriages = ((marriagesRes.data ?? []) as unknown as MarriageRecord[]).map(marriageFromRecord)
    return validateTreeData({ people, marriages })
  }

  async savePerson(person: Person): Promise<TreeData> {
    const tree = await this.ensureDefaultTree()
    const current = await this.listAll()
    const next = validateTreeData({
      people: upsertItem(current.people, person),
      marriages: current.marriages,
    })

    const normalizedPerson = next.people.find(p => p.id === person.id)!
    const { error: personErr } = await this.client
      .from('people')
      .upsert(personToRecord(normalizedPerson, tree.id, this.userId), { onConflict: 'id' })
    if (personErr) throw mapSupabaseError(personErr)

    const changedMarriages = next.marriages.filter(m => {
      const prev = current.marriages.find(old => old.id === m.id)
      return prev && prev.status !== m.status
    })
    for (const m of changedMarriages) {
      const { error: mErr } = await this.client
        .from('marriages')
        .update({ status: m.status })
        .eq('id', m.id)
        .eq('user_id', this.userId)
      if (mErr) throw mapSupabaseError(mErr)
    }

    return next
  }

  async saveMarriage(marriage: Marriage, newSpouse?: Person): Promise<TreeData> {
    const tree = await this.ensureDefaultTree()
    const current = await this.listAll()
    const next = validateTreeData({
      people: newSpouse ? upsertItem(current.people, newSpouse) : current.people,
      marriages: upsertItem(current.marriages, marriage),
    })

    if (newSpouse) {
      const normalizedSpouse = next.people.find(p => p.id === newSpouse.id)!
      const { error: spouseErr } = await this.client
        .from('people')
        .upsert(personToRecord(normalizedSpouse, tree.id, this.userId), { onConflict: 'id' })
      if (spouseErr) throw mapSupabaseError(spouseErr)
    }

    const normalizedMarriage = next.marriages.find(m => m.id === marriage.id)!
    const { error: marriageErr } = await this.client
      .from('marriages')
      .upsert(marriageToRecord(normalizedMarriage, tree.id, this.userId), { onConflict: 'id' })
    if (marriageErr) throw mapSupabaseError(marriageErr)

    return next
  }

  async deletePerson(id: string): Promise<TreeData> {
    const tree = await this.ensureDefaultTree()
    const current = await this.listAll()
    const removedMarriages = new Set(current.marriages.filter(m => spouseIds(m).includes(id)).map(m => m.id))
    const next = validateTreeData({
      people: current.people
        .filter(p => p.id !== id)
        .map(p => ({
          ...p,
          parentMarriageId: p.parentMarriageId && removedMarriages.has(p.parentMarriageId) ? undefined : p.parentMarriageId,
          singleParentId: p.singleParentId === id ? undefined : p.singleParentId,
          raisedByMarriageId: p.raisedByMarriageId && removedMarriages.has(p.raisedByMarriageId) ? undefined : p.raisedByMarriageId,
          raisedByPersonId: p.raisedByPersonId === id ? undefined : p.raisedByPersonId,
          lateral: (p.parentMarriageId && removedMarriages.has(p.parentMarriageId)) || p.singleParentId === id ? undefined : p.lateral,
        })),
      marriages: current.marriages.filter(m => !removedMarriages.has(m.id)),
    })

    const affectedParentMarriageChildren = current.people
      .filter(p => p.id !== id && p.parentMarriageId && removedMarriages.has(p.parentMarriageId))
      .map(p => p.id)

    if (affectedParentMarriageChildren.length > 0) {
      const { error: childErr } = await this.client
        .from('people')
        .update({ parent_marriage_id: null, is_lateral: false })
        .in('id', affectedParentMarriageChildren)
        .eq('tree_id', tree.id)
        .eq('user_id', this.userId)
      if (childErr) throw mapSupabaseError(childErr)
    }

    const affectedSingleParentChildren = current.people
      .filter(p => p.id !== id && p.singleParentId === id)
      .map(p => p.id)

    if (affectedSingleParentChildren.length > 0) {
      const { error: singleErr } = await this.client
        .from('people')
        .update({ single_parent_id: null, is_lateral: false })
        .in('id', affectedSingleParentChildren)
        .eq('tree_id', tree.id)
        .eq('user_id', this.userId)
      if (singleErr) throw mapSupabaseError(singleErr)
    }

    const { error: delErr } = await this.client
      .from('people')
      .delete()
      .eq('id', id)
      .eq('tree_id', tree.id)
      .eq('user_id', this.userId)
    if (delErr) throw mapSupabaseError(delErr)

    return next
  }

  async replaceTreeData(data: TreeData, treeName?: string): Promise<TreeData> {
    const checked = validateTreeData(data)
    const tree = await this.ensureDefaultTree(treeName)

    const pPeople = checked.people.map(p => {
      const rec = personToRecord(p, tree.id, this.userId)
      const { tree_id: _t, user_id: _u, ...rest } = rec
      return rest
    })
    const pMarriages = checked.marriages.map(m => {
      const rec = marriageToRecord(m, tree.id, this.userId)
      const { tree_id: _t, user_id: _u, ...rest } = rec
      return rest
    })

    const { error } = await this.client.rpc('replace_user_tree', {
      p_tree_id: tree.id,
      p_people: pPeople,
      p_marriages: pMarriages,
    })
    if (error) throw mapSupabaseError(error)

    if (treeName && treeName.trim() && treeName.trim() !== tree.name) {
      await this.renameDefaultTree(treeName.trim())
    }

    return checked
  }

  async exportJson(): Promise<string> {
    return JSON.stringify(await this.listAll(), null, 2)
  }

  async importJson(json: string): Promise<TreeData> {
    let parsed: unknown
    try {
      parsed = JSON.parse(json)
    } catch (e) {
      throw mapSupabaseError(e)
    }
    return this.replaceTreeData(parsed as TreeData)
  }
}
