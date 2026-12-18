import { describe, expect, it } from 'vitest'
import { seed } from '../services/treeRepository'
import { personHistory } from './timelineLayout'

describe('US-004 — Restrição estrita de marcos nucleares dentro da barra (BR06)', () => {
  const byName = new Map(seed.people.map(p => [p.name, p]))

  it('Antônio (1ª geração): exibe casamento, nascimentos e óbito de filhos, e óbito próprio — NUNCA netos', () => {
    const antonio = byName.get('Antônio Nogueira')!
    const { events } = personHistory(antonio, seed)
    const relatedNames = events
      .map(e => seed.people.find(p => p.id === e.relatedPersonId)?.name)
      .filter(Boolean)

    expect(events.map(e => e.type)).toEqual([
      'casamento',   // Helena (1958)
      'filho',       // Carlos (1960)
      'filho',       // Mariana (1963)
      'filho',       // Eduardo (1968)
      'falecimento', // Eduardo (1998)
      'obito',       // Próprio (2014)
    ])
    expect(relatedNames).not.toContain('Lucas Nogueira')
    expect(relatedNames).not.toContain('Sofia Nogueira')
    expect(relatedNames).not.toContain('Mateus Nogueira')
    expect(relatedNames).not.toContain('Rafael Mendes')
    expect(relatedNames).not.toContain('Isabela Mendes')
  })

  it('Helena (1ª geração): exibe casamento, filhos, falecimento do filho Eduardo (1998) e viuvez de Antônio (2014) — NUNCA netos', () => {
    const helena = byName.get('Helena Andrade')!
    const { events } = personHistory(helena, seed)

    expect(events.some(e => e.type === 'viuvez' && e.date === '2014-08-05')).toBe(true)
    expect(events.some(e => e.type === 'falecimento' && e.date === '1998-07-04' && e.label.includes('Eduardo'))).toBe(true)
    expect(events.some(e => e.label.includes('Lucas') || e.label.includes('Sofia') || e.label.includes('Rafael'))).toBe(false)
  })

  it('Carlos (2ª geração): exibe 1º casamento, filhos, separação, óbito do pai Antônio, 2º casamento e Mateus — NUNCA irmão Eduardo nem cunhado Roberto', () => {
    const carlos = byName.get('Carlos Nogueira')!
    const { events } = personHistory(carlos, seed)

    expect(events.map(e => `${e.type}:${e.date}`)).toEqual([
      'casamento:1985-09-14',   // Beatriz
      'filho:1987-12-07',       // Lucas
      'filho:1992-05-25',       // Sofia
      'separacao:2012-03-12',   // Beatriz
      'falecimento:2014-08-05', // Pai Antônio
      'casamento:2016-08-10',   // Clara
      'filho:2018-09-14',       // Mateus
    ])
    expect(events.some(e => e.label.includes('Eduardo'))).toBe(false)
    expect(events.some(e => e.label.includes('Roberto'))).toBe(false)
    expect(events.some(e => e.label.includes('Mariana'))).toBe(false)
  })

  it('Lucas (3ª geração, solteiro): NUNCA exibe óbito de avô Antônio, tio Eduardo, irmãos Sofia/Mateus ou primos Rafael/Isabela', () => {
    const lucas = byName.get('Lucas Nogueira')!
    const { events } = personHistory(lucas, seed)

    // Ambos os pais (Carlos e Beatriz) estão vivos e Lucas é solteiro sem filhos → zero marcos internos
    expect(events).toHaveLength(0)
  })

  it('Rafael (3ª geração): exibe falecimento do pai Roberto (2020), e NUNCA avô Antônio, tio Eduardo, irmã Isabela ou primos', () => {
    const rafael = byName.get('Rafael Mendes')!
    const { events } = personHistory(rafael, seed)

    expect(events).toHaveLength(1)
    expect(events[0].type).toBe('falecimento')
    expect(events[0].date).toBe('2020-02-11')
    expect(events[0].label).toContain('Roberto Mendes')
  })

  it('Eduardo (falecido em 1998): NÃO exibe óbito do pai Antônio (2014) ocorrido após o próprio óbito', () => {
    const eduardo = byName.get('Eduardo Nogueira')!
    const { events } = personHistory(eduardo, seed)

    expect(events).toHaveLength(1)
    expect(events[0].type).toBe('obito')
    expect(events[0].date).toBe('1998-07-04')
  })
})
