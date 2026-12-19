import {
  endOfMarriage,
  isConjugalUnion,
  spouseIds,
  unionSortDate,
  type Marriage,
  type NuclearEvent,
  type Person,
  type TreeData,
} from '../services/treeRepository'
import { colorDistance, distinctLineageColor, fadeColor, MIN_CROSSING_COLOR_DISTANCE, mixPigmentColors } from './colorMix'
import { formatPartialDate, type DatePrecision } from './partialDate'
import { resolveDisplayName } from './personNames'

export interface LineSegment {
  x1: number
  y1: number
  x2: number
  y2: number
}

export function segmentsIntersect(a: LineSegment, b: LineSegment, eps = 1.5): boolean {
  const aMinX = Math.min(a.x1, a.x2), aMaxX = Math.max(a.x1, a.x2)
  const aMinY = Math.min(a.y1, a.y2), aMaxY = Math.max(a.y1, a.y2)
  const bMinX = Math.min(b.x1, b.x2), bMaxX = Math.max(b.x1, b.x2)
  const bMinY = Math.min(b.y1, b.y2), bMaxY = Math.max(b.y1, b.y2)
  if (aMaxX + eps < bMinX || bMaxX + eps < aMinX || aMaxY + eps < bMinY || bMaxY + eps < aMinY) return false

  const aHoriz = Math.abs(a.y1 - a.y2) <= eps
  const aVert = Math.abs(a.x1 - a.x2) <= eps
  const bHoriz = Math.abs(b.y1 - b.y2) <= eps
  const bVert = Math.abs(b.x1 - b.x2) <= eps

  if ((aHoriz && bVert) || (aVert && bHoriz)) return true
  if (aHoriz && bHoriz) return Math.abs(a.y1 - b.y1) <= eps
  if (aVert && bVert) return Math.abs(a.x1 - b.x1) <= eps

  const cross = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
    (qx - px) * (ry - py) - (qy - py) * (rx - px)
  const d1 = cross(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1)
  const d2 = cross(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2)
  const d3 = cross(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1)
  const d4 = cross(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2)
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))
}

export const ROW = 39, GROUP = 28, RULER = 40, PAD = 28, LABEL_GUTTER = 170
const ms = (date: string) => Date.parse(date)
export const formatDate = (date: string, precision?: DatePrecision) => formatPartialDate(date, precision)
export const yearOf = (date: string) => Number(date.slice(0, 4))
export const localToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function marriageColor(m: Marriage, people: Person[]) {
  const [a, b] = spouseIds(m).map(id => people.find(p => p.id === id)?.color ?? '#64748B')
  return m.colorOverride ?? mixPigmentColors(a, b)
}
export function suggestColor(data: TreeData, parentMarriageId?: string, except?: string, singleParentId?: string) {
  const parent = data.marriages.find(m => m.id === parentMarriageId)
  const used = new Set(
    data.people
      .filter(p => {
        if (p.id === except) return false
        if (parentMarriageId) return p.parentMarriageId === parentMarriageId || Boolean(parent && spouseIds(parent).includes(p.id))
        if (singleParentId) return p.singleParentId === singleParentId || p.id === singleParentId
        return !p.parentMarriageId && !p.singleParentId
      })
      .map(p => p.color.toLowerCase()),
  )
  return ['#0f766e', '#7c3aed', '#2563eb', '#be185d', '#b45309', '#047857', '#b91c1c', '#0369a1', ...Array.from({ length: 256 }, (_, i) => `#${(0x307a65 + i * 137).toString(16)}`)].find(c => !used.has(c)) ?? '#0f766e'
}

export function getBiologicalParents(p: Person, byId: Map<string, Person>, unionById: Map<string, Marriage>): Person[] {
  if (p.parentMarriageId) {
    const m = unionById.get(p.parentMarriageId)
    return m ? spouseIds(m).map(id => byId.get(id)!).filter(Boolean) : []
  }
  if (p.singleParentId) {
    const parent = byId.get(p.singleParentId)
    return parent ? [parent] : []
  }
  return []
}

