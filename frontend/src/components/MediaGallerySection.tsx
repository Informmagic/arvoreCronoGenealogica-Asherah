import { useRef, useState } from 'react'
import type { MediaItem, SupabaseMediaService } from '../services/supabaseMediaService'
import { MAX_GALLERY_PER_PERSON } from '../utils/imageCompression'
import { formatPartialDate, parseFlexibleDateInput, type DatePrecision } from '../utils/partialDate'
import Icon from './Icons'
import { button, initials } from './treePanelShared'

interface MediaGallerySectionProps {
  personId: string
  personName: string
  mediaService: SupabaseMediaService | null
  avatar?: MediaItem
  gallery: MediaItem[]
  onMediaChanged: (updater: (prev: MediaItem[]) => MediaItem[], message: string) => void
}

export function PersonAvatarHeader({
  personId,
  personName,
  mediaService,
  avatar,
  onMediaChanged,
}: Omit<MediaGallerySectionProps, 'gallery'>) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleFileChange(file?: File) {
    if (!file || !mediaService) return
    setError('')
    setBusy(true)
    try {
      const created = await mediaService.uploadAvatar(personId, file, avatar)
      onMediaChanged(
        prev => [...prev.filter(item => !(item.personId === personId && item.kind === 'avatar')), created],
        'Foto de perfil atualizada.',
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar a foto.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    if (!avatar || !mediaService || busy) return
    setError('')
    setBusy(true)
    try {
      await mediaService.deleteMediaItem(avatar)
      onMediaChanged(prev => prev.filter(item => item.id !== avatar.id), 'Foto de perfil removida.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível remover a foto.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-3">
      {avatar?.signedUrl ? (
        <img
          src={avatar.signedUrl}
          alt={`Foto de ${personName}`}
          className="size-14 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
        />
      ) : (
        <span className="grid size-14 shrink-0 place-items-center rounded-full border border-[#dce8e3] bg-[#e7f3ee] text-lg font-bold text-[#185a47]">
          {initials(personName)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-[#25463a]">Foto de perfil</p>
        {mediaService ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={e => {
                const f = e.target.files?.[0]
                e.target.value = ''
                void handleFileChange(f)
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className={`${button} !min-h-8 !px-2.5 !text-xs`}
            >
              <Icon name="camera" width={14} height={14} />
              {busy ? 'Enviando…' : avatar ? 'Trocar foto' : 'Adicionar foto'}
            </button>
            {avatar && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                className="text-xs font-semibold text-[#5b6f68] hover:text-red-700"
              >
                Remover
              </button>
            )}
          </div>
        ) : (
          <p className="mt-0.5 text-xs text-[#556d66]">Disponível no modo nuvem autenticado (Supabase).</p>
        )}
        {error && <p role="alert" className="mt-1 text-xs font-medium text-red-700">{error}</p>}
      </div>
    </div>
  )
}

export function MediaGallerySection({
  personId,
  personName,
  mediaService,
  gallery,
  onMediaChanged,
}: Omit<MediaGallerySectionProps, 'avatar'>) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [caption, setCaption] = useState('')
  const [dateText, setDateText] = useState('')
  const [datePrecision, setDatePrecision] = useState<DatePrecision>('year_only')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [lightbox, setLightbox] = useState<MediaItem | null>(null)

  async function handleUpload(file?: File) {
    if (!file || !mediaService) return
    setError('')
    setBusy(true)
    try {
      const takenDate = dateText.trim() ? parseFlexibleDateInput(dateText.trim(), datePrecision) : undefined
      const created = await mediaService.uploadGalleryPhoto(personId, file, gallery.length, {
        caption: caption.trim() || undefined,
        takenDate,
        takenPrecision: takenDate ? datePrecision : undefined,
      })
      onMediaChanged(prev => [...prev, created], 'Foto adicionada à galeria de memórias.')
      setCaption('')
      setDateText('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar a foto.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(item: MediaItem) {
    if (!mediaService || busy) return
    setError('')
    setBusy(true)
    try {
      await mediaService.deleteMediaItem(item)
      if (lightbox?.id === item.id) setLightbox(null)
      onMediaChanged(prev => prev.filter(m => m.id !== item.id), 'Foto removida da galeria.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível remover a foto.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mb-5 rounded-xl border border-[#dce5e4] bg-[#fbfdfc] p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">Memórias & Fotos</h3>
        <span className="text-xs text-[#556d66] tabular-nums">{gallery.length}/{MAX_GALLERY_PER_PERSON}</span>
      </div>

      {!mediaService ? (
        <p className="text-xs leading-relaxed text-[#556d66]">
          O envio seguro de retratos e certidões (bucket privado com RLS) está disponível ao entrar com sua conta na nuvem.
        </p>
      ) : (
        <>
          {gallery.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-2">
              {gallery.map(item => (
                <div key={item.id} className="group relative overflow-hidden rounded-lg border border-[#dce5e4] bg-[#edf3f0]">
                  <button
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="block aspect-square w-full overflow-hidden focus-visible:outline-[#14634e]"
                    title={item.caption ?? `Memória de ${personName}`}
                  >
                    {item.signedUrl ? (
                      <img src={item.signedUrl} alt={item.caption ?? `Memória de ${personName}`} className="size-full object-cover transition-transform group-hover:scale-105" />
                    ) : (
                      <span className="grid size-full place-items-center text-[11px] text-[#556d66]">Sem prévia</span>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Excluir foto"
                    disabled={busy}
                    onClick={() => handleDelete(item)}
                    className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <Icon name="close" width={12} height={12} />
                  </button>
                  {(item.caption || item.takenDate) && (
                    <div className="truncate bg-white/95 px-1.5 py-1 text-[10px] font-medium text-[#304942]">
                      {item.takenDate ? `${formatPartialDate(item.takenDate, item.takenPrecision)} · ` : ''}
                      {item.caption ?? 'Foto'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {gallery.length < MAX_GALLERY_PER_PERSON && (
            <div className="grid gap-2 rounded-lg border border-[#e3ece9] bg-[#f6faf8] p-2.5">
              <input
                type="text"
                maxLength={300}
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Legenda opcional (ex.: Retrato de casamento, Certidão)"
                className="min-h-8 w-full rounded-md border border-[#cddbd7] bg-white px-2.5 text-xs text-[#192e29]"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  maxLength={10}
                  value={dateText}
                  onChange={e => setDateText(e.target.value)}
                  placeholder="Ano ou DD/MM/AAAA (opc.)"
                  className="min-h-8 w-full rounded-md border border-[#cddbd7] bg-white px-2.5 text-xs text-[#192e29] tabular-nums"
                />
                <select
                  aria-label="Precisão da data da foto"
                  value={datePrecision}
                  onChange={e => setDatePrecision(e.target.value as DatePrecision)}
                  className="min-h-8 w-full rounded-md border border-[#cddbd7] bg-white px-2 text-xs text-[#192e29]"
                >
                  <option value="year_only">Apenas ano</option>
                  <option value="approx">Aproximada (~)</option>
                  <option value="exact">Exata</option>
                </select>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={e => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  void handleUpload(f)
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className={`${button} !min-h-8 !text-xs w-fit`}
              >
                <Icon name="camera" width={14} height={14} />
                {busy ? 'Otimizando e enviando…' : 'Enviar foto / certidão'}
              </button>
            </div>
          )}
          {error && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{error}</p>}
        </>
      )}

      {lightbox && (
        <div
          role="dialog"
          aria-label="Visualização ampliada da foto"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1f1b]/80 p-4"
        >
          <div onClick={e => e.stopPropagation()} className="max-h-[90dvh] w-[min(92vw,720px)] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2ece9] px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#18352b]">{lightbox.caption ?? `Memória de ${personName}`}</p>
                {lightbox.takenDate && (
                  <p className="text-xs text-[#4b625b] tabular-nums">{formatPartialDate(lightbox.takenDate, lightbox.takenPrecision)}</p>
                )}
              </div>
              <button type="button" onClick={() => setLightbox(null)} aria-label="Fechar ampliação" className="grid size-8 place-items-center rounded-md hover:bg-[#edf4f1]">
                <Icon name="close" width={16} height={16} />
              </button>
            </div>
            <div className="flex max-h-[75dvh] items-center justify-center bg-[#f4f7f6] p-3">
              {lightbox.signedUrl && <img src={lightbox.signedUrl} alt={lightbox.caption ?? personName} className="max-h-[70dvh] rounded-lg object-contain" />}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
