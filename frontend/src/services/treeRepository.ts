import { isDatePrecision, isValidIsoDate, type DatePrecision } from '../utils/partialDate'
import { isDisplayNamePreference, resolveDisplayName, type DisplayNamePreference } from '../utils/personNames'

export type { DatePrecision, DisplayNamePreference }

export type UnionType = 'casamento' | 'uniao_estavel' | 'relacionamento_nao_conjugal'
export const UNION_TYPES: readonly UnionType[] = ['casamento', 'uniao_estavel', 'relacionamento_nao_conjugal']

export type FiliationType = 'biologica' | 'adotiva' | 'socioafetiva' | 'registral'
export const FILIATION_TYPES: readonly FiliationType[] = ['biologica', 'adotiva', 'socioafetiva', 'registral']

export interface SourceReference {
  title: string
  citation?: string
  url?: string
}

export interface Person {
  id: string
  name: string
  birthName?: string
  marriedName?: string
  nickname?: string
  displayNamePreference?: DisplayNamePreference
  birth: string
  birthPrecision?: DatePrecision
  death?: string
  deathPrecision?: DatePrecision
  color: string
  parentMarriageId?: string
  singleParentId?: string
  filiationType?: FiliationType
  raisedByMarriageId?: string
  raisedByPersonId?: string
  lateral?: boolean
  birthPlace?: string
  deathPlace?: string
  occupation?: string
  notes?: string
  sources?: SourceReference[]
}

export interface Marriage {
  id: string
  spouseAId: string
  spouseBId: string
  unionType?: UnionType
  date?: string
  datePrecision?: DatePrecision
  separation?: string
  separationPrecision?: DatePrecision
  marriagePlace?: string
  spouseANameAfter?: string
  spouseBNameAfter?: string
  notes?: string
  sources?: SourceReference[]
  colorOverride?: string
  status: 'ativo' | 'separado' | 'viuvo'
}

export interface NuclearEvent {
  id: string
  personId: string
  relatedPersonId?: string
  marriageId?: string
  date: string
  datePrecision?: DatePrecision
  type: 'casamento' | 'separacao' | 'viuvez' | 'filho' | 'falecimento' | 'obito'
  label: string
}

export interface TreeData { people: Person[]; marriages: Marriage[] }

export interface TreeRepository {
  listAll(): Promise<TreeData>
  savePerson(person: Person): Promise<TreeData>
  saveMarriage(marriage: Marriage, newSpouse?: Person): Promise<TreeData>
  deletePerson(id: string): Promise<TreeData>
  exportJson(): Promise<string>
  importJson(json: string): Promise<TreeData>
}

export function isUnionType(value: unknown): value is UnionType {
  return typeof value === 'string' && (UNION_TYPES as readonly string[]).includes(value)
}

export function isFiliationType(value: unknown): value is FiliationType {
  return typeof value === 'string' && (FILIATION_TYPES as readonly string[]).includes(value)
}

export function isConjugalUnion(m: Pick<Marriage, 'unionType'>): boolean {
  return (m.unionType ?? 'casamento') !== 'relacionamento_nao_conjugal'
}

export function unionSortDate(m: Marriage, people: Person[]): string {
  if (m.date) return m.date
  const childBirths = people.filter(p => p.parentMarriageId === m.id).map(p => p.birth).sort()
  if (childBirths.length > 0) return childBirths[0]
  const parentBirths = spouseIds(m).map(id => people.find(p => p.id === id)?.birth).filter((d): d is string => Boolean(d)).sort()
  return parentBirths[parentBirths.length - 1] ?? '9999-12-31'
}

