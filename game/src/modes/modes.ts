import type RAPIER from '@dimforge/rapier3d-compat'
import type { Arena } from '../content/arenas/arena.ts'
import type { MatchMode, Seat } from '../sim/matchMode.ts'
import { FFA } from './ffa/config.ts'
import { createFfaMode, lineUp as ffaLineUp } from './ffa/mode.ts'
import type { Mode } from './ids.ts'
import { minutes, type MatchSettings } from './matchSettings.ts'
import type { Combatant } from '../sim/simulation.ts'
import { TDM } from './tdm/config.ts'
import { createTdmMode, lineUp as tdmLineUp } from './tdm/mode.ts'
import { createTriMode, lineUp as triLineUp } from './tri/mode.ts'

export interface ModeContext {
  combatants: readonly Combatant[]
  arena: Arena
  world: RAPIER.World
  seed: number
  settings: MatchSettings
}

interface ModeEntry {
  label: string
  tags: string[]
  blurb: string
  lineUp: (arena: Arena, size: number) => Seat[]
  create: (context: ModeContext) => MatchMode
}

export const MODES = {
  tdm: {
    label: 'Two Teams',
    tags: [`${TDM.teamSize} vs ${TDM.teamSize}`, minutes(TDM.duration), 'Team Magenta vs Turquoise'],
    blurb:
      'Two rival festival crews clash across the three regions. Share regional progression points, transfer colour to teammates, unlock gateways together, and race to the Divine City.',
    lineUp: tdmLineUp,
    create: ({ combatants, arena, world, seed, settings }: ModeContext) => createTdmMode(combatants, arena, world, seed, settings),
  },
  tri: {
    label: 'Three Teams',
    tags: ['3 vs 3 vs 3', minutes(TDM.duration), 'Magenta · Turquoise · Saffron'],
    blurb:
      'Three festival factions compete simultaneously across the Festival Outskirts, Royal District, and Divine City. Outpaint rivals, drain their colour tanks, and claim the plaza first.',
    lineUp: triLineUp,
    create: ({ combatants, arena, world, seed, settings }: ModeContext) => createTriMode(combatants, arena, world, seed, settings),
  },
  ffa: {
    label: 'Free-for-All',
    tags: [`${FFA.grid} chariots`, minutes(FFA.duration), 'Every driver for themselves'],
    blurb:
      'Every competitor drives in their own signature colour. Paint territory, drain rival tanks, unlock the regional barriers solo, and cross the Divine City finish line first.',
    lineUp: ffaLineUp,
    create: ({ combatants, arena, world, seed, settings }: ModeContext) => createFfaMode(combatants, arena, world, seed, settings),
  },
} satisfies Record<Mode, ModeEntry>
