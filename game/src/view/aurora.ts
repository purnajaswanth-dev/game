import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { VEHICLE_SCALE } from '../content/vehicles/vehicles.ts'

// Loads and caches the supplied RANG_Aurora.glb vehicle model, cloning it
// with per-player / per-team festival colour accents and exposing the wheel,
// turret, and muzzle nodes for view.ts and turntable.ts.

let template: THREE.Group | null = null
let pending: Promise<THREE.Group | null> | null = null

export function preloadAurora(): Promise<THREE.Group | null> {
  if (template) return Promise.resolve(template)
  if (pending) return pending
  const loader = new GLTFLoader()
  pending = loader
    .loadAsync(`${import.meta.env.BASE_URL}models/RANG_Aurora.glb`)
    .then((gltf) => {
      template = gltf.scene
      template.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      return template
    })
    .catch((err: unknown) => {
      console.warn('Could not load RANG_Aurora.glb, falling back to procedural model:', err)
      return null
    })
  return pending
}

export function cloneAurora(accentHex: string): THREE.Group | null {
  if (!template) return null
  const clone = template.clone(true)
  clone.scale.setScalar(VEHICLE_SCALE)

  const accent = new THREE.Color(accentHex)
  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const mat = Array.isArray(child.material) ? child.material[0] : child.material
    if (!mat || !(mat instanceof THREE.MeshStandardMaterial)) return
    // Clone material on colour-accented parts so each player/team keeps its own colour
    const name = child.parent?.name ?? child.name
    if (name.includes('Body_Primary') || name.includes('Color_Chamber_Fluid') || name.includes('Resource_Bars')) {
      const tinted = mat.clone()
      tinted.color.copy(accent)
      if (name.includes('Color_Chamber_Fluid') || name.includes('Resource_Bars')) {
        tinted.emissive.copy(accent)
        tinted.emissiveIntensity = 0.8
      }
      child.material = tinted
    }
  })
  return clone
}
