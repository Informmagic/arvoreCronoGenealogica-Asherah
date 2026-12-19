export type DatePrecision = 'exact' | 'year_only' | 'approx' | 'before' | 'after'

export const DATE_PRECISIONS: readonly DatePrecision[] = ['exact', 'year_only', 'approx', 'before', 'after']

export const DATE_PRECISION_LABELS: Record<DatePrecision, string> = {
  exact: 'Exata (DD/MM/AAAA)',
  year_only: 'Apenas o ano',
  approx: 'Aproximada (~)',
  before: 'Antes de',
  after: 'Após',
}

export function isDatePrecision(value: unknown): value is DatePrecision {
  return typeof value === 'string' && (DATE_PRECISIONS as readonly string[]).includes(value)
}

export function isValidIsoDate(s: unknown): s is string {
  return (
    typeof s === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s &&
    !s.startsWith('0000')
  )
}

export function isApproximatePrecision(precision?: DatePrecision): boolean {
  return Boolean(precision && precision !== 'exact')
}

/**
 * Parses either a full DD/MM/AAAA string or (for non-exact precisions) a 4-digit year AAAA.
 * Per BR17/A2, year-only inputs anchor internally at AAAA-07-01 for proportional timeline placement.
 */
export function parseFlexibleDateInput(raw: string, precision: DatePrecision = 'exact'): string {
  const trimmed = raw.trim()
  if (/^\d{4}$/.test(trimmed)) {
    const year = Number(trimmed)
    if (year < 1 || year > 9999) throw new Error('Informe um ano válido entre 0001 e 9999.')
    if (precision === 'exact') {
      throw new Error('Para informar apenas o ano, altere a precisão para "Apenas o ano" ou "Aproximada".')
    }
    return `${trimmed}-07-01`
  }
  const iso = trimmed.split('/').reverse().join('-')
  if (!isValidIsoDate(iso)) {
    throw new Error(
      precision === 'exact'
        ? 'Informe uma data válida no formato DD/MM/AAAA.'
        : 'Informe uma data válida (DD/MM/AAAA) ou apenas o ano (AAAA).',
    )
  }
  return iso
}

export function toDateInputValue(isoDate?: string, precision: DatePrecision = 'exact'): string {
  if (!isoDate) return ''
  if (precision !== 'exact' && isoDate.endsWith('-07-01')) {
    return isoDate.slice(0, 4)
  }
  return isoDate.split('-').reverse().join('/')
}

export function formatPartialDate(isoDate: string, precision: DatePrecision = 'exact'): string {
  const year = isoDate.slice(0, 4)
  const full = isoDate.split('-').reverse().join('/')
  const isYearAnchor = isoDate.endsWith('-07-01')

  switch (precision) {
    case 'year_only':
      return year
    case 'approx':
      return isYearAnchor ? `~${year}` : `~${full}`
    case 'before':
      return isYearAnchor ? `antes de ${year}` : `antes de ${full}`
    case 'after':
      return isYearAnchor ? `após ${year}` : `após ${full}`
    case 'exact':
    default:
      return full
  }
}

export function formatPartialDateShort(isoDate: string, precision: DatePrecision = 'exact'): string {
  const year = isoDate.slice(0, 4)
  const full = isoDate.split('-').reverse().join('/')
  const isYearAnchor = isoDate.endsWith('-07-01')

  switch (precision) {
    case 'year_only':
      return year
    case 'approx':
      return isYearAnchor ? `~${year}` : `~${full}`
    case 'before':
      return isYearAnchor ? `<${year}` : `<${full}`
    case 'after':
      return isYearAnchor ? `>${year}` : `>${full}`
    case 'exact':
    default:
      return full
  }
}
