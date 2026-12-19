import { isConjugalUnion, spouseIds, type Marriage, type Person, type TreeData } from '../services/treeRepository'
import { calculateDuration, formatDurationVerbose, type DurationResult } from './chronologyStats'
import { resolveDisplayName } from './personNames'

export interface CoexistenceResult {
  overlapped: boolean
  startDate?: string
  endDate?: string
  duration?: DurationResult
  gapDuration?: DurationResult
  summary: string
}

export interface KinshipStep {
  personId: string
  name: string
  relationFromPrev?: string
}

export interface KinshipResult {
  connected: boolean
  label: string
  headline: string
  path: KinshipStep[]
  hasMultiplePaths: boolean
  coexistence: CoexistenceResult
}

export function calculateCoexistence(personA: Person, personB: Person, todayIso: string): CoexistenceResult {
  const endA = personA.death ?? todayIso
  const endB = personB.death ?? todayIso
  const startIsA = personA.birth >= personB.birth
  const overlapStart = startIsA ? personA.birth : personB.birth
  const startPrec = startIsA ? personA.birthPrecision : personB.birthPrecision

  const endIsA = endA <= endB
  const overlapEnd = endIsA ? endA : endB
  const endPrec = endIsA
    ? personA.death ? personA.deathPrecision : 'exact'
    : personB.death ? personB.deathPrecision : 'exact'

  if (overlapStart <= overlapEnd) {
    const duration = calculateDuration(overlapStart, overlapEnd, startPrec, endPrec) ?? { years: 0, months: 0, approximate: false }
    const startYear = overlapStart.slice(0, 4)
    const endYear = overlapEnd.slice(0, 4)
    const bothAlive = !personA.death && !personB.death
    const period = bothAlive ? `${startYear}–hoje` : `${startYear}–${endYear}`
    return {
      overlapped: true,
      startDate: overlapStart,
      endDate: overlapEnd,
      duration,
      summary: `Conviveram ${formatDurationVerbose(duration)} (${period})`,
    }
  }

  const earlierEnd = endA < personB.birth ? endA : endB
  const earlierPrec = endA < personB.birth ? personA.deathPrecision : personB.deathPrecision
  const laterStart = endA < personB.birth ? personB.birth : personA.birth
  const laterPrec = endA < personB.birth ? personB.birthPrecision : personA.birthPrecision
  const gapDuration = calculateDuration(earlierEnd, laterStart, earlierPrec, laterPrec) ?? undefined

  return {
    overlapped: false,
    gapDuration,
    summary: gapDuration
      ? `Não viveram na mesma época (intervalo de ${formatDurationVerbose(gapDuration)})`
      : 'Não viveram na mesma época',
  }
}

function biologicalParentIds(person: Person, marriageById: Map<string, Marriage>): string[] {
  if (person.parentMarriageId) {
    const m = marriageById.get(person.parentMarriageId)
    return m ? spouseIds(m) : []
  }
  return person.singleParentId ? [person.singleParentId] : []
}

function ancestorDepthMap(startId: string, byId: Map<string, Person>, marriageById: Map<string, Marriage>): Map<string, { depth: number; path: string[] }> {
  const map = new Map<string, { depth: number; path: string[] }>([[startId, { depth: 0, path: [startId] }]])
  const queue: string[] = [startId]
  while (queue.length > 0) {
    const current = queue.shift()!
    const info = map.get(current)!
    if (info.depth >= 12) continue
    const person = byId.get(current)
    if (!person) continue
    for (const pid of biologicalParentIds(person, marriageById)) {
      if (!map.has(pid)) {
        map.set(pid, { depth: info.depth + 1, path: [...info.path, pid] })
        queue.push(pid)
      }
    }
  }
  return map
}

