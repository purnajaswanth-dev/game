import type { Vec3 } from '../../render/geometry.ts'
import type { Chassis, Handling } from './types.ts'

// Every vehicle the garage offers, by id: what it is, how it drives, the body
// the physics builds for it and where its turret sits. Plain data — the ray-
// cast car in drive.ts drives any of them, models.ts draws them (MODELS),
// the garage quotes them. Metres, kilograms, newtons; +Z forward, the
// driver's left +X.

export interface VehicleSpec {
  name: string
  kind: string // the garage's line under the name
  blurb: string
  armour: number // hull points
  handling: Handling
  chassis: Chassis
  turret: { mount: Vec3; barrel: number } // the gun's trunnion in the car's frame (turret ring + trunnion); rounds leave `barrel` metres ahead of it
  // A ram on the nose: hull points it takes off a machine it strikes, per
  // m/s it was closing on it, if that machine is within `arc` radians of
  // dead ahead (sim/simulation.ts). Only a vehicle with one deals this.
  ram?: { damage: number; arc: number }
}

const ROSTER = {
  razor: {
    name: 'Garuda',
    kind: 'Royal War Chariot / Balanced',
    blurb: 'A gilded, balanced war chariot forged for the Divine Arena. Steady armour, swift handling, and dependable bronze plating.',
    armour: 100,
    handling: {
      mass: 1400,
      centreOfMass: 0.35,
      linearDamping: 0.05,
      engineForce: 11000,
      reverseForce: 6500,
      maxSpeed: 30,
      maxReverseSpeed: 11,
      brake: 55,
      coastBrake: 3,
      handbrake: 35,
      steerLock: 0.58,
      steerLockAtSpeed: 0.14,
      steerRate: 3.2,
      downforce: 2.5,
      suspensionRest: 0.3,
      suspensionTravel: 0.25,
      suspensionStiffness: 30,
      suspensionCompression: 2.3,
      suspensionRelaxation: 2.8,
      frictionSlip: 1.6,
      sideGrip: 1,
      driftGrip: 0.05,
    },
    chassis: {
      wheelRadius: 0.5,
      wheels: [
        ['fl', 0.94, 1.4],
        ['fr', -0.94, 1.4],
        ['rl', 0.94, -1.4],
        ['rr', -0.94, -1.4],
      ],
      shells: [
        [0.95, 0.4, 2.2, 0.95, 0.02], // hull: sills to bonnet, bumper to bumper
        [0.72, 0.32, 0.9, 1.62, -0.52], // cabin under the roll cage
      ],
      box: [1.9, 1.2, 4.4],
    },
    turret: { mount: [0, 2.41, -0.62], barrel: 1.15 },
  },
  brute: {
    name: 'Airavata',
    kind: 'Armoured Temple Hauler / Heavy',
    blurb: 'Heavy sandstone-and-bronze plating with an ornamented prow. Slow off the line and wide in the turns, yet it endures punishment the others cannot.',
    armour: 135,
    handling: {
      mass: 2200,
      centreOfMass: 0.4,
      linearDamping: 0.05,
      engineForce: 17500,
      reverseForce: 9500,
      maxSpeed: 25.5,
      maxReverseSpeed: 10,
      brake: 86,
      coastBrake: 4.5,
      handbrake: 55,
      steerLock: 0.55,
      steerLockAtSpeed: 0.13,
      steerRate: 2.8,
      downforce: 4,
      suspensionRest: 0.34,
      suspensionTravel: 0.3,
      suspensionStiffness: 30,
      suspensionCompression: 2.3,
      suspensionRelaxation: 2.8,
      frictionSlip: 1.6,
      sideGrip: 1,
      driftGrip: 0.06,
    },
    chassis: {
      wheelRadius: 0.58,
      wheels: [
        ['fl', 1.06, 1.62],
        ['fr', -1.06, 1.62],
        ['rl', 1.06, -1.62],
        ['rr', -1.06, -1.62],
      ],
      shells: [
        [1.0, 0.43, 2.62, 1.07, 0.14], // hull: sills to deck, tail to ram
        [0.93, 0.26, 0.7, 1.74, 1.31], // cab over the front axle
        [0.92, 0.31, 1.5, 1.81, -0.98], // fighting compartment under the turret
      ],
      box: [2.0, 1.5, 5.1],
    },
    turret: { mount: [0, 2.6, -0.7], barrel: 1.15 },
  },
  scout: {
    name: 'Vayu',
    kind: 'Swift Ceremonial Runner / Fast',
    blurb: 'A featherweight saffron-and-bronze frame. The quickest chariot in the realm and tightest in the turns, though light on armour.',
    armour: 70,
    handling: {
      mass: 1000,
      centreOfMass: 0.32,
      linearDamping: 0.05,
      engineForce: 9300,
      reverseForce: 4600,
      maxSpeed: 36.8,
      maxReverseSpeed: 12,
      brake: 39,
      coastBrake: 2.1,
      handbrake: 25,
      steerLock: 0.62,
      steerLockAtSpeed: 0.12,
      steerRate: 3.6,
      downforce: 2.2,
      suspensionRest: 0.28,
      suspensionTravel: 0.22,
      suspensionStiffness: 30,
      suspensionCompression: 2.3,
      suspensionRelaxation: 2.8,
      frictionSlip: 1.6,
      sideGrip: 1,
      driftGrip: 0.05,
    },
    chassis: {
      wheelRadius: 0.44,
      wheels: [
        ['fl', 0.86, 1.25],
        ['fr', -0.86, 1.25],
        ['rl', 0.86, -1.25],
        ['rr', -0.86, -1.25],
      ],
      shells: [
        [0.88, 0.29, 2.03, 0.71, 0.02], // hull: sills to bonnet, tail to nose
        [0.68, 0.23, 0.76, 1.2, -0.5], // cabin under the cage
      ],
      box: [1.76, 1.02, 4.06],
    },
    turret: { mount: [0, 1.9, -0.55], barrel: 1.15 },
  },
  buggy: {
    name: 'Marut',
    kind: 'Stepwell Skirmisher / Agile',
    blurb: 'An open-frame brass chariot on long-travel suspension. Built to soak up stepped stone and rough courtyards without losing pace.',
    armour: 85,
    handling: {
      mass: 1100,
      centreOfMass: 0.42,
      linearDamping: 0.05,
      engineForce: 9500,
      reverseForce: 5100,
      maxSpeed: 33.6,
      maxReverseSpeed: 11,
      brake: 43,
      coastBrake: 2.4,
      handbrake: 28,
      steerLock: 0.6,
      steerLockAtSpeed: 0.13,
      steerRate: 3.3,
      downforce: 2.2,
      suspensionRest: 0.42,
      suspensionTravel: 0.45,
      suspensionStiffness: 22,
      suspensionCompression: 2.0,
      suspensionRelaxation: 2.4,
      frictionSlip: 1.7,
      sideGrip: 1,
      driftGrip: 0.07,
    },
    chassis: {
      wheelRadius: 0.56,
      wheels: [
        ['fl', 1.02, 1.35],
        ['fr', -1.02, 1.35],
        ['rl', 1.02, -1.35],
        ['rr', -1.02, -1.35],
      ],
      shells: [
        [0.72, 0.22, 1.8, 0.82, 0.18], // tub and arms: the belly to the rail, tail to nose
        [0.52, 0.42, 0.72, 1.46, -0.08], // the cage over the seats
      ],
      box: [1.4, 1.3, 3.6],
    },
    turret: { mount: [0, 2.36, -0.2], barrel: 1.15 },
  },
  rammer: {
    name: 'Vajra',
    kind: 'Bronze Battering Chariot / Assault',
    blurb: 'A wedged bronze prow built to shatter rival chariots on impact. The faster it closes, the heavier the blow.',
    armour: 120,
    handling: {
      mass: 1800,
      centreOfMass: 0.38,
      linearDamping: 0.05,
      engineForce: 14200,
      reverseForce: 8000,
      maxSpeed: 29,
      maxReverseSpeed: 10.5,
      brake: 70,
      coastBrake: 3.8,
      handbrake: 45,
      steerLock: 0.56,
      steerLockAtSpeed: 0.13,
      steerRate: 3,
      downforce: 3.2,
      suspensionRest: 0.32,
      suspensionTravel: 0.26,
      suspensionStiffness: 30,
      suspensionCompression: 2.3,
      suspensionRelaxation: 2.8,
      frictionSlip: 1.6,
      sideGrip: 1,
      driftGrip: 0.05,
    },
    chassis: {
      wheelRadius: 0.54,
      wheels: [
        ['fl', 1.0, 1.5],
        ['fr', -1.0, 1.5],
        ['rl', 1.0, -1.5],
        ['rr', -1.0, -1.5],
      ],
      shells: [
        [0.98, 0.38, 2.4, 0.95, 0.0], // hull: sills to deck, tail to the wedge's nose
        [0.78, 0.28, 0.95, 1.6, -0.45], // cabin under the turret
        [1.12, 0.3, 0.32, 0.78, 2.62], // the plough across the nose
      ],
      box: [2.0, 1.3, 5.6],
    },
    turret: { mount: [0, 2.33, -0.5], barrel: 1.15 },
    ram: { damage: 2.5, arc: 0.6 },
  },
} satisfies Record<string, VehicleSpec>

