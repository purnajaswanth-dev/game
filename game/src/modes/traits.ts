import { FFA_TRAITS } from './ffa/config.ts'
import type { Mode } from './ids.ts'
import { TDM_TRAITS } from './tdm/config.ts'
import { TRI_TRAITS } from './tri/config.ts'

interface ModeTraits {
  name: string
  teams: boolean
  teamCount?: number
  sizes: readonly number[]
  friendlyFire: boolean
  classic: { size: number; duration: number; pickups: boolean }
}

export const MODE_TRAITS = { tdm: TDM_TRAITS, tri: TRI_TRAITS, ffa: FFA_TRAITS } satisfies Record<Mode, ModeTraits>

export const MAX_SEATS = Math.max(...Object.values(MODE_TRAITS).flatMap((traits) => traits.sizes))

export function sideOf(mode: Mode, size: number, seat: number) {
  const traits: ModeTraits = MODE_TRAITS[mode]
  if (!traits.teams) return seat
  const count = traits.teamCount ?? 2
  return Math.min(count - 1, Math.floor((seat * count) / size))
}
