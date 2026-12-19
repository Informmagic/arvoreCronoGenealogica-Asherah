import { useEffect, useMemo, useRef, useState } from 'react'
import type { TreeData } from '../services/treeRepository'
import { calculateKinship } from '../utils/kinship'
import { resolveDisplayName } from '../utils/personNames'
import Icon from './Icons'
import { button } from './treePanelShared'

interface KinshipModalProps {
  data: TreeData
  today: string
  initialPersonAId?: string
  onSelectPerson: (personId: string) => void
  onClose: () => void
}

export function KinshipModal({ data, today, initialPersonAId, onSelectPerson, onClose }: KinshipModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [personA, setPersonA] = useState(initialPersonAId ?? data.people[0]?.id ?? '')
  const [personB, setPersonB] = useState(() => {
    const first = initialPersonAId ?? data.people[0]?.id
    return data.people.find(p => p.id !== first)?.id ?? ''
  })

  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const sortedPeople = useMemo(
    () => [...data.people].sort((a, b) => resolveDisplayName(a).localeCompare(resolveDisplayName(b), 'pt-BR')),
    [data.people],
  )

  const result = useMemo(
    () => (personA && personB ? calculateKinship(personA, personB, data, today) : null),
    [personA, personB, data, today],
  )

  return (
    <dialog
      ref={ref}
      aria-labelledby="kinship-title"
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className="m-auto max-h-[90dvh] w-[min(94vw,560px)] overflow-y-auto rounded-2xl border border-[#dce5e4] bg-white p-5 text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/40 sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 id="kinship-title" className="font-display text-3xl leading-tight">Parentesco & Convivência</h2>
          <p className="mt-1 text-sm text-[#4b625c]">Descubra o grau de parentesco e quantos anos duas pessoas viveram na mesma época.</p>
        </div>
        <button type="button" onClick={onClose} className={`${button} !px-2.5`} aria-label="Fechar"><Icon name="close" /></button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="grid gap-1 text-xs font-bold text-[#304942]">
          Pessoa A (referência)
          <select value={personA} onChange={e => setPersonA(e.target.value)} className="min-h-10 rounded-lg border border-[#cddbd7] bg-white px-2.5 text-sm text-[#192e29]">
            {sortedPeople.map(p => <option key={p.id} value={p.id}>{resolveDisplayName(p)}</option>)}
          </select>
        </label>
        <button
          type="button"
          title="Inverter pessoas"
          aria-label="Inverter pessoas"
          onClick={() => { setPersonA(personB); setPersonB(personA) }}
          className={`${button} !min-h-10 !px-3`}
        >
          ⇄
        </button>
        <label className="grid gap-1 text-xs font-bold text-[#304942]">
          Pessoa B
          <select value={personB} onChange={e => setPersonB(e.target.value)} className="min-h-10 rounded-lg border border-[#cddbd7] bg-white px-2.5 text-sm text-[#192e29]">
            {sortedPeople.map(p => <option key={p.id} value={p.id}>{resolveDisplayName(p)}</option>)}
          </select>
        </label>
      </div>

      {result && (
        <div className="mt-5 grid gap-3">
          <div className="rounded-xl border border-[#cfe3db] bg-[#eef7f3] p-4">
            <span className="inline-block rounded-full bg-[#14634e] px-2.5 py-0.5 text-xs font-bold text-white">{result.label}</span>
            <p className="mt-2 text-base font-bold text-[#14372d]">{result.headline}</p>
            {result.hasMultiplePaths && (
              <p className="mt-1 text-xs text-[#30594d]">Há mais de um caminho genealógico entre estas pessoas (exibindo o vínculo mais próximo).</p>
            )}
          </div>

          <div className={`rounded-xl border p-3.5 text-sm ${result.coexistence.overlapped ? 'border-[#d9e7e2] bg-[#f7faf9] text-[#21453a]' : 'border-[#e6e9eb] bg-[#f8fafc] text-[#475569]'}`}>
            <p className="text-xs font-bold uppercase tracking-wide text-[#4b625c]">Tempo de convivência</p>
            <p className="mt-1 font-semibold tabular-nums">{result.coexistence.summary}</p>
          </div>

          {result.path.length > 0 && (
            <div className="rounded-xl border border-[#dce5e4] bg-white p-3.5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#4b625c]">Caminho genealógico</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {result.path.map((step, idx) => (
                  <span key={`${step.personId}-${idx}`} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <span className="text-xs text-[#647b74]">→ <em className="not-italic font-medium">{step.relationFromPrev}</em> →</span>}
                    <button
                      type="button"
                      onClick={() => { onClose(); onSelectPerson(step.personId) }}
                      className="rounded-md border border-[#d4e4de] bg-[#f2f8f5] px-2 py-1 text-xs font-semibold text-[#14553f] hover:bg-[#dfeee7]"
                    >
                      {step.name}
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