const uid = (n: number) => `fb5f7a42-6ea3-4d25-8235-${String(n).padStart(12, '0')}`
const seedPeople: [number, string, string, string, string?, number?, boolean?][] = [
  [1, 'Antônio Nogueira', '1932-03-12', '#2563EB', '2014-08-05'],
  [2, 'Helena Andrade', '1936-07-28', '#EAB308'],
  [3, 'Carlos Nogueira', '1960-04-10', '#DC2626', undefined, 101],
  [4, 'Beatriz Lima', '1963-01-22', '#FACC15', undefined, 105, true],
  [5, 'Clara Vasconcelos', '1970-04-05', '#2563EB'],
  [6, 'Mariana Nogueira', '1963-11-03', '#0284C7', undefined, 101],
  [7, 'Roberto Mendes', '1961-06-15', '#DC2626', '2020-02-11'],
  [8, 'Eduardo Nogueira', '1968-02-19', '#EA580C', '1998-07-04', 101],
  [9, 'Lucas Nogueira', '1987-12-07', '#0D9488', undefined, 102],
  [10, 'Sofia Nogueira', '1992-05-25', '#DB2777', undefined, 102],
  [11, 'Mateus Nogueira', '2018-09-14', '#D97706', undefined, 103],
  [12, 'Rafael Mendes', '1993-03-14', '#65A30D', undefined, 104],
  [13, 'Isabela Mendes', '1997-09-02', '#E11D48', undefined, 104],
  [14, 'João Lima', '1934-05-14', '#0284C7'],
  [15, 'Rosa Teixeira', '1938-02-09', '#EAB308'],
]
const seedMarriages: [number, number, number, string, string?][] = [
  [101, 1, 2, '1958-06-18'], [102, 3, 4, '1985-09-14', '2012-03-12'],
  [103, 3, 5, '2016-08-10'], [104, 6, 7, '1990-05-20'], [105, 14, 15, '1959-06-21'],
]
export const seed: TreeData = {
  people: seedPeople.map(([id, name, birth, color, death, parents, lateral]) => ({ id: uid(id), name, birth, color, death, parentMarriageId: parents ? uid(parents) : undefined, lateral })),
  marriages: seedMarriages.map(([id, a, b, date, separation]) => ({ id: uid(id), spouseAId: uid(a), spouseBId: uid(b), date, separation, status: separation ? 'separado' : id === 101 || id === 104 ? 'viuvo' : 'ativo' })),
}

export const isColor = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s)
export const isDate = isValidIsoDate

export function endOfMarriage(m: Marriage, people: Person[]) {
  if (!isConjugalUnion(m)) return undefined
  return [m.separation, ...people.filter(p => p.id === m.spouseAId || p.id === m.spouseBId).map(p => p.death)].filter((d): d is string => Boolean(d)).sort()[0]
}
export function spouseIds(m: Marriage) { return [m.spouseAId, m.spouseBId] }

function normalizeSources(sources: unknown): SourceReference[] | undefined {
  if (sources === undefined) return undefined
  if (!Array.isArray(sources)) throw new Error('A lista de fontes documentais é inválida.')
  const cleaned = sources
    .map(item => {
      if (!item || typeof item !== 'object') throw new Error('Cada fonte documental deve conter um título.')
      const raw = item as Record<string, unknown>
      const title = typeof raw.title === 'string' ? raw.title.trim() : ''
      if (!title) throw new Error('Informe o título de cada fonte documental.')
      const citation = typeof raw.citation === 'string' && raw.citation.trim() ? raw.citation.trim() : undefined
      const url = typeof raw.url === 'string' && raw.url.trim() ? raw.url.trim() : undefined
      return { title, ...(citation ? { citation } : {}), ...(url ? { url } : {}) }
    })
  return cleaned.length > 0 ? cleaned : undefined
}

function cleanOptionalText(val: unknown): string | undefined {
  if (val === undefined || val === null) return undefined
  if (typeof val !== 'string') throw new Error('Campo de texto inválido nos dados da árvore.')
  const trimmed = val.trim()
  return trimmed ? trimmed : undefined
}

