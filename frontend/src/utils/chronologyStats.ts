import {
  endOfMarriage,
  isConjugalUnion,
  spouseIds,
  type Marriage,
  type NuclearEvent,
  type Person,
  type TreeData,
} from '../services/treeRepository'
import { isApproximatePrecision, type DatePrecision } from './partialDate'
import { resolveDisplayName } from './personNames'

export interface DurationResult {
  years: number
  months: number
  approximate: boolean
}

function parseParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split('-').map(Number)
  return [y, m, d]
}

export function calculateDuration(
  startIso: string,
  endIso: string,
  startPrecision?: DatePrecision,
  endPrecision?: DatePrecision,
): DurationResult | null {
  if (endIso < startIso) return null
  const [sy, sm, sd] = parseParts(startIso)
  const [ey, em, ed] = parseParts(endIso)
  let totalMonths = (ey - sy) * 12 + (em - sm)
  if (ed < sd) totalMonths -= 1
  if (totalMonths < 0) totalMonths = 0
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    approximate: isApproximatePrecision(startPrecision) || isApproximatePrecision(endPrecision),
  }
}

export function formatAgeShort(duration: DurationResult): string {
  const prefix = duration.approximate ? '~' : ''
  if (duration.years === 0) {
    if (duration.approximate) return '~0 anos'
    if (duration.months === 0) return 'recém-nascido(a)'
    return duration.months === 1 ? '1 mês' : `${duration.months} meses`
  }
  return duration.years === 1 ? `${prefix}1 ano` : `${prefix}${duration.years} anos`
}

export function formatDurationVerbose(duration: DurationResult): string {
  const prefix = duration.approximate ? '~' : ''
  if (duration.approximate) {
    return duration.years === 1 ? '~1 ano' : `~${duration.years} anos`
  }
  if (duration.years === 0) {
    if (duration.months <= 0) return 'menos de 1 mês'
    return duration.months === 1 ? '1 mês' : `${duration.months} meses`
  }
  const yearPart = duration.years === 1 ? '1 ano' : `${duration.years} anos`
  if (duration.months === 0) return yearPart
  const monthPart = duration.months === 1 ? '1 mês' : `${duration.months} meses`
  return `${yearPart} e ${monthPart}`
}

export function getPersonLifeSummary(person: Person, today: string): string {
  const end = person.death ?? today
  const dur = calculateDuration(person.birth, end, person.birthPrecision, person.death ? person.deathPrecision : 'exact')
  if (!dur) return person.death ? 'Falecido(a)' : 'Em vida'
  return person.death ? `Viveu ${formatAgeShort(dur)}` : `Em vida · ${formatAgeShort(dur)}`
}

export function getParentsBirthSummary(person: Person, data: TreeData): string | undefined {
  const childName = resolveDisplayName(person)
  if (person.parentMarriageId) {
    const union = data.marriages.find(m => m.id === person.parentMarriageId)
    if (!union) return undefined
    const parents = spouseIds(union)
      .map(id => data.people.find(p => p.id === id))
      .filter((p): p is Person => Boolean(p))
    if (parents.length === 0) return undefined
    const parts = parents.map(parent => {
      const age = calculateDuration(parent.birth, person.birth, parent.birthPrecision, person.birthPrecision)
      const pName = resolveDisplayName(parent)
      return age ? `${pName} tinha ${formatAgeShort(age)}` : pName
    })
    return `No nascimento de ${childName}, ${parts.join(' e ')}.`
  }

  if (person.singleParentId) {
    const parent = data.people.find(p => p.id === person.singleParentId)
    if (!parent) return undefined
    const age = calculateDuration(parent.birth, person.birth, parent.birthPrecision, person.birthPrecision)
    const pName = resolveDisplayName(parent)
    return age
      ? `Filho(a) natural de ${pName} (tinha ${formatAgeShort(age)} no nascimento · outro genitor não declarado).`
      : `Filho(a) natural de ${pName} (outro genitor não declarado).`
  }

  return undefined
}

