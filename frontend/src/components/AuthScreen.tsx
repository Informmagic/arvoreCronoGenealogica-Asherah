import { useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import Icon from './Icons'
import { primary } from './treePanelShared'
import { mapAuthError } from '../services/supabaseErrors'

const input = 'min-h-11 w-full rounded-lg border border-[#cddbd7] bg-white px-3 text-sm text-[#192e29] focus-visible:outline-[#14634e]'

interface AuthScreenProps {
  client: SupabaseClient
  initialMessage?: string
}

export function AuthScreen({ client, initialMessage }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState(initialMessage ?? '')

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (busy) return
    setError('')
    setInfo('')

    const cleanEmail = email.trim()
    if (!cleanEmail || !password) {
      setError('Informe seu e-mail e sua senha.')
      return
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('As senhas digitadas não coincidem.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: authErr } = await client.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (authErr) throw authErr
      } else {
        const { data, error: authErr } = await client.auth.signUp({
          email: cleanEmail,
          password,
        })
        if (authErr) throw authErr
        if (!data.session) {
          setInfo('Conta criada! Verifique sua caixa de entrada para confirmar o e-mail e depois faça login.')
          setMode('login')
          setPassword('')
          setConfirmPassword('')
        }
      }
    } catch (err) {
      const mapped = mapAuthError(err)
      setError(mapped.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f3f7f5] px-4 py-8 text-[#18352b]">
      <div className="w-full max-w-[440px] rounded-2xl border border-[#dce7e3] bg-white p-6 shadow-[0_6px_28px_#17382a12] sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#14634e] text-white">
            <Icon name="tree" width={24} height={24} />
          </div>
          <div>
            <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight text-[#142e26]">
              Árvore Crono-Genealógica
            </h1>
            <p className="text-xs font-semibold tracking-[0.08em] text-[#14634e] uppercase">Asherah · Nuvem Segura</p>
          </div>
        </div>

        <div role="tablist" aria-label="Modo de acesso" className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-[#dfe8e5] bg-[#f0f5f3] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => { setMode('login'); setError('') }}
            className={`min-h-9 rounded-md text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-white text-[#125440] shadow-xs' : 'text-[#4b625b] hover:bg-white/70'}`}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => { setMode('signup'); setError(''); setInfo('') }}
            className={`min-h-9 rounded-md text-sm font-semibold transition-colors ${mode === 'signup' ? 'bg-white text-[#125440] shadow-xs' : 'text-[#4b625b] hover:bg-white/70'}`}
          >
            Criar conta
          </button>
        </div>

        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">
            E-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              className={input}
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">
            Senha
            <input
              type="password"
              name="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className={input}
            />
          </label>

          {mode === 'signup' && (
            <label className="grid gap-1.5 text-sm font-semibold text-[#304942]">
              Confirmar senha
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repita a senha"
                className={input}
              />
            </label>
          )}

          {info && (
            <p role="status" className="rounded-lg border border-[#b9dfd0] bg-[#edf7f2] p-3 text-sm font-medium text-[#14553f]">
              {info}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className={`${primary} mt-1 w-full`}>
            {busy ? (mode === 'login' ? 'Entrando…' : 'Criando conta…') : mode === 'login' ? 'Entrar na minha árvore' : 'Criar conta gratuita'}
          </button>
        </form>

        <p className="mt-5 border-t border-[#edf3f0] pt-4 text-center text-xs leading-relaxed text-[#4b625b]">
          Seus dados familiares ficam isolados na sua conta via Row-Level Security (RLS) no Supabase.
        </p>
      </div>
    </div>
  )
}
