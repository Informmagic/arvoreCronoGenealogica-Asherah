export interface Person {
  id: string
  name: string
  birth: string
  death?: string
  color: string
  parentMarriageId?: string
  lateral?: boolean
}
export interface Marriage {
  id: string
  spouseAId: string
  spouseBId: string
  date: string
  separation?: string
  colorOverride?: string
  status: 'ativo' | 'separado' | 'viuvo'
}
export interface NuclearEvent {
  id: string
  personId: string
  relatedPersonId?: string
  marriageId?: string
  date: string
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
export function isDate(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s && !s.startsWith('0000')
}
export function endOfMarriage(m: Marriage, people: Person[]) {
  return [m.separation, ...people.filter(p => p.id === m.spouseAId || p.id === m.spouseBId).map(p => p.death)].filter((d): d is string => Boolean(d)).sort()[0]
}
export function spouseIds(m: Marriage) { return [m.spouseAId, m.spouseBId] }
export function validateTreeData(data: TreeData): TreeData {
  if (!data || !Array.isArray(data.people) || !Array.isArray(data.marriages)) throw new Error('O JSON deve conter as listas de pessoas e casamentos.')
  const ids = new Set<string>()
  const uuid = (id: string) => typeof id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)
  for (const p of data.people) {
    if (!p || !uuid(p.id) || ids.has(p.id) || typeof p.name !== 'string' || !p.name.trim() || !isDate(p.birth) || (p.death !== undefined && (!isDate(p.death) || p.death < p.birth)) || !isColor(p.color)) throw new Error('Revise o nome, as datas e a cor de cada pessoa.')
    ids.add(p.id)
  }
  for (const m of data.marriages) {
    if (!m || !uuid(m.id) || ids.has(m.id) || m.spouseAId === m.spouseBId || !isDate(m.date) || (m.colorOverride !== undefined && !isColor(m.colorOverride))) throw new Error('Revise os dados do casamento.')
    const spouses = spouseIds(m).map(id => data.people.find(p => p.id === id))
    if (spouses.some(p => !p || p.birth > m.date || (p.death && p.death < m.date))) throw new Error('A data do casamento deve estar dentro da vida dos dois cônjuges.')
    if (m.separation !== undefined && (!isDate(m.separation) || m.separation <= m.date || spouses.some(p => p?.death && p.death < m.separation!))) throw new Error('A separação deve ocorrer após o casamento e durante a vida dos dois cônjuges.')
    ids.add(m.id)
  }
  for (const p of data.people) {
    const unions = data.marriages.filter(m => spouseIds(m).includes(p.id)).sort((a, b) => a.date.localeCompare(b.date))
    for (let i = 1; i < unions.length; i++) {
      const end = endOfMarriage(unions[i - 1], data.people)
      if (!end || end > unions[i].date) throw new Error(`${p.name} já tem uma união ativa nessa data.`)
    }
    if (p.parentMarriageId !== undefined) {
      const parents = data.marriages.find(m => m.id === p.parentMarriageId)
      if (!parents || spouseIds(parents).includes(p.id) || parents.date > p.birth || spouseIds(parents).some(id => data.people.find(person => person.id === id)!.birth >= p.birth)) throw new Error(`Revise a união dos pais de ${p.name}: ela deve preceder o nascimento e não incluir a própria pessoa.`)
    }
  }
  return { people: data.people, marriages: data.marriages.map(m => ({
    ...m, status: m.separation ? 'separado' : endOfMarriage(m, data.people) ? 'viuvo' : 'ativo',
  })) }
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
      people: data.people.filter(p => p.id !== id).map(p => p.parentMarriageId && removed.has(p.parentMarriageId) ? { ...p, parentMarriageId: undefined, lateral: undefined } : p),
      marriages: data.marriages.filter(m => !removed.has(m.id)),
    })
  }
  async exportJson() { return JSON.stringify(await this.listAll(), null, 2) }
  async importJson(json: string) { return this.write(JSON.parse(json)) }
}
