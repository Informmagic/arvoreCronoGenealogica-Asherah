import { describe, expect, it } from 'vitest'
import { seed, type Marriage, type Person, type TreeData } from '../services/treeRepository'
import { checkTreeConsistency } from './consistencyChecker'

describe('US-014 — consistencyChecker (Verificador de Consistência Genealógica não bloqueante)', () => {
  it('retorna 0 alertas para a massa inicial padrão (Família Nogueira)', () => {
    expect(checkTreeConsistency(seed, '2026-12-19')).toEqual([])
  })

  it('detecta todas as categorias de anomalias cronológicas (genitor jovem/idoso, pós-óbito, união < 14, vivo > 115, separação inválida)', () => {
    const p1: Person = { id: '11111111-1111-4111-8111-111111111111', name: 'Centenário', birth: '1890-01-01', color: '#2563EB' }
    const p2: Person = { id: '22222222-2222-4222-8222-222222222222', name: 'Mãe Jovem', birth: '1980-01-01', death: '1995-01-01', color: '#EAB308' }
    const p3: Person = { id: '33333333-3333-4333-8333-333333333333', name: 'Pai Idoso', birth: '1925-01-01', color: '#DC2626' }
    const m1: Marriage = {
      id: '44444444-4444-4444-8444-444444444444',
      spouseAId: p2.id,
      spouseBId: p3.id,
      date: '1992-01-01', // p2 tinha 12 anos (< 14)
      separation: '1991-06-01', // separação anterior ao casamento
      status: 'separado',
    }
    const childYoung: Person = {
      id: '55555555-5555-4555-8555-555555555555',
      name: 'Filho Anômalo',
      birth: '1990-01-01', // p2 tinha 10 anos (< 12), p3 tinha 60 (> 55)
      color: '#0D9488',
      parentMarriageId: m1.id,
    }
    const childAfterDeath: Person = {
      id: '66666666-6666-4666-8666-666666666666',
      name: 'Filho Pós-Óbito',
      birth: '1997-01-01', // 2 anos após óbito de p2
      color: '#DB2777',
      singleParentId: p2.id,
    }

    const data: TreeData = { people: [p1, p2, p3, childYoung, childAfterDeath], marriages: [m1] }
    const issues = checkTreeConsistency(data, '2026-12-19')
    const codes = new Set(issues.map(i => i.code))

    expect(codes.has('LIVING_OVER_115')).toBe(true)
    expect(codes.has('PARENT_TOO_YOUNG')).toBe(true)
    expect(codes.has('PARENT_OLD_AT_BIRTH')).toBe(true)
    expect(codes.has('CHILD_AFTER_PARENT_DEATH')).toBe(true)
    expect(codes.has('YOUNG_OR_POSTHUMOUS_MARRIAGE')).toBe(true)
    expect(codes.has('SEPARATION_INVALID')).toBe(true)
  })

  it('BR24: NÃO dispara falso alerta de casamento < 14 anos em relação não conjugal nem em parto aos 14 anos de mãe solo', () => {
    const trisavo: Person = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Trisavó Ventre Livre',
      birth: '1875-07-01',
      birthPrecision: 'approx',
      death: '1945-07-01',
      deathPrecision: 'year_only',
      color: '#EAB308',
    }
    const paiBio: Person = {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Pai Biológico',
      birth: '1870-07-01',
      birthPrecision: 'approx',
      death: '1930-07-01',
      deathPrecision: 'year_only',
      color: '#2563EB',
    }
    const relNaoConjugal: Marriage = {
      id: '33333333-3333-4333-8333-333333333333',
      spouseAId: trisavo.id,
      spouseBId: paiBio.id,
      unionType: 'relacionamento_nao_conjugal',
      status: 'ativo',
    }
    const avo: Person = {
      id: '44444444-4444-4444-8444-444444444444',
      name: 'Avó Filha Natural',
      birth: '1889-07-01',
      birthPrecision: 'year_only',
      death: '1970-07-01',
      deathPrecision: 'year_only',
      color: '#0D9488',
      parentMarriageId: relNaoConjugal.id,
    }

    const issues = checkTreeConsistency({ people: [trisavo, paiBio, avo], marriages: [relNaoConjugal] }, '2026-12-19')
    expect(issues).toEqual([])
  })
})
