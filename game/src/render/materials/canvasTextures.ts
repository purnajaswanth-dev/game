import * as THREE from 'three'
import { createRng } from '../../shared/rng.ts'

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, ctx: canvas.getContext('2d')! }
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  ctx.closePath()
  ctx.fill()
}

// Sacred Lotus & Sunburst Mandala Crest
function drawCrest(size: number, seed: number) {
  const { canvas, ctx } = createCanvas(size, size)
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.42

  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#f4ebd9'
  ctx.fillStyle = '#f4ebd9'

  // Outer mandala rings
  ctx.lineWidth = size * 0.018
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = size * 0.01
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2)
  ctx.stroke()

  // 8-petal lotus
  const petals = 8
  for (let i = 0; i < petals; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI * 2) / petals)
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.25)
    ctx.quadraticCurveTo(r * 0.22, -r * 0.58, 0, -r * 0.92)
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.58, 0, -r * 0.25)
    ctx.fill()
    ctx.restore()
  }

  // Inner 8-point star
  for (let i = 0; i < 8; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI * 2) / 8 + Math.PI / 8)
    polygon(ctx, [
      [0, -r * 0.54],
      [r * 0.08, -r * 0.18],
      [-r * 0.08, -r * 0.18],
    ])
    ctx.restore()
  }

  // Central bindu
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Subtle carved stone weathering
  const rng = createRng(seed)
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 240; i++) {
    ctx.beginPath()
    ctx.arc(rng() * size, rng() * size, (0.5 + rng() * 1.8) * (size / 512), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
  return canvas
}

export function createEmblemTexture() {
  return toTexture(drawCrest(512, 7))
}

// Vibrant Holi festival tapestry banner (magenta, saffron, turquoise & gold)
export function createBannerTexture() {
  const width = 256
  const height = 512
  const rng = createRng(11)
  const { canvas, ctx } = createCanvas(width, height)

  const cloth = ctx.createLinearGradient(0, 0, 0, height)
  cloth.addColorStop(0, '#d9268a')
  cloth.addColorStop(0.5, '#f58220')
  cloth.addColorStop(1, '#14b8a6')
  ctx.fillStyle = cloth
  ctx.fillRect(0, 0, width, height)

  // Silk weave & folds
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = rng() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,225,160,0.07)'
    ctx.fillRect(rng() * width, rng() * height, 1 + rng() * 3, 1)
  }
  for (let x = 0; x < width; x += 32) {
    const fold = ctx.createLinearGradient(x, 0, x + 32, 0)
    fold.addColorStop(0, 'rgba(0,0,0,0.14)')
    fold.addColorStop(0.5, 'rgba(255,235,190,0.06)')
    fold.addColorStop(1, 'rgba(0,0,0,0.14)')
    ctx.fillStyle = fold
    ctx.fillRect(x, 0, 32, height)
  }

  // Gold borders
  ctx.fillStyle = '#d4a84f'
  ctx.fillRect(0, 0, width, 28)
  ctx.fillRect(10, 0, 6, height)
  ctx.fillRect(width - 16, 0, 6, height)

  ctx.globalAlpha = 0.9
  ctx.drawImage(drawCrest(512, 3), 28, 108, 200, 200)
  ctx.globalAlpha = 1

  // Pointed ceremonial hem
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.moveTo(0, height)
  ctx.lineTo(0, height - 48)
  ctx.lineTo(width / 2, height - 8)
  ctx.lineTo(width, height - 48)
  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'
  return toTexture(canvas)
}

// Brass jali / lattice screen
export function createGrateTexture() {
  const size = 128
  const { canvas, ctx } = createCanvas(size, size)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 7
  for (let i = -size; i <= size * 2; i += size / 4) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + size, size)
    ctx.moveTo(i, size)
    ctx.lineTo(i + size, 0)
    ctx.stroke()
  }
  const texture = toTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// Soft round lamp glow
export function createGlowTexture() {
  const size = 128
  const { canvas, ctx } = createCanvas(size, size)
  const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  glow.addColorStop(0, 'rgba(255,255,255,1)')
  glow.addColorStop(0.3, 'rgba(255,255,255,0.6)')
  glow.addColorStop(0.65, 'rgba(255,255,255,0.18)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)
  return toTexture(canvas)
}

// Warm illuminated ceremonial lantern/inscription frieze (additive)
export function createNeonTexture(text: string, _color: string, vertical: boolean) {
  const cell = 128
  const letters = vertical ? [...text] : [text]
  const width = vertical ? cell : Math.min(2048, Math.ceil(text.length * 0.7 * cell) + cell)
  const height = vertical ? cell * letters.length : cell * 1.25
  const { canvas, ctx } = createCanvas(width, height)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)

  // Warm golden filigree border & soft lantern glow instead of modern neon lettering
  const glow = '#ffaa3b'
  ctx.strokeStyle = glow
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, width - 20, height - 20)

  ctx.font = `700 ${cell * 0.45}px Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [lineWidth, style, blur] of [
    [6, glow, 20],
    [2, '#fff0cc', 0],
  ] as const) {
    ctx.shadowBlur = blur
    ctx.shadowColor = glow
    ctx.strokeStyle = style
    ctx.lineWidth = lineWidth
    if (vertical) {
      letters.forEach((_, i) => {
        ctx.beginPath()
        ctx.arc(width / 2, cell * (i + 0.5), cell * 0.22, 0, Math.PI * 2)
        ctx.stroke()
      })
    } else {
      ctx.beginPath()
      ctx.arc(width / 2, height / 2, height * 0.28, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  return toTexture(canvas)
}

const PANELS = [
  { sky: ['#2d1654', '#d9268a'], headline: 'RANG FESTIVAL', tagline: 'OWN THE COLOURS', accent: '#f5b82e', ink: '#faf6ee' },
  { sky: ['#f58220', '#d9268a'], headline: 'SURYA MANDAPA', tagline: 'RULE THE ARENA', accent: '#faf6ee', ink: '#faf6ee' },
  { sky: ['#14b8a6', '#1a0d2e'], headline: 'SANGAM GHAT', tagline: 'FESTIVAL OF COLOURS', accent: '#f5b82e', ink: '#faf6ee' },
]

// Illuminated royal tapestry / carved stone panel
export function createBillboardTexture(variant: number) {
  const panel = PANELS[variant % PANELS.length]
  const width = 1024
  const height = 512
  const { canvas, ctx } = createCanvas(width, height)
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, panel.sky[0])
  sky.addColorStop(1, panel.sky[1])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Ornamental gold frame
  ctx.strokeStyle = panel.accent
  ctx.lineWidth = 10
  ctx.strokeRect(24, 24, width - 48, height - 48)
  ctx.lineWidth = 3
  ctx.strokeRect(40, 40, width - 80, height - 80)

  // Subtle mandala watermark on the right
  ctx.save()
  ctx.globalAlpha = 0.22
  ctx.drawImage(drawCrest(512, 9 + variant), width - 380, 56, 320, 320)
  ctx.restore()

  ctx.fillStyle = panel.ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '700 84px Georgia, serif'
  ctx.fillText(panel.headline, 72, 235)
  ctx.fillStyle = panel.accent
  ctx.font = '700 32px Georgia, serif'
  ctx.fillText(panel.tagline, 76, 300)

  return toTexture(canvas)
}