export function makeLayout(data: TreeData, expanded: Set<string>, today: string, available: number, zoom: number) {
  const { people, marriages } = data
  const byId = new Map(people.map(p => [p.id, p]))
  const union = new Map(marriages.map(m => [m.id, m]))
  const parents = (p: Person) => getBiologicalParents(p, byId, union)
  function ancestors(p: Person, set: Set<string>, respectCollapsed = false) {
    if (respectCollapsed && p.lateral && !expanded.has(p.id)) return
    for (const parent of parents(p)) if (!set.has(parent.id)) { set.add(parent.id); ancestors(parent, set, respectCollapsed) }
  }
  const lateralAncestors = new Set<string>(), visibleAncestors = new Set<string>()
  people.filter(p => p.lateral).forEach(p => ancestors(p, expanded.has(p.id) ? visibleAncestors : lateralAncestors))
  const required = new Set<string>()
  for (const p of people) if (!lateralAncestors.has(p.id) && !p.lateral) {
    ancestors(p, required, true)
  }
  const visible = people.filter(p => !lateralAncestors.has(p.id) || visibleAncestors.has(p.id) || required.has(p.id))
  const visibleIds = new Set(visible.map(p => p.id))
  const generation = new Map(visible.map(p => [p.id, 0]))
  const allVisibleUnions = marriages
    .filter(m => spouseIds(m).every(id => visibleIds.has(id)))
    .sort((a, b) => unionSortDate(a, people).localeCompare(unionSortDate(b, people)))
  const couples = allVisibleUnions.filter(isConjugalUnion)
  const nonConjugalUnions = allVisibleUnions.filter(m => !isConjugalUnion(m))

  // Propagate generations through parent links and across conjugal spouses.
  for (let step = 0; step < visible.length; step++) {
    let changed = false
    const set = (id: string, n: number) => { if (n > generation.get(id)!) { generation.set(id, n); changed = true } }
    for (const p of visible) for (const parent of parents(p)) if (visibleIds.has(parent.id) && (!p.lateral || expanded.has(p.id))) set(p.id, generation.get(parent.id)! + 1)
    for (const m of couples) {
      if (spouseIds(m).some(id => generation.get(id)! >= visible.length)) continue
      const n = Math.max(...spouseIds(m).map(id => generation.get(id)!))
      set(m.spouseAId, n); set(m.spouseBId, n)
    }
    if (!changed) break
  }
  const rows: { person: Person; y: number }[] = []
  const groups: { number: number; y: number; count: number }[] = []
  let y = 0
  for (const g of [...new Set(generation.values())].sort((a, b) => a - b)) {
    const members = visible.filter(p => generation.get(p.id) === g)
    groups.push({ number: groups.length + 1, y, count: members.length })
    y += GROUP
    const pending = new Set(members.map(p => p.id))
    const neighbors = (id: string) => couples.filter(m => spouseIds(m).includes(id)).map(m => spouseIds(m).find(s => s !== id)!).filter(s => generation.get(s) === g)
    for (const p of members) {
      if (!pending.has(p.id)) continue
      const chain = [p.id]
      pending.delete(p.id)
      for (const end of ['left', 'right']) {
        let next: string | undefined
        while ((next = neighbors(end === 'left' ? chain[0] : chain[chain.length - 1]).find(id => pending.has(id)))) {
          pending.delete(next)
          if (end === 'left') chain.unshift(next); else chain.push(next)
        }
        if (end === 'left' && chain.length === 2 && neighbors(p.id).length === 1 && neighbors(chain[0]).length === 1) chain.reverse()
      }
      for (const id of chain) { rows.push({ person: byId.get(id)!, y }); y += ROW }
    }
  }
  const year = yearOf(today)
  const naturalStart = Math.min(year, ...visible.map(p => yearOf(p.birth)))
  const earliest = naturalStart === year && !visible.length ? year - 50 : Math.max(1, naturalStart - 5)
  const latest = Math.max(
    year,
    ...visible.flatMap(p => [yearOf(p.birth), p.death ? yearOf(p.death) : year]),
    ...allVisibleUnions.flatMap(m => [m.date ? yearOf(m.date) : year, m.separation ? yearOf(m.separation) : year]),
  ) + 5
  const yearDate = (n: number) => `${String(n).padStart(4, '0')}-01-01`
  const start = ms(yearDate(earliest)), stop = ms(yearDate(latest))
  const width = Math.max(310, available, zoom * (latest - earliest) + PAD + LABEL_GUTTER)
  const x = (date: string) => PAD + (ms(date) - start) / (stop - start) * (width - PAD - LABEL_GUTTER)
  const density = (width - PAD - LABEL_GUTTER) / (latest - earliest)
  const interval = density >= 36 ? 1 : density >= 13 ? 5 : density >= 5 ? 10 : Math.max(20, Math.ceil(60 / density / 10) * 10)
  const ticks = []
  for (let n = Math.ceil(earliest / interval) * interval; n <= latest; n += interval) ticks.push({ year: n, x: x(yearDate(n)) })

  // BR08: Detecta cruzamentos geométricos entre conectores de linhagens diferentes
  // e garante cores visivelmente distintas entre uniões cujas linhas se cruzam.
  const yById = new Map(rows.map(row => [row.person.id, row.y + ROW / 2]))
  const segmentsByMarriage = new Map<string, LineSegment[]>()
  for (const m of couples) {
    const [a, b] = spouseIds(m)
    const y1 = yById.get(a)
    const y2 = yById.get(b)
    if (y1 === undefined || y2 === undefined || !m.date) continue
    const x1 = x(m.date)
    const mid = (y1 + y2) / 2
    const segs: LineSegment[] = [{ x1, y1, x2: x1, y2 }]
    for (const row of rows) {
      const child = row.person
      if (child.parentMarriageId !== m.id || (child.lateral && !expanded.has(child.id))) continue
      const x2 = x(child.birth)
      const y3 = row.y + ROW / 2
      const elbow = x1 + (x2 - x1) * 0.54
      segs.push(
        { x1, y1: mid, x2: elbow, y2: mid },
        { x1: elbow, y1: mid, x2: elbow, y2: y3 },
        { x1: elbow, y1: y3, x2, y2: y3 },
      )
    }
    segmentsByMarriage.set(m.id, segs)
  }

  for (const m of nonConjugalUnions) {
    const [a, b] = spouseIds(m)
    const y1 = yById.get(a)
    const y2 = yById.get(b)
    if (y1 === undefined || y2 === undefined) continue
    const segs: LineSegment[] = []
    for (const row of rows) {
      const child = row.person
      if (child.parentMarriageId !== m.id || (child.lateral && !expanded.has(child.id))) continue
      const x2 = x(child.birth)
      const y3 = row.y + ROW / 2
      const elbow = Math.max(PAD, x2 - 18)
      segs.push(
        { x1: elbow, y1, x2: elbow, y2: y3 },
        { x1: elbow, y1: y2, x2: elbow, y2: y3 },
        { x1: elbow, y1: y3, x2, y2: y3 },
      )
    }
    segmentsByMarriage.set(m.id, segs)
  }

  const crossingPairs: [string, string][] = []
  const crossingNeighbors = new Map<string, Set<string>>()
  for (let i = 0; i < allVisibleUnions.length; i++) {
    const mA = allVisibleUnions[i]
    const segsA = segmentsByMarriage.get(mA.id) ?? []
    for (let j = i + 1; j < allVisibleUnions.length; j++) {
      const mB = allVisibleUnions[j]
      const segsB = segmentsByMarriage.get(mB.id) ?? []
      const crosses = segsA.some(sa => segsB.some(sb => segmentsIntersect(sa, sb)))
      if (crosses) {
        crossingPairs.push([mA.id, mB.id])
        if (!crossingNeighbors.has(mA.id)) crossingNeighbors.set(mA.id, new Set())
        if (!crossingNeighbors.has(mB.id)) crossingNeighbors.set(mB.id, new Set())
        crossingNeighbors.get(mA.id)!.add(mB.id)
        crossingNeighbors.get(mB.id)!.add(mA.id)
      }
    }
  }

  const marriageColors = new Map<string, string>(marriages.map(m => [m.id, marriageColor(m, people)]))
  const assigned = new Set<string>()
  for (const m of allVisibleUnions) {
    const base = marriageColors.get(m.id) ?? marriageColor(m, people)
    const neighbors = [...(crossingNeighbors.get(m.id) ?? [])].filter(id => assigned.has(id))
    const avoid = neighbors.map(id => marriageColors.get(id)!).filter(Boolean)
    const collides = avoid.some(other => colorDistance(base, other) < MIN_CROSSING_COLOR_DISTANCE)
    if (collides) {
      marriageColors.set(m.id, distinctLineageColor(base, avoid, MIN_CROSSING_COLOR_DISTANCE))
    }
    assigned.add(m.id)
  }

  return {
    rows,
    groups,
    height: y,
    width,
    x,
    ticks,
    todayX: x(today),
    couples,
    nonConjugalUnions,
    marriageColors,
    crossingPairs,
  }
}

