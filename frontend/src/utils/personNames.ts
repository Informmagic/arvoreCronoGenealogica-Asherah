export type DisplayNamePreference = 'current' | 'birth' | 'nickname'

export const DISPLAY_NAME_PREFERENCES: readonly DisplayNamePreference[] = ['current', 'birth', 'nickname']

export interface PersonNameFields {
  name: string
  birthName?: string
  marriedName?: string
  nickname?: string
  displayNamePreference?: DisplayNamePreference
}

export function isDisplayNamePreference(value: unknown): value is DisplayNamePreference {
  return typeof value === 'string' && (DISPLAY_NAME_PREFERENCES as readonly string[]).includes(value)
}

/**
 * Resolves the primary display name for bars and lists according to Q2 = Option A (BR16):
 * - 'current' (default): marriedName -> name -> birthName
 * - 'birth': birthName -> name
 * - 'nickname': nickname -> marriedName -> name
 */
export function resolveDisplayName(person: PersonNameFields): string {
  const name = person.name.trim()
  const birth = person.birthName?.trim()
  const married = person.marriedName?.trim()
  const nick = person.nickname?.trim()
  const pref = person.displayNamePreference ?? 'current'

  if (pref === 'birth') return birth || name || married || nick || ''
  if (pref === 'nickname') return nick || married || name || birth || ''
  return married || name || birth || nick || ''
}

export function formatMaidenSubtitle(person: PersonNameFields): string | undefined {
  const shown = resolveDisplayName(person)
  const birth = person.birthName?.trim()
  if (birth && birth.toLowerCase() !== shown.toLowerCase()) {
    return `nasc. ${birth}`
  }
  return undefined
}

export function getAllSearchableNames(person: PersonNameFields): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const candidate of [resolveDisplayName(person), person.name, person.birthName, person.marriedName, person.nickname]) {
    const trimmed = candidate?.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      result.push(trimmed)
    }
  }
  return result
}