export function validateTreeData(data: TreeData): TreeData {
  if (!data || !Array.isArray(data.people) || !Array.isArray(data.marriages)) {
    throw new Error('O JSON deve conter as listas de pessoas e casamentos.')
  }
  const ids = new Set<string>()
  const uuid = (id: string) => typeof id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)

  const normalizedPeople: Person[] = []
  for (const p of data.people) {
    if (!p || !uuid(p.id) || ids.has(p.id) || typeof p.name !== 'string' || !isDate(p.birth) || (p.death !== undefined && (!isDate(p.death) || p.death < p.birth)) || !isColor(p.color)) {
      throw new Error('Revise o nome, as datas e a cor de cada pessoa.')
    }
    if (p.birthPrecision !== undefined && !isDatePrecision(p.birthPrecision)) throw new Error('Precisão da data de nascimento inválida.')
    if (p.deathPrecision !== undefined && !isDatePrecision(p.deathPrecision)) throw new Error('Precisão da data de óbito inválida.')
    if (p.displayNamePreference !== undefined && !isDisplayNamePreference(p.displayNamePreference)) throw new Error('Preferência de exibição de nome inválida.')
    if (p.filiationType !== undefined && !isFiliationType(p.filiationType)) throw new Error('Tipo de filiação inválido.')
    if (p.parentMarriageId && p.singleParentId) throw new Error('Uma pessoa não pode ter união dos pais e genitor único ao mesmo tempo.')
    if (p.singleParentId && p.singleParentId === p.id) throw new Error('Uma pessoa não pode ser genitor único de si mesma.')
    if (p.raisedByMarriageId && p.raisedByPersonId) throw new Error('Escolha apenas uma referência de criação/registro (casal ou pessoa).')
    if (p.raisedByPersonId && p.raisedByPersonId === p.id) throw new Error('Uma pessoa não pode ser responsável registral de si mesma.')

    const birthName = cleanOptionalText(p.birthName)
    const marriedName = cleanOptionalText(p.marriedName)
    const nickname = cleanOptionalText(p.nickname)
    const syncedName = resolveDisplayName({
      name: p.name.trim(),
      birthName,
      marriedName,
      nickname,
      displayNamePreference: p.displayNamePreference,
    })
    if (!syncedName) throw new Error('Revise o nome, as datas e a cor de cada pessoa.')

    ids.add(p.id)
    normalizedPeople.push({
      ...p,
      name: syncedName,
      birthName,
      marriedName,
      nickname,
      displayNamePreference: p.displayNamePreference && p.displayNamePreference !== 'current' ? p.displayNamePreference : undefined,
      birthPrecision: p.birthPrecision && p.birthPrecision !== 'exact' ? p.birthPrecision : undefined,
      deathPrecision: p.death && p.deathPrecision && p.deathPrecision !== 'exact' ? p.deathPrecision : undefined,
      filiationType: p.filiationType && p.filiationType !== 'biologica' ? p.filiationType : undefined,
      birthPlace: cleanOptionalText(p.birthPlace),
      deathPlace: cleanOptionalText(p.deathPlace),
      occupation: cleanOptionalText(p.occupation),
      notes: cleanOptionalText(p.notes),
      sources: normalizeSources(p.sources),
    })
  }

  const normalizedMarriages: Marriage[] = []
  for (const m of data.marriages) {
    if (!m || !uuid(m.id) || ids.has(m.id) || m.spouseAId === m.spouseBId || (m.colorOverride !== undefined && !isColor(m.colorOverride))) {
      throw new Error('Revise os dados da união.')
    }
    if (m.unionType !== undefined && !isUnionType(m.unionType)) throw new Error('Tipo de união inválido.')
    if (m.datePrecision !== undefined && !isDatePrecision(m.datePrecision)) throw new Error('Precisão da data da união inválida.')
    if (m.separationPrecision !== undefined && !isDatePrecision(m.separationPrecision)) throw new Error('Precisão da data de separação inválida.')

    const conjugal = isConjugalUnion(m)
    if (conjugal && (!m.date || !isDate(m.date))) {
      throw new Error('Informe uma data válida para o casamento ou união estável.')
    }
    if (!conjugal && m.date !== undefined && !isDate(m.date)) {
      throw new Error('Data informada na relação não conjugal é inválida.')
    }

    const spouses = spouseIds(m).map(id => normalizedPeople.find(p => p.id === id))
    if (spouses.some(p => !p)) throw new Error('Selecione duas pessoas válidas para a união.')
    if (m.date && spouses.some(p => p!.birth > m.date! || (p!.death && p!.death < m.date!))) {
      throw new Error('A data do casamento deve estar dentro da vida dos dois cônjuges.')
    }
    if (m.separation !== undefined) {
      if (!conjugal || !m.date || !isDate(m.separation) || m.separation <= m.date || spouses.some(p => p?.death && p.death < m.separation!)) {
        throw new Error('A separação deve ocorrer após o casamento e durante a vida dos dois cônjuges.')
      }
    }

    ids.add(m.id)
    normalizedMarriages.push({
      ...m,
      unionType: m.unionType && m.unionType !== 'casamento' ? m.unionType : undefined,
      datePrecision: m.date && m.datePrecision && m.datePrecision !== 'exact' ? m.datePrecision : undefined,
      separationPrecision: m.separation && m.separationPrecision && m.separationPrecision !== 'exact' ? m.separationPrecision : undefined,
      marriagePlace: cleanOptionalText(m.marriagePlace),
      spouseANameAfter: cleanOptionalText(m.spouseANameAfter),
      spouseBNameAfter: cleanOptionalText(m.spouseBNameAfter),
      notes: cleanOptionalText(m.notes),
      sources: normalizeSources(m.sources),
      status: !conjugal ? 'ativo' : m.separation ? 'separado' : endOfMarriage(m, normalizedPeople) ? 'viuvo' : 'ativo',
    })
  }

  for (const p of normalizedPeople) {
    // Only conjugal unions ('casamento' / 'uniao_estavel') block overlapping active unions (BR24)
    const conjugalUnions = normalizedMarriages
      .filter(m => isConjugalUnion(m) && spouseIds(m).includes(p.id))
      .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
    for (let i = 1; i < conjugalUnions.length; i++) {
      const end = endOfMarriage(conjugalUnions[i - 1], normalizedPeople)
      if (!end || end > (conjugalUnions[i].date ?? '')) {
        throw new Error(`${p.name} já tem uma união ativa nessa data.`)
      }
    }

    if (p.parentMarriageId !== undefined) {
      const parents = normalizedMarriages.find(m => m.id === p.parentMarriageId)
      if (
        !parents ||
        spouseIds(parents).includes(p.id) ||
        (isConjugalUnion(parents) && parents.date && parents.date > p.birth) ||
        spouseIds(parents).some(id => normalizedPeople.find(person => person.id === id)!.birth >= p.birth)
      ) {
        throw new Error(`Revise a união dos pais de ${p.name}: ela deve preceder o nascimento e não incluir a própria pessoa.`)
      }
    }

    if (p.singleParentId !== undefined) {
      const parent = normalizedPeople.find(person => person.id === p.singleParentId)
      if (!parent || parent.id === p.id || parent.birth >= p.birth) {
        throw new Error(`Revise o genitor único de ${p.name}: ele deve ter nascido antes do filho(a).`)
      }
    }

    if (p.raisedByMarriageId !== undefined) {
      const raisedUnion = normalizedMarriages.find(m => m.id === p.raisedByMarriageId)
      if (!raisedUnion || spouseIds(raisedUnion).includes(p.id)) {
        throw new Error(`Revise o casal registral/socioafetivo de ${p.name}.`)
      }
    }

    if (p.raisedByPersonId !== undefined) {
      const raisedPerson = normalizedPeople.find(person => person.id === p.raisedByPersonId)
      if (!raisedPerson || raisedPerson.id === p.id) {
        throw new Error(`Revise o responsável registral/socioafetivo de ${p.name}.`)
      }
    }
  }

  return { people: normalizedPeople, marriages: normalizedMarriages }
}

