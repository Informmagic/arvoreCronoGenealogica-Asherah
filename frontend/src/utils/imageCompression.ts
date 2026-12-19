import { RepositoryError } from '../services/supabaseErrors'

export type MediaKind = 'avatar' | 'gallery'

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const
export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number]

export const MAX_AVATAR_BYTES = 150 * 1024
export const MAX_GALLERY_BYTES = 500 * 1024
export const MAX_AVATAR_DIM = 512
export const MAX_GALLERY_DIM = 1200
export const MAX_GALLERY_PER_PERSON = 10

export interface CompressedImage {
  blob: Blob
  mimeType: AllowedImageMime
  sizeBytes: number
  width: number
  height: number
}

export function isAllowedImageMime(mime: string): mime is AllowedImageMime {
  return (ALLOWED_IMAGE_MIMES as readonly string[]).includes(mime)
}

export function extensionForMime(mime: AllowedImageMime): 'jpg' | 'png' | 'webp' {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

export function buildMediaStoragePath(userId: string, treeId: string, mediaId: string, mime: AllowedImageMime): string {
  return `${userId}/${treeId}/${mediaId}.${extensionForMime(mime)}`
}

export function computeScaledDimensions(width: number, height: number, maxDim: number): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: maxDim, height: maxDim }
  if (width <= maxDim && height <= maxDim) return { width: Math.round(width), height: Math.round(height) }
  const ratio = width >= height ? maxDim / width : maxDim / height
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  }
}

export function validateImageFile(file: Pick<File, 'type' | 'size'>): AllowedImageMime {
  if (!isAllowedImageMime(file.type)) {
    throw new RepositoryError(
      'MEDIA_INVALID_TYPE',
      'Formato de imagem não suportado',
      'Envie apenas imagens nos formatos JPEG, PNG ou WebP.',
      422,
    )
  }
  if (file.size <= 0) {
    throw new RepositoryError('MEDIA_INVALID_TYPE', 'Arquivo vazio', 'O arquivo selecionado está vazio.', 422)
  }
  return file.type
}

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Não foi possível decodificar a imagem selecionada.'))
      img.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: AllowedImageMime, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(blob => resolve(blob), mime, quality))
}

export async function compressImageFile(file: File, kind: MediaKind): Promise<CompressedImage> {
  const originalMime = validateImageFile(file)
  const maxBytes = kind === 'avatar' ? MAX_AVATAR_BYTES : MAX_GALLERY_BYTES
  const maxDim = kind === 'avatar' ? MAX_AVATAR_DIM : MAX_GALLERY_DIM

  const img = await loadImageElement(file)
  const scaled = computeScaledDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxDim)

  // Fast path: already fits size and dimension limits
  if (file.size <= maxBytes && (img.naturalWidth || img.width) <= maxDim && (img.naturalHeight || img.height) <= maxDim) {
    return {
      blob: file,
      mimeType: originalMime,
      sizeBytes: file.size,
      width: scaled.width,
      height: scaled.height,
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = scaled.width
  canvas.height = scaled.height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new RepositoryError('TREE_SYNC_FAILED', 'Falha ao otimizar imagem', 'Canvas indisponível no navegador.', 500)
  }
  ctx.drawImage(img, 0, 0, scaled.width, scaled.height)

  const targetMime: AllowedImageMime = originalMime === 'image/png' ? 'image/webp' : 'image/jpeg'
  const qualities = [0.84, 0.72, 0.6, 0.48, 0.36]

  let bestBlob: Blob | null = null
  let bestMime: AllowedImageMime = targetMime

  for (const q of qualities) {
    let candidate = await canvasToBlob(canvas, targetMime, q)
    let usedMime: AllowedImageMime = targetMime
    if (!candidate || candidate.type !== targetMime) {
      candidate = await canvasToBlob(canvas, 'image/jpeg', q)
      usedMime = 'image/jpeg'
    }
    if (candidate) {
      bestBlob = candidate
      bestMime = usedMime
      if (candidate.size <= maxBytes) {
        return {
          blob: candidate,
          mimeType: usedMime,
          sizeBytes: candidate.size,
          width: scaled.width,
          height: scaled.height,
        }
      }
    }
  }

  if (bestBlob && bestBlob.size <= maxBytes) {
    return { blob: bestBlob, mimeType: bestMime, sizeBytes: bestBlob.size, width: scaled.width, height: scaled.height }
  }

  throw new RepositoryError(
    'MEDIA_TOO_LARGE',
    'Imagem acima do limite permitido',
    `A imagem excedeu o limite de ${Math.round(maxBytes / 1024)} KB mesmo após otimização automática.`,
    413,
  )
}
