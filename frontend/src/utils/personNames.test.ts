import { describe, expect, it } from 'vitest'
import { formatMaidenSubtitle, getAllSearchableNames, resolveDisplayName } from './personNames'

describe('US-012 — personNames (solteira/casada/apelido Q2 = Opção A / BR16)', () => {
  const helena = {
    name: 'Helena Andrade',
    birthName: 'Helena Andrade',
    marriedName: 'Helena Andrade Nogueira',
    nickname: 'Dona Lena',
  }

  it('exibe nome de casada por padrão (current), nome de nascimento em birth e apelido em nickname', () => {
    expect(resolveDisplayName(helena)).toBe('Helena Andrade Nogueira')
    expect(resolveDisplayName({ ...helena, displayNamePreference: 'birth' })).toBe('Helena Andrade')
    expect(resolveDisplayName({ ...helena, displayNamePreference: 'nickname' })).toBe('Dona Lena')
  })

  it('gera legenda de nome de nascimento apenas quando difere do nome exibido', () => {
    expect(formatMaidenSubtitle(helena)).toBe('nasc. Helena Andrade')
    expect(formatMaidenSubtitle({ ...helena, displayNamePreference: 'birth' })).toBeUndefined()
  })

  it('retorna lista única de todos os nomes pesquisáveis', () => {
    expect(getAllSearchableNames(helena)).toEqual([
      'Helena Andrade Nogueira',
      'Helena Andrade',
      'Dona Lena',
    ])
  })
})
