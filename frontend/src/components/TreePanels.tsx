import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Icon, { type IconName } from './Icons'
import {
  isConjugalUnion,
  spouseIds,
  type DatePrecision,
  type DisplayNamePreference,
  type FiliationType,
  type Marriage,
  type NuclearEvent,
  type Person,
  type SourceReference,
  type TreeData,
  type TreeRepository,
  type UnionType,
} from '../services/treeRepository'
import {
  getEventChronologyDetail,
  getParentsBirthSummary,
  getPersonLifeSummary,
  getUnionDurationSummary,
} from '../utils/chronologyStats'
import { getReadableTextColor, mixPigmentColors } from '../utils/colorMix'
import {
  DATE_PRECISION_LABELS,
  DATE_PRECISIONS,
  parseFlexibleDateInput,
  toDateInputValue,
} from '../utils/partialDate'
import { formatMaidenSubtitle, resolveDisplayName } from '../utils/personNames'
import { formatDate, marriageColor, personHistory, suggestColor } from '../utils/timelineLayout'

export const button = 'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#dce5e4] bg-white px-3.5 text-sm font-semibold text-[#263d39] hover:border-[#9abbb1] hover:bg-[#f3f9f6] focus-visible:outline-[#16644f] disabled:cursor-not-allowed disabled:opacity-60'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#14634e] px-4 text-sm font-semibold text-white hover:bg-[#0e4e3d] focus-visible:outline-[#14634e] disabled:cursor-not-allowed disabled:opacity-60'
const input = 'min-h-11 w-full rounded-lg border border-[#cddbd7] bg-white px-3 text-sm text-[#192e29] focus-visible:outline-[#14634e]'
const compactInput = 'min-h-9 w-full rounded-lg border border-[#cddbd7] bg-white px-2.5 text-xs text-[#192e29] focus-visible:outline-[#14634e]'
export const eventIcon: Record<NuclearEvent['type'], IconName> = { casamento: 'rings', separacao: 'broken', viuvez: 'cross', filho: 'child', falecimento: 'cross', obito: 'cross' }
export const initials = (name: string) => name.trim().split(/\s+/).filter((_, i, parts) => i === 0 || i === parts.length - 1).map(p => p[0]).join('').toUpperCase()

export type Editor =
  | { type: 'person'; person?: Person; parent?: string; singleParent?: string; parentOptions?: string[] }
  | { type: 'marriage'; personId?: string }
  | { type: 'separation'; personId?: string }
  | { type: 'delete'; person: Person }
  | { type: 'import'; file: File }

const FILIATION_LABELS: Record<FiliationType, string> = {
  biologica: 'Biológica',
  adotiva: 'Adotiva',
  socioafetiva: 'Socioafetiva',
  registral: 'Registral',
}

const UNION_TYPE_LABELS: Record<UnionType, string> = {
  casamento: 'Casamento',
  uniao_estavel: 'União estável',
  relacionamento_nao_conjugal: 'Relação não conjugal (vínculo biológico)',
}

