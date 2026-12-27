import { TDM } from '../tdm/config.ts'

export const TRI_TEAMS = ['Magenta', 'Turquoise', 'Saffron'] as const

export const TRI_TRAITS = {
  name: 'Three teams',
  teams: true,
  teamCount: 3,
  sizes: [3, 6, 9, 12],
  friendlyFire: true,
  classic: { size: 9, duration: TDM.duration, pickups: false },
}
