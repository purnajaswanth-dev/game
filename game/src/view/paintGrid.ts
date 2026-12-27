import * as THREE from 'three'
import { RANG_BALANCE } from '../modes/rang/balance.ts'

// Efficient single-draw-call ground painting grid covering [-120, 120] x [-360, 360]
// at 2m x 2m resolution (120 x 360 = 43,200 cells).

export const PAINT_GRID = {
  cols: 120,
  rows: 360,
  cellSize: 2,
  minX: -120,
  minZ: -360,
} as const

export class PaintGrid {
  readonly owners = new Int8Array(PAINT_GRID.cols * PAINT_GRID.rows).fill(-1)
  readonly lastClaimed = new Float32Array(PAINT_GRID.cols * PAINT_GRID.rows).fill(-999)
  private readonly pixels = new Uint8Array(PAINT_GRID.cols * PAINT_GRID.rows * 4)
  readonly texture: THREE.DataTexture
  readonly mesh: THREE.Mesh

  constructor(headless = false) {
    this.texture = new THREE.DataTexture(this.pixels, PAINT_GRID.cols, PAINT_GRID.rows, THREE.RGBAFormat)
    this.texture.magFilter = THREE.LinearFilter
    this.texture.minFilter = THREE.LinearFilter
    this.texture.needsUpdate = true

    const geo = new THREE.PlaneGeometry(PAINT_GRID.cols * PAINT_GRID.cellSize, PAINT_GRID.rows * PAINT_GRID.cellSize)
    geo.rotateX(-Math.PI / 2)
    const mat = headless
      ? new THREE.MeshBasicMaterial({ visible: false })
      : new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
    this.mesh = new THREE.Mesh(geo, mat)
    this.mesh.position.set(0, 0.05, 0)
    this.mesh.receiveShadow = false
  }

  cellIndex(x: number, z: number): number {
    const col = Math.floor((x - PAINT_GRID.minX) / PAINT_GRID.cellSize)
    const row = Math.floor((z - PAINT_GRID.minZ) / PAINT_GRID.cellSize)
    if (col < 0 || col >= PAINT_GRID.cols || row < 0 || row >= PAINT_GRID.rows) return -1
    return row * PAINT_GRID.cols + col
  }

  // Paints a 3x3 brush around (x, z). Returns how many cells newly scored for `owner`.
  paintAt(x: number, z: number, owner: number, colorHex: string, nowSeconds: number): number {
    const centerCol = Math.floor((x - PAINT_GRID.minX) / PAINT_GRID.cellSize)
    const centerRow = Math.floor((z - PAINT_GRID.minZ) / PAINT_GRID.cellSize)
    const c = new THREE.Color(colorHex)
    const r = Math.round(c.r * 255)
    const g = Math.round(c.g * 255)
    const b = Math.round(c.b * 255)
    let scored = 0
    let dirty = false

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const col = centerCol + dc
        const row = centerRow + dr
        if (col < 0 || col >= PAINT_GRID.cols || row < 0 || row >= PAINT_GRID.rows) continue
        const idx = row * PAINT_GRID.cols + col
        const prev = this.owners[idx]
        if (prev !== owner) {
          if (nowSeconds - this.lastClaimed[idx] >= RANG_BALANCE.antiFarm.paintRecaptureCooldown) {
            scored++
            this.lastClaimed[idx] = nowSeconds
          }
          this.owners[idx] = owner
          const p = idx * 4
          this.pixels[p] = r
          this.pixels[p + 1] = g
          this.pixels[p + 2] = b
          this.pixels[p + 3] = 225
          dirty = true
        }
      }
    }
    if (dirty) this.texture.needsUpdate = true
    return scored
  }

  reset() {
    this.owners.fill(-1)
    this.lastClaimed.fill(-999)
    this.pixels.fill(0)
    this.texture.needsUpdate = true
  }

  dispose() {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
    this.texture.dispose()
  }
}
