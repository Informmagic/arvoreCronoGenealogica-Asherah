import { describe, expect, it } from 'vitest'
import { mapAuthError, mapSupabaseError, RepositoryError } from './supabaseErrors'

describe('US-009 — Padronização segura de erros Supabase (NFR06 / Contract)', () => {
  it('mapeia erros de autenticação sem expor payloads internos', () => {
    const invalid = mapAuthError({ code: 'invalid_credentials', message: 'Invalid login credentials' })
    expect(invalid).toBeInstanceOf(RepositoryError)
    expect(invalid.code).toBe('AUTH_INVALID_CREDENTIALS')
    expect(invalid.status).toBe(401)
    expect(invalid.message).toMatch(/incorretos/i)

    const pending = mapAuthError({ code: 'email_not_confirmed', message: 'Email not confirmed' })
    expect(pending.code).toBe('AUTH_EMAIL_CONFIRMATION_PENDING')
    expect(pending.status).toBe(403)

    const unknown = mapAuthError({ message: 'SELECT * FROM auth.users failed at line 42' })
    expect(unknown.code).toBe('TREE_SYNC_FAILED')
    expect(unknown.message).not.toContain('SELECT')
    expect(unknown.message).not.toContain('auth.users')
  })

  it('mapeia erros PostgREST/Postgres/RLS/JSON para códigos do Contract sem vazar SQL', () => {
    const jsonErr = mapSupabaseError(new SyntaxError('Unexpected token } in JSON'))
    expect(jsonErr.code).toBe('TREE_IMPORT_INVALID_JSON')
    expect(jsonErr.status).toBe(400)

    const rlsErr = mapSupabaseError({ code: '42501', message: 'new row violates row-level security policy for table "people"' })
    expect(rlsErr.code).toBe('TREE_ACCESS_DENIED')
    expect(rlsErr.status).toBe(403)
    expect(rlsErr.message).not.toContain('row-level security')

    const checkErr = mapSupabaseError({ code: '23514', message: 'violates check constraint "people_death_check"' })
    expect(checkErr.code).toBe('TREE_VALIDATION_ERROR')
    expect(checkErr.status).toBe(422)
    expect(checkErr.message).not.toContain('people_death_check')

    const expiredErr = mapSupabaseError({ status: 401, message: 'JWT expired' })
    expect(expiredErr.code).toBe('AUTH_REQUIRED')
    expect(expiredErr.status).toBe(401)
  })
})