function nameBloodRelation(upFromA: number, downToB: number, sharedParentsCount: number, maxParentsCount: number): string {
  // B is relative of A (path goes A -> up upFromA -> LCA -> down downToB -> B)
  if (upFromA === 0 && downToB === 0) return 'Mesma pessoa'
  if (downToB === 0) {
    if (upFromA === 1) return 'Pai / Mãe'
    if (upFromA === 2) return 'Avô / Avó'
    if (upFromA === 3) return 'Bisavô / Bisavó'
    if (upFromA === 4) return 'Trisavô / Trisavó'
    if (upFromA === 5) return 'Tetravô / Tetravó'
    return `Ascendente (${upFromA} gerações)`
  }
  if (upFromA === 0) {
    if (downToB === 1) return 'Filho(a)'
    if (downToB === 2) return 'Neto(a)'
    if (downToB === 3) return 'Bisneto(a)'
    if (downToB === 4) return 'Trineto(a)'
    return `Descendente (${downToB} gerações)`
  }
  if (upFromA === 1 && downToB === 1) {
    return sharedParentsCount === 1 && maxParentsCount >= 2 ? 'Meio-irmão / Meia-irmã' : 'Irmão / Irmã'
  }
  if (upFromA === 2 && downToB === 1) return 'Tio(a)'
  if (upFromA === 1 && downToB === 2) return 'Sobrinho(a)'
  if (upFromA === 3 && downToB === 1) return 'Tio-avô / Tia-avó'
  if (upFromA === 1 && downToB === 3) return 'Sobrinho-neto / Sobrinha-neta'
  if (upFromA === downToB) {
    return `Primo(a) de ${upFromA - 1}º grau`
  }
  const degree = Math.min(upFromA, downToB) - 1
  const removed = Math.abs(upFromA - downToB)
  if (degree === 0) {
    return upFromA > downToB ? `Tio(a) (${removed}ª geração acima)` : `Sobrinho(a) (${removed}ª geração abaixo)`
  }
  return `Primo(a) de ${degree}º grau (${removed}ª geração ${upFromA > downToB ? 'acima' : 'abaixo'})`
}

interface Edge {
  to: string
  kind: 'up' | 'down' | 'spouse' | 'ex-spouse'
  edgeLabel: string
}

