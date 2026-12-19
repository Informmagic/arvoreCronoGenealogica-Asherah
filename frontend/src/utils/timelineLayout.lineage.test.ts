import { describe, expect, it } from 'vitest'
import { seed, type Marriage, type Person, type TreeData } from '../services/treeRepository'
import { colorDistance, distinctLineageColor, MIN_CROSSING_COLOR_DISTANCE, mixPigmentColors } from './colorMix'
import { lineage, makeLayout, marriageColor, personHistory, segmentsIntersect } from './timelineLayout'

describe('US-003 — Conectores SVG, distinção cromática em cruzamentos (BR08), sogros e modo foco (FR08)', () => {
  it('detecta interseções geométricas entre segmentos ortogonais e ignora segmentos disjuntos', () => {
    // Cruzamento ortogonal simples
    expect(segmentsIntersect({ x1: 0, y1: 50, x2: 100, y2: 50 }, { x1: 50, y1: 0, x2: 50, y2: 100 })).toBe(true)
    // Paralelos separados
    expect(segmentsIntersect({ x1: 0, y1: 20, x2: 100, y2: 20 }, { x1: 0, y1: 60, x2: 100, y2: 60 })).toBe(false)
    // Colineares com sobreposição
    expect(segmentsIntersect({ x1: 10, y1: 30, x2: 70, y2: 30 }, { x1: 50, y1: 30, x2: 120, y2: 30 })).toBe(true)
    // Disjuntos
    expect(segmentsIntersect({ x1: 0, y1: 0, x2: 20, y2: 0 }, { x1: 40, y1: 0, x2: 80, y2: 0 })).toBe(false)
  })

  it('BR08: distinctLineageColor preserva a cor base se não houver colisão e diferencia quando há colisão cromática', () => {
    const green = mixPigmentColors('#2563EB', '#EAB308')
    const orange = mixPigmentColors('#DC2626', '#FACC15')
    expect(distinctLineageColor(green, [orange])).toBe(green)

    const similarGreen = mixPigmentColors('#0284C7', '#EAB308')
    const resolved = distinctLineageColor(similarGreen, [green])
    expect(resolved).not.toBe(similarGreen)
    expect(colorDistance(resolved, green)).toBeGreaterThanOrEqual(MIN_CROSSING_COLOR_DISTANCE)
  })

  it('BR08: quando linhas conectoras de linhagens diferentes se cruzam no layout, todas recebem cores visivelmente distintas', () => {
    const today = '2026-12-18'
    const beatriz = seed.people.find(p => p.name === 'Beatriz Lima')!

    // Verifica tanto no estado padrão recolhido quanto com sogros de Beatriz expandidos
    for (const expanded of [new Set<string>(), new Set<string>([beatriz.id])]) {
      const layout = makeLayout(seed, expanded, today, 1050, 6.8)
      for (const [mA, mB] of layout.crossingPairs) {
        const colorA = layout.marriageColors.get(mA)!
        const colorB = layout.marriageColors.get(mB)!
        expect(colorDistance(colorA, colorB)).toBeGreaterThanOrEqual(MIN_CROSSING_COLOR_DISTANCE)
      }
    }
    // Com sogros de Beatriz expandidos, Antônio+Helena e João+Rosa cruzam e recebem cores distintas
    const expandedLayout = makeLayout(seed, new Set([beatriz.id]), today, 1050, 6.8)
    expect(expandedLayout.crossingPairs.length).toBeGreaterThan(0)
    const antonioHelena = seed.marriages.find(m => m.date === '1958-06-18')!
    const joaoRosa = seed.marriages.find(m => m.date === '1959-06-21')!
    expect(
      colorDistance(
        expandedLayout.marriageColors.get(antonioHelena.id)!,
        expandedLayout.marriageColors.get(joaoRosa.id)!,
      ),
    ).toBeGreaterThanOrEqual(MIN_CROSSING_COLOR_DISTANCE)
  })

  it('BR08: duas uniões artificiais com a mesma mistura RYB que se cruzam recebem cores distintas propagadas para personHistory', () => {
    const data: TreeData = {
      people: [
        { id: '00000000-0000-4000-8000-000000000001', name: 'Pai 1', birth: '1930-01-01', color: '#2563EB' },
        { id: '00000000-0000-4000-8000-000000000002', name: 'Mãe 1', birth: '1932-01-01', color: '#EAB308' },
        { id: '00000000-0000-4000-8000-000000000003', name: 'Pai 2', birth: '1931-01-01', color: '#2563EB' },
        { id: '00000000-0000-4000-8000-000000000004', name: 'Mãe 2', birth: '1933-01-01', color: '#EAB308' },
        { id: '00000000-0000-4000-8000-000000000005', name: 'Filho 1', birth: '1965-01-01', color: '#DC2626', parentMarriageId: '00000000-0000-4000-8000-000000000101' },
        { id: '00000000-0000-4000-8000-000000000006', name: 'Filho 2', birth: '1970-01-01', color: '#7C3AED', parentMarriageId: '00000000-0000-4000-8000-000000000102' },
      ],
      marriages: [
        { id: '00000000-0000-4000-8000-000000000101', spouseAId: '00000000-0000-4000-8000-000000000001', spouseBId: '00000000-0000-4000-8000-000000000002', date: '1955-01-01', status: 'ativo' },
        { id: '00000000-0000-4000-8000-000000000102', spouseAId: '00000000-0000-4000-8000-000000000003', spouseBId: '00000000-0000-4000-8000-000000000004', date: '1956-01-01', status: 'ativo' },
      ],
    }
    const layout = makeLayout(data, new Set(), '2026-12-18', 1000, 10)
    expect(layout.crossingPairs.length).toBeGreaterThan(0)
    const c1 = layout.marriageColors.get(data.marriages[0].id)!
    const c2 = layout.marriageColors.get(data.marriages[1].id)!
    expect(c1).toBe(marriageColor(data.marriages[0], data.people))
    expect(colorDistance(c1, c2)).toBeGreaterThanOrEqual(MIN_CROSSING_COLOR_DISTANCE)

    // personHistory consome a cor resolvida para consistência entre barra, borda e conector
    const pai2History = personHistory(data.people[2], data, layout.marriageColors)
    expect(pai2History.segments[1].color).toBe(c2)
  })

  it('FR08 (sogros recolhíveis): expande João Lima e Rosa Teixeira apenas quando Beatriz é expandida', () => {
    const beatriz = seed.people.find(p => p.name === 'Beatriz Lima')!
    const collapsed = makeLayout(seed, new Set(), '2026-12-18', 1000, 6.8)
    const expanded = makeLayout(seed, new Set([beatriz.id]), '2026-12-18', 1000, 6.8)

    expect(collapsed.rows.map(r => r.person.name)).not.toContain('João Lima')
    expect(expanded.rows.map(r => r.person.name)).toContain('João Lima')
    expect(expanded.rows.map(r => r.person.name)).toContain('Rosa Teixeira')
    expect(expanded.height).toBeGreaterThan(collapsed.height)
  })

  it('FR08 (modo foco geracional): focar no avô (Antônio) inclui filhos e netos, mantendo genros/noras atenuados', () => {
    const byName = new Map(seed.people.map(p => [p.name, p]))
    const antonioFocus = lineage(byName.get('Antônio Nogueira')!.id, seed)
    const names = [...antonioFocus].map(id => seed.people.find(p => p.id === id)!.name)

    // Linhagem direta + cônjuge próprio + filhos + netos
    for (const expected of ['Antônio Nogueira', 'Helena Andrade', 'Carlos Nogueira', 'Mariana Nogueira', 'Eduardo Nogueira', 'Lucas Nogueira', 'Sofia Nogueira', 'Mateus Nogueira', 'Rafael Mendes', 'Isabela Mendes']) {
      expect(names).toContain(expected)
    }
    // Genros, noras e sogros ficam fora do conjunto destacado (atenuados em opacity: 0.22)
    for (const muted of ['Beatriz Lima', 'Clara Vasconcelos', 'Roberto Mendes', 'João Lima', 'Rosa Teixeira']) {
      expect(names).not.toContain(muted)
    }
  })

  it('FR08 (modo foco geracional): focar no neto (Lucas) inclui pais e avós, excluindo irmãos, tios e primos', () => {
    const byName = new Map(seed.people.map(p => [p.name, p]))
    const lucasFocus = lineage(byName.get('Lucas Nogueira')!.id, seed)
    const names = [...lucasFocus].map(id => seed.people.find(p => p.id === id)!.name)

    for (const expected of ['Lucas Nogueira', 'Carlos Nogueira', 'Beatriz Lima', 'Antônio Nogueira', 'Helena Andrade', 'João Lima', 'Rosa Teixeira']) {
      expect(names).toContain(expected)
    }
    for (const muted of ['Sofia Nogueira', 'Mateus Nogueira', 'Mariana Nogueira', 'Eduardo Nogueira', 'Rafael Mendes', 'Isabela Mendes', 'Clara Vasconcelos', 'Roberto Mendes']) {
      expect(names).not.toContain(muted)
    }
  })

  it('FR33 / BR24: relação não conjugal não altera cor da barra dos genitores e genitor único posiciona filho na geração seguinte e funciona no modo foco', () => {
    const mae: Person = { id: '11111111-1111-4111-8111-111111111111', name: 'Bisavó', birth: '1900-01-01', color: '#EAB308' }
    const marido: Person = { id: '22222222-2222-4222-8222-222222222222', name: 'Marido Oficial', birth: '1898-01-01', color: '#2563EB' }
    const paiBio: Person = { id: '33333333-3333-4333-8333-333333333333', name: 'Pai Biológico', birth: '1899-01-01', color: '#DC2626' }
    const casOficial: Marriage = { id: '44444444-4444-4444-8444-444444444444', spouseAId: mae.id, spouseBId: marido.id, date: '1920-05-10', status: 'ativo' }
    const relExtra: Marriage = { id: '55555555-5555-4555-8555-555555555555', spouseAId: mae.id, spouseBId: paiBio.id, unionType: 'relacionamento_nao_conjugal', status: 'ativo' }
    const filhoExtra: Person = { id: '66666666-6666-4666-8666-666666666666', name: 'Avô Extra', birth: '1925-03-10', color: '#0D9488', parentMarriageId: relExtra.id }
    const filhaSolo: Person = { id: '77777777-7777-4777-8777-777777777777', name: 'Filha Natural', birth: '1916-07-01', birthPrecision: 'approx', color: '#DB2777', singleParentId: mae.id }

    const data: TreeData = { people: [mae, marido, paiBio, filhoExtra, filhaSolo], marriages: [casOficial, relExtra] }
    const layout = makeLayout(data, new Set(), '2026-12-19', 1000, 6.8)

    expect(layout.couples.map(m => m.id)).toEqual([casOficial.id])
    expect(layout.nonConjugalUnions.map(m => m.id)).toEqual([relExtra.id])

    // Barra da mãe muda APENAS para o casamento oficial (2 segmentos: individual + casamento), jamais para a relação não conjugal
    const histMae = personHistory(mae, data, layout.marriageColors)
    expect(histMae.segments).toHaveLength(2)
    expect(histMae.events.some(e => e.type === 'filho' && e.relatedPersonId === filhoExtra.id)).toBe(true)
    expect(histMae.events.some(e => e.type === 'filho' && e.relatedPersonId === filhaSolo.id)).toBe(true)

    // Barra do pai biológico mantém cor sólida (1 segmento) sem mistura conjugal
    const histPaiBio = personHistory(paiBio, data, layout.marriageColors)
    expect(histPaiBio.segments).toHaveLength(1)

    // Modo foco no filho extra destaca ambos os pais biológicos; modo foco na filha natural destaca a mãe solo
    const focoExtra = lineage(filhoExtra.id, data)
    expect(focoExtra.has(mae.id)).toBe(true)
    expect(focoExtra.has(paiBio.id)).toBe(true)
    expect(focoExtra.has(marido.id)).toBe(false)

    const focoSolo = lineage(filhaSolo.id, data)
    expect(focoSolo.has(mae.id)).toBe(true)
  })
})
