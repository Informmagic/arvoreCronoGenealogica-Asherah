import { describe, expect, it } from 'vitest'
import { seed, type Person } from '../services/treeRepository'
import { calculateCoexistence, calculateKinship } from './kinship'

describe('US-018 — kinship (Calculadora de Parentesco em pt-BR e Tempo de Convivência)', () => {
  const byName = (n: string) => seed.people.find(p => p.name === n)!

  it('calcula parentesco de linha reta (avô/neto) e convivência simultânea exata (Lucas ↔ Antônio = 26 anos e 7 meses)', () => {
    const lucas = byName('Lucas Nogueira')
    const antonio = byName('Antônio Nogueira')
    const res = calculateKinship(lucas.id, antonio.id, seed, '2026-12-19')!

    expect(res.connected).toBe(true)
    expect(res.label).toBe('Avô / Avó')
    expect(res.coexistence.overlapped).toBe(true)
    expect(res.coexistence.summary).toBe('Conviveram 26 anos e 7 meses (1987–2014)')
    expect(res.path.map(s => s.name)).toEqual(['Lucas Nogueira', 'Carlos Nogueira', 'Antônio Nogueira'])
  })

  it('distingue irmão pleno (Lucas ↔ Sofia), meio-irmão (Lucas ↔ Mateus) e primos de 1º grau (Lucas ↔ Rafael)', () => {
    const lucas = byName('Lucas Nogueira')
    const sofia = byName('Sofia Nogueira')
    const mateus = byName('Mateus Nogueira')
    const rafael = byName('Rafael Mendes')

    expect(calculateKinship(lucas.id, sofia.id, seed, '2026-12-19')?.label).toBe('Irmão / Irmã')
    expect(calculateKinship(lucas.id, mateus.id, seed, '2026-12-19')?.label).toBe('Meio-irmão / Meia-irmã')
    expect(calculateKinship(lucas.id, rafael.id, seed, '2026-12-19')?.label).toBe('Primo(a) de 1º grau')
  })

  it('calcula afinidade (sogro João Lima ↔ Carlos, madrasta Clara ↔ Lucas) e pessoas desconectadas', () => {
    const carlos = byName('Carlos Nogueira')
    const joao = byName('João Lima')
    const lucas = byName('Lucas Nogueira')
    const clara = byName('Clara Vasconcelos')

    expect(calculateKinship(carlos.id, joao.id, seed, '2026-12-19')?.label).toBe('Sogro / Sogra')
    expect(calculateKinship(lucas.id, clara.id, seed, '2026-12-19')?.label).toBe('Padrasto / Madrasta')

    const isolado: Person = { id: '99999999-9999-4999-8999-999999999999', name: 'Visitante', birth: '1900-01-01', death: '1950-01-01', color: '#64748B' }
    const res = calculateKinship(lucas.id, isolado.id, { ...seed, people: [...seed.people, isolado] }, '2026-12-19')!
    expect(res.connected).toBe(false)
    expect(res.coexistence.overlapped).toBe(false)
    expect(res.coexistence.summary).toContain('Não viveram na mesma época')
  })

  it('suporta genitor único (filho natural) e datas aproximadas com prefixo ~ na convivência', () => {
    const mae: Person = { id: '11111111-1111-4111-8111-111111111111', name: 'Trisavó', birth: '1875-07-01', birthPrecision: 'approx', death: '1945-07-01', deathPrecision: 'year_only', color: '#EAB308' }
    const filha: Person = { id: '22222222-2222-4222-8222-222222222222', name: 'Avó', birth: '1889-07-01', birthPrecision: 'year_only', death: '1970-07-01', deathPrecision: 'year_only', color: '#0D9488', singleParentId: mae.id }

    const res = calculateKinship(filha.id, mae.id, { people: [mae, filha], marriages: [] }, '2026-12-19')!
    expect(res.label).toBe('Pai / Mãe')
    expect(calculateCoexistence(mae, filha, '2026-12-19').summary).toBe('Conviveram ~56 anos (1889–1945)')
  })
})
