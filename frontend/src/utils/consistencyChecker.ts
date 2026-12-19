import { isConjugalUnion, spouseIds, type Person, type TreeData } from '../services/treeRepository'
import { calculateDuration, formatAgeShort } from './chronologyStats'
import { resolveDisplayName } from './personNames'

export type ConsistencyCode =
  | 'PARENT_TOO_YOUNG'
  | 'PARENT_OLD_AT_BIRTH'
  | 'CHILD_AFTER_PARENT_DEATH'
  | 'YOUNG_OR_POSTHUMOUS_MARRIAGE'
  | 'LIVING_OVER_115'
  | 'SEPARATION_INVALID'

export interface ConsistencyIssue {
  id: string
  severity: 'warning' | 'info'
  code: ConsistencyCode
  personId: string
  marriageId?: string
  title: string
  detail: string
}

function diffDays(aIso: string, bIso: string): number {
  return Math.round((Date.parse(bIso) - Date.parse(aIso)) / 86_400_000)
}

export function checkTreeConsistency(data: TreeData, todayIso: string): ConsistencyIssue[] {
  const issues: ConsistencyIssue[] = []
  const byId = new Map(data.people.map(p => [p.id, p]))
  const marriageById = new Map(data.marriages.map(m => [m.id, m]))

  // 1. Per-person checks (living > 115, biological parents age / post-mortem birth)
  for (const person of data.people) {
    const pName = resolveDisplayName(person)

    if (!person.death) {
      const ageNow = calculateDuration(person.birth, todayIso, person.birthPrecision, 'exact')
      if (ageNow && ageNow.years > 115) {
        issues.push({
          id: `living-115:${person.id}`,
          severity: 'warning',
          code: 'LIVING_OVER_115',
          personId: person.id,
          title: `${pName} em vida com ${formatAgeShort(ageNow)}`,
          detail: 'Pessoa marcada como em vida com mais de 115 anos. Verifique se falta registrar data de óbito.',
        })
      }
    }

    const parents: Person[] = []
    if (person.parentMarriageId) {
      const union = marriageById.get(person.parentMarriageId)
      if (union) {
        for (const pid of spouseIds(union)) {
          const parent = byId.get(pid)
          if (parent) parents.push(parent)
        }
      }
    } else if (person.singleParentId) {
      const singleParent = byId.get(person.singleParentId)
      if (singleParent) parents.push(singleParent)
    }

    for (const parent of parents) {
      const parentName = resolveDisplayName(parent)
      const parentAge = calculateDuration(parent.birth, person.birth, parent.birthPrecision, person.birthPrecision)
      if (!parentAge || parentAge.years < 12) {
        issues.push({
          id: `parent-young:${person.id}:${parent.id}`,
          severity: 'warning',
          code: 'PARENT_TOO_YOUNG',
          personId: person.id,
          title: `${parentName} muito jovem no nascimento de ${pName}`,
          detail: parentAge
            ? `${parentName} tinha ${formatAgeShort(parentAge)} quando ${pName} nasceu (abaixo de 12 anos).`
            : `${pName} nasceu antes da data de nascimento de ${parentName}.`,
        })
      } else if (parentAge.years > 60) {
        issues.push({
          id: `parent-old:${person.id}:${parent.id}`,
          severity: 'info',
          code: 'PARENT_OLD_AT_BIRTH',
          personId: person.id,
          title: `${parentName} tinha ${formatAgeShort(parentAge)} no nascimento de ${pName}`,
          detail: 'Idade acima de 60 anos no nascimento de um filho(a). Confirme se as datas estão corretas.',
        })
      }

      if (parent.death && person.birth > parent.death) {
        const daysAfter = diffDays(parent.death, person.birth)
        issues.push({
          id: `after-death:${person.id}:${parent.id}`,
          severity: daysAfter > 305 ? 'warning' : 'info',
          code: 'CHILD_AFTER_PARENT_DEATH',
          personId: person.id,
          title: `${pName} nasceu após o óbito de ${parentName}`,
          detail:
            daysAfter > 305
              ? `Nascimento ocorre mais de 10 meses após o óbito de ${parentName}.`
              : `Nascimento ocorre até 10 meses após o óbito de ${parentName} (possível nascimento póstumo paterno; confira a certidão).`,
        })
      }
    }
  }

  // 2. Conjugal union checks (BR24: NEVER fire young marriage warning on 'relacionamento_nao_conjugal')
  for (const m of data.marriages) {
    if (!isConjugalUnion(m) || !m.date) continue
    const unionLabel = m.unionType === 'uniao_estavel' ? 'União estável' : 'Casamento'

    if (m.separation && m.separation <= m.date) {
      issues.push({
        id: `sep-invalid:${m.id}`,
        severity: 'warning',
        code: 'SEPARATION_INVALID',
        personId: m.spouseAId,
        marriageId: m.id,
        title: `Separação anterior ou igual à data do ${unionLabel.toLowerCase()}`,
        detail: 'Revise as datas registradas para esta união.',
      })
    }

    for (const sid of spouseIds(m)) {
      const spouse = byId.get(sid)
      if (!spouse) continue
      const sName = resolveDisplayName(spouse)
      const ageAtUnion = calculateDuration(spouse.birth, m.date, spouse.birthPrecision, m.datePrecision)
      if (!ageAtUnion || ageAtUnion.years < 14) {
        issues.push({
          id: `young-union:${m.id}:${spouse.id}`,
          severity: 'warning',
          code: 'YOUNG_OR_POSTHUMOUS_MARRIAGE',
          personId: spouse.id,
          marriageId: m.id,
          title: `${sName} tinha ${ageAtUnion ? formatAgeShort(ageAtUnion) : 'menos de 0 anos'} na data da união`,
          detail: `${unionLabel} registrado antes dos 14 anos de idade. Confira as datas.`,
        })
      }
      if (spouse.death && m.date > spouse.death) {
        issues.push({
          id: `posthumous-union:${m.id}:${spouse.id}`,
          severity: 'warning',
          code: 'YOUNG_OR_POSTHUMOUS_MARRIAGE',
          personId: spouse.id,
          marriageId: m.id,
          title: `${unionLabel} após o óbito de ${sName}`,
          detail: `A data da união é posterior ao falecimento registrado para ${sName}.`,
        })
      }
    }
  }

  return issues
}