export function calculateKinship(personAId: string, personBId: string, data: TreeData, todayIso: string): KinshipResult | null {
  const byId = new Map(data.people.map(p => [p.id, p]))
  const marriageById = new Map(data.marriages.map(m => [m.id, m]))
  const personA = byId.get(personAId)
  const personB = byId.get(personBId)
  if (!personA || !personB) return null

  const nameA = resolveDisplayName(personA)
  const nameB = resolveDisplayName(personB)
  const coexistence = calculateCoexistence(personA, personB, todayIso)

  if (personAId === personBId) {
    return {
      connected: true,
      label: 'Mesma pessoa',
      headline: `${nameA} é a mesma pessoa selecionada.`,
      path: [{ personId: personAId, name: nameA }],
      hasMultiplePaths: false,
      coexistence,
    }
  }

  // 1. Check blood kinship via Lowest Common Ancestor (LCA)
  const ancA = ancestorDepthMap(personAId, byId, marriageById)
  const ancB = ancestorDepthMap(personBId, byId, marriageById)
  const common: { lca: string; up: number; down: number; total: number }[] = []

  for (const [id, infoA] of ancA.entries()) {
    const infoB = ancB.get(id)
    if (infoB) {
      common.push({ lca: id, up: infoA.depth, down: infoB.depth, total: infoA.depth + infoB.depth })
    }
  }

  if (common.length > 0) {
    common.sort((x, y) => x.total - y.total || x.up - y.up)
    const best = common[0]
    const sameDepthLcas = common.filter(c => c.up === best.up && c.down === best.down)
    const parentsA = biologicalParentIds(personA, marriageById)
    const parentsB = biologicalParentIds(personB, marriageById)
    const sharedDirectParents = parentsA.filter(id => parentsB.includes(id)).length
    const maxParents = Math.max(parentsA.length, parentsB.length)

    // True multiple distinct genealogical paths (excluding normal 2-parent couple sharing same 2 parents at depth 1)
    const hasMultiplePaths =
      best.up === 1 && best.down === 1
        ? false
        : sameDepthLcas.length > 2 || (sameDepthLcas.length === 2 && !data.marriages.some(m => spouseIds(m).includes(sameDepthLcas[0].lca) && spouseIds(m).includes(sameDepthLcas[1].lca)))

    const label = nameBloodRelation(best.up, best.down, sharedDirectParents, maxParents)
    const upPath = ancA.get(best.lca)!.path
    const downPath = [...ancB.get(best.lca)!.path].reverse().slice(1)
    const fullIds = [...upPath, ...downPath]

    const path: KinshipStep[] = fullIds.map((id, idx) => {
      const p = byId.get(id)!
      let relationFromPrev: string | undefined
      if (idx > 0) {
        relationFromPrev = idx < upPath.length ? 'genitor de' : 'filho(a) de'
      }
      return { personId: id, name: resolveDisplayName(p), relationFromPrev }
    })

    return {
      connected: true,
      label,
      headline: `${nameB} é ${label.toLowerCase()} de ${nameA}.`,
      path,
      hasMultiplePaths,
      coexistence,
    }
  }

  // 2. Affinity / Marriage BFS fallback
  const adj = new Map<string, Edge[]>()
  const pushEdge = (from: string, edge: Edge) => {
    const list = adj.get(from) ?? []
    list.push(edge)
    adj.set(from, list)
  }

  for (const p of data.people) {
    for (const pid of biologicalParentIds(p, marriageById)) {
      pushEdge(p.id, { to: pid, kind: 'up', edgeLabel: 'genitor' })
      pushEdge(pid, { to: p.id, kind: 'down', edgeLabel: 'filho(a)' })
    }
  }
  for (const m of data.marriages) {
    if (!isConjugalUnion(m)) continue
    const kind = m.status === 'separado' ? 'ex-spouse' : 'spouse'
    const edgeLabel = kind === 'ex-spouse' ? 'ex-cônjuge' : 'cônjuge'
    pushEdge(m.spouseAId, { to: m.spouseBId, kind, edgeLabel })
    pushEdge(m.spouseBId, { to: m.spouseAId, kind, edgeLabel })
  }

  const visited = new Set<string>([personAId])
  const queue: { id: string; kinds: Edge['kind'][]; steps: KinshipStep[] }[] = [
    { id: personAId, kinds: [], steps: [{ personId: personAId, name: nameA }] },
  ]

  while (queue.length > 0) {
    const curr = queue.shift()!
    if (curr.steps.length > 10) continue
    for (const edge of adj.get(curr.id) ?? []) {
      if (visited.has(edge.to)) continue
      visited.add(edge.to)
      const nextPerson = byId.get(edge.to)
      if (!nextPerson) continue
      const nextKinds = [...curr.kinds, edge.kind]
      const nextSteps = [...curr.steps, { personId: edge.to, name: resolveDisplayName(nextPerson), relationFromPrev: edge.edgeLabel }]
      if (edge.to === personBId) {
        const sig = nextKinds.join('>')
        let label = `Parente por afinidade (${nextKinds.length} passos)`
        if (sig === 'spouse') label = 'Cônjuge'
        else if (sig === 'ex-spouse') label = 'Ex-cônjuge'
        else if (sig === 'spouse>up' || sig === 'ex-spouse>up') label = 'Sogro / Sogra'
        else if (sig === 'down>spouse' || sig === 'down>ex-spouse') label = 'Genro / Nora'
        else if (sig === 'up>spouse' || sig === 'up>ex-spouse') label = 'Padrasto / Madrasta'
        else if (sig === 'spouse>down' || sig === 'ex-spouse>down') label = 'Enteado(a)'
        else if (sig === 'spouse>up>down' || sig === 'up>down>spouse') label = 'Cunhado(a)'

        return {
          connected: true,
          label,
          headline: `${nameB} é ${label.toLowerCase()} de ${nameA}.`,
          path: nextSteps,
          hasMultiplePaths: false,
          coexistence,
        }
      }
      queue.push({ id: edge.to, kinds: nextKinds, steps: nextSteps })
    }
  }

  return {
    connected: false,
    label: 'Sem vínculo direto',
    headline: `${nameA} e ${nameB} não possuem vínculo familiar conectado nesta árvore.`,
    path: [],
    hasMultiplePaths: false,
    coexistence,
  }
}
