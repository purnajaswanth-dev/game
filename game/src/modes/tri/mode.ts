import type RAPIER from '@dimforge/rapier3d-compat'
import type { Arena } from '../../content/arenas/arena.ts'
import type { Seat } from '../../sim/matchMode.ts'
import type { Agent } from '../../sim/ai/brain.ts'
import type { MatchSettings } from '../matchSettings.ts'
import { sideOf } from '../traits.ts'
import { createTdmMode } from '../tdm/mode.ts'
import type { Member } from '../tdm/types.ts'

export function lineUp(arena: Arena, size: number): Seat[] {
  const pool = [...(arena.bases?.[0] ?? []), ...(arena.bases?.[1] ?? []), ...arena.spawns]
  const starts = pool.length ? pool : arena.spawns
  return Array.from({ length: size }, (_, seat) => ({
    team: sideOf('tri', size, seat),
    spawn: starts[seat % starts.length],
  }))
}

export function createTriMode(machines: readonly (Member & Agent)[], arena: Arena, world: RAPIER.World, seed: number, settings: MatchSettings) {
  const inner = createTdmMode(machines, arena, world, seed, settings)
  return {
    ...inner,
    kind: 'tri' as const,
    debug: () => [`TRI    ${inner.debug()[0].slice(7)}`],
  }
}