export function personHistory(person: Person, data: TreeData, resolvedMarriageColors?: Map<string, string>) {
  const events: NuclearEvent[] = []
  const segments = [{ date: person.birth, color: person.color }]
  const add = (
    type: NuclearEvent['type'],
    date: string | undefined,
    label: string,
    relatedPersonId?: string,
    marriageId?: string,
    datePrecision?: DatePrecision,
  ) => {
    if (!date || date < person.birth || (person.death && date > person.death)) return
    events.push({
      id: `${person.id}:${type}:${relatedPersonId ?? ''}:${marriageId ?? ''}:${date}`,
      personId: person.id,
      relatedPersonId,
      marriageId,
      date,
      datePrecision,
      type,
      label,
    })
  }
  const unions = data.marriages
    .filter(m => spouseIds(m).includes(person.id))
    .sort((a, b) => unionSortDate(a, data.people).localeCompare(unionSortDate(b, data.people)))

  for (const m of unions) {
    const spouse = data.people.find(p => spouseIds(m).includes(p.id) && p.id !== person.id)
    if (!spouse) continue
    const spouseName = resolveDisplayName(spouse)
    if (isConjugalUnion(m) && m.date) {
      const unionWord = m.unionType === 'uniao_estavel' ? 'União estável com' : 'Casamento com'
      add('casamento', m.date, `${unionWord} ${spouseName}`, spouse.id, m.id, m.datePrecision)
      segments.push({ date: m.date, color: resolvedMarriageColors?.get(m.id) ?? marriageColor(m, data.people) })
      const end = endOfMarriage(m, data.people)
      if (end && (!person.death || end <= person.death) && (m.separation === end || spouse.death === end)) {
        const separated = m.separation === end
        add(
          separated ? 'separacao' : 'viuvez',
          end,
          separated ? `Separação de ${spouseName}` : `Viuvez · falecimento de ${spouseName}`,
          spouse.id,
          m.id,
          separated ? m.separationPrecision : spouse.deathPrecision,
        )
        segments.push({ date: end, color: fadeColor(person.color) })
      }
    }
    // Children from BOTH conjugal and non-conjugal unions are immediate nuclear events (BR06 + BR24)
    for (const child of data.people.filter(p => p.parentMarriageId === m.id)) {
      const childName = resolveDisplayName(child)
      add('filho', child.birth, `Nascimento de ${childName}`, child.id, m.id, child.birthPrecision)
      add('falecimento', child.death, `Falecimento de ${childName} (filho/a)`, child.id, m.id, child.deathPrecision)
    }
  }

  // Single-parent children (FR33 / BR24)
  for (const child of data.people.filter(p => p.singleParentId === person.id)) {
    const childName = resolveDisplayName(child)
    add('filho', child.birth, `Nascimento de ${childName}`, child.id, undefined, child.birthPrecision)
    add('falecimento', child.death, `Falecimento de ${childName} (filho/a)`, child.id, undefined, child.deathPrecision)
  }

  // Direct ascendants (2-parent union OR single parent)
  const parentUnion = data.marriages.find(m => m.id === person.parentMarriageId)
  if (parentUnion) {
    for (const parent of data.people.filter(p => spouseIds(parentUnion).includes(p.id))) {
      add('falecimento', parent.death, `Falecimento de ${resolveDisplayName(parent)} (ascendente direto)`, parent.id, parentUnion.id, parent.deathPrecision)
    }
  } else if (person.singleParentId) {
    const singleParent = data.people.find(p => p.id === person.singleParentId)
    if (singleParent) {
      add('falecimento', singleParent.death, `Falecimento de ${resolveDisplayName(singleParent)} (ascendente direto)`, singleParent.id, undefined, singleParent.deathPrecision)
    }
  }

  add('obito', person.death, `Óbito de ${resolveDisplayName(person)}`, undefined, undefined, person.deathPrecision)
  return { segments: segments.sort((a, b) => a.date.localeCompare(b.date)), events: events.sort((a, b) => a.date.localeCompare(b.date)) }
}

export function lineage(id: string, data: TreeData) {
  const ids = new Set([id])
  for (const direction of ['up', 'down']) {
    const seen = new Set<string>()
    const visit = (current: string) => {
      if (seen.has(current)) return
      seen.add(current); ids.add(current)
      const currentPerson = data.people.find(p => p.id === current)
      const next = direction === 'up'
        ? [
            ...data.marriages.filter(m => currentPerson?.parentMarriageId === m.id).flatMap(spouseIds),
            ...(currentPerson?.singleParentId ? [currentPerson.singleParentId] : []),
          ]
        : data.people
            .filter(
              p =>
                p.singleParentId === current ||
                data.marriages.some(m => m.id === p.parentMarriageId && spouseIds(m).includes(current)),
            )
            .map(p => p.id)
      next.forEach(visit)
    }
    visit(id)
  }
  data.marriages.filter(m => isConjugalUnion(m) && spouseIds(m).includes(id)).flatMap(spouseIds).forEach(s => ids.add(s))
  return ids
}
