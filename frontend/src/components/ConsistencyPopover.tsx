import { useEffect, useRef, useState } from 'react'
import type { ConsistencyIssue } from '../utils/consistencyChecker'
import Icon from './Icons'

interface ConsistencyPopoverProps {
  issues: ConsistencyIssue[]
  onSelectPerson: (personId: string) => void
}

export function ConsistencyPopover({ issues, onSelectPerson }: ConsistencyPopoverProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const warningCount = issues.filter(i => i.severity === 'warning').length
  const total = issues.length

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={total > 0 ? `Verificador de consistência: ${total} alerta(s)` : 'Verificador de consistência: nenhum alerta'}
        onClick={() => setOpen(v => !v)}
        className={`inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs sm:text-sm font-semibold focus-visible:outline-[#16644f] ${
          warningCount > 0
            ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            : total > 0
              ? 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
              : 'border-[#dce5e4] bg-white text-[#263d39] hover:border-[#9abbb1] hover:bg-[#f3f9f6]'
        }`}
      >
        <Icon name={total > 0 ? 'alert' : 'check'} width={15} height={15} />
        <span>{total > 0 ? `${total} ${total === 1 ? 'alerta' : 'alertas'}` : 'Consistência'}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Alertas de consistência genealógica"
          className="absolute top-10 left-0 z-50 w-[min(92vw,380px)] rounded-xl border border-[#dce5e4] bg-white p-3 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#edf3f0] pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#18352b]">Verificador de consistência</h3>
              <p className="text-xs text-[#4b625b]">Alertas informativos (não bloqueiam o cadastro)</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar alertas"
              className="grid size-7 place-items-center rounded-md text-[#4b625b] hover:bg-[#eef5f1]"
            >
              <Icon name="close" width={14} height={14} />
            </button>
          </div>

          {total === 0 ? (
            <p className="rounded-lg bg-[#f2f8f5] p-3 text-xs font-medium text-[#1b5c47]">
              Nenhuma inconsistência cronológica detectada na árvore atual.
            </p>
          ) : (
            <ul className="grid max-h-72 gap-1.5 overflow-y-auto pr-1">
              {issues.map(issue => (
                <li key={issue.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      onSelectPerson(issue.personId)
                    }}
                    className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                      issue.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/70 hover:bg-amber-100/80'
                        : 'border-sky-200 bg-sky-50/70 hover:bg-sky-100/80'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#18352b]">{issue.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4b625b]">{issue.detail}</p>
                    <span className="mt-1 inline-block text-[11px] font-semibold text-[#14634e]">
                      Abrir ficha para revisar →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
