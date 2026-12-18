import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Icon, { type IconName } from './Icons'
import { isDate, spouseIds, type Marriage, type NuclearEvent, type Person, type TreeData, type TreeRepository } from '../services/treeRepository'
import { formatDate, marriageColor, personHistory, suggestColor } from '../utils/timelineLayout'
import { getReadableTextColor, mixPigmentColors } from '../utils/colorMix'

export const button = 'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#dce5e4] bg-white px-3.5 text-sm font-semibold text-[#263d39] hover:border-[#9abbb1] hover:bg-[#f3f9f6] focus-visible:outline-[#16644f] disabled:cursor-not-allowed disabled:opacity-60'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#14634e] px-4 text-sm font-semibold text-white hover:bg-[#0e4e3d] focus-visible:outline-[#14634e] disabled:cursor-not-allowed disabled:opacity-60'
const input = 'min-h-11 w-full rounded-lg border border-[#cddbd7] bg-white px-3 text-sm text-[#192e29] focus-visible:outline-[#14634e]'
export const eventIcon: Record<NuclearEvent['type'], IconName> = { casamento: 'rings', separacao: 'broken', viuvez: 'cross', filho: 'child', falecimento: 'cross', obito: 'cross' }
export const initials = (name: string) => name.trim().split(/\s+/).filter((_, i, parts) => i === 0 || i === parts.length - 1).map(p => p[0]).join('').toUpperCase()
export type Editor =
  | { type: 'person'; person?: Person; parent?: string; parentOptions?: string[] }
  | { type: 'marriage'; personId?: string }
  | { type: 'separation'; personId?: string }
  | { type: 'delete'; person: Person }
  | { type: 'import'; file: File }