function Frame({ title, subtitle, note, close, children, drawer = false }: { title: string; subtitle?: string; note?: string; close: () => void; children: ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    return () => { dialog.close(); if (previous?.isConnected) previous.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="panel-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={drawer ? 'm-0 ml-auto h-dvh max-h-dvh w-full max-w-[460px] overflow-y-auto bg-white text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/25' : 'm-auto max-h-[90dvh] w-[min(94vw,560px)] overflow-y-auto rounded-2xl border border-[#dce5e4] bg-white text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/40'}>
    <section className="p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id="panel-title" className="font-display text-3xl leading-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm font-medium text-[#3b5a51]">{subtitle}</p>}
          {note && <p className="mt-1.5 text-sm leading-relaxed text-[#4b625c]">{note}</p>}
        </div>
        <button type="button" onClick={close} className={`${button} !px-2.5`} aria-label="Fechar"><Icon name="close" /></button>
      </div>
      {children}
    </section>
  </dialog>
}

const field = (label: string, content: ReactNode) => <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">{label}{content}</label>

function FlexibleDateField({
  name,
  label,
  value,
  precision,
  onPrecisionChange,
  required,
}: {
  name: string
  label: string
  value?: string
  precision: DatePrecision
  onPrecisionChange: (p: DatePrecision) => void
  required?: boolean
}) {
  const allowYearOnly = precision !== 'exact'
  return (
    <div className="grid gap-1.5">
      <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">
        {label}
        <input
          name={name}
          className={`${input} tabular-nums`}
          defaultValue={toDateInputValue(value, precision)}
          placeholder={allowYearOnly ? 'DD/MM/AAAA ou AAAA' : 'DD/MM/AAAA'}
          inputMode="numeric"
          maxLength={10}
          required={required}
          onChange={e => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 8)
            if (allowYearOnly && digits.length <= 4) {
              e.target.value = digits
            } else {
              e.target.value = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/')
            }
          }}
        />
      </label>
      <select
        aria-label={`Precisão de ${label}`}
        className={compactInput}
        value={precision}
        onChange={e => onPrecisionChange(e.target.value as DatePrecision)}
      >
        {DATE_PRECISIONS.map(p => (
          <option key={p} value={p}>{DATE_PRECISION_LABELS[p]}</option>
        ))}
      </select>
    </div>
  )
}

function parseFormFlexibleDate(form: FormData, key: string, precision: DatePrecision, optional = false): string | undefined {
  const text = String(form.get(key) ?? '').trim()
  if (!text && optional) return undefined
  return parseFlexibleDateInput(text, precision)
}

function SourcesEditor({ sources, onChange }: { sources: SourceReference[]; onChange: (next: SourceReference[]) => void }) {
  const [title, setTitle] = useState('')
  const [citation, setCitation] = useState('')

  function addSource() {
    const t = title.trim()
    if (!t) return
    onChange([...sources, { title: t, ...(citation.trim() ? { citation: citation.trim() } : {}) }])
    setTitle('')
    setCitation('')
  }

  return (
    <div className="grid gap-2 rounded-lg border border-[#e2ece9] bg-[#f7faf9] p-3">
      <p className="text-xs font-bold text-[#304942]">Fontes documentais / certidões</p>
      {sources.length > 0 && (
        <ul className="grid gap-1.5">
          {sources.map((src, idx) => (
            <li key={`${src.title}-${idx}`} className="flex items-start justify-between gap-2 rounded-md border border-[#dce5e4] bg-white px-2.5 py-1.5 text-xs">
              <div>
                <p className="font-semibold text-[#192e29]">{src.title}</p>
                {src.citation && <p className="text-[#4b625c]">{src.citation}</p>}
              </div>
              <button
                type="button"
                aria-label={`Remover fonte ${src.title}`}
                onClick={() => onChange(sources.filter((_, i) => i !== idx))}
                className="text-[#6b7f79] hover:text-red-700"
              >
                <Icon name="close" width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          type="text"
          className={compactInput}
          value={title}
          maxLength={160}
          placeholder="Ex.: Certidão de batismo"
          onChange={e => setTitle(e.target.value)}
        />
        <input
          type="text"
          className={compactInput}
          value={citation}
          maxLength={500}
          placeholder="Cartório, livro, folha (opcional)"
          onChange={e => setCitation(e.target.value)}
        />
      </div>
      <button type="button" onClick={addSource} disabled={!title.trim()} className={`${button} !min-h-8 !text-xs w-fit`}>
        <Icon name="plus" width={13} height={13} /> Adicionar fonte
      </button>
    </div>
  )
}

export function EditorPanel({ editor, data, repository, close, saved }: { editor: Editor; data: TreeData; repository: TreeRepository; close: () => void; saved: (d: TreeData, message: string) => void }) {
  const person = editor.type === 'person' ? editor.person : undefined
  const initialParentMode: 'none' | 'union' | 'single' =
    editor.type === 'person'
      ? editor.parent || person?.parentMarriageId || editor.parentOptions
        ? 'union'
        : editor.singleParent || person?.singleParentId
          ? 'single'
          : 'none'
      : 'none'

  const [parentMode, setParentMode] = useState<'none' | 'union' | 'single'>(initialParentMode)
  const [parent, setParent] = useState(editor.type === 'person' ? editor.parent ?? person?.parentMarriageId ?? '' : '')
  const [singleParent, setSingleParent] = useState(editor.type === 'person' ? editor.singleParent ?? person?.singleParentId ?? '' : '')
  const [filiationType, setFiliationType] = useState<FiliationType>(person?.filiationType ?? 'biologica')
  const [raisedBy, setRaisedBy] = useState<string>(
    person?.raisedByMarriageId ? `m:${person.raisedByMarriageId}` : person?.raisedByPersonId ? `p:${person.raisedByPersonId}` : '',
  )
  const [color, setColor] = useState(person?.color ?? suggestColor(data, parent, person?.id, singleParent))
  const [lateral, setLateral] = useState(person?.lateral ?? Boolean(person && !person.parentMarriageId && !person.singleParentId && data.marriages.some(m => spouseIds(m).includes(person.id))))
  const [birthPrecision, setBirthPrecision] = useState<DatePrecision>(person?.birthPrecision ?? 'exact')
  const [deathPrecision, setDeathPrecision] = useState<DatePrecision>(person?.deathPrecision ?? 'exact')
  const [namePref, setNamePref] = useState<DisplayNamePreference>(person?.displayNamePreference ?? 'current')
  const [sources, setSources] = useState<SourceReference[]>(person?.sources ?? [])

  const [unionType, setUnionType] = useState<UnionType>('casamento')
  const [marriagePrecision, setMarriagePrecision] = useState<DatePrecision>('exact')
  const [separationPrecision, setSeparationPrecision] = useState<DatePrecision>('exact')
  const [a, setA] = useState(editor.type === 'marriage' ? editor.personId ?? '' : '')
  const [b, setB] = useState('')
  const [custom, setCustom] = useState<string>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const unionOptions = data.marriages.filter(
    m => isConjugalUnion(m) && m.status === 'ativo' && (editor.type !== 'separation' || !editor.personId || spouseIds(m).includes(editor.personId)),
  )
  const [marriageId, setMarriageId] = useState(editor.type === 'separation' && unionOptions.length === 1 ? unionOptions[0].id : '')

  const personLabel = (p: Person) => resolveDisplayName(p)
  const unionLabel = (m: Marriage) => {
    const base = spouseIds(m).map(id => {
      const found = data.people.find(p => p.id === id)
      return found ? personLabel(found) : '?'
    }).join(' + ')
    return m.unionType === 'relacionamento_nao_conjugal'
      ? `${base} (relação não conjugal)`
      : m.unionType === 'uniao_estavel'
        ? `${base} (união estável)`
        : base
  }

  const colorA = data.people.find(p => p.id === a)?.color
  const colorB = b === 'new' ? color : data.people.find(p => p.id === b)?.color
  const mix = colorA && colorB ? mixPigmentColors(colorA, colorB) : undefined

  const title =
    editor.type === 'person'
      ? person ? 'Editar pessoa' : 'Adicionar pessoa'
      : editor.type === 'marriage'
        ? unionType === 'relacionamento_nao_conjugal' ? 'Registrar relação biológica' : unionType === 'uniao_estavel' ? 'Registrar união estável' : 'Registrar casamento'
        : editor.type === 'separation'
          ? 'Registrar separação'
          : editor.type === 'delete'
            ? 'Excluir pessoa'
            : 'Importar árvore'

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (busy) return
    const form = new FormData(ev.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const optText = (key: string) => { const v = text(key); return v || undefined }
    setError(''); setBusy(true)
    try {
      let result: TreeData
      if (editor.type === 'person') {
        if (parentMode === 'union' && !parent) throw new Error('Selecione a união dos pais ou altere o vínculo de filiação.')
        if (parentMode === 'single' && !singleParent) throw new Error('Selecione o genitor único ou altere o vínculo de filiação.')
        const birth = parseFormFlexibleDate(form, 'birth', birthPrecision)!
        const death = parseFormFlexibleDate(form, 'death', deathPrecision, true)
        const birthName = optText('birthName')
        const marriedName = optText('marriedName')
        const nickname = optText('nickname')
        const primaryName = text('name')
        const resolvedName = resolveDisplayName({
          name: primaryName,
          birthName,
          marriedName,
          nickname,
          displayNamePreference: namePref,
        })
        const raisedByMarriageId = raisedBy.startsWith('m:') ? raisedBy.slice(2) : undefined
        const raisedByPersonId = raisedBy.startsWith('p:') ? raisedBy.slice(2) : undefined
        const hasParents = (parentMode === 'union' && Boolean(parent)) || (parentMode === 'single' && Boolean(singleParent))

        result = await repository.savePerson({
          id: person?.id ?? crypto.randomUUID(),
          name: resolvedName,
          birthName,
          marriedName,
          nickname,
          displayNamePreference: namePref !== 'current' ? namePref : undefined,
          birth,
          birthPrecision: birthPrecision !== 'exact' ? birthPrecision : undefined,
          death,
          deathPrecision: death && deathPrecision !== 'exact' ? deathPrecision : undefined,
          color,
          parentMarriageId: parentMode === 'union' ? parent || undefined : undefined,
          singleParentId: parentMode === 'single' ? singleParent || undefined : undefined,
          filiationType: filiationType !== 'biologica' ? filiationType : undefined,
          raisedByMarriageId,
          raisedByPersonId,
          lateral: hasParents ? lateral : undefined,
          birthPlace: optText('birthPlace'),
          deathPlace: optText('deathPlace'),
          occupation: optText('occupation'),
          notes: optText('notes'),
          sources: sources.length > 0 ? sources : undefined,
        })
      } else if (editor.type === 'marriage') {
        const newSpouse: Person | undefined =
          b === 'new'
            ? {
                id: crypto.randomUUID(),
                name: text('name'),
                birth: parseFormFlexibleDate(form, 'birth', birthPrecision)!,
                birthPrecision: birthPrecision !== 'exact' ? birthPrecision : undefined,
                death: parseFormFlexibleDate(form, 'death', deathPrecision, true),
                deathPrecision: deathPrecision !== 'exact' ? deathPrecision : undefined,
                color,
              }
            : undefined
        const conjugal = unionType !== 'relacionamento_nao_conjugal'
        const mDate = parseFormFlexibleDate(form, 'marriage', marriagePrecision, !conjugal)
        result = await repository.saveMarriage(
          {
            id: crypto.randomUUID(),
            spouseAId: a,
            spouseBId: newSpouse?.id ?? b,
            unionType: unionType !== 'casamento' ? unionType : undefined,
            date: mDate,
            datePrecision: mDate && marriagePrecision !== 'exact' ? marriagePrecision : undefined,
            marriagePlace: optText('marriagePlace'),
            spouseANameAfter: conjugal ? optText('spouseANameAfter') : undefined,
            spouseBNameAfter: conjugal ? optText('spouseBNameAfter') : undefined,
            notes: optText('marriageNotes'),
            colorOverride: custom,
            status: 'ativo',
          },
          newSpouse,
        )
      } else if (editor.type === 'separation') {
        const m = unionOptions.find(item => item.id === marriageId)
        if (!m) throw new Error('Selecione uma união ativa.')
        const sepDate = parseFormFlexibleDate(form, 'separation', separationPrecision)!
        result = await repository.saveMarriage({
          ...m,
          status: 'separado',
          separation: sepDate,
          separationPrecision: separationPrecision !== 'exact' ? separationPrecision : undefined,
        })
      } else if (editor.type === 'delete') {
        result = await repository.deletePerson(editor.person.id)
      } else {
        result = await repository.importJson(await editor.file.text())
      }
      saved(result, editor.type === 'import' ? 'Árvore importada.' : editor.type === 'delete' ? 'Pessoa excluída.' : 'Alterações salvas.')
    } catch (e) {
      setError(e instanceof SyntaxError ? 'O arquivo não contém um JSON válido.' : e instanceof Error ? e.message : 'Não foi possível salvar.')
    } finally { setBusy(false) }
  }

  const basicPersonFields = <>
    {field('Nome completo', <input className={input} name="name" maxLength={120} defaultValue={person?.name} placeholder="Ex.: Alice Nogueira" required />)}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <FlexibleDateField name="birth" label="Nascimento" value={person?.birth} precision={birthPrecision} onPrecisionChange={setBirthPrecision} required />
      <FlexibleDateField name="death" label="Óbito (opcional)" value={person?.death} precision={deathPrecision} onPrecisionChange={setDeathPrecision} />
    </div>
    <div className="flex flex-wrap items-end gap-3">
      {field('Cor individual', <input className={`${input} w-24 cursor-pointer px-2`} type="color" value={color} onChange={e => setColor(e.target.value)} />)}
      <button type="button" className={button} onClick={() => setColor(suggestColor(data, parentMode === 'union' ? parent : undefined, person?.id, parentMode === 'single' ? singleParent : undefined))}>Sugerir cor</button>
    </div>
  </>

  const hasExtraNames = Boolean(person?.birthName || person?.marriedName || person?.nickname || person?.displayNamePreference)
  const hasBioInfo = Boolean(person?.birthPlace || person?.deathPlace || person?.occupation || person?.notes || person?.sources?.length)
  const hasParentsOrFiliation = Boolean(
    parent || singleParent || editor.type === 'person' && (editor.parentOptions || editor.singleParent) || person?.filiationType || person?.raisedByMarriageId || person?.raisedByPersonId,
  )

  return <Frame
    title={title}
    close={close}
    note={
      editor.type === 'import'
        ? 'A importação substitui integralmente a árvore atual. Exporte uma cópia JSON antes, se quiser preservar os dados atuais.'
        : editor.type === 'delete'
          ? `Excluir ${resolveDisplayName(editor.person)} também remove suas uniões e desvincula os filhos dessas ligações.`
          : undefined
    }
  >
    <form onSubmit={submit} className="grid gap-4">
      {editor.type === 'person' && <>
        {basicPersonFields}

        <details open={hasExtraNames} className="rounded-xl border border-[#dce5e4] px-3">
          <summary className="cursor-pointer py-3 text-sm font-semibold">Nomes adicionais (solteira/o, casada/o, apelido)</summary>
          <div className="grid gap-3 pb-3">
            {field('Nome de nascimento / solteira(o)', <input className={input} name="birthName" maxLength={120} defaultValue={person?.birthName} placeholder="Ex.: Helena Andrade" />)}
            {field('Nome de casada(o)', <input className={input} name="marriedName" maxLength={120} defaultValue={person?.marriedName} placeholder="Ex.: Helena Andrade Nogueira" />)}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {field('Apelido / conhecido(a) como', <input className={input} name="nickname" maxLength={80} defaultValue={person?.nickname} placeholder="Ex.: Dona Lena" />)}
              {field('Exibir na barra', (
                <select className={input} value={namePref} onChange={e => setNamePref(e.target.value as DisplayNamePreference)}>
                  <option value="current">Nome atual / casada(o)</option>
                  <option value="birth">Nome de nascimento (solteira/o)</option>
                  <option value="nickname">Apelido</option>
                </select>
              ))}
            </div>
          </div>
        </details>

        <details open={hasParentsOrFiliation} className="rounded-xl border border-[#dce5e4] px-3">
          <summary className="cursor-pointer py-3 text-sm font-semibold">Vincular ascendentes e filiação</summary>
          <div className="grid gap-3 pb-3">
            {field('Origem biológica', (
              <select
                aria-label="Tipo de vínculo parental"
                className={input}
                value={parentMode}
                onChange={e => {
                  const nextMode = e.target.value as 'none' | 'union' | 'single'
                  setParentMode(nextMode)
                  if (nextMode !== 'union') setParent('')
                  if (nextMode !== 'single') setSingleParent('')
                }}
              >
                <option value="none">Sem pais cadastrados (pessoa-raiz)</option>
                <option value="union">União / Casal (2 genitores)</option>
                <option value="single">Apenas 1 genitor (mãe/pai solo · filho natural)</option>
              </select>
            ))}

            {parentMode === 'union' && (
              field('União dos pais', (
                <select
                  aria-label="União dos pais"
                  required
                  className={input}
                  value={parent}
                  onChange={e => {
                    setParent(e.target.value)
                    if (!person) setColor(suggestColor(data, e.target.value))
                  }}
                >
                  <option value="">Selecione a união dos pais</option>
                  {data.marriages
                    .filter(m => !person || !spouseIds(m).includes(person.id))
                    .filter(m => !editor.parentOptions || editor.parentOptions.includes(m.id) || m.id === parent)
                    .map(m => <option value={m.id} key={m.id}>{unionLabel(m)}</option>)}
                </select>
              ))
            )}

            {parentMode === 'single' && (
              field('Genitor único (mãe ou pai)', (
                <select
                  aria-label="Genitor único"
                  required
                  className={input}
                  value={singleParent}
                  onChange={e => {
                    setSingleParent(e.target.value)
                    if (!person) setColor(suggestColor(data, undefined, undefined, e.target.value))
                  }}
                >
                  <option value="">Selecione a mãe ou pai</option>
                  {data.people
                    .filter(p => !person || p.id !== person.id)
                    .map(p => <option value={p.id} key={p.id}>{personLabel(p)}</option>)}
                </select>
              ))
            )}

            {((parentMode === 'union' && parent) || (parentMode === 'single' && singleParent)) && (
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-[#14634e]" checked={lateral} onChange={e => setLateral(e.target.checked)} />
                Recolher este ramo de ascendentes por padrão
              </label>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {field('Natureza da filiação', (
                <select className={input} value={filiationType} onChange={e => setFiliationType(e.target.value as FiliationType)}>
                  {(Object.keys(FILIATION_LABELS) as FiliationType[]).map(ft => (
                    <option key={ft} value={ft}>{FILIATION_LABELS[ft]}</option>
                  ))}
                </select>
              ))}
              {field('Criado/registrado por (opcional)', (
                <select className={input} value={raisedBy} onChange={e => setRaisedBy(e.target.value)}>
                  <option value="">Mesmos pais / não informado</option>
                  <optgroup label="Casais / Uniões">
                    {data.marriages
                      .filter(m => !person || !spouseIds(m).includes(person.id))
                      .map(m => <option key={`m:${m.id}`} value={`m:${m.id}`}>{unionLabel(m)}</option>)}
                  </optgroup>
                  <optgroup label="Pessoas">
                    {data.people
                      .filter(p => !person || p.id !== person.id)
                      .map(p => <option key={`p:${p.id}`} value={`p:${p.id}`}>{personLabel(p)}</option>)}
                  </optgroup>
                </select>
              ))}
            </div>
          </div>
        </details>

        <details open={hasBioInfo} className="rounded-xl border border-[#dce5e4] px-3">
          <summary className="cursor-pointer py-3 text-sm font-semibold">Locais, profissão, biografia e fontes</summary>
          <div className="grid gap-3 pb-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {field('Local de nascimento', <input className={input} name="birthPlace" maxLength={160} defaultValue={person?.birthPlace} placeholder="Ex.: Campinas, SP" />)}
              {field('Local de óbito', <input className={input} name="deathPlace" maxLength={160} defaultValue={person?.deathPlace} placeholder="Ex.: São Paulo, SP" />)}
            </div>
            {field('Profissão / ocupação', <input className={input} name="occupation" maxLength={120} defaultValue={person?.occupation} placeholder="Ex.: Professora, Lavrador" />)}
            {field('Notas biográficas / história oral', (
              <textarea
                name="notes"
                rows={3}
                maxLength={4000}
                defaultValue={person?.notes}
                placeholder="Contexto histórico, memórias da família, observações de certidões..."
                className="w-full rounded-lg border border-[#cddbd7] bg-white p-3 text-sm text-[#192e29] focus-visible:outline-[#14634e]"
              />
            ))}
            <SourcesEditor sources={sources} onChange={setSources} />
          </div>
        </details>
      </>}

      {editor.type === 'marriage' && <>
        {field('Tipo de vínculo', (
          <select className={input} value={unionType} onChange={e => setUnionType(e.target.value as UnionType)}>
            {(Object.keys(UNION_TYPE_LABELS) as UnionType[]).map(ut => (
              <option key={ut} value={ut}>{UNION_TYPE_LABELS[ut]}</option>
            ))}
          </select>
        ))}
        {unionType === 'relacionamento_nao_conjugal' && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs leading-relaxed text-amber-950">
            <strong>Relação não conjugal:</strong> ideal para relações extraconjugais ou filiação biológica sem casamento. Não exige data, não altera a cor das barras dos genitores e conecta os filhos por linha tracejada na cor misturada.
          </p>
        )}
        {field('Pessoa A', <select className={input} value={a} onChange={e => { setA(e.target.value); if (b === e.target.value) setB(''); setCustom(undefined) }} required><option value="">Selecione</option>{data.people.map(p => <option key={p.id} value={p.id}>{personLabel(p)}</option>)}</select>)}
        {field('Pessoa B', <select className={input} value={b} onChange={e => { setB(e.target.value); setCustom(undefined) }} required><option value="">Selecione</option><option value="new">+ Cadastrar nova pessoa</option>{data.people.filter(p => p.id !== a).map(p => <option key={p.id} value={p.id}>{personLabel(p)}</option>)}</select>)}
        {b === 'new' && <div className="grid gap-3 rounded-xl bg-[#f2f7f5] p-3">{basicPersonFields}</div>}
        <FlexibleDateField
          name="marriage"
          label={unionType === 'relacionamento_nao_conjugal' ? 'Data aproximada (opcional)' : unionType === 'uniao_estavel' ? 'Data da união estável' : 'Data do casamento'}
          precision={marriagePrecision}
          onPrecisionChange={setMarriagePrecision}
          required={unionType !== 'relacionamento_nao_conjugal'}
        />
        <details className="rounded-xl border border-[#dce5e4] px-3">
          <summary className="cursor-pointer py-2.5 text-sm font-semibold">Local, mudança de sobrenome e notas (opcional)</summary>
          <div className="grid gap-3 pb-3">
            {field('Local', <input className={input} name="marriagePlace" maxLength={160} placeholder="Ex.: Igreja Matriz, Campinas, SP" />)}
            {unionType !== 'relacionamento_nao_conjugal' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {field('Nome de Pessoa A após união', <input className={input} name="spouseANameAfter" maxLength={120} placeholder="Opcional" />)}
                {field('Nome de Pessoa B após união', <input className={input} name="spouseBNameAfter" maxLength={120} placeholder="Opcional" />)}
              </div>
            )}
            {field('Notas sobre a união', <textarea name="marriageNotes" rows={2} maxLength={4000} className="w-full rounded-lg border border-[#cddbd7] bg-white p-2.5 text-sm text-[#192e29] focus-visible:outline-[#14634e]" />)}
          </div>
        </details>
        {mix && <div className="rounded-xl border border-[#dce5e4] p-3">
          <p className="mb-1 text-sm font-semibold">Mistura de pigmentos</p>
          {unionType === 'relacionamento_nao_conjugal' && (
            <p className="mb-2 text-xs text-[#4b625c]">Aplicada apenas na linha tracejada e borda dos filhos desta relação.</p>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-md px-2 py-1" style={{ background: colorA, color: getReadableTextColor(colorA!) }}>{colorA}</span>+
            <span className="rounded-md px-2 py-1" style={{ background: colorB, color: getReadableTextColor(colorB!) }}>{colorB}</span>=
            <span className="rounded-md px-2 py-1 font-semibold" style={{ background: custom ?? mix, color: getReadableTextColor(custom ?? mix) }}>{custom ?? mix}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            {field('Ajuste manual', <input type="color" className={`${input} w-24 cursor-pointer px-2`} value={custom ?? mix} onChange={e => setCustom(e.target.value)} />)}
            {custom && <button type="button" className={button} onClick={() => setCustom(undefined)}>Usar mistura</button>}
          </div>
        </div>}
      </>}

      {editor.type === 'separation' && <>
        {field('União conjugal ativa', <select className={input} value={marriageId} onChange={e => setMarriageId(e.target.value)} required><option value="">Selecione</option>{unionOptions.map(m => <option key={m.id} value={m.id}>{unionLabel(m)}</option>)}</select>)}
        {unionOptions.length ? <FlexibleDateField name="separation" label="Data da separação" precision={separationPrecision} onPrecisionChange={setSeparationPrecision} required /> : <p className="text-sm text-[#4b625c]">Não há casamentos ou uniões estáveis ativos disponíveis.</p>}
      </>}

      {editor.type === 'import' && <p className="break-all rounded-lg bg-[#f2f7f5] p-3 text-sm">{editor.file.name}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      <div className="mt-1 flex flex-wrap justify-end gap-2 border-t border-[#e2e8f0] pt-4">
        <button type="button" className={button} onClick={close}>Cancelar</button>
        <button className={`${primary} ${editor.type === 'delete' ? '!bg-red-700 hover:!bg-red-800' : ''}`} disabled={busy || (editor.type === 'separation' && !unionOptions.length)}>{busy ? 'Salvando…' : editor.type === 'delete' ? 'Excluir' : editor.type === 'import' ? 'Substituir e importar' : 'Salvar'}</button>
      </div>
    </form>
  </Frame>
}

export function PersonDrawer({
  person,
  data,
  today,
  selectedEvent,
  marriageColors,
  close,
  edit,
}: {
  person: Person
  data: TreeData
  today: string
  selectedEvent?: string
  marriageColors?: Map<string, string>
  close: () => void
  edit: (editor: Editor) => void
}) {
  const { events } = personHistory(person, data, marriageColors)
  const unions = data.marriages.filter(m => spouseIds(m).includes(person.id))
  const parentUnion = data.marriages.find(m => m.id === person.parentMarriageId)
  const singleParent = person.singleParentId ? data.people.find(p => p.id === person.singleParentId) : undefined
  const raisedByMarriage = person.raisedByMarriageId ? data.marriages.find(m => m.id === person.raisedByMarriageId) : undefined
  const raisedByPerson = person.raisedByPersonId ? data.people.find(p => p.id === person.raisedByPersonId) : undefined

  const shownName = resolveDisplayName(person)
  const maidenSubtitle = formatMaidenSubtitle(person)
  const subtitleParts = [
    maidenSubtitle,
    person.nickname && person.nickname.toLowerCase() !== shownName.toLowerCase() ? `apelido: "${person.nickname}"` : undefined,
  ].filter(Boolean)

  const lifeSummary = getPersonLifeSummary(person, today)
  const parentsBirthSummary = getParentsBirthSummary(person, data)
  const dateRangeNote = `${formatDate(person.birth, person.birthPrecision)} – ${person.death ? formatDate(person.death, person.deathPrecision) : 'Em vida'} · ${lifeSummary}`

  const selectedRef = useRef<HTMLLIElement>(null)
  useEffect(() => { selectedRef.current?.scrollIntoView({ block: 'nearest' }) }, [selectedEvent])

  const hasBio = Boolean(person.birthPlace || person.deathPlace || person.occupation || person.notes || person.sources?.length)

  return (
    <Frame title={shownName} subtitle={subtitleParts.join(' · ') || undefined} close={close} drawer note={dateRangeNote}>
      <div className="mb-5 flex flex-wrap gap-2">
        <button className={button} onClick={() => edit({ type: 'person', person })}><Icon name="edit" width={16} height={16} /> Editar / vincular pais</button>
        <button className={button} onClick={() => edit({ type: 'delete', person })} aria-label="Excluir pessoa"><Icon name="trash" width={18} height={18} /></button>
        <button
          className={button}
          onClick={() =>
            unions.length
              ? edit({ type: 'person', parent: unions.length === 1 ? unions[0].id : undefined, parentOptions: unions.map(m => m.id) })
              : edit({ type: 'person', singleParent: person.id })
          }
        >
          <Icon name="plus" width={16} height={16} /> Adicionar filho(a)
        </button>
        <button className={button} onClick={() => edit({ type: 'marriage', personId: person.id })}><Icon name="rings" width={17} height={17} /> Registrar união</button>
        {unions.some(m => isConjugalUnion(m) && m.status === 'ativo') && (
          <button className={button} onClick={() => edit({ type: 'separation', personId: person.id })}><Icon name="broken" width={17} height={17} /> Registrar separação</button>
        )}
      </div>

      {(parentUnion || singleParent || raisedByMarriage || raisedByPerson || unions.length > 0) && (
        <section className="mb-5 rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-4">
          <h3 className="mb-2 text-sm font-bold">Vínculos familiares</h3>
          {parentUnion && (
            <p className="text-sm text-[#405952]">
              Pais{person.filiationType && person.filiationType !== 'biologica' ? ` (${FILIATION_LABELS[person.filiationType].toLowerCase()})` : ''}:{' '}
              <strong>{data.people.filter(p => spouseIds(parentUnion).includes(p.id)).map(resolveDisplayName).join(' e ')}</strong>
              {parentUnion.unionType === 'relacionamento_nao_conjugal' ? ' · relação não conjugal' : ''}
            </p>
          )}
          {singleParent && (
            <p className="text-sm text-[#405952]">
              Genitor único (filho/a natural): <strong>{resolveDisplayName(singleParent)}</strong>
            </p>
          )}
          {(raisedByMarriage || raisedByPerson) && (
            <p className="mt-1.5 text-sm text-[#405952]">
              Criado/registrado por:{' '}
              <strong>
                {raisedByMarriage
                  ? data.people.filter(p => spouseIds(raisedByMarriage).includes(p.id)).map(resolveDisplayName).join(' e ')
                  : raisedByPerson
                    ? resolveDisplayName(raisedByPerson)
                    : ''}
              </strong>
            </p>
          )}
          {parentsBirthSummary && (
            <p className="mt-2 rounded-lg bg-[#e7f3ee] px-2.5 py-1.5 text-xs font-medium leading-relaxed text-[#14553f] tabular-nums">
              {parentsBirthSummary}
            </p>
          )}
          {unions.map(m => {
            const partner = data.people.find(p => p.id !== person.id && spouseIds(m).includes(p.id))
            const durSummary = getUnionDurationSummary(m, data, today)
            const isNonConjugal = !isConjugalUnion(m)
            return (
              <p key={m.id} className="mt-2 flex items-start gap-2 text-sm text-[#405952]">
                <span
                  className={`mt-1.5 size-2.5 shrink-0 rounded-full ${isNonConjugal ? 'border border-dashed border-[#173d34]' : ''}`}
                  style={{ background: marriageColors?.get(m.id) ?? marriageColor(m, data.people) }}
                />
                <span>
                  <strong>{partner ? resolveDisplayName(partner) : '?'}</strong>
                  {durSummary ? ` · ${durSummary}` : ''}
                  {!isNonConjugal && m.status === 'separado' ? ' (separação)' : !isNonConjugal && m.status === 'viuvo' ? ' (viuvez)' : ''}
                </span>
              </p>
            )
          })}
        </section>
      )}

      {hasBio && (
        <section className="mb-5 rounded-xl border border-[#dce5e4] bg-[#fbfdfc] p-4">
          <h3 className="mb-2 text-sm font-bold">Biografia & Fontes</h3>
          <dl className="grid gap-1.5 text-sm text-[#405952]">
            {person.birthPlace && <div><dt className="inline font-semibold">Naturalidade: </dt><dd className="inline">{person.birthPlace}</dd></div>}
            {person.deathPlace && <div><dt className="inline font-semibold">Local de óbito: </dt><dd className="inline">{person.deathPlace}</dd></div>}
            {person.occupation && <div><dt className="inline font-semibold">Profissão: </dt><dd className="inline">{person.occupation}</dd></div>}
          </dl>
          {person.notes && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#354f47]">{person.notes}</p>}
          {person.sources && person.sources.length > 0 && (
            <div className="mt-3 border-t border-[#e6efec] pt-2">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#4b625c]">Fontes</p>
              <ul className="grid gap-1 text-xs text-[#405952]">
                {person.sources.map((src, i) => (
                  <li key={`${src.title}-${i}`}>• <strong>{src.title}</strong>{src.citation ? ` — ${src.citation}` : ''}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <h3 className="mb-3 font-display text-2xl">Linha do tempo</h3>
      <ol className="ml-3 grid gap-2 border-l border-[#c9dbd4]">
        <li className="-ml-3 flex gap-3 p-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7f3ee] text-[#14634e]"><Icon name="child" width={16} height={16} /></span>
          <div>
            <p className="text-sm font-semibold">Nascimento{person.birthPlace ? ` · ${person.birthPlace}` : ''}</p>
            <time dateTime={person.birth} className="text-sm text-[#4b625c] tabular-nums">{formatDate(person.birth, person.birthPrecision)}</time>
            {parentsBirthSummary && <p className="mt-0.5 text-xs leading-relaxed text-[#255d4a] tabular-nums">{parentsBirthSummary}</p>}
          </div>
        </li>
        {events.map(event => {
          const detail = getEventChronologyDetail(person, event, data, today)
          const unionPlace = event.type === 'casamento' && event.marriageId ? data.marriages.find(m => m.id === event.marriageId)?.marriagePlace : undefined
          return (
            <li key={event.id} ref={selectedEvent === event.id ? selectedRef : undefined} className={`-ml-3 flex gap-3 rounded-lg p-2 ${selectedEvent === event.id ? 'bg-[#e7f3ee]' : ''}`}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7f3ee] text-[#14634e]"><Icon name={eventIcon[event.type]} width={16} height={16} /></span>
              <div>
                <p className="text-sm font-semibold">{event.label}{unionPlace ? ` · ${unionPlace}` : ''}</p>
                <time dateTime={event.date} className="text-sm text-[#4b625c] tabular-nums">{formatDate(event.date, event.datePrecision)}</time>
                {detail && <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#255d4a] tabular-nums">{detail}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </Frame>
  )
}