export const LOCAL_STORAGE_KEY = 'arvore-crono-genealogica:v1'
export function hasStoredLocalTree(storage: Pick<Storage, 'getItem'> = globalThis.localStorage): boolean {
  try {
    return Boolean(storage.getItem(LOCAL_STORAGE_KEY))
  } catch {
    return false
  }
}
export function readStoredLocalTree(storage: Pick<Storage, 'getItem'> = globalThis.localStorage): TreeData | null {
  try {
    const raw = storage.getItem(LOCAL_STORAGE_KEY)
    return raw ? validateTreeData(JSON.parse(raw)) : null
  } catch {
    return null
  }
}
function upsert<T extends { id: string }>(items: T[], item: T) { return items.some(x => x.id === item.id) ? items.map(x => x.id === item.id ? item : x) : [...items, item] }

export class LocalStorageRepository implements TreeRepository {
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> = globalThis.localStorage) {}
  async listAll() {
    const raw = this.storage.getItem(LOCAL_STORAGE_KEY)
    return raw ? validateTreeData(JSON.parse(raw)) : structuredClone(seed)
  }
  private write(data: TreeData) {
    const checked = validateTreeData(data)
    this.storage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(checked))
    return checked
  }
  async savePerson(person: Person) {
    const data = await this.listAll()
    return this.write({ ...data, people: upsert(data.people, person) })
  }
  async saveMarriage(marriage: Marriage, newSpouse?: Person) {
    const data = await this.listAll()
    return this.write({ people: newSpouse ? upsert(data.people, newSpouse) : data.people, marriages: upsert(data.marriages, marriage) })
  }
  async deletePerson(id: string) {
    const data = await this.listAll()
    const removed = new Set(data.marriages.filter(m => spouseIds(m).includes(id)).map(m => m.id))
    return this.write({
      people: data.people
        .filter(p => p.id !== id)
        .map(p => ({
          ...p,
          parentMarriageId: p.parentMarriageId && removed.has(p.parentMarriageId) ? undefined : p.parentMarriageId,
          singleParentId: p.singleParentId === id ? undefined : p.singleParentId,
          raisedByMarriageId: p.raisedByMarriageId && removed.has(p.raisedByMarriageId) ? undefined : p.raisedByMarriageId,
          raisedByPersonId: p.raisedByPersonId === id ? undefined : p.raisedByPersonId,
          lateral: (p.parentMarriageId && removed.has(p.parentMarriageId)) || p.singleParentId === id ? undefined : p.lateral,
        })),
      marriages: data.marriages.filter(m => !removed.has(m.id)),
    })
  }
  async exportJson() { return JSON.stringify(await this.listAll(), null, 2) }
  async importJson(json: string) { return this.write(JSON.parse(json)) }
}
