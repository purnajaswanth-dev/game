import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RANG_BALANCE } from '../../shared/rangBalance.ts'
import { materials } from '../../render/materials/library.ts'
import { navGraph, spreadOut, type Arena, type ArenaCollider, type Area, type SpawnPoint } from './arena.ts'
import { DIVINE_CITY_BOXES } from './divineCityColliders.ts'

// RANG 3-Region Arena:
// Region 1 (Festival Outskirts): z in [120, 360]
// Region 2 (Royal Festival District): z in [-120, 120]
// Region 3 (Divine City): z in [-360, -120], Finish Line at z = -316

const REFILL_POSITIONS: Array<[number, number, number]> = [
  [-50, 0, 310],
  [50, 0, 240],
  [-50, 0, 165],
  [-62, 0, 80],
  [62, 0, 0],
  [-62, 0, -80],
  [-68, 0, -165],
  [68, 0, -220],
  [-52, 0, -295],
]

export function buildDivineCity(): Arena {
  const root = new THREE.Group()
  const colliders: ArenaCollider[] = []
  const Q = new THREE.Quaternion()

  const addBox = (cx: number, cy: number, cz: number, hx: number, hy: number, hz: number) => {
    colliders.push({ box: new THREE.Vector3(hx, hy, hz), position: new THREE.Vector3(cx, cy, cz), rotation: Q.clone() })
  }

  // Outer arena boundary walls (240m x 720m)
  addBox(-122, 6, 0, 2, 6, 360)
  addBox(122, 6, 0, 2, 6, 360)
  addBox(0, 6, 362, 124, 6, 2)
  addBox(0, 6, -362, 124, 6, 2)

  // Gateway flank walls at z = 120 and z = -120 leaving a 32m central portal (x in [-16, 16])
  for (const gz of [RANG_BALANCE.regions.gateway1Z, RANG_BALANCE.regions.gateway2Z]) {
    addBox(-68, 6, gz, 52, 6, 2.5)
    addBox(68, 6, gz, 52, 6, 2.5)
  }

  // Solid buildings, palaces, pillars, and walls from RANG_Divine_City_Arena.glb
  for (const [cx, cy, cz, hx, hy, hz] of DIVINE_CITY_BOXES) addBox(cx, cy, cz, hx, hy, hz)

  // Load RANG_Divine_City_Arena.glb in browser environments; fallback ground for headless
  if (typeof window !== 'undefined') {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 720).rotateX(-Math.PI / 2), materials.pavement())
    floor.receiveShadow = true
    root.add(floor)

    const loader = new GLTFLoader()
    loader
      .loadAsync(`${import.meta.env.BASE_URL}models/RANG_Divine_City_Arena.glb`)
      .then((gltf) => {
        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        root.add(gltf.scene)
      })
      .catch((err: unknown) => {
        console.warn('Could not load RANG_Divine_City_Arena.glb:', err)
      })
  }

  // 16 FFA / race starts in Region 1 (Festival Outskirts) facing north (-Z)
  const spawns: SpawnPoint[] = spreadOut(
    Array.from({ length: 16 }, (_, i) => ({
      position: new THREE.Vector3(-42 + (i % 6) * 16.8, 0, 325 + Math.floor(i / 6) * 10),
      heading: Math.PI,
    })),
  )

  const teamBase0: SpawnPoint[] = Array.from({ length: 6 }, (_, i) => ({
    position: new THREE.Vector3(-36 + i * 14, 0, 336),
    heading: Math.PI,
  }))
  const teamBase1: SpawnPoint[] = Array.from({ length: 6 }, (_, i) => ({
    position: new THREE.Vector3(-36 + i * 14, 0, 316),
    heading: Math.PI,
  }))

  const zones: Area[] = [
    { name: 'Festival Outskirts', x: 0, z: 240, radius: 36 },
    { name: 'Royal District', x: 0, z: 0, radius: 38 },
    { name: 'Divine City Plaza', x: 0, z: -240, radius: 42 },
  ]

  const nav = navGraph(
    [
      [0, 330],
      [-48, 280],
      [48, 280],
      [0, 220],
      [-48, 170],
      [48, 170],
      [0, 120], // Gateway 1
      [-55, 60],
      [55, 60],
      [-28, 30],
      [28, 30],
      [0, 0],
      [-55, -60],
      [55, -60],
      [0, -120], // Gateway 2
      [-55, -180],
      [55, -180],
      [-28, -200],
      [28, -200],
      [0, -240],
      [0, -316], // Finish Line
    ],
    [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [3, 6],
      [6, 7],
      [6, 8],
      [6, 9],
      [6, 10],
      [6, 11],
      [7, 11],
      [8, 11],
      [9, 11],
      [10, 11],
      [11, 12],
      [11, 13],
      [12, 14],
      [13, 14],
      [11, 14],
      [14, 15],
      [14, 16],
      [14, 17],
      [14, 18],
      [14, 19],
      [15, 19],
      [16, 19],
      [17, 19],
      [18, 19],
      [19, 20],
    ],
  )

  return {
    name: 'Divine City',
    root,
    spawns,
    bases: [teamBase0, teamBase1],
    zones,
    colliders,
    nav,
    emitters: REFILL_POSITIONS.map(([x, y, z]) => ({ kind: 'steam' as const, position: new THREE.Vector3(x, y + 0.5, z) })),
    extent: 360,
    mapRange: 180,
    paintMap(ctx) {
      ctx.fillStyle = '#d6b384'
      ctx.fillRect(-120, -360, 240, 720)
      ctx.fillStyle = '#20B9B2'
      ctx.fillRect(-16, 118, 32, 4)
      ctx.fillStyle = '#E83E8C'
      ctx.fillRect(-16, -122, 32, 4)
      ctx.fillStyle = '#F2A83B'
      ctx.fillRect(-20, -318, 40, 4)
    },
    update() {},
  }
}
