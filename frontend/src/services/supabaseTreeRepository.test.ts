import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import {
  marriageFromRecord,
  marriageToRecord,
  personFromRecord,
  personToRecord,
  SupabaseTreeRepository,
  type MarriageRecord,
  type PersonRecord,
  type TreeRecord,
} from './supabaseTreeRepository'
import { RepositoryError } from './supabaseErrors'
import { seed, type Marriage, type Person } from './treeRepository'

const USER_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const TREE_ID = '11111111-1111-4111-8111-111111111111'

function createFakeSupabase(options?: { initialTree?: TreeRecord | null; simulateDuplicateDefault?: boolean; rpcError?: { code: string; message: string } }) {
  let trees: TreeRecord[] = options?.initialTree ? [options.initialTree] : []
  let people: PersonRecord[] = []
  let marriages: MarriageRecord[] = []
  let duplicateTriggered = false
  const rpcCalls: { fn: string; params: Record<string, unknown> }[] = []

  const client = {
    from(table: string) {
      const filters: Record<string, unknown> = {}
      const inFilters: Record<string, unknown[]> = {}
      let action: 'select' | 'insert' | 'upsert' | 'update' | 'delete' = 'select'
      let payload: Record<string, unknown> | undefined

      const execute = async (): Promise<{ data: unknown; error: unknown }> => {
        if (table === 'trees') {
          if (action === 'select') {
            const matched = trees.filter(t => Object.entries(filters).every(([k, v]) => t[k as keyof TreeRecord] === v))
            return { data: matched, error: null }
          }
          if (action === 'insert') {
            if (options?.simulateDuplicateDefault && !duplicateTriggered) {
              duplicateTriggered = true
              trees.push({ id: TREE_ID, user_id: USER_ID, name: 'Minha árvore familiar', is_default: true })
              return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } }
            }
            const created: TreeRecord = {
              id: TREE_ID,
              user_id: String(payload!.user_id),
              name: String(payload!.name),
              is_default: Boolean(payload!.is_default),
            }
            trees.push(created)
            return { data: [created], error: null }
          }
          if (action === 'update') {
            trees = trees.map(t => (t.id === filters.id && t.user_id === filters.user_id ? { ...t, ...(payload as Partial<TreeRecord>) } : t))
            return { data: trees.filter(t => t.id === filters.id), error: null }
          }
        }

        if (table === 'people') {
          if (action === 'select') {
            const matched = people.filter(p => Object.entries(filters).every(([k, v]) => p[k as keyof PersonRecord] === v))
            return { data: matched, error: null }
          }
          if (action === 'upsert') {
            const rec = payload as unknown as PersonRecord
            people = people.some(p => p.id === rec.id) ? people.map(p => (p.id === rec.id ? rec : p)) : [...people, rec]
            return { data: [rec], error: null }
          }
          if (action === 'update') {
            const ids = (inFilters.id ?? []) as string[]
            people = people.map(p => (ids.includes(p.id) ? { ...p, ...(payload as Partial<PersonRecord>) } : p))
            return { data: people, error: null }
          }
          if (action === 'delete') {
            const targetId = String(filters.id)
            const removedMarriages = new Set(marriages.filter(m => m.spouse_a_id === targetId || m.spouse_b_id === targetId).map(m => m.id))
            marriages = marriages.filter(m => !removedMarriages.has(m.id))
            people = people
              .filter(p => p.id !== targetId)
              .map(p => (p.parent_marriage_id && removedMarriages.has(p.parent_marriage_id) ? { ...p, parent_marriage_id: null } : p))
            return { data: null, error: null }
          }
        }

        if (table === 'marriages') {
          if (action === 'select') {
            const matched = marriages.filter(m => Object.entries(filters).every(([k, v]) => m[k as keyof MarriageRecord] === v))
            return { data: matched, error: null }
          }
          if (action === 'upsert') {
            const rec = payload as unknown as MarriageRecord
            marriages = marriages.some(m => m.id === rec.id) ? marriages.map(m => (m.id === rec.id ? rec : m)) : [...marriages, rec]
            return { data: [rec], error: null }
          }
          if (action === 'update') {
            marriages = marriages.map(m => (m.id === filters.id ? { ...m, ...(payload as Partial<MarriageRecord>) } : m))
            return { data: marriages, error: null }
          }
        }

        return { data: null, error: null }
      }

      const builder = {
        select() { return builder },
        insert(p: Record<string, unknown>) { action = 'insert'; payload = p; return builder },
        upsert(p: Record<string, unknown>) { action = 'upsert'; payload = p; return builder },
        update(p: Record<string, unknown>) { action = 'update'; payload = p; return builder },
        delete() { action = 'delete'; return builder },
        eq(col: string, val: unknown) { filters[col] = val; return builder },
        in(col: string, vals: unknown[]) { inFilters[col] = vals; return builder },
        order() { return builder },
        async maybeSingle() {
          const res = await execute()
          const rows = Array.isArray(res.data) ? res.data : []
          return { data: rows[0] ?? null, error: res.error }
        },
        async single() {
          const res = await execute()
          const rows = Array.isArray(res.data) ? res.data : []
          return { data: rows[0] ?? null, error: res.error }
        },
        then<TResult1 = unknown, TResult2 = never>(
          onfulfilled?: ((value: { data: unknown; error: unknown }) => TResult1 | PromiseLike<TResult1>) | null,
          onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
        ) {
          return execute().then(onfulfilled, onrejected)
        },
      }
      return builder
    },
    rpc: vi.fn(async (fn: string, params: Record<string, unknown>) => {
      rpcCalls.push({ fn, params })
      if (options?.rpcError) return { data: null, error: options.rpcError }
      if (fn === 'replace_user_tree') {
        const treeId = String(params.p_tree_id)
        const nextPeople = params.p_people as Omit<PersonRecord, 'tree_id' | 'user_id'>[]
        const nextMarriages = params.p_marriages as Omit<MarriageRecord, 'tree_id' | 'user_id'>[]
        people = nextPeople.map(p => ({ ...p, tree_id: treeId, user_id: USER_ID }))
        marriages = nextMarriages.map(m => ({ ...m, tree_id: treeId, user_id: USER_ID }))
      }
      return { data: null, error: null }
    }),
  }

  return {
    client: client as unknown as Pick<SupabaseClient, 'from' | 'rpc'>,
    getState: () => ({ trees, people, marriages, rpcCalls }),
  }
}

