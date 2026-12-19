import { describe, expect, it } from 'vitest'
import { RepositoryError } from '../services/supabaseErrors'
import {
  buildMediaStoragePath,
  computeScaledDimensions,
  extensionForMime,
  validateImageFile,
} from './imageCompression'

describe('US-016 — imageCompression (validação MIME, dimensões e storage path BR20/NFR14)', () => {
  it('aceita JPEG/PNG/WebP e rejeita formatos inseguros como SVG ou PDF com MEDIA_INVALID_TYPE', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 12000 })).toBe('image/jpeg')
    expect(validateImageFile({ type: 'image/png', size: 12000 })).toBe('image/png')
    expect(validateImageFile({ type: 'image/webp', size: 12000 })).toBe('image/webp')

    expect(() => validateImageFile({ type: 'image/svg+xml', size: 1000 })).toThrow(RepositoryError)
    expect(() => validateImageFile({ type: 'application/pdf', size: 1000 })).toThrow(/JPEG, PNG ou WebP/i)
    expect(() => validateImageFile({ type: 'image/jpeg', size: 0 })).toThrow(/vazio/i)
  })

  it('redimensiona mantendo proporção dentro do limite máximo sem ampliar imagens menores', () => {
    expect(computeScaledDimensions(400, 300, 512)).toEqual({ width: 400, height: 300 })
    expect(computeScaledDimensions(2400, 1200, 1200)).toEqual({ width: 1200, height: 600 })
    expect(computeScaledDimensions(1000, 2000, 512)).toEqual({ width: 256, height: 512 })
  })

  it('gera caminho de Storage padronizado ${userId}/${treeId}/${mediaId}.${ext}', () => {
    expect(extensionForMime('image/jpeg')).toBe('jpg')
    expect(buildMediaStoragePath('u1', 't1', 'm1', 'image/webp')).toBe('u1/t1/m1.webp')
  })
})
