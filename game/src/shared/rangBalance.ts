export type RegionId = 1 | 2 | 3

export const RANG_BALANCE = {
  points: {
    paintClaim: 5,
    hit: 2,
    tankDrain: 10,
    tankDrainAssist: 5,
    regionalObjective: 15,
    routeChallenge: 10,
  },
  antiFarm: {
    paintRecaptureCooldown: 12,
    hitScoreCooldown: 1.5,
  },
  colourTank: {
    max: 100,
    paintCostPerMetre: 1.1,
    shotCost: 6,
    shotDamageToColour: 24,
    shotDamageToHealth: 22,
    refillRate: 28,
    stationCapacity: 250,
    stationCooldown: 10,
    stationRadius: 4.5,
    transferRate: 18,
    transferRadius: 6.5,
  },
  respawn: {
    delay: 3.5,
    shield: 2.5,
  },
  regions: {
    gateway1Z: 120,
    gateway2Z: -120,
    finishZ: -316,
    hiddenThresholds: [85, 110] as const,
  },
  teamColors: ['#E83E8C', '#20B9B2', '#F2A83B'] as const,
  teamNames: ['Magenta', 'Turquoise', 'Saffron'] as const,
  ffaColors: ['#E83E8C', '#20B9B2', '#F2A83B', '#38BDF8', '#43865B', '#A78BFA', '#FF6B6B', '#34D399', '#FB923C', '#F472B6', '#FACC15', '#60A5FA'] as const,
} as const

export function assignedColor(id: number, team: number, isTeamMode: boolean): string {
  if (isTeamMode) return RANG_BALANCE.teamColors[team % RANG_BALANCE.teamColors.length]
  return RANG_BALANCE.ffaColors[id % RANG_BALANCE.ffaColors.length]
}

export function regionForZ(z: number): RegionId {
  if (z > RANG_BALANCE.regions.gateway1Z) return 1
  if (z >= RANG_BALANCE.regions.gateway2Z) return 2
  return 3
}
