import { useEffect, useRef, useState } from 'react'
import Icon from './Icons'
import { button, primary } from './treePanelShared'
import type { TreeData } from '../services/treeRepository'

interface CloudOnboardingModalProps {
  mode: 'onboarding' | 'migrate-confirm'
  localData: TreeData | null
  onLoadSeed: () => Promise<void>
  onMigrateLocal: () => Promise<void>
  onStartEmpty?: () => void
  onClose: () => void
}

export function CloudOnboardingModal({
  mode,
  localData,
  onLoadSeed,
  onMigrateLocal,
  onStartEmpty,
  onClose,
}: CloudOnboardingModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState<'seed' | 'local' | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    return () => {
      dialog.close()
      if (previous?.isConnected) previous.focus()
    }
  }, [])

  async function run(kind: 'seed' | 'local', action: () => Promise<void>) {
    if (busy) return
    setError('')
    setBusy(kind)
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível concluir a operação na nuvem.')
    } finally {
      setBusy(null)
    }
  }

  const title = mode === 'onboarding' ? 'Bem-vindo à sua árvore na nuvem' : 'Importar dados do navegador'
  const note =
    mode === 'onboarding'
      ? 'Sua árvore padrão na nuvem foi criada e ainda está vazia. Escolha como deseja começar:'
      : 'Importar os dados salvos localmente substituirá os registros atuais da sua árvore na nuvem. Exporte um backup JSON antes se quiser preservá-los.'

  return (
    <dialog
      ref={ref}
      aria-labelledby="cloud-modal-title"
      onCancel={e => {
        e.preventDefault()
        if (!busy) onClose()
      }}
      onClick={e => {
        if (e.target === e.currentTarget && !busy) onClose()
      }}
      className="m-auto max-h-[90dvh] w-[min(94vw,520px)] overflow-y-auto rounded-2xl border border-[#dce5e4] bg-white text-[#192e29] shadow-2xl backdrop:bg-[#102b26]/40"
    >
      <section className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 id="cloud-modal-title" className="font-display text-2xl leading-tight sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4b625c]">{note}</p>
          </div>
          <button type="button" disabled={Boolean(busy)} onClick={onClose} className={`${button} !px-2.5`} aria-label="Fechar">
            <Icon name="close" />
          </button>
        </div>

        <div className="grid gap-3">
          {localData && (
            <div className="rounded-xl border border-[#cfe3dc] bg-[#f3f9f6] p-4">
              <p className="text-sm font-bold text-[#143d31]">Dados encontrados neste navegador</p>
              <p className="mt-1 text-xs text-[#4b625c]">
                {localData.people.length} pessoas e {localData.marriages.length} casamentos prontos para envio atômico para sua conta na nuvem.
              </p>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => run('local', onMigrateLocal)}
                className={`${primary} mt-3 w-full`}
              >
                <Icon name="upload" width={16} height={16} />
                {busy === 'local' ? 'Enviando para a nuvem…' : 'Migrar dados deste navegador para a nuvem'}
              </button>
            </div>
          )}

          {mode === 'onboarding' && (
            <>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => run('seed', onLoadSeed)}
                className={`${localData ? button : primary} w-full`}
              >
                <Icon name="tree" width={17} height={17} />
                {busy === 'seed' ? 'Carregando família-exemplo…' : 'Carregar família-exemplo (3 gerações)'}
              </button>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => {
                  onStartEmpty?.()
                  onClose()
                }}
                className={`${button} w-full`}
              >
                Começar árvore em branco
              </button>
            </>
          )}

          {mode === 'migrate-confirm' && (
            <button type="button" disabled={Boolean(busy)} onClick={onClose} className={`${button} w-full`}>
              Cancelar
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
      </section>
    </dialog>
  )
}