export function getUnionDurationSummary(m: Marriage, data: TreeData, today: string): string | undefined {
  if (!isConjugalUnion(m)) return 'Relação não conjugal · vínculo biológico'
  if (!m.date) return undefined
  const end = endOfMarriage(m, data.people) ?? today
  const endPrecision = m.separation
    ? m.separationPrecision
    : end !== today
      ? data.people.find(p => spouseIds(m).includes(p.id) && p.death === end)?.deathPrecision
      : 'exact'
  const dur = calculateDuration(m.date, end, m.datePrecision, endPrecision)
  if (!dur) return undefined
  const label = m.unionType === 'uniao_estavel' ? 'união estável' : 'casamento'
  return m.status === 'ativo'
    ? `${formatAgeShort(dur)} de ${label} (ativo)`
    : `${formatAgeShort(dur)} de ${label}`
}

export function getEventChronologyDetail(
  person: Person,
  event: NuclearEvent,
  data: TreeData,
  today: string,
): string | undefined {
  const personAge = calculateDuration(person.birth, event.date, person.birthPrecision, event.datePrecision)
  const ageText = personAge ? `Aos ${formatAgeShort(personAge)}` : undefined

  if (event.type === 'filho') {
    const child = data.people.find(p => p.id === event.relatedPersonId)
    if (!child) return ageText
    const union = event.marriageId ? data.marriages.find(m => m.id === event.marriageId) : undefined
    const coParent = union
      ? data.people.find(p => spouseIds(union).includes(p.id) && p.id !== person.id)
      : undefined
    const pName = resolveDisplayName(person).split(' ')[0]
    if (coParent) {
      const coAge = calculateDuration(coParent.birth, child.birth, coParent.birthPrecision, child.birthPrecision)
      const coName = resolveDisplayName(coParent).split(' ')[0]
      if (personAge && coAge) {
        return `${pName} tinha ${formatAgeShort(personAge)} e ${coName} tinha ${formatAgeShort(coAge)}`
      }
    }
    return personAge ? `${pName} tinha ${formatAgeShort(personAge)} (genitor único)` : ageText
  }

  if (event.type === 'casamento' && event.marriageId) {
    const m = data.marriages.find(item => item.id === event.marriageId)
    if (!m) return ageText
    const extras: string[] = []
    if (ageText) extras.push(ageText)
    const dur = getUnionDurationSummary(m, data, today)
    if (dur) extras.push(dur)
    const spouse = data.people.find(p => spouseIds(m).includes(p.id) && p.id !== person.id)
    if (spouse) {
      const older = person.birth <= spouse.birth ? person : spouse
      const younger = older.id === person.id ? spouse : person
      const diff = calculateDuration(older.birth, younger.birth, older.birthPrecision, younger.birthPrecision)
      if (diff && diff.years >= 1) {
        extras.push(`diferença de ${formatAgeShort(diff)}`)
      }
    }
    const nameAfter = m.spouseAId === person.id ? m.spouseANameAfter : m.spouseBNameAfter
    if (nameAfter) extras.push(`passou a assinar ${nameAfter}`)
    return extras.join(' · ')
  }

  if ((event.type === 'viuvez' || event.type === 'separacao') && event.marriageId) {
    const extras: string[] = []
    if (ageText) extras.push(ageText)
    // Find next conjugal union after this event, or death, or today
    const nextConjugal = data.marriages
      .filter(m => isConjugalUnion(m) && spouseIds(m).includes(person.id) && m.date && m.date > event.date)
      .sort((a, b) => a.date!.localeCompare(b.date!))[0]
    const phaseEnd = nextConjugal?.date ?? person.death ?? today
    const phaseEndPrec = nextConjugal ? nextConjugal.datePrecision : person.death ? person.deathPrecision : 'exact'
    const phaseDur = calculateDuration(event.date, phaseEnd, event.datePrecision, phaseEndPrec)
    if (phaseDur) {
      const noun = event.type === 'viuvez' ? 'de viuvez' : 'separado(a)'
      extras.push(nextConjugal ? `${formatAgeShort(phaseDur)} ${noun} até novo casamento` : `${formatAgeShort(phaseDur)} ${noun}`)
    }
    return extras.join(' · ')
  }

  return ageText
}
