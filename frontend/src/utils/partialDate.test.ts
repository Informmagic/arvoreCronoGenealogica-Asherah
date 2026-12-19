import { describe, expect, it } from 'vitest'
import {
  formatPartialDate,
  formatPartialDateShort,
  isApproximatePrecision,
  parseFlexibleDateInput,
  toDateInputValue,
} from './partialDate'

describe('US-011 — partialDate (datas parciais e aproximadas BR17)', () => {
  it('formata corretamente todas as precisões sem inventar dia/mês quando ancorado em 07-01', () => {
    expect(formatPartialDate('1932-03-12', 'exact')).toBe('12/03/1932')
    expect(formatPartialDate('1912-07-01', 'year_only')).toBe('1912')
    expect(formatPartialDate('1895-07-01', 'approx')).toBe('~1895')
    expect(formatPartialDate('1895-03-10', 'approx')).toBe('~10/03/1895')
    expect(formatPartialDate('1940-07-01', 'before')).toBe('antes de 1940')
    expect(formatPartialDate('1920-07-01', 'after')).toBe('após 1920')

    expect(formatPartialDateShort('1940-07-01', 'before')).toBe('<1940')
    expect(formatPartialDateShort('1920-07-01', 'after')).toBe('>1920')
    expect(isApproximatePrecision('exact')).toBe(false)
    expect(isApproximatePrecision('approx')).toBe(true)
  })

  it('converte entrada de ano isolado (AAAA) para âncora 01/07/AAAA apenas quando precisão não é exata', () => {
    expect(parseFlexibleDateInput('1895', 'approx')).toBe('1895-07-01')
    expect(parseFlexibleDateInput('1912', 'year_only')).toBe('1912-07-01')
    expect(parseFlexibleDateInput('12/03/1932', 'exact')).toBe('1932-03-12')
    expect(() => parseFlexibleDateInput('1895', 'exact')).toThrow(/precisão/i)
    expect(() => parseFlexibleDateInput('31/02/1990', 'exact')).toThrow(/data válida/i)
  })

  it('converte de volta para valor de formulário preservando ano isolado ou DD/MM/AAAA', () => {
    expect(toDateInputValue('1895-07-01', 'approx')).toBe('1895')
    expect(toDateInputValue('1932-03-12', 'exact')).toBe('12/03/1932')
    expect(toDateInputValue(undefined, 'exact')).toBe('')
  })
})
