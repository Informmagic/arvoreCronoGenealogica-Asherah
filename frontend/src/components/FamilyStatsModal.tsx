import { useEffect, useMemo, useRef } from 'react'
import type { TreeData } from '../services/treeRepository'
import { computeFamilyStats } from '../utils/familyStats'
import Icon from './Icons'
import { button } from './treePanelShared'

interface FamilyStatsModalProps {
  data: TreeData
  today: string
  generationGroups: { number: number; count: number }[]
  onSelectPerson: (personId: string) => void
  onClose: () => void
}

function MetricCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-3.5">
      <p className="text-xs font-semibold text-[#4b625c]">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[#14372d] tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-[#546d66]">{sub}</p>}
    </div>
  )
}

export function FamilyStatsModal({ data, today, generationGroups, onSelectPerson, onClose }: FamilyStatsModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const stats = useMemo(() => computeFamilyStats(data, today), [data, today])

  return (
    <dialog
      ref={ref}
      aria-labelledby="stats-title"
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className="m-auto max-h-[90dvh] w-[min(94vw,560px)] overflow-y-auto rounded-2xl border border-[#dce5e4] bg-white p-5 text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/40 sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 id="stats-title" className="font-display text-3xl leading-tight">Estatísticas da Família</h2>
          <p className="mt-1 text-sm text-[#4b625c]">Indicadores geracionais e cronológicos calculados sobre a árvore atual.</p>
        </div>
        <button type="button" onClick={onClose} className={`${button} !px-2.5`} aria-label="Fechar"><Icon name="close" /></button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <MetricCard label="Total de pessoas" value={stats.totalPeople} sub={`${stats.livingCount} em vida · ${stats.deceasedCount} falec.`} />
        <MetricCard label="Uniões conjugais" value={stats.conjugalUnionsCount} sub={stats.nonConjugalUnionsCount > 0 ? `+ ${stats.nonConjugalUnionsCount} não conjugal(is)` : 'Casamentos e uniões'} />
        <MetricCard label="Longevidade média" value={stats.averageLifespanYears !== null ? `${stats.averageLifespanYears} anos` : '—'} sub="Entre falecidos" />
        <MetricCard label="Idade média ao casar" value={stats.averageAgeAtFirstMarriage !== null ? `${stats.averageAgeAtFirstMarriage} anos` : '—'} sub="1ª união conjugal" />
        <MetricCard label="Idade média no 1º filho" value={stats.averageParentAgeAtFirstChild !== null ? `${stats.averageParentAgeAtFirstChild} anos` : '—'} sub="Todos os genitores" />
        <div className="rounded-xl border border-[#dce5e4] bg-[#eef7f3] p-3.5">
          <p className="text-xs font-semibold text-[#2d574a]">Pessoa mais longeva</p>
          {stats.longestLived ? (
            <>
              <p className="mt-1 text-xl font-bold text-[#14553f] tabular-nums">{stats.longestLived.years} anos</p>
              <button
                type="button"
                onClick={() => { onClose(); onSelectPerson(stats.longestLived!.personId) }}
                className="mt-0.5 truncate text-left text-xs font-semibold text-[#14634e] underline-offset-2 hover:underline"
              >
                {stats.longestLived.name} {stats.longestLived.living ? '(em vida)' : ''}
              </button>
            </>
          ) : (
            <p className="mt-1 text-xl font-bold text-[#14372d]">—</p>
          )}
        </div>
      </div>

      {generationGroups.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#dce5e4] bg-white p-3.5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#4b625c]">Distribuição por geração visível</p>
          <div className="grid gap-1.5">
            {generationGroups.map(g => {
              const pct = stats.totalPeople > 0 ? Math.max(8, Math.round((g.count / stats.totalPeople) * 100)) : 0
              return (
                <div key={g.number} className="flex items-center gap-2 text-xs">
                  <span className="w-20 shrink-0 font-semibold text-[#304942]">{g.number}ª geração</span>
                  <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#edf3f0]">
                    <div className="h-full rounded-full bg-[#14634e]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right font-bold text-[#18352b] tabular-nums">{g.count}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </dialog>
  )
}
