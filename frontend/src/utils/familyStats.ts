import { isConjugalUnion, spouseIds, type Person, type TreeData } from '../services/treeRepository'
import { calculateDuration } from './chronologyStats'
import { getAllSearchableNames, resolveDisplayName } from './personNames'

export type PersonQuickFilter = 'all' | 'living' | 'deceased' | 'alerts'

export interface FamilyStatistics {
  totalPeople: number
  livingCount: number
  deceasedCount: number
  conjugalUnionsCount: number
  nonConjugalUnionsCount: number
  averageLifespanYears: number | null
  longestLived: { personId: string; name: string; years: number; living: boolean } | null
  averageAgeAtFirstMarriage: number | null
  averageParentAgeAtFirstChild: number | null
}

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function searchPeople(people: Person[], query: string): Person[] {
  const needle = normalizeSearchText(query)
  if (!needle) return []
  return people.filter(p => {
    const haystack = [
      ...getAllSearchableNames(p),
      p.birthPlace ?? '',
      p.deathPlace ?? '',
      p.occupation ?? '',
    ]
    return haystack.some(field => normalizeSearchText(field).includes(needle))
  })
}

export function matchesQuickFilter(person: Person, filter: PersonQuickFilter, alertPersonIds: Set<string>): boolean {
  if (filter === 'all') return true
  if (filter === 'living') return !person.death
  if (filter === 'deceased') return Boolean(person.death)
  return alertPersonIds.has(person.id)
}

function round1(values: number[]): number | null {
  if (values.length === 0) return null
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  return Math.round(avg * 10) / 10
}

export function computeFamilyStats(data: TreeData, todayIso: string): FamilyStatistics {
  const { people, marriages } = data
  const livingCount = people.filter(p => !p.death).length
  const deceasedCount = people.length - livingCount
  const conjugalUnionsCount = marriages.filter(isConjugalUnion).length
  const nonConjugalUnionsCount = marriages.length - conjugalUnionsCount

  const deceasedAges: number[] = []
  let longestLived: FamilyStatistics['longestLived'] = null

  for (const p of people) {
    const dur = calculateDuration(p.birth, p.death ?? todayIso, p.birthPrecision, p.death ? p.deathPrecision : 'exact')
    if (!dur) continue
    if (p.death) deceasedAges.push(dur.years)
    if (!longestLived || dur.years > longestLived.years) {
      longestLived = { personId: p.id, name: resolveDisplayName(p), years: dur.years, living: !p.death }
    }
  }

  const firstMarriageAges: number[] = []
  for (const p of people) {
    const first = marriages
      .filter(m => isConjugalUnion(m) && spouseIds(m).includes(p.id) && m.date)
      .sort((a, b) => a.date!.localeCompare(b.date!))[0]
    if (first?.date) {
      const dur = calculateDuration(p.birth, first.date, p.birthPrecision, first.datePrecision)
      if (dur) firstMarriageAges.push(dur.years)
    }
  }

  const firstChildAges: number[] = []
  for (const p of people) {
    const myUnions = new Set(marriages.filter(m => spouseIds(m).includes(p.id)).map(m => m.id))
    const children = people
      .filter(c => (c.parentMarriageId && myUnions.has(c.parentMarriageId)) || c.singleParentId === p.id)
      .sort((a, b) => a.birth.localeCompare(b.birth))
    if (children.length > 0) {
      const dur = calculateDuration(p.birth, children[0].birth, p.birthPrecision, children[0].birthPrecision)
      if (dur) firstChildAges.push(dur.years)
    }
  }

  return {
    totalPeople: people.length,
    livingCount,
    deceasedCount,
    conjugalUnionsCount,
    nonConjugalUnionsCount,
    averageLifespanYears: round1(deceasedAges),
    longestLived,
    averageAgeAtFirstMarriage: round1(firstMarriageAges),
    averageParentAgeAtFirstChild: round1(firstChildAges),
  }
}
