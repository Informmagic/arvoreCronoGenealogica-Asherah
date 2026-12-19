import type { SupabaseClient } from '@supabase/supabase-js'
import {
  buildMediaStoragePath,
  compressImageFile,
  MAX_GALLERY_PER_PERSON,
  type AllowedImageMime,
  type CompressedImage,
  type MediaKind,
} from '../utils/imageCompression'
import type { DatePrecision } from '../utils/partialDate'
import { mapSupabaseError, RepositoryError } from './supabaseErrors'

export const MEDIA_BUCKET = 'tree-media'
export const SIGNED_URL_TTL_SECONDS = 3600

export interface MediaItemRecord {
  id: string
  tree_id: string
  user_id: string
  person_id: string | null
  marriage_id: string | null
  kind: MediaKind
  storage_path: string
  mime_type: AllowedImageMime
  size_bytes: number
  caption: string | null
  taken_date: string | null
  taken_precision: DatePrecision
  created_at: string
}

export interface MediaItem {
  id: string
  treeId: string
  personId?: string
  marriageId?: string
  kind: MediaKind
  storagePath: string
  mimeType: AllowedImageMime
  sizeBytes: number
  caption?: string
  takenDate?: string
  takenPrecision?: DatePrecision
  signedUrl?: string
  createdAt: string
}

export function mediaFromRecord(r: MediaItemRecord, signedUrl?: string): MediaItem {
  return {
    id: r.id,
    treeId: r.tree_id,
    personId: r.person_id ?? undefined,
    marriageId: r.marriage_id ?? undefined,
    kind: r.kind,
    storagePath: r.storage_path,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    caption: r.caption ?? undefined,
    takenDate: r.taken_date ?? undefined,
    takenPrecision: r.taken_date && r.taken_precision !== 'exact' ? r.taken_precision : undefined,
    signedUrl,
    createdAt: r.created_at,
  }
}

export class SupabaseMediaService {
  constructor(
    private readonly client: Pick<SupabaseClient, 'from' | 'storage'>,
    private readonly userId: string,
    private readonly treeId: string,
    private readonly compressor: (file: File, kind: MediaKind) => Promise<CompressedImage> = compressImageFile,
  ) {}

  async listTreeMedia(): Promise<MediaItem[]> {
    const { data, error } = await this.client
      .from('media_items')
      .select('id, tree_id, user_id, person_id, marriage_id, kind, storage_path, mime_type, size_bytes, caption, taken_date, taken_precision, created_at')
      .eq('tree_id', this.treeId)
      .eq('user_id', this.userId)
      .order('created_at', { ascending: true })

    if (error) throw mapSupabaseError(error)
    const rows = (data ?? []) as unknown as MediaItemRecord[]
    if (rows.length === 0) return []

    const paths = rows.map(r => r.storage_path)
    const { data: signedList, error: signErr } = await this.client.storage
      .from(MEDIA_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS)

    if (signErr) throw mapSupabaseError(signErr)
    const urlByPath = new Map<string, string>()
    for (const entry of signedList ?? []) {
      if (entry.path && entry.signedUrl) urlByPath.set(entry.path, entry.signedUrl)
    }

    return rows.map(r => mediaFromRecord(r, urlByPath.get(r.storage_path)))
  }

  async uploadAvatar(personId: string, file: File, existingAvatar?: MediaItem): Promise<MediaItem> {
    const compressed = await this.compressor(file, 'avatar')
    const mediaId = crypto.randomUUID()
    const storagePath = buildMediaStoragePath(this.userId, this.treeId, mediaId, compressed.mimeType)

    const { error: uploadErr } = await this.client.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, compressed.blob, { contentType: compressed.mimeType, upsert: false })
    if (uploadErr) throw mapSupabaseError(uploadErr)

    // Remove previous avatar row first to honor unique index media_items_one_avatar_per_person_idx
    if (existingAvatar) {
      await this.client
        .from('media_items')
        .delete()
        .eq('id', existingAvatar.id)
        .eq('user_id', this.userId)
      await this.client.storage.from(MEDIA_BUCKET).remove([existingAvatar.storagePath])
    }

    const { data: inserted, error: insertErr } = await this.client
      .from('media_items')
      .insert({
        id: mediaId,
        tree_id: this.treeId,
        user_id: this.userId,
        person_id: personId,
        marriage_id: null,
        kind: 'avatar',
        storage_path: storagePath,
        mime_type: compressed.mimeType,
        size_bytes: compressed.sizeBytes,
        caption: null,
        taken_date: null,
        taken_precision: 'exact',
      })
      .select('id, tree_id, user_id, person_id, marriage_id, kind, storage_path, mime_type, size_bytes, caption, taken_date, taken_precision, created_at')
      .single()

    if (insertErr) {
      await this.client.storage.from(MEDIA_BUCKET).remove([storagePath])
      throw mapSupabaseError(insertErr)
    }

    const { data: signed } = await this.client.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS)

    return mediaFromRecord(inserted as unknown as MediaItemRecord, signed?.signedUrl)
  }

  async uploadGalleryPhoto(
    personId: string,
    file: File,
    currentPersonGalleryCount: number,
    options?: { caption?: string; takenDate?: string; takenPrecision?: DatePrecision },
  ): Promise<MediaItem> {
    if (currentPersonGalleryCount >= MAX_GALLERY_PER_PERSON) {
      throw new RepositoryError(
        'MEDIA_QUOTA_EXCEEDED',
        'Limite de fotos atingido',
        `Cada pessoa pode armazenar até ${MAX_GALLERY_PER_PERSON} fotos na galeria de memórias.`,
        422,
      )
    }

    const compressed = await this.compressor(file, 'gallery')
    const mediaId = crypto.randomUUID()
    const storagePath = buildMediaStoragePath(this.userId, this.treeId, mediaId, compressed.mimeType)

    const { error: uploadErr } = await this.client.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, compressed.blob, { contentType: compressed.mimeType, upsert: false })
    if (uploadErr) throw mapSupabaseError(uploadErr)

    const { data: inserted, error: insertErr } = await this.client
      .from('media_items')
      .insert({
        id: mediaId,
        tree_id: this.treeId,
        user_id: this.userId,
        person_id: personId,
        marriage_id: null,
        kind: 'gallery',
        storage_path: storagePath,
        mime_type: compressed.mimeType,
        size_bytes: compressed.sizeBytes,
        caption: options?.caption?.trim() || null,
        taken_date: options?.takenDate ?? null,
        taken_precision: options?.takenDate ? (options.takenPrecision ?? 'exact') : 'exact',
      })
      .select('id, tree_id, user_id, person_id, marriage_id, kind, storage_path, mime_type, size_bytes, caption, taken_date, taken_precision, created_at')
      .single()

    if (insertErr) {
      await this.client.storage.from(MEDIA_BUCKET).remove([storagePath])
      throw mapSupabaseError(insertErr)
    }

    const { data: signed } = await this.client.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS)

    return mediaFromRecord(inserted as unknown as MediaItemRecord, signed?.signedUrl)
  }

  async deleteMediaItem(item: MediaItem): Promise<void> {
    const { error: dbErr } = await this.client
      .from('media_items')
      .delete()
      .eq('id', item.id)
      .eq('user_id', this.userId)
    if (dbErr) throw mapSupabaseError(dbErr)

    const { error: storageErr } = await this.client.storage.from(MEDIA_BUCKET).remove([item.storagePath])
    if (storageErr) throw mapSupabaseError(storageErr)
  }
}
