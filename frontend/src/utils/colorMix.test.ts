import { describe, expect, it } from 'vitest'
import { seed } from '../services/treeRepository'
import { fadeColor, getReadableTextColor, mixPigmentColors } from './colorMix'
import { personHistory, suggestColor } from './timelineLayout'

function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2
  const h = !d ? 0 : max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  return [((h * 60) + 360) % 360, s * 100, l * 100]
}

describe('US-002 — Motor de mistura subtrativa RYB, desbotamento HSL e contraste', () => {
  it('BR01: mistura Azul + Amarelo → Verde (não cinza)', () => {
    const mixed = mixPigmentColors('#2563EB', '#EAB308')
    const [h, s] = hexToHsl(mixed)
    expect(h).toBeGreaterThanOrEqual(85)
    expect(h).toBeLessThanOrEqual(165)
    expect(s).toBeGreaterThan(35)
  })

  it('BR01: mistura Vermelho + Amarelo → Laranja', () => {
    const mixed = mixPigmentColors('#DC2626', '#FACC15')
    const [h, s] = hexToHsl(mixed)
    expect(h).toBeGreaterThanOrEqual(15)
    expect(h).toBeLessThanOrEqual(48)
    expect(s).toBeGreaterThan(45)
  })

  it('BR01: mistura Azul + Vermelho → Roxo', () => {
    for (const blue of ['#2563EB', '#0284C7']) {
      const mixed = mixPigmentColors(blue, '#DC2626')
      const [h, s] = hexToHsl(mixed)
      expect(h).toBeGreaterThanOrEqual(250)
      expect(h).toBeLessThanOrEqual(320)
      expect(s).toBeGreaterThan(35)
    }
  })

  it('BR01: mistura é comutativa e preserva cor idêntica quando hexA === hexB', () => {
    expect(mixPigmentColors('#2563EB', '#2563EB')).toBe('#2563EB')
    const [h1] = hexToHsl(mixPigmentColors('#2563EB', '#EAB308'))
    const [h2] = hexToHsl(mixPigmentColors('#EAB308', '#2563EB'))
    expect(Math.abs(h1 - h2)).toBeLessThan(2)
  })

  it('BR02: fadeColor mantém matiz original com saturação 25–35% e luminosidade 72–78%', () => {
    for (const color of ['#2563EB', '#EAB308', '#DC2626', '#FACC15', '#0284C7']) {
      const [origH] = hexToHsl(color)
      const faded = fadeColor(color)
      const [h, s, l] = hexToHsl(faded)
      const hueDiff = Math.min(Math.abs(h - origH), 360 - Math.abs(h - origH))
      expect(hueDiff).toBeLessThan(4)
      expect(s).toBeGreaterThanOrEqual(25)
      expect(s).toBeLessThanOrEqual(35)
      expect(l).toBeGreaterThanOrEqual(72)
      expect(l).toBeLessThanOrEqual(78)
    }
  })

  it('BR04: getReadableTextColor retorna texto escuro (#0F172A) em fundos claros/amarelos/desbotados e branco (#FFFFFF) em fundos escuros', () => {
    expect(getReadableTextColor('#FACC15')).toBe('#0F172A')
    expect(getReadableTextColor('#EAB308')).toBe('#0F172A')
    expect(getReadableTextColor(fadeColor('#DC2626'))).toBe('#0F172A')
    expect(getReadableTextColor(fadeColor('#2563EB'))).toBe('#0F172A')

    expect(getReadableTextColor('#2563EB')).toBe('#FFFFFF')
    expect(getReadableTextColor('#DC2626')).toBe('#FFFFFF')
    expect(getReadableTextColor(mixPigmentColors('#2563EB', '#DC2626'))).toBe('#FFFFFF')
  })

  it('FR04 & BR03: segmentação cronológica cobre solteiro, casamento, viuvez, separação e recasamento a partir da cor base original', () => {
    const byName = new Map(seed.people.map(p => [p.name, p]))

    // Eduardo: solteiro → apenas 1 segmento sólido na cor individual
    const eduardo = byName.get('Eduardo Nogueira')!
    const eduHistory = personHistory(eduardo, seed)
    expect(eduHistory.segments).toEqual([{ date: '1968-02-19', color: '#EA580C' }])

    // Helena: Amarelo → Verde (casamento 1958) → Amarelo desbotado (viuvez 05/08/2014)
    const helena = byName.get('Helena Andrade')!
    const helenaHistory = personHistory(helena, seed)
    expect(helenaHistory.segments).toEqual([
      { date: '1936-07-28', color: '#EAB308' },
      { date: '1958-06-18', color: mixPigmentColors('#2563EB', '#EAB308') },
      { date: '2014-08-05', color: fadeColor('#EAB308') },
    ])

    // Carlos: Vermelho → Laranja (1º casamento 1985) → Vermelho desbotado (separação 2012) → Roxo (2º casamento 2016 usando Vermelho ORIGINAL + Azul de Clara)
    const carlos = byName.get('Carlos Nogueira')!
    const carlosHistory = personHistory(carlos, seed)
    expect(carlosHistory.segments).toEqual([
      { date: '1960-04-10', color: '#DC2626' },
      { date: '1985-09-14', color: mixPigmentColors('#DC2626', '#FACC15') },
      { date: '2012-03-12', color: fadeColor('#DC2626') },
      { date: '2016-08-10', color: mixPigmentColors('#DC2626', '#2563EB') },
    ])

    // Mariana: Azul → Roxo (1990) → Azul desbotado (viuvez 11/02/2020)
    const mariana = byName.get('Mariana Nogueira')!
    const marianaHistory = personHistory(mariana, seed)
    expect(marianaHistory.segments).toEqual([
      { date: '1963-11-03', color: '#0284C7' },
      { date: '1990-05-20', color: mixPigmentColors('#0284C7', '#DC2626') },
      { date: '2020-02-11', color: fadeColor('#0284C7') },
    ])
  })

  it('BR07: suggestColor nunca repete a cor individual dos pais nem dos irmãos da mesma união', () => {
    const parentMarriage = seed.marriages[0] // Antônio (#2563EB) + Helena (#EAB308), filhos: Carlos (#DC2626), Mariana (#0284C7), Eduardo (#EA580C)
    const suggested = suggestColor(seed, parentMarriage.id).toLowerCase()
    const forbidden = new Set(['#2563eb', '#eab308', '#dc2626', '#0284c7', '#ea580c'])
    expect(forbidden.has(suggested)).toBe(false)
  })
})
