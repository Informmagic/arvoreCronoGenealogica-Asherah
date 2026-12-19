import { describe, expect, it } from 'vitest'
import { seed, type Person } from '../services/treeRepository'
import { getHistoricalEventsInRange } from './historicalEvents'
import { computeFamilyStats, matchesQuickFilter, searchPeople } from './familyStats'

describe('US-019 — familyStats, busca rápida sem acentos e marcos históricos', () => {
  it('busca pessoas ignorando acentos/maiúsculas por nome de solteira, casada, apelido e local (BR16)', () => {
    const enriched: Person[] = seed.people.map(p =>
      p.name === 'Helena Andrade'
        ? { ...p, birthName: 'Helena Andrade', marriedName: 'Helena Andrade Nogueira', nickname: 'Dona Lena', birthPlace: 'Campinas, SP' }
        : p,
    )

    expect(searchPeople(enriched, 'antonio').map(p => p.name)).toContain('Antônio Nogueira')
    expect(searchPeople(enriched, 'dona lena')).toHaveLength(1)
    expect(searchPeople(enriched, 'campinas')).toHaveLength(1)
    expect(searchPeople(enriched, 'andrade nogueira')).toHaveLength(1)
  })

  it('calcula estatísticas agregadas da Família Nogueira e filtros rápidos corretamente', () => {
    const stats = computeFamilyStats(seed, '2026-12-19')
    expect(stats.totalPeople).toBe(15)
    expect(stats.deceasedCount).toBe(3) // Antônio, Roberto, Eduardo
    expect(stats.livingCount).toBe(12)
    expect(stats.conjugalUnionsCount).toBe(5)
    expect(stats.averageLifespanYears).toBeCloseTo(56.7, 1) // (82 + 58 + 30) / 3 = 56.66...
    expect(stats.longestLived?.name).toBe('João Lima') // nasc. 1934, vivo = 92 anos

    const alerts = new Set([seed.people[0].id])
    expect(matchesQuickFilter(seed.people[0], 'deceased', alerts)).toBe(true)
    expect(matchesQuickFilter(seed.people[0], 'living', alerts)).toBe(false)
    expect(matchesQuickFilter(seed.people[0], 'alerts', alerts)).toBe(true)
  })

  it('filtra marcos históricos no intervalo visível incluindo Lei do Ventre Livre (1871) e Constituição (1988)', () => {
    const events = getHistoricalEventsInRange(1870, 2000)
    expect(events.some(e => e.year === 1871)).toBe(true)
    expect(events.some(e => e.year === 1988)).toBe(true)
    expect(events.some(e => e.year === 2020)).toBe(false)
  })
})