describe('US-009 — SupabaseTreeRepository (árvore padrão, mapeamento, CRUD e RPC atômica)', () => {
  it('mapeia corretamente snake_case ↔ camelCase para Person e Marriage', () => {
    const p: Person = {
      id: '00000000-0000-4000-8000-000000000004',
      name: 'Beatriz Lima',
      birth: '1963-01-22',
      color: '#FACC15',
      parentMarriageId: '00000000-0000-4000-8000-000000000105',
      lateral: true,
    }
    const pr = personToRecord(p, TREE_ID, USER_ID)
    expect(pr.is_lateral).toBe(true)
    expect(pr.parent_marriage_id).toBe(p.parentMarriageId)
    expect(personFromRecord(pr)).toEqual(p)

    const m: Marriage = {
      id: '00000000-0000-4000-8000-000000000102',
      spouseAId: '00000000-0000-4000-8000-000000000003',
      spouseBId: p.id,
      date: '1985-09-14',
      separation: '2012-03-12',
      colorOverride: '#EA580C',
      status: 'separado',
    }
    const mr = marriageToRecord(m, TREE_ID, USER_ID)
    expect(mr.marriage_date).toBe('1985-09-14')
    expect(mr.separation_date).toBe('2012-03-12')
    expect(mr.color_override).toBe('#EA580C')
    expect(marriageFromRecord(mr)).toEqual(m)
  })

  it('cria automaticamente 1 árvore padrão (FR14) e trata race condition 23505 de forma idempotente (BR13)', async () => {
    const fake = createFakeSupabase({ simulateDuplicateDefault: true })
    const repo = new SupabaseTreeRepository(fake.client, USER_ID)

    const tree = await repo.ensureDefaultTree()
    expect(tree.id).toBe(TREE_ID)
    expect(tree.is_default).toBe(true)
    expect(fake.getState().trees).toHaveLength(1)
  })

  it('executa importJson atomicamente via RPC replace_user_tree e faz round-trip fiel da família de 3 gerações', async () => {
    const fake = createFakeSupabase()
    const repo = new SupabaseTreeRepository(fake.client, USER_ID)

    const imported = await repo.importJson(JSON.stringify(seed))
    expect(imported.people).toHaveLength(15)
    expect(imported.marriages).toHaveLength(5)
    expect(fake.getState().rpcCalls[0].fn).toBe('replace_user_tree')

    const reloaded = await repo.listAll()
    expect(reloaded.people).toHaveLength(15)
    expect(reloaded.marriages).toHaveLength(5)
  })

  it('savePerson, saveMarriage e deletePerson mantêm consistência de status viuvo e limpam FKs de filhos', async () => {
    const fake = createFakeSupabase()
    const repo = new SupabaseTreeRepository(fake.client, USER_ID)
    await repo.replaceTreeData(seed)

    // Registrar óbito de Carlos atualiza casamento Carlos+Clara para 'viuvo'
    const carlos = seed.people.find(p => p.name === 'Carlos Nogueira')!
    const afterDeath = await repo.savePerson({ ...carlos, death: '2025-01-10' })
    const carlosClara = afterDeath.marriages.find(m => m.date === '2016-08-10')!
    expect(carlosClara.status).toBe('viuvo')
    expect(fake.getState().marriages.find(m => m.id === carlosClara.id)?.status).toBe('viuvo')

    // Excluir Carlos limpa parent_marriage_id e is_lateral dos filhos sem órfãos
    const afterDelete = await repo.deletePerson(carlos.id)
    expect(afterDelete.people.some(p => p.id === carlos.id)).toBe(false)
    expect(afterDelete.people.find(p => p.name === 'Mateus Nogueira')?.parentMarriageId).toBeUndefined()
  })

  it('rejeita JSON inválido e mapeia erro RLS da RPC para TREE_ACCESS_DENIED', async () => {
    const fake = createFakeSupabase({ rpcError: { code: '42501', message: 'TREE_ACCESS_DENIED' } })
    const repo = new SupabaseTreeRepository(fake.client, USER_ID)

    await expect(repo.importJson('{invalido')).rejects.toMatchObject({
      code: 'TREE_IMPORT_INVALID_JSON',
      status: 400,
    })

    await expect(repo.importJson(JSON.stringify(seed))).rejects.toSatisfy(
      (e: unknown) => e instanceof RepositoryError && e.code === 'TREE_ACCESS_DENIED',
    )
  })

  it('US-011: faz round-trip v2 completo (nomes, datas parciais, bio/fontes, genitor único e relação não conjugal)', () => {
    const p: Person = {
      id: '00000000-0000-4000-8000-000000000099',
      name: 'Helena Andrade Nogueira',
      birthName: 'Helena Andrade',
      marriedName: 'Helena Andrade Nogueira',
      nickname: 'Dona Lena',
      birth: '1936-07-01',
      birthPrecision: 'approx',
      color: '#EAB308',
      singleParentId: '00000000-0000-4000-8000-000000000088',
      filiationType: 'registral',
      birthPlace: 'Campinas, SP',
      occupation: 'Professora',
      notes: 'História oral registrada pela família.',
      sources: [{ title: 'Certidão de nascimento', citation: 'Cartório 1º Ofício' }],
    }
    const pr = personToRecord(p, TREE_ID, USER_ID)
    expect(pr.birth_name).toBe('Helena Andrade')
    expect(pr.single_parent_id).toBe(p.singleParentId)
    expect(pr.birth_precision).toBe('approx')
    expect(personFromRecord(pr)).toEqual(p)

    const m: Marriage = {
      id: '00000000-0000-4000-8000-000000000199',
      spouseAId: '00000000-0000-4000-8000-000000000003',
      spouseBId: p.id,
      unionType: 'relacionamento_nao_conjugal',
      notes: 'Vínculo biológico sem casamento formal.',
      status: 'ativo',
    }
    const mr = marriageToRecord(m, TREE_ID, USER_ID)
    expect(mr.union_type).toBe('relacionamento_nao_conjugal')
    expect(mr.marriage_date).toBeNull()
    expect(marriageFromRecord(mr)).toEqual(m)
  })
})
