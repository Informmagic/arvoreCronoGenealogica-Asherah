/**
 * Padronização de erros observáveis do boundary Supabase conforme
 * docs/contracts/supabase_tree_repository.yaml e docs/contracts/error_standard.yaml.
 * Nunca expõe SQL bruto, stack traces ou payloads internos do PostgREST ao usuário.
 */

export type RepositoryErrorCode =
  | 'AUTH_REQUIRED'
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_EMAIL_CONFIRMATION_PENDING'
  | 'TREE_VALIDATION_ERROR'
  | 'TREE_IMPORT_INVALID_JSON'
  | 'TREE_ACCESS_DENIED'
  | 'TREE_SYNC_FAILED'
  | 'MEDIA_INVALID_TYPE'
  | 'MEDIA_TOO_LARGE'
  | 'MEDIA_QUOTA_EXCEEDED'

export class RepositoryError extends Error {
  readonly code: RepositoryErrorCode
  readonly status: number
  readonly title: string

  constructor(code: RepositoryErrorCode, title: string, detail: string, status: number) {
    super(detail)
    this.name = 'RepositoryError'
    this.code = code
    this.title = title
    this.status = status
  }
}

interface RawSupabaseError {
  code?: string
  status?: number
  message?: string
}

function asRawError(err: unknown): RawSupabaseError {
  if (err && typeof err === 'object') {
    const obj = err as Record<string, unknown>
    return {
      code: typeof obj.code === 'string' ? obj.code : undefined,
      status: typeof obj.status === 'number' ? obj.status : undefined,
      message: typeof obj.message === 'string' ? obj.message : undefined,
    }
  }
  return {}
}

export function mapAuthError(err: unknown): RepositoryError {
  if (err instanceof RepositoryError) return err
  const raw = asRawError(err)
  const msg = (raw.message ?? '').toLowerCase()
  const code = (raw.code ?? '').toLowerCase()

  if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return new RepositoryError(
      'AUTH_EMAIL_CONFIRMATION_PENDING',
      'Confirmação de e-mail pendente',
      'Verifique sua caixa de entrada e confirme o e-mail antes de entrar.',
      403,
    )
  }

  if (
    code === 'invalid_credentials' ||
    msg.includes('invalid login credentials') ||
    msg.includes('invalid credentials')
  ) {
    return new RepositoryError(
      'AUTH_INVALID_CREDENTIALS',
      'Credenciais inválidas',
      'E-mail ou senha incorretos. Verifique os dados e tente novamente.',
      401,
    )
  }

  if (msg.includes('already registered') || code === 'user_already_exists') {
    return new RepositoryError(
      'TREE_VALIDATION_ERROR',
      'Conta já cadastrada',
      'Este e-mail já possui cadastro. Faça login para acessar sua árvore.',
      409,
    )
  }

  if (msg.includes('password') && (msg.includes('6') || msg.includes('short') || msg.includes('weak'))) {
    return new RepositoryError(
      'TREE_VALIDATION_ERROR',
      'Senha muito curta',
      'A senha deve ter pelo menos 6 caracteres.',
      400,
    )
  }

  if (raw.status === 401 || msg.includes('jwt') || msg.includes('session')) {
    return new RepositoryError(
      'AUTH_REQUIRED',
      'Autenticação necessária',
      'Sua sessão expirou ou não está ativa. Entre novamente para continuar.',
      401,
    )
  }

  return new RepositoryError(
    'TREE_SYNC_FAILED',
    'Falha na autenticação',
    'Não foi possível concluir a autenticação no momento. Tente novamente.',
    500,
  )
}

export function mapSupabaseError(err: unknown): RepositoryError {
  if (err instanceof RepositoryError) return err
  if (err instanceof SyntaxError) {
    return new RepositoryError(
      'TREE_IMPORT_INVALID_JSON',
      'Arquivo JSON inválido',
      'O arquivo informado não contém um JSON válido de árvore crono-genealógica.',
      400,
    )
  }

  const raw = asRawError(err)
  const msg = (raw.message ?? '').toLowerCase()
  const code = raw.code ?? ''

  if (raw.status === 401 || msg.includes('auth_required') || msg.includes('jwt expired') || code === 'PGRST301') {
    return new RepositoryError(
      'AUTH_REQUIRED',
      'Autenticação necessária',
      'Sua sessão expirou ou não está ativa. Entre novamente para continuar.',
      401,
    )
  }

  if (code === '42501' || raw.status === 403 || msg.includes('tree_access_denied') || msg.includes('row-level security')) {
    return new RepositoryError(
      'TREE_ACCESS_DENIED',
      'Acesso negado à árvore',
      'Você não tem permissão para acessar ou modificar esta árvore.',
      403,
    )
  }

  if (code === '23514' || code === '23503' || code === '22P02' || code === '22007') {
    return new RepositoryError(
      'TREE_VALIDATION_ERROR',
      'Regra de validação violada',
      'Os dados informados violam uma restrição genealógica ou cronológica.',
      422,
    )
  }

  return new RepositoryError(
    'TREE_SYNC_FAILED',
    'Falha ao sincronizar com a nuvem',
    'Não foi possível sincronizar os dados com o Supabase no momento. Tente novamente.',
    500,
  )
}
