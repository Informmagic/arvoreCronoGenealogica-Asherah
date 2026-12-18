import { describe, expect, it } from 'vitest'
import { seed } from '../services/treeRepository'
import { formatDate, makeLayout, ROW, yearOf } from './timelineLayout'

describe('US-001 — Formatação pt-BR, massa inicial (3 gerações) e régua cronológica', () => {
  it('usa altura compacta de linha ROW = 39px conforme decisão de layout', () => {
    expect(ROW).toBe(39)
  })
  it('formata datas ISO (YYYY-MM-DD) para DD/MM/AAAA', () => {
    expect(formatDate('1932-03-12')).toBe('12/03/1932')
    expect(formatDate('2014-08-05')).toBe('05/08/2014')
    expect(yearOf('1958-06-18')).toBe(1958)
  })

  it('pré-carrega a família-exemplo de 3 gerações com 15 pessoas, 5 casamentos e vínculos esperados', () => {
    expect(seed.people).toHaveLength(15)
    expect(seed.marriages).toHaveLength(5)

    const byName = new Map(seed.people.map(p => [p.name, p]))
    expect(byName.get('Antônio Nogueira')?.birth).toBe('1932-03-12')
    expect(byName.get('Antônio Nogueira')?.death).toBe('2014-08-05')
    expect(byName.get('Helena Andrade')?.death).toBeUndefined()
    expect(byName.get('Eduardo Nogueira')?.death).toBe('1998-07-04')
    expect(byName.get('Beatriz Lima')?.lateral).toBe(true)

    const carlos = byName.get('Carlos Nogueira')!
    const clara = byName.get('Clara Vasconcelos')!
    const mateus = byName.get('Mateus Nogueira')!
    const secondMarriage = seed.marriages.find(
      m => [m.spouseAId, m.spouseBId].includes(carlos.id) && [m.spouseAId, m.spouseBId].includes(clara.id),
    )
    expect(secondMarriage).toBeDefined()
    expect(mateus.parentMarriageId).toBe(secondMarriage?.id)
  })

  it('calcula régua cronológica do menor nascimento (-5 anos) até Hoje (+5 anos) e expande nos níveis de zoom', () => {
    const today = '2026-12-18'
    const decades = makeLayout(seed, new Set(), today, 1000, 6.8)
    const fiveYears = makeLayout(seed, new Set(), today, 1000, 17)
    const oneYear = makeLayout(seed, new Set(), today, 1000, 48)
    const fitAll = makeLayout(seed, new Set(), today, 1000, 0)

    // Menor nascimento visível é Antônio (1932) → régua inicia em 1927; termina em 2031
    expect(decades.ticks[0].year).toBeGreaterThanOrEqual(1927)
    expect(decades.ticks[decades.ticks.length - 1].year).toBeLessThanOrEqual(2031)
    expect(decades.todayX).toBeGreaterThan(decades.x('1932-03-12'))
    expect(decades.todayX).toBeLessThan(decades.width)

    // Zoom crescente aumenta a largura horizontal do canvas
    expect(oneYear.width).toBeGreaterThan(fiveYears.width)
    expect(fiveYears.width).toBeGreaterThan(decades.width)
    expect(fitAll.width).toBe(1000)

    // No zoom de 1 ano os ticks são anuais
    expect(oneYear.ticks[1].year - oneYear.ticks[0].year).toBe(1)
  })

  it('mantém os sogros de Beatriz recolhidos por padrão e expande o canvas ao adicionar datas mais antigas ou novas pessoas', () => {
    const today = '2026-12-18'
    const collapsed = makeLayout(seed, new Set(), today, 1000, 17)
    const visibleNames = collapsed.rows.map(r => r.person.name)

    expect(visibleNames).toHaveLength(13)
    expect(visibleNames).not.toContain('João Lima')
    expect(visibleNames).not.toContain('Rosa Teixeira')

    const extendedData = {
      ...seed,
      people: [
        ...seed.people,
        { id: '00000000-0000-4000-8000-000000000099', name: 'Ancestral Antigo', birth: '1890-01-01', death: '1965-05-01', color: '#1E40AF' },
      ],
    }
    const expanded = makeLayout(extendedData, new Set(), today, 1000, 17)
    expect(expanded.width).toBeGreaterThan(collapsed.width)
    expect(expanded.height).toBeGreaterThan(collapsed.height)
  })
})
