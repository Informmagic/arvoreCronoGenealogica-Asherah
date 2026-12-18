import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import Icon, { type IconName } from './components/Icons'
import { button, EditorPanel, eventIcon, initials, PersonDrawer, primary, type Editor } from './components/TreePanels'
import { LocalStorageRepository, seed, spouseIds, type Person, type TreeData, type TreeRepository } from './services/treeRepository'
import { getReadableTextColor } from './utils/colorMix'
import { formatDate, lineage, localToday, makeLayout, marriageColor, personHistory, ROW, GROUP, RULER, yearOf } from './utils/timelineLayout'

const repository: TreeRepository = new LocalStorageRepository()
const zoomOptions = [{ title: 'Décadas', value: 6.8 }, { title: '5 anos', value: 17 }, { title: '1 ano', value: 48 }, { title: 'Ajustar tudo', value: 0 }]
const keyItems: { name: string; icon?: IconName; swatch?: string }[] = [
  { name: 'Casamento', icon: 'rings' }, { name: 'Separação', icon: 'broken' }, { name: 'Nascimento de filho(a)', icon: 'child' }, { name: 'Falecimento / viuvez', icon: 'cross' },
  { name: 'Cor herdada', swatch: 'border-l-[5px] border-[#188055] bg-[#d9efe4]' }, { name: 'Em vida', swatch: 'border-r-2 border-dashed border-[#50665d] bg-[#e3ece8]' },
]

function Stat({ icon, value, label, tone }: { icon: IconName; value: string | number; label: string; tone: string }) {
  return <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#dfe8e5] bg-white px-3 py-3 sm:px-4">
    <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone}`}><Icon name={icon} /></span>
    <div className="min-w-0"><p className="text-xl leading-tight font-bold tracking-tight tabular-nums text-[#172e28]">{value}</p><p className="mt-0.5 text-sm leading-tight text-[#4b625b]">{label}</p></div>
  </div>
}

function LifeBar({ person, data, x, today, open, marriageColors }: { person: Person; data: TreeData; x: (date: string) => number; today: string; open: (event?: string) => void; marriageColors: Map<string, string> }) {
  const { segments, events } = personHistory(person, data, marriageColors)
  const start = x(person.birth), end = Math.max(start, x(person.death ?? today)), width = end - start
  const parents = data.marriages.find(m => m.id === person.parentMarriageId)
  const parentColor = parents ? (marriageColors.get(parents.id) ?? marriageColor(parents, data.people)) : undefined
  const marks = events.map(event => ({ ...event, position: x(event.date) - start })).filter(event => event.position >= 0 && event.position <= width)
  const firstStop = Math.min(width, segments[1] ? x(segments[1].date) - start : width, marks[0] ? marks[0].position - 12 : width)
  const inside = firstStop > person.name.length * 7.5 + 25
  const stops = [segments[0].color + ' 0px']
  for (let i = 1; i < segments.length; i++) {
    const point = x(segments[i].date) - start
    if (point > width) break
    const half = Math.max(0, Math.min(3, point / 2, (width - point) / 2, (x(segments[i].date) - x(segments[i - 1].date)) / 2, segments[i + 1] ? (x(segments[i + 1].date) - x(segments[i].date)) / 2 : 3))
    stops.push(`${segments[i - 1].color} ${point - half}px`, `${segments[i].color} ${point + half}px`)
  }
  const barBackground = stops.length > 1 ? `linear-gradient(to right, ${stops.join(', ')})` : person.color
  const barTitle = `${person.name} · ${formatDate(person.birth)} – ${person.death ? formatDate(person.death) : 'Em vida'}`
  return <div className="absolute top-0 h-11" style={{ left: `calc(var(--labels) + ${start}px)`, width: Math.max(2, width) }}>
    <div aria-hidden="true" className={`absolute inset-x-0 top-[8px] h-7 rounded-l-[5px] ${person.death ? 'rounded-r-[4px] border-r-2 border-solid border-r-[#172e28]/65' : 'border-r-2 border-dashed border-r-[#213e38]/80'}`} style={{ background: barBackground, backgroundOrigin: 'border-box', borderLeft: `${parents ? 7 : 2}px solid ${parentColor ?? '#52645f'}` }}>
      {inside && <span className="absolute top-1/2 left-2 -translate-y-1/2 whitespace-nowrap text-sm font-semibold" style={{ color: getReadableTextColor(person.color) }}>{person.name}</span>}
    </div>
    <button className={`absolute top-0 left-0 z-10 h-11 rounded-sm text-left focus-visible:outline-[#123b30] ${inside ? 'w-full' : 'w-max min-w-full'}`} title={barTitle} aria-label={`Abrir ficha de ${barTitle}`} onClick={() => open()}>
      {!inside && <span className="block pl-2.5 text-sm leading-tight font-semibold text-[#17342b]" style={{ marginLeft: width }}><span className="block whitespace-nowrap">{person.name}</span><span className="block whitespace-nowrap font-normal text-[#4b625b]">({formatDate(person.birth)} – {person.death ? formatDate(person.death) : 'em vida'})</span></span>}
    </button>
    {marks.map((event, i) => {
      const before = i ? event.position - marks[i - 1].position : 50
      const after = i < marks.length - 1 ? marks[i + 1].position - event.position : 50
      const dense = Math.min(before, after) < 19
      const targetWidth = Math.max(9, Math.min(44, before, after))
      const exact = `${formatDate(event.date)} · ${event.label}`
      const short = event.type === 'viuvez' ? 'Viuvez' : event.type === 'separacao' ? 'Separação' : ''
      const nextSegment = segments.find(s => x(s.date) - start > event.position + .1)
      const canLabel = short && !dense && Math.min(width - event.position, after === 50 && i === marks.length - 1 ? Infinity : after, nextSegment ? x(nextSegment.date) - start - event.position : Infinity) > short.length * 7.5 + 23
      return <button key={event.id} type="button" onClick={() => open(event.id)} aria-label={exact} title={exact} className="group/mark absolute top-0 z-[11] grid h-11 -translate-x-1/2 place-items-center rounded-sm focus-visible:z-[18] focus-visible:outline-[#17342b]" style={{ left: event.position, width: targetWidth }}>
        <span className={`pointer-events-none grid size-[17px] shrink-0 place-items-center rounded-full border border-white/60 bg-[#173d34] text-white shadow-sm group-hover/mark:bg-[#081f19] group-focus-visible/mark:bg-[#081f19] ${dense ? i % 2 === 0 ? '-translate-y-[6px]' : 'translate-y-[6px]' : ''}`}>
          <Icon name={eventIcon[event.type]} width={12} height={12} strokeWidth={1.9} />
        </span>
        {canLabel && <span className="pointer-events-none absolute top-1/2 left-[calc(50%+11px)] -translate-y-1/2 rounded-sm bg-[#f6faf8] px-1 text-sm font-semibold whitespace-nowrap text-[#214c3f]">{short}</span>}
      </button>
    })}
  </div>
}

