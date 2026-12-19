import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { MAX_GALLERY_PER_PERSON, type CompressedImage } from '../utils/imageCompression'
import { RepositoryError } from './supabaseErrors'
import { SupabaseMediaService, type MediaItemRecord } from './supabaseMediaService'

const USER_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const TREE_ID = '11111111-1111-4111-8111-111111111111'
const PERSON_ID = '22222222-2222-4222-8222-222222222222'

function createFakeMediaClient() {
  let rows: MediaItemRecord[] = []
  const storedFiles = new Set<string>()

  const client = {
    from() {
      const filters: Record<string, unknown> = {}
      let action: 'select' | 'insert' | 'delete' = 'select'
      let payload: Record<string, unknown> | undefined

      const execute = async () => {
        if (action === 'select') {
          return {
            data: rows.filter(r => Object.entries(filters).every(([k, v]) => r[k as keyof MediaItemRecord] === v)),
            error: null,
          }
        }
        if (action === 'insert') {
          const rec: MediaItemRecord = {
            ...(payload as unknown as MediaItemRecord),
            created_at: '2026-12-19T10:00:00Z',
          }
          rows.push(rec)
          return { data: [rec], error: null }
        }
        if (action === 'delete') {
          rows = rows.filter(r => !(r.id === filters.id && r.user_id === filters.user_id))
          return { data: null, error: null }
        }
        return { data: null, error: null }
      }

      const builder = {
        select() { return builder },
        insert(p: Record<string, unknown>) { action = 'insert'; payload = p; return builder },
        delete() { action = 'delete'; return builder },
        eq(col: string, val: unknown) { filters[col] = val; return builder },
        order() { return builder },
        async single() {
          const res = await execute()
          const list = Array.isArray(res.data) ? res.data : []
          return { data: list[0] ?? null, error: res.error }
        },
        then<T1 = unknown, T2 = never>(
          onf?: ((v: { data: unknown; error: unknown }) => T1 | PromiseLike<T1>) | null,
          onr?: ((e: unknown) => T2 | PromiseLike<T2>) | null,
        ) {
          return execute().then(onf, onr)
        },
      }
      return builder
    },
    storage: {
      from() {
        return {
          async upload(path: string) {
            storedFiles.add(path)
            return { data: { path }, error: null }
          },
          async remove(paths: string[]) {
            for (const p of paths) storedFiles.delete(p)
            return { data: null, error: null }
          },
          async createSignedUrl(path: string) {
            return { data: { signedUrl: `https://signed.example/${path}` }, error: null }
          },
          async createSignedUrls(paths: string[]) {
            return { data: paths.map(path => ({ path, signedUrl: `https://signed.example/${path}` })), error: null }
          },
        }
      },
    },
  }

  return {
    client: client as unknown as Pick<SupabaseClient, 'from' | 'storage'>,
    getState: () => ({ rows, storedFiles }),
  }
}

const fakeCompressor = async (): Promise<CompressedImage> => ({
  blob: new Blob(['fake-image'], { type: 'image/webp' }),
  mimeType: 'image/webp',
  sizeBytes: 12000,
  width: 400,
  height: 400,
})

describe('US-016 — SupabaseMediaService (upload, substituição de avatar, limite de galeria, URLs assinadas e exclusão)', () => {
  it('envia avatar sob ${userId}/${treeId}/..., substitui avatar anterior sem órfãos e lista com signedUrl', async () => {
    const fake = createFakeMediaClient()
    const svc = new SupabaseMediaService(fake.client, USER_ID, TREE_ID, fakeCompressor)
    const fakeFile = new File(['x'], 'foto.jpg', { type: 'image/jpeg' })

    const first = await svc.uploadAvatar(PERSON_ID, fakeFile)
    expect(first.storagePath.startsWith(`${USER_ID}/${TREE_ID}/`)).toBe(true)
    expect(first.signedUrl).toContain(first.storagePath)
    expect(fake.getState().storedFiles.size).toBe(1)

    // Substituir avatar remove o anterior do DB e do Storage
    const second = await svc.uploadAvatar(PERSON_ID, fakeFile, first)
    expect(second.id).not.toBe(first.id)
    expect(fake.getState().rows).toHaveLength(1)
    expect(fake.getState().storedFiles.size).toBe(1)

    const listed = await svc.listTreeMedia()
    expect(listed).toHaveLength(1)
    expect(listed[0].signedUrl).toBe(`https://signed.example/${second.storagePath}`)
  })

  it('impõe limite de 10 fotos por pessoa na galeria (MEDIA_QUOTA_EXCEEDED) e exclui DB + Storage', async () => {
    const fake = createFakeMediaClient()
    const svc = new SupabaseMediaService(fake.client, USER_ID, TREE_ID, fakeCompressor)
    const fakeFile = new File(['x'], 'certidao.png', { type: 'image/png' })

    await expect(
      svc.uploadGalleryPhoto(PERSON_ID, fakeFile, MAX_GALLERY_PER_PERSON),
    ).rejects.toSatisfy((e: unknown) => e instanceof RepositoryError && e.code === 'MEDIA_QUOTA_EXCEEDED')

    const photo = await svc.uploadGalleryPhoto(PERSON_ID, fakeFile, 0, {
      caption: 'Certidão de casamento',
      takenDate: '1958-06-18',
    })
    expect(photo.caption).toBe('Certidão de casamento')
    expect(fake.getState().storedFiles.has(photo.storagePath)).toBe(true)

    await svc.deleteMediaItem(photo)
    expect(fake.getState().rows).toHaveLength(0)
    expect(fake.getState().storedFiles.size).toBe(0)
  })
})
