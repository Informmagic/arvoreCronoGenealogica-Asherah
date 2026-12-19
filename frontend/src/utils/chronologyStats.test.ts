import { describe, expect, it } from 'vitest'
import { seed, type Person } from '../services/treeRepository'
import { personHistory } from './timelineLayout'
import {
  calculateDuration,
  formatAgeShort,
  formatDurationVerbose,
  getEventChronologyDetail,
  getParentsBirthSummary,
  getPersonLifeSummary,
  getUnionDurationSummary,
} from './chronologyStats'

describe('US-013 — chronologyStats (idades nos marcos, idade dos pais no nascimento e durações)', () => {
  it('calcula duração exata respeitando dia/mês de aniversário e anos bissextos', () => {
    // Antes do aniversário no ano
    expect(calculateDuration('1936-07-28', '1960-04-10')).toEqual({ years: 23, months: 8, approximate: false })
    // Depois do aniversário no ano
    expect(calculateDuration('1932-03-12', '1960-04-10')).toEqual({ years: 28, months: 0, approximate: false })
    // Bissexto 29/02
    expect(calculateDuration('2000-02-29', '2024-02-28')).toEqual({ years: 23, months: 11, approximate: false })
    expect(calculateDuration('2000-02-29', '2024-02-29')).toEqual({ years: 24, months: 0, approximate: false })
    expect(formatDurationVerbose({ years: 23, months: 8, approximate: false })).toBe('23 anos e 8 meses')
  })

  it('exibe prefixo ~ quando qualquer data envolvida for parcial/aproximada (BR17)', () => {
    const dur = calculateDuration('1875-07-01', '1889-07-01', 'approx', 'year_only')!
    expect(dur.approximate).toBe(true)
    expect(formatAgeShort(dur)).toBe('~14 anos')
    expect(formatDurationVerbose(dur)).toBe('~14 anos')
  })

  it('mostra idade do pai e da mãe no nascimento de Carlos Nogueira na ficha do filho e na ficha dos pais', () => {
    const carlos = seed.people.find(p => p.name === 'Carlos Nogueira')!
    const antonio = seed.people.find(p => p.name === 'Antônio Nogueira')!

    expect(getParentsBirthSummary(carlos, seed)).toBe(
      'No nascimento de Carlos Nogueira, Antônio Nogueira tinha 28 anos e Helena Andrade tinha 23 anos.',
    )

    const { events } = personHistory(antonio, seed)
    const carlosBirthEvent = events.find(e => e.type === 'filho' && e.relatedPersonId === carlos.id)!
    expect(getEventChronologyDetail(antonio, carlosBirthEvent, seed, '2026-12-19')).toBe(
      'Antônio tinha 28 anos e Helena tinha 23 anos',
    )
  })

  it('suporta genitor único (filho natural) exibindo idade da mãe no parto (FR33)', () => {
    const trisavo: Person = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Maria da Conceição',
      birth: '1875-07-01',
      birthPrecision: 'approx',
      color: '#EAB308',
    }
    const filha: Person = {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Ana da Conceição',
      birth: '1889-07-01',
      birthPrecision: 'year_only',
      color: '#0D9488',
      singleParentId: trisavo.id,
    }
    expect(getParentsBirthSummary(filha, { people: [trisavo, filha], marriages: [] })).toContain(
      'Maria da Conceição (tinha ~14 anos no nascimento',
    )
  })

  it('calcula resumo de vida, duração de casamento (56 anos), viuvez e mudança de sobrenome no marco', () => {
    const antonio = seed.people.find(p => p.name === 'Antônio Nogueira')!
    const helena = seed.people.find(p => p.name === 'Helena Andrade')!
    const casamentoAH = { ...seed.marriages[0], spouseBNameAfter: 'Helena Andrade Nogueira' }
    const customData = { people: seed.people, marriages: [casamentoAH, ...seed.marriages.slice(1)] }

    expect(getPersonLifeSummary(antonio, '2026-12-19')).toBe('Viveu 82 anos')
    expect(getUnionDurationSummary(casamentoAH, customData, '2026-12-19')).toBe('56 anos de casamento')

    const { events } = personHistory(helena, customData)
    const marrEvent = events.find(e => e.type === 'casamento')!
    const widEvent = events.find(e => e.type === 'viuvez')!

    const marrDetail = getEventChronologyDetail(helena, marrEvent, customData, '2026-12-19')
    expect(marrDetail).toContain('Aos 21 anos')
    expect(marrDetail).toContain('56 anos de casamento')
    expect(marrDetail).toContain('passou a assinar Helena Andrade Nogueira')

    const widDetail = getEventChronologyDetail(helena, widEvent, customData, '2026-12-19')
    expect(widDetail).toContain('Aos 78 anos')
    expect(widDetail).toContain('12 anos de viuvez')
  })
})