function Frame({ title, note, close, children, drawer = false }: { title: string; note?: string; close: () => void; children: ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    return () => { dialog.close(); if (previous?.isConnected) previous.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="panel-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={drawer ? 'm-0 ml-auto h-dvh max-h-dvh w-full max-w-[440px] overflow-y-auto bg-white text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/25' : 'm-auto max-h-[90dvh] w-[min(94vw,520px)] overflow-y-auto rounded-2xl border border-[#dce5e4] bg-white text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/40'}>
    <section className="p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-2">
        <div><h2 id="panel-title" className="font-display text-3xl leading-tight">{title}</h2>{note && <p className="mt-2 text-sm leading-relaxed text-[#4b625c]">{note}</p>}</div>
        <button type="button" onClick={close} className={`${button} !px-2.5`} aria-label="Fechar"><Icon name="close" /></button>
      </div>
      {children}
    </section>
  </dialog>
}
const field = (label: string, content: ReactNode) => <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">{label}{content}</label>
function DateField({ name, label, value, required }: { name: string; label: string; value?: string; required?: boolean }) {
  return field(label, <input name={name} className={`${input} tabular-nums`} defaultValue={value ? formatDate(value) : ''} placeholder="DD/MM/AAAA" inputMode="numeric" pattern="[0-9]{2}/[0-9]{2}/[0-9]{4}" maxLength={10} required={required} onChange={e => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8)
    e.target.value = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/')
  }} />)
}
function parseDate(form: FormData, key: string, optional = false) {
  const text = String(form.get(key) ?? '')
  if (!text && optional) return undefined
  const date = text.split('/').reverse().join('-')
  if (!isDate(date)) throw new Error('Informe uma data válida no formato DD/MM/AAAA.')
  return date
}
export function EditorPanel({ editor, data, repository, close, saved }: { editor: Editor; data: TreeData; repository: TreeRepository; close: () => void; saved: (d: TreeData, message: string) => void }) {
  const person = editor.type === 'person' ? editor.person : undefined
  const [parent, setParent] = useState(editor.type === 'person' ? editor.parent ?? person?.parentMarriageId ?? '' : '')
  const [color, setColor] = useState(person?.color ?? suggestColor(data, parent))
  const [lateral, setLateral] = useState(person?.lateral ?? Boolean(person && !person.parentMarriageId && data.marriages.some(m => spouseIds(m).includes(person.id))))
  const [a, setA] = useState(editor.type === 'marriage' ? editor.personId ?? '' : '')
  const [b, setB] = useState('')
  const [custom, setCustom] = useState<string>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const unionOptions = data.marriages.filter(m => m.status === 'ativo' && (editor.type !== 'separation' || !editor.personId || spouseIds(m).includes(editor.personId)))
  const [marriageId, setMarriageId] = useState(editor.type === 'separation' && unionOptions.length === 1 ? unionOptions[0].id : '')
  const names = (m: Marriage) => spouseIds(m).map(id => data.people.find(p => p.id === id)?.name).join(' + ')
  const colorA = data.people.find(p => p.id === a)?.color
  const colorB = b === 'new' ? color : data.people.find(p => p.id === b)?.color
  const mix = colorA && colorB ? mixPigmentColors(colorA, colorB) : undefined
  const title = editor.type === 'person' ? person ? 'Editar pessoa' : 'Adicionar pessoa' : editor.type === 'marriage' ? 'Registrar casamento' : editor.type === 'separation' ? 'Registrar separação' : editor.type === 'delete' ? 'Excluir pessoa' : 'Importar árvore'
  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (busy) return
    const form = new FormData(ev.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    setError(''); setBusy(true)
    try {
      let result: TreeData
      if (editor.type === 'person') {
        if (editor.parentOptions && !parent) throw new Error('Selecione a união dos pais para cadastrar o filho ou filha.')
        result = await repository.savePerson({ id: person?.id ?? crypto.randomUUID(), name: text('name'), birth: parseDate(form, 'birth')!, death: parseDate(form, 'death', true), color, parentMarriageId: parent || undefined, lateral: parent ? lateral : undefined })
      } else if (editor.type === 'marriage') {
        const newSpouse = b === 'new' ? { id: crypto.randomUUID(), name: text('name'), birth: parseDate(form, 'birth')!, death: parseDate(form, 'death', true), color } : undefined
        result = await repository.saveMarriage({ id: crypto.randomUUID(), spouseAId: a, spouseBId: newSpouse?.id ?? b, date: parseDate(form, 'marriage')!, colorOverride: custom, status: 'ativo' }, newSpouse)
      } else if (editor.type === 'separation') {
        const m = unionOptions.find(item => item.id === marriageId)
        if (!m) throw new Error('Selecione uma união ativa.')
        result = await repository.saveMarriage({ ...m, status: 'separado', separation: parseDate(form, 'separation')! })
      } else if (editor.type === 'delete') result = await repository.deletePerson(editor.person.id)
      else result = await repository.importJson(await editor.file.text())
      saved(result, editor.type === 'import' ? 'Árvore importada.' : editor.type === 'delete' ? 'Pessoa excluída.' : 'Alterações salvas neste navegador.')
    } catch (e) {
      setError(e instanceof SyntaxError ? 'O arquivo não contém um JSON válido.' : e instanceof Error ? e.message : 'Não foi possível salvar.')
    } finally { setBusy(false) }
  }
  const personFields = <>
    {field('Nome completo', <input className={input} name="name" maxLength={120} defaultValue={person?.name} placeholder="Ex.: Alice Nogueira" required />)}
    <div className="grid grid-cols-2 gap-3"><DateField name="birth" label="Nascimento" value={person?.birth} required /><DateField name="death" label="Óbito (opcional)" value={person?.death} /></div>
    <div className="flex flex-wrap items-end gap-3">
      {field('Cor individual', <input className={`${input} w-24 cursor-pointer px-2`} type="color" value={color} onChange={e => setColor(e.target.value)} />)}
      <button type="button" className={button} onClick={() => setColor(suggestColor(data, parent, person?.id))}>Sugerir cor</button>
    </div>
  </>
  return <Frame title={title} close={close} note={editor.type === 'import' ? 'A importação substitui a árvore salva neste navegador. Exporte uma cópia antes, se quiser preservar os dados atuais.' : editor.type === 'delete' ? `Excluir ${editor.person.name} também remove seus casamentos e desvincula os filhos dessas uniões.` : undefined}>
    <form onSubmit={submit} className="grid gap-4">
      {editor.type === 'person' && <>
        {personFields}
        <details open={Boolean(parent || editor.parentOptions)} className="rounded-xl border border-[#dce5e4] px-3">
          <summary className="cursor-pointer py-3 text-sm font-semibold">Vincular ascendentes</summary>
          <div className="grid gap-3 pb-3">
            {field('União dos pais', <select aria-label="União dos pais" required={Boolean(editor.parentOptions)} className={input} value={parent} onChange={e => { setParent(e.target.value); if (!person) setColor(suggestColor(data, e.target.value)) }}>
              <option value="">{editor.parentOptions ? 'Selecione a união dos pais' : 'Sem pais cadastrados'}</option>
              {data.marriages.filter(m => !person || !spouseIds(m).includes(person.id)).filter(m => !editor.parentOptions || editor.parentOptions.includes(m.id) || m.id === parent).map(m => <option value={m.id} key={m.id}>{names(m)}</option>)}
            </select>)}
            {!data.marriages.length && <p className="text-sm text-[#4b625c]">Cadastre as duas pessoas e registre a união antes de vinculá-las como pais.</p>}
            {parent && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#14634e]" checked={lateral} onChange={e => setLateral(e.target.checked)} /> Recolher este ramo de ascendentes por padrão</label>}
          </div>
        </details>
      </>}
      {editor.type === 'marriage' && <>
        {field('Pessoa A', <select className={input} value={a} onChange={e => { setA(e.target.value); if (b === e.target.value) setB(''); setCustom(undefined) }} required><option value="">Selecione</option>{data.people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
        {field('Pessoa B', <select className={input} value={b} onChange={e => { setB(e.target.value); setCustom(undefined) }} required><option value="">Selecione</option><option value="new">+ Cadastrar novo cônjuge</option>{data.people.filter(p => p.id !== a).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
        {b === 'new' && <div className="grid gap-3 rounded-xl bg-[#f2f7f5] p-3">{personFields}</div>}
        <DateField name="marriage" label="Data do casamento" required />
        {mix && <div className="rounded-xl border border-[#dce5e4] p-3"><p className="mb-2 text-sm font-semibold">Mistura de pigmentos</p><div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-md px-2 py-1" style={{ background: colorA, color: getReadableTextColor(colorA!) }}>{colorA}</span>+
          <span className="rounded-md px-2 py-1" style={{ background: colorB, color: getReadableTextColor(colorB!) }}>{colorB}</span>=
          <span className="rounded-md px-2 py-1 font-semibold" style={{ background: custom ?? mix, color: getReadableTextColor(custom ?? mix) }}>{custom ?? mix}</span>
        </div><div className="mt-3 flex flex-wrap items-end gap-2">{field('Ajuste manual', <input type="color" className={`${input} w-24 cursor-pointer px-2`} value={custom ?? mix} onChange={e => setCustom(e.target.value)} />)}{custom && <button type="button" className={button} onClick={() => setCustom(undefined)}>Usar mistura</button>}</div></div>}
      </>}
      {editor.type === 'separation' && <>
        {field('Casamento ativo', <select className={input} value={marriageId} onChange={e => setMarriageId(e.target.value)} required><option value="">Selecione</option>{unionOptions.map(m => <option key={m.id} value={m.id}>{names(m)}</option>)}</select>)}
        {unionOptions.length ? <DateField name="separation" label="Data da separação" required /> : <p className="text-sm text-[#4b625c]">Não há casamentos ativos disponíveis.</p>}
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

export function PersonDrawer({ person, data, selectedEvent, marriageColors, close, edit }: { person: Person; data: TreeData; selectedEvent?: string; marriageColors?: Map<string, string>; close: () => void; edit: (editor: Editor) => void }) {
  const { events } = personHistory(person, data, marriageColors)
  const unions = data.marriages.filter(m => spouseIds(m).includes(person.id))
  const parentUnion = data.marriages.find(m => m.id === person.parentMarriageId)
  const selectedRef = useRef<HTMLLIElement>(null)
  useEffect(() => { selectedRef.current?.scrollIntoView({ block: 'nearest' }) }, [selectedEvent])
  return <Frame title={person.name} close={close} drawer note={`${formatDate(person.birth)} – ${person.death ? formatDate(person.death) : 'Em vida'}`}>
    <div className="mb-5 flex flex-wrap gap-2">
      <button className={button} onClick={() => edit({ type: 'person', person })}><Icon name="edit" width={16} height={16} /> Editar / vincular pais</button>
      <button className={button} onClick={() => edit({ type: 'delete', person })} aria-label="Excluir pessoa"><Icon name="trash" width={18} height={18} /></button>
      <button className={button} onClick={() => unions.length ? edit({ type: 'person', parent: unions.length === 1 ? unions[0].id : undefined, parentOptions: unions.map(m => m.id) }) : edit({ type: 'marriage', personId: person.id })}><Icon name="plus" width={16} height={16} /> Adicionar filho(a)</button>
      <button className={button} onClick={() => edit({ type: 'marriage', personId: person.id })}><Icon name="rings" width={17} height={17} /> Registrar casamento</button>
      {unions.some(m => m.status === 'ativo') && <button className={button} onClick={() => edit({ type: 'separation', personId: person.id })}><Icon name="broken" width={17} height={17} /> Registrar separação</button>}
    </div>
    {(parentUnion || unions.length > 0) && <section className="mb-5 rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-4">
      <h3 className="mb-2 text-sm font-bold">Vínculos familiares</h3>
      {parentUnion && <p className="text-sm text-[#405952]">Pais: {data.people.filter(p => spouseIds(parentUnion).includes(p.id)).map(p => p.name).join(' e ')}</p>}
      {unions.map(m => <p key={m.id} className="mt-2 flex items-center gap-2 text-sm text-[#405952]"><span className="size-2.5 shrink-0 rounded-full" style={{ background: marriageColors?.get(m.id) ?? marriageColor(m, data.people) }} />{data.people.find(p => p.id !== person.id && spouseIds(m).includes(p.id))?.name} · {m.status === 'ativo' ? 'União ativa' : m.status === 'separado' ? 'Separação' : 'Viuvez'}</p>)}
    </section>}
    <h3 className="mb-3 font-display text-2xl">Linha do tempo</h3>
    <ol className="ml-3 grid gap-2 border-l border-[#c9dbd4]">
      <li className="-ml-3 flex gap-3 p-2"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7f3ee] text-[#14634e]"><Icon name="child" width={16} height={16} /></span><div><p className="text-sm font-semibold">Nascimento</p><time dateTime={person.birth} className="text-sm text-[#4b625c]">{formatDate(person.birth)}</time></div></li>
      {events.map(event => <li key={event.id} ref={selectedEvent === event.id ? selectedRef : undefined} className={`-ml-3 flex gap-3 rounded-lg p-2 ${selectedEvent === event.id ? 'bg-[#e7f3ee]' : ''}`}><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7f3ee] text-[#14634e]"><Icon name={eventIcon[event.type]} width={16} height={16} /></span><div><p className="text-sm font-semibold">{event.label}</p><time dateTime={event.date} className="text-sm text-[#4b625c]">{formatDate(event.date)}</time></div></li>)}
    </ol>
  </Frame>
}