export const VEHICLE_SCALE = 0.72

function scaleSpec(spec: VehicleSpec): VehicleSpec {
  const s = VEHICLE_SCALE
  return {
    ...spec,
    handling: {
      ...spec.handling,
      centreOfMass: spec.handling.centreOfMass * s,
      linearDamping: 0.08,
      coastBrake: spec.handling.coastBrake * 1.35,
      steerRate: spec.handling.steerRate * 1.15,
      suspensionRest: spec.handling.suspensionRest * s,
      suspensionTravel: spec.handling.suspensionTravel * s,
      suspensionStiffness: spec.handling.suspensionStiffness * 1.15,
      suspensionCompression: spec.handling.suspensionCompression * 1.2,
      suspensionRelaxation: spec.handling.suspensionRelaxation * 1.2,
      frictionSlip: Math.max(1.85, spec.handling.frictionSlip * 1.15),
      sideGrip: 1.35,
      driftGrip: 0.08,
    },
    chassis: {
      wheelRadius: spec.chassis.wheelRadius * s,
      wheels: spec.chassis.wheels.map(([hub, x, z]) => [hub, x * s, z * s]),
      shells: spec.chassis.shells.map(([hx, hy, hz, y, z]) => [hx * s, hy * s, hz * s, y * s, z * s]),
      box: [spec.chassis.box[0] * s, spec.chassis.box[1] * s, spec.chassis.box[2] * s],
    },
    turret: {
      mount: [spec.turret.mount[0] * s, spec.turret.mount[1] * s, spec.turret.mount[2] * s],
      barrel: spec.turret.barrel * s,
    },
  }
}

export type VehicleId = keyof typeof ROSTER
export const VEHICLES: Record<VehicleId, VehicleSpec> = {
  razor: scaleSpec(ROSTER.razor),
  brute: scaleSpec(ROSTER.brute),
  scout: scaleSpec(ROSTER.scout),
  buggy: scaleSpec(ROSTER.buggy),
  rammer: scaleSpec(ROSTER.rammer),
}
