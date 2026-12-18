import { describe, expect, it } from 'vitest'
import { hasStoredLocalTree, isDate, LocalStorageRepository, readStoredLocalTree, seed, type Marriage, type Person } from './treeRepository'

function createMemoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

describe('US-005 — TreeRepository (LocalStorageRepository), validações e Importar/Exportar JSON', () => {
  it('listAll retorna massa inicial (3 gerações) quando storage está vazio e persiste alterações subsequentes', async () => {
    const repo = new LocalStorageRepository(createMemoryStorage())
    const initial = await repo.listAll()
    expect(initial.people).toHaveLength(15)
    expect(initial.marriages).toHaveLength(5)

    const newPerson: Person = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Alice Nogueira',
      birth: '2021-06-10',
      color: '#0F766E',
      parentMarriageId: seed.marriages[2].id, // Carlos + Clara
    }
    await repo.savePerson(newPerson)
    const reloaded = await repo.listAll()
    expect(reloaded.people).toHaveLength(16)
    expect(reloaded.people.find(p => p.id === newPerson.id)?.name).toBe('Alice Nogueira')
  })

  it('saveMarriage registra casamento com novo cônjuge, colorOverride opcional e atualização para separação', async () => {
    const repo = new LocalStorageRepository(createMemoryStorage())
    const lucas = seed.people.find(p => p.name === 'Lucas Nogueira')!
    const newSpouse: Person = {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Camila Rocha',
      birth: '1989-04-12',
      color: '#F59E0B',
    }
    const marriage: Marriage = {
      id: '33333333-3333-4333-8333-333333333333',
      spouseAId: lucas.id,
      spouseBId: newSpouse.id,
      date: '2019-11-20',
      colorOverride: '#0E7490',
      status: 'ativo',
    }

    const afterMarriage = await repo.saveMarriage(marriage, newSpouse)
    expect(afterMarriage.people.some(p => p.id === newSpouse.id)).toBe(true)
    const savedMarriage = afterMarriage.marriages.find(m => m.id === marriage.id)!
    expect(savedMarriage.status).toBe('ativo')
    expect(savedMarriage.colorOverride).toBe('#0E7490')

    // Registrar separação atualiza status para 'separado'
    const afterSep = await repo.saveMarriage({ ...savedMarriage, separation: '2023-05-01', status: 'separado' })
    expect(afterSep.marriages.find(m => m.id === marriage.id)?.status).toBe('separado')
  })

  it('BR09: deletePerson remove pessoa, remove seus casamentos e desvincula filhos sem deixar referências órfãs', async () => {
    const repo = new LocalStorageRepository(createMemoryStorage())
    const carlos = seed.people.find(p => p.name === 'Carlos Nogueira')!
    const afterDelete = await repo.deletePerson(carlos.id)

    expect(afterDelete.people.some(p => p.id === carlos.id)).toBe(false)
    expect(afterDelete.marriages.some(m => m.spouseAId === carlos.id || m.spouseBId === carlos.id)).toBe(false)

    // Filhos de Carlos (Lucas, Sofia, Mateus) têm parentMarriageId limpo (sem FK órfã)
    const marriageIds = new Set(afterDelete.marriages.map(m => m.id))
    for (const p of afterDelete.people) {
      if (p.parentMarriageId) {
        expect(marriageIds.has(p.parentMarriageId)).toBe(true)
      }
    }
    expect(afterDelete.people.find(p => p.name === 'Lucas Nogueira')?.parentMarriageId).toBeUndefined()
    expect(afterDelete.people.find(p => p.name === 'Mateus Nogueira')?.parentMarriageId).toBeUndefined()
  })

  it('FR10: exportJson e importJson fazem round-trip fiel e rejeitam JSON inválido sem corromper dados atuais', async () => {
    const repo = new LocalStorageRepository(createMemoryStorage())
    const added: Person = {
      id: '44444444-4444-4444-8444-444444444444',
      name: 'Pedro Teste',
      birth: '1999-03-15',
      color: '#4F46E5',
    }
    await repo.savePerson(added)
    const snapshot = await repo.exportJson()

    // Rejeita JSON sintaticamente inválido sem apagar estado anterior
    await expect(repo.importJson('{json-quebrado')).rejects.toThrow()
    expect((await repo.listAll()).people.some(p => p.id === added.id)).toBe(true)

    // Rejeita schema inválido sem apagar estado anterior
    await expect(repo.importJson(JSON.stringify({ people: 'invalido' }))).rejects.toThrow()
    expect((await repo.listAll()).people.some(p => p.id === added.id)).toBe(true)

    // Importa em repositório limpo e verifica round-trip idêntico
    const freshRepo = new LocalStorageRepository(createMemoryStorage())
    const imported = await freshRepo.importJson(snapshot)
    expect(imported.people).toHaveLength(16)
    expect(imported.people.find(p => p.id === added.id)?.name).toBe('Pedro Teste')
  })

  it('BR09: valida datas inválidas, óbito anterior ao nascimento, separação anterior ao casamento e sobreposição de uniões', async () => {
    expect(isDate('2024-02-29')).toBe(true)
    expect(isDate('2024-02-30')).toBe(false)
    expect(isDate('0000-01-01')).toBe(false)

    const repo = new LocalStorageRepository(createMemoryStorage())

    // Óbito anterior ao nascimento
    await expect(
      repo.savePerson({
        id: '55555555-5555-4555-8555-555555555555',
        name: 'Data Inconsistente',
        birth: '1980-05-10',
        death: '1979-01-01',
        color: '#2563EB',
      }),
    ).rejects.toThrow()

    // Separação anterior ao casamento
    const carlosClara = seed.marriages.find(m => m.date === '2016-08-10')!
    await expect(
      repo.saveMarriage({ ...carlosClara, separation: '2015-01-01', status: 'separado' }),
    ).rejects.toThrow(/separação/i)

    // Sobreposição de união ativa (Carlos já casado com Clara desde 2016-08-10)
    const carlos = seed.people.find(p => p.name === 'Carlos Nogueira')!
    const sofia = seed.people.find(p => p.name === 'Sofia Nogueira')!
    await expect(
      repo.saveMarriage({
        id: '66666666-6666-4666-8666-666666666666',
        spouseAId: carlos.id,
        spouseBId: sofia.id,
        date: '2020-01-01',
        status: 'ativo',
      }),
    ).rejects.toThrow(/união ativa/i)
  })

  it('US-010: detecta e lê dados locais elegíveis para migração para a nuvem com segurança', async () => {
    const storage = createMemoryStorage()
    expect(hasStoredLocalTree(storage)).toBe(false)
    expect(readStoredLocalTree(storage)).toBeNull()

    const repo = new LocalStorageRepository(storage)
    await repo.savePerson({
      id: '77777777-7777-4777-8777-777777777777',
      name: 'Migrável Local',
      birth: '1995-05-05',
      color: '#0F766E',
    })
    expect(hasStoredLocalTree(storage)).toBe(true)
    const parsed = readStoredLocalTree(storage)
    expect(parsed?.people).toHaveLength(16)
  })
})
