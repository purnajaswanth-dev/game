import * as THREE from 'three'
import { MAPS } from '../content/arenas/maps.ts'
import { MODELS } from '../content/vehicles/models.ts'
import type { VehicleId } from '../content/vehicles/vehicles.ts'
import { addSunsetLighting, addSunsetSky, followShadow } from '../render/environment.ts'
import { disposeGeometries } from '../render/geometry.ts'
import { LIVERIES } from '../render/materials/library.ts'
import { getRenderer, mountRenderer } from '../render/renderer.ts'

// Live daytime 3D backdrop for the Main Menu using the procedural festival city
// and vehicle models cruising around the sunlit courtyard.
export function createMenuBackdrop(container: HTMLElement) {
  const renderer = getRenderer()
  renderer.toneMappingExposure = 1.05
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 600)
  const sun = addSunsetLighting(scene, renderer, 90)
  addSunsetSky(scene)

  const arena = MAPS.city.build()
  scene.add(arena.root)

  // Floating Holi gulal powder motes
  const count = 260
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const palette = [new THREE.Color('#E83E8C'), new THREE.Color('#20B9B2'), new THREE.Color('#F2A83B'), new THREE.Color('#C99A45')]
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 140
    positions[i * 3 + 1] = 1.5 + Math.random() * 24
    positions[i * 3 + 2] = (Math.random() - 0.5) * 140
    const c = palette[i % palette.length]
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }
  const gulalGeo = new THREE.BufferGeometry()
  gulalGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  gulalGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const gulalMat = new THREE.PointsMaterial({ size: 0.45, vertexColors: true, transparent: true, opacity: 0.78, depthWrite: false })
  const gulal = new THREE.Points(gulalGeo, gulalMat)
  scene.add(gulal)

  const cruisers: Array<{ mesh: THREE.Group; radius: number; speed: number; phase: number }> = []
  const cruiserSpecs: Array<[VehicleId, keyof typeof LIVERIES, number, number, number]> = [
    ['razor', 'hazard', 34, 0.22, 0],
    ['scout', 'crimson', 42, -0.28, 2.1],
    ['buggy', 'cobalt', 28, 0.26, 4.2],
  ]
  for (const [id, livery, radius, speed, phase] of cruiserSpecs) {
    const mesh = MODELS[id]({ seed: phase + 1, livery: LIVERIES[livery], turret: 'minigun' })
    scene.add(mesh)
    cruisers.push({ mesh, radius, speed, phase })
  }

  let time = 0
  let last = performance.now()
  const focus = new THREE.Vector3(0, 0, 0)

  const unmount = mountRenderer(
    container,
    () => {
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      time += dt

      const angle = time * 0.06
      camera.position.set(Math.sin(angle) * 46, 16 + Math.sin(time * 0.15) * 1.5, Math.cos(angle) * 46)
      camera.lookAt(0, 4, 0)
      followShadow(sun, focus)

      for (const c of cruisers) {
        const a = c.phase + time * c.speed
        const x = Math.cos(a) * c.radius
        const z = Math.sin(a) * c.radius
        c.mesh.position.set(x, 0, z)
        c.mesh.rotation.y = Math.atan2(-Math.sin(a) * c.radius * c.speed, Math.cos(a) * c.radius * c.speed)
      }

      const posAttr = gulalGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i) + dt * 0.65
        if (y > 26) y = 1.5
        posAttr.setY(i, y)
      }
      posAttr.needsUpdate = true

      arena.update(time)
      renderer.render(scene, camera)
    },
    (width, height) => {
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    },
  )

  return {
    dispose() {
      unmount()
      gulalGeo.dispose()
      gulalMat.dispose()
      for (const c of cruisers) disposeGeometries(c.mesh)
      scene.remove(arena.root)
    },
  }
}