function Timeline({ data, today, selected, open, onMarriageColors }: { data: TreeData; today: string; selected?: string; open: (id: string, event?: string) => void; onMarriageColors?: (colors: Map<string, string>) => void }) {
  const scroll = useRef<HTMLDivElement>(null)
  const grab = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null)
  const [available, setAvailable] = useState(1050)
  const [labelWidth, setLabelWidth] = useState(232)
  const [zoom, setZoom] = useState(6.8)
  const [legend, setLegend] = useState(false)
  const [drag, setDrag] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [hover, setHover] = useState<string>()
  const [focus, setFocus] = useState<string>()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  useEffect(() => {
    const el = scroll.current!
    const obs = new ResizeObserver(() => { const w = el.clientWidth; const labels = w < 550 ? 158 : 232; setLabelWidth(labels); setAvailable(w - labels) })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const layout = makeLayout(data, expanded, today, available, zoom)
  useEffect(() => { onMarriageColors?.(layout.marriageColors) }, [data, expanded, today, available, zoom])
  const selectedFocus = focus ?? hover
  const highlighted = selectedFocus ? lineage(selectedFocus, data) : null
  const yById = new Map(layout.rows.map(row => [row.person.id, row.y + ROW / 2]))
  const toggleBranch = (id: string) => setExpanded(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next })
  const changeZoom = (value: number) => {
    if (scroll.current && value !== zoom) scroll.current.scrollLeft = value === 0 ? 0 : scroll.current.scrollLeft
    setZoom(value)
  }
  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if ((!drag && e.button !== 1) || (e.button !== 0 && e.button !== 1)) return
    e.preventDefault()
    const el = e.currentTarget
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop }
    el.setPointerCapture(e.pointerId); setDragging(true)
  }
  const plotHeight = Math.max(layout.height + 20, 500)
  return <section aria-label="Linha do tempo genealógica" className="flex min-h-[398px] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#dbe6e2] bg-white shadow-[0_3px_12px_#17382a08]">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dfe8e5] px-3 py-2.5 md:px-4">
      <div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-lg bg-[#eaf4ef] text-[#15634f]"><Icon name="timeline" width={18} height={18} /></span><div><h2 className="text-base font-bold leading-tight text-[#18352b]">Linha do tempo</h2><p className="mt-0.5 text-sm text-[#4b625b]">Trajetórias e vínculos familiares</p></div></div>
      <div className="flex flex-wrap items-center gap-2">
        <div aria-label="Zoom da linha do tempo" className="flex flex-wrap gap-0.5 rounded-lg border border-[#dfe8e5] bg-[#f0f5f3] p-[3px]">
          {zoomOptions.map(item => <button key={item.value} type="button" className={`flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold ${zoom === item.value ? 'bg-white text-[#125440] shadow-[0_1px_3px_#17382a26]' : 'text-[#4b625b] hover:bg-white'}`} onClick={() => changeZoom(item.value)} aria-pressed={zoom === item.value}>{item.value === 0 && <Icon name="fit" width={15} height={15} />}{item.title}</button>)}
        </div>
        <button type="button" title="Arrastar para navegar" aria-label="Arrastar para navegar" aria-pressed={drag} className={`${button} !px-2.5 ${drag ? '!bg-[#e4f2eb] !text-[#125440]' : ''}`} onClick={() => setDrag(!drag)}><Icon name="drag" width={18} height={18} /></button>
        <button type="button" aria-expanded={legend} className={`${button} ${legend ? '!bg-[#e4f2eb]' : ''}`} onClick={() => setLegend(!legend)}><Icon name="layers" width={17} height={17} /> Casais</button>
      </div>
    </header>
    {legend && <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[#dfe8e5] bg-[#f7faf9] px-4 py-3 text-sm text-[#36534b]">
      <span className="font-bold">Cores dos casais</span>
      {data.marriages.map(m => <span key={m.id} className="inline-flex items-center gap-1.5"><i className="size-3 shrink-0 rounded" style={{ background: layout.marriageColors.get(m.id) ?? marriageColor(m, data.people) }} />{spouseIds(m).map(id => data.people.find(p => p.id === id)?.name.split(' ')[0]).join(' + ')}</span>)}
      {!data.marriages.length && <span>Nenhum casamento registrado.</span>}
    </div>}
    <div ref={scroll} role="region" aria-label="Canvas cronológico rolável" tabIndex={0} className={`relative min-h-[262px] flex-1 overflow-auto bg-[#F8FAFC] [scrollbar-color:#a9bcb5_#edf3f0] focus-visible:outline-[#14634e] focus-visible:outline-offset-[-2px] max-lg:h-[58dvh] max-lg:flex-none ${drag ? 'touch-none select-none' : ''} ${dragging ? 'cursor-grabbing' : drag ? 'cursor-grab' : ''}`}
      onPointerDown={startDrag} onPointerMove={e => { if (grab.current?.id === e.pointerId) { e.currentTarget.scrollLeft = grab.current.left + grab.current.x - e.clientX; e.currentTarget.scrollTop = grab.current.top + grab.current.y - e.clientY } }}
      onLostPointerCapture={() => { grab.current = null; setDragging(false) }}>
      <div style={{ '--labels': `${labelWidth}px`, width: layout.width + labelWidth } as CSSProperties} className="relative min-h-full">
        <div className="sticky top-0 z-30 flex border-b border-[#dce7e3] bg-[#edf3f1]" style={{ height: RULER }}>
          <div className="sticky left-0 z-10 flex w-[var(--labels)] shrink-0 items-center border-r border-[#dce7e3] bg-[#edf3f1] px-3.5 text-sm font-bold text-[#35564c]">Pessoas</div>
          <svg width={layout.width} height={RULER} aria-label="Régua de anos" className="shrink-0 overflow-visible">
            {layout.ticks.map(t => <g key={t.year}><path d={`M${t.x} 35v11`} stroke="#aec3bb" />{Math.abs(t.x - layout.todayX) >= 43 && <text x={t.x} y={27} textAnchor="middle" className="fill-[#3d5850] text-sm font-semibold tabular-nums">{t.year}</text>}</g>)}
            <g transform={`translate(${layout.todayX},0)`}><line y1={34} y2={46} stroke="#267557" strokeWidth="1.5" /><rect x={-25} y={10} width={50} height={24} rx={6} fill="#dbeee4" /><text y={27} textAnchor="middle" className="fill-[#14553f] text-sm font-bold"><title>{formatDate(today)}</title>Hoje</text></g>
          </svg>
        </div>
        <div className="relative" style={{ height: plotHeight }}>
          <svg className="pointer-events-none absolute top-0 left-[var(--labels)]" width={layout.width} height={plotHeight} aria-hidden="true">
            {layout.groups.map(g => <rect key={g.number} x={0} y={g.y} width={layout.width} height={GROUP} fill="#eff5f2" />)}
            {layout.ticks.map(t => <path key={t.year} d={`M${t.x} 0v${plotHeight}`} stroke="#E2E8F0" />)}
            {layout.rows.map(row => <path key={row.person.id} d={`M0 ${row.y + ROW}H${layout.width}`} stroke="#e9eff0" />)}
            <path d={`M${layout.todayX} 0v${plotHeight}`} stroke="#3e896d" strokeOpacity=".7" strokeDasharray="4 4" />
            {layout.couples.map(m => {
              const [a, b] = spouseIds(m), y1 = yById.get(a)!, y2 = yById.get(b)!, x1 = layout.x(m.date), mid = (y1 + y2) / 2
              const color = layout.marriageColors.get(m.id) ?? marriageColor(m, data.people)
              return <g key={m.id} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                <path opacity={highlighted && !(highlighted.has(a) && highlighted.has(b)) ? .22 : .88} d={`M${x1} ${y1}V${y2}`} />
                {layout.rows.filter(({ person }) => person.parentMarriageId === m.id && (!person.lateral || expanded.has(person.id))).map(({ person, y }) => {
                  const x2 = layout.x(person.birth), y3 = y + ROW / 2, elbow = x1 + (x2 - x1) * .54
                  const r = Math.max(0, Math.min(8, (x2 - x1) * .25, Math.abs(y3 - mid) / 2)), dir = Math.sign(y3 - mid)
                  return <path key={person.id} opacity={highlighted && !(highlighted.has(person.id) && (highlighted.has(a) || highlighted.has(b))) ? .22 : .85} d={`M${x1} ${mid}H${elbow - r}Q${elbow} ${mid} ${elbow} ${mid + dir * r}V${y3 - dir * r}Q${elbow} ${y3} ${elbow + r} ${y3}H${x2}`} />
                })}
              </g>
            })}
          </svg>
          {layout.groups.map(group => <div key={group.number} className="pointer-events-none absolute inset-x-0" style={{ top: group.y, height: GROUP }}>
            <div className="sticky left-0 z-20 flex h-full w-[var(--labels)] items-center gap-2 border-r border-[#dce7e3] bg-[#eff5f2] px-3.5 text-sm font-bold text-[#39574f]"><Icon name="layers" width={15} height={15} className="shrink-0 text-[#286951]" /> {group.number}ª geração</div>
          </div>)}
          {layout.rows.map(({ person, y }) => {
            const muted = Boolean(highlighted && !highlighted.has(person.id))
            const toggle = person.lateral && person.parentMarriageId
            return <div key={person.id} className="pointer-events-none absolute inset-x-0 flex" style={{ top: y, height: ROW }}>
              <div className={`pointer-events-auto sticky left-0 z-20 flex h-full w-[var(--labels)] items-center border-r border-b border-[#e3ebe8] pl-2.5 ${selected === person.id || focus === person.id ? 'bg-[#e7f4ed]' : 'bg-white'}`}>
                <button type="button" onClick={() => open(person.id)} onMouseEnter={() => setHover(person.id)} onMouseLeave={() => setHover(undefined)} title={person.name} className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md text-left focus-visible:outline-offset-[-2px]" style={{ opacity: muted ? .22 : 1 }}>
                  <span className="hidden size-7 shrink-0 place-items-center rounded-full border border-[#dce8e3] bg-[#eef5f1] text-xs font-bold text-[#214c3f] sm:grid">{initials(person.name)}</span>
                  <span className="truncate text-sm font-semibold text-[#243f36]">{person.name}</span>
                </button>
                <button type="button" aria-label={`${focus === person.id ? 'Remover foco de' : 'Destacar linhagem de'} ${person.name}`} title="Destacar linhagem" aria-pressed={focus === person.id} onMouseEnter={() => setHover(person.id)} onMouseLeave={() => setHover(undefined)} onClick={() => setFocus(focus === person.id ? undefined : person.id)} className={`grid size-11 shrink-0 place-items-center rounded-md text-[#47695e] hover:bg-[#eaf4ef] ${focus === person.id ? 'bg-[#dcefe4] !text-[#14634e]' : ''}`}><Icon name="focus" width={16} height={16} /></button>
              </div>
              <div className="pointer-events-none absolute inset-0 transition-opacity motion-reduce:transition-none [&_button]:pointer-events-auto" style={{ opacity: muted ? .22 : 1 }} onMouseEnter={() => setHover(person.id)} onMouseLeave={() => setHover(undefined)}>
                <LifeBar person={person} data={data} x={layout.x} today={today} open={event => open(person.id, event)} marriageColors={layout.marriageColors} />
              </div>
              {toggle && <button type="button" aria-expanded={expanded.has(person.id)} onClick={() => toggleBranch(person.id)} className="pointer-events-auto absolute top-0 z-[13] flex h-11 items-center gap-1 whitespace-nowrap rounded-md text-sm font-semibold text-[#185a47] hover:text-[#092e24]" style={{ left: `calc(var(--labels) + ${Math.max(3, layout.x(person.birth) - 161)}px)`, opacity: muted ? .22 : 1 }}>
                <span className="flex items-center gap-1 rounded-md border border-[#d9e8e1] bg-[#f2f8f5] px-2 py-0.5"><Icon name={expanded.has(person.id) ? 'chevron' : 'plus'} width={13} height={13} />{expanded.has(person.id) ? 'Recolher pais' : `Ver pais de ${person.name.split(' ')[0]}`}</span>
              </button>}
            </div>
          })}
          {!data.people.length && <div className="absolute top-12 left-4 rounded-xl border border-[#dfe8e5] bg-white p-5 text-sm text-[#35564c]">A árvore está vazia. Adicione uma pessoa para começar.</div>}
        </div>
      </div>
    </div>
    <footer className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#dfe8e5] px-3 py-2.5 text-sm text-[#405b52] md:px-4">
      <strong className="text-[#25463a]">Legenda</strong>
      {keyItems.map(item => <span key={item.name} className="inline-flex items-center gap-1.5">{item.icon ? <Icon name={item.icon} width={16} height={16} className="shrink-0 text-[#286450]" /> : <i className={`inline-block h-3 w-5 rounded-xs ${item.swatch}`} />}{item.name}</span>)}
      {focus && <button onClick={() => { setFocus(undefined); setHover(undefined) }} className="ml-auto inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#14634e]"><Icon name="close" width={14} height={14} /> Limpar foco</button>}
    </footer>
  </section>
}

export default function App() {
  const [data, setData] = useState<TreeData>(seed)
  const [today, setToday] = useState(localToday)
  const [editor, setEditor] = useState<Editor>()
  const [selection, setSelection] = useState<{ id: string; event?: string }>()
  const [notice, setNotice] = useState('')
  const [resolvedColors, setResolvedColors] = useState<Map<string, string>>(() => new Map())
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let active = true
    repository.listAll().then(next => { if (active) setData(next) }).catch(() => { if (active) setNotice('Não foi possível ler os dados locais. Exibindo a família de exemplo.') })
    const timer = window.setInterval(() => setToday(localToday()), 60_000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  useEffect(() => { if (notice) { const timer = setTimeout(() => setNotice(''), 5200); return () => clearTimeout(timer) } }, [notice])
  const selected = data.people.find(p => p.id === selection?.id)
  const firstYear = data.people.length ? Math.min(...data.people.map(p => yearOf(p.birth))) : yearOf(today)
  const lastYear = Math.max(yearOf(today), ...data.people.flatMap(p => [yearOf(p.birth), p.death ? yearOf(p.death) : 0]))
  const example = data.people.some(p => p.id === seed.people[0].id)
  async function exportTree() {
    try {
      const url = URL.createObjectURL(new Blob([await repository.exportJson()], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url; a.download = 'arvore-crono-genealogica.json'; a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setNotice('Arquivo JSON exportado.')
    } catch { setNotice('Não foi possível exportar os dados locais.') }
  }
  return <div className="flex min-h-dvh flex-col bg-[#f3f7f5] text-[#18352b] lg:h-dvh">
    <header className="sticky top-0 z-40 shrink-0 border-b border-[#dce7e3] bg-white">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-7 xl:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#14634e] text-white"><Icon name="tree" width={22} height={22} /></div>
          <div><div className="text-base font-bold leading-tight tracking-tight sm:text-lg">Árvore Crono-Genealógica - Asherah</div><p className="text-sm leading-tight text-[#4b625b]">Genealogia no tempo</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="file" ref={file} accept="application/json,.json" hidden onChange={e => { const selectedFile = e.target.files?.[0]; if (selectedFile) setEditor({ type: 'import', file: selectedFile }); e.target.value = '' }} />
          <button className={button} onClick={() => file.current?.click()}><Icon name="upload" width={16} height={16} /> Importar JSON</button>
          <button className={button} onClick={exportTree}><Icon name="download" width={16} height={16} /> Exportar JSON</button>
        </div>
      </div>
    </header>
    <main className="mx-auto flex w-full max-w-[1800px] min-w-0 flex-1 flex-col gap-4 px-4 pt-5 pb-2 sm:px-7 lg:min-h-0 xl:px-10">
      <section aria-label="Resumo da árvore" className="shrink-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#e3f0e9] px-2.5 py-1 text-xs font-bold tracking-[0.09em] text-[#246149] uppercase"><Icon name="leaf" width={13} height={13} /> Arquivo familiar</p>
            <h1 className="font-display text-[clamp(2.4rem,4.15vw,4rem)] leading-[1.02] tracking-[-0.045em] text-[#142e26]">{example ? 'Família Nogueira' : 'Minha árvore familiar'}</h1>
            <p className="mt-2 text-sm text-[#4b625b]">A história da família em uma linha do tempo proporcional.</p>
          </div>
          <div className="flex flex-wrap gap-2 sm:pb-0.5">
            <button className={button} onClick={() => setEditor({ type: 'marriage' })}><Icon name="rings" width={18} height={18} /> Registrar casamento</button>
            <button className={primary} onClick={() => setEditor({ type: 'person' })}><Icon name="plus" width={18} height={18} /> Adicionar pessoa</button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3" aria-label="Indicadores">
          <Stat icon="people" value={data.people.length} label="Pessoas na árvore" tone="bg-[#e4f2eb] text-[#17654e]" />
          <Stat icon="rings" value={data.marriages.length} label="Casamentos registrados" tone="bg-[#f0eafa] text-[#684399]" />
          <Stat icon="calendar" value={`${firstYear} – ${lastYear}`} label="Período da família" tone="bg-[#f8efdc] text-[#805018]" />
        </div>
      </section>
      <Timeline data={data} today={today} selected={selection?.id} open={(id, event) => setSelection({ id, event })} onMarriageColors={setResolvedColors} />
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-1 text-sm text-[#4b625b]">
        <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-[#288263]" /> Dados salvos neste navegador</span>
        <span className="inline-flex items-center gap-2"><Icon name="info" width={15} height={15} /> Clique em uma barra para abrir a ficha</span>
      </footer>
    </main>
    {notice && <div role="status" className="fixed right-4 bottom-4 z-50 max-w-[calc(100%-2rem)] rounded-xl bg-[#153e31] px-4 py-3 text-sm font-semibold text-white shadow-xl">{notice}</div>}
    {selected && !editor && <PersonDrawer person={selected} data={data} selectedEvent={selection?.event} marriageColors={resolvedColors} close={() => setSelection(undefined)} edit={setEditor} />}
    {editor && <EditorPanel editor={editor} close={() => setEditor(undefined)} data={data} repository={repository} saved={(next, message) => { setData(next); setEditor(undefined); setNotice(message); if (editor.type === 'import' || editor.type === 'delete') setSelection(undefined) }} />}
  </div>
}
