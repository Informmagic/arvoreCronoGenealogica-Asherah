import type { NuclearEvent, Person } from '../services/treeRepository'
import type { IconName } from './Icons'

export const button = 'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#dce5e4] bg-white px-3.5 text-sm font-semibold text-[#263d39] hover:border-[#9abbb1] hover:bg-[#f3f9f6] focus-visible:outline-[#16644f] disabled:cursor-not-allowed disabled:opacity-60'
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#14634e] px-4 text-sm font-semibold text-white hover:bg-[#0e4e3d] focus-visible:outline-[#14634e] disabled:cursor-not-allowed disabled:opacity-60'

export const eventIcon: Record<NuclearEvent['type'], IconName> = {
  casamento: 'rings',
  separacao: 'broken',
  viuvez: 'cross',
  filho: 'child',
  falecimento: 'cross',
  obito: 'cross',
}

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter((_, i, parts) => i === 0 || i === parts.length - 1)
    .map(p => p[0])
    .join('')
    .toUpperCase()

export type Editor =
  | { type: 'person'; person?: Person; parent?: string; singleParent?: string; parentOptions?: string[] }
  | { type: 'marriage'; personId?: string }
  | { type: 'separation'; personId?: string }
  | { type: 'delete'; person: Person }
  | { type: 'import'; file: File }
