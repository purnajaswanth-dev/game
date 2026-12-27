import * as THREE from 'three'
import { getRenderer } from '../renderer.ts'
import { bakeSurface, type BakedSurface } from './bake.ts'
import { createBannerTexture, createBillboardTexture, createEmblemTexture, createGlowTexture, createGrateTexture, createNeonTexture } from './canvasTextures.ts'
import { addRooms, FACADES, type FacadeStyle } from './facade.ts'
import { addGroundGrime } from './groundGrime.ts'
import { asphalt, bark, concrete, corrugated, grass, mud, pavement, plating, roadPaint, rubber, steel, type SurfaceRecipe } from './recipes.ts'

// Every material in the game comes from here. Each is built once (textures
// baked on first use) and shared by all assets for the rest of the session,
// so never dispose them from scene code.

// Headless (the game server builds the arenas for their colliders, not their
// looks): no GPU, so recipes aren't baked and their materials come without
// texture maps. Told apart by there being no `window`: the server's DOM shim
// (server/headless.ts) defines `document` only.
const headless = typeof window === 'undefined'

const cache = new Map<string, THREE.Material>()

function memo<T extends THREE.Material>(key: string, create: () => T): T {
  let material = cache.get(key) as T | undefined
  if (!material) {
    material = create()
    material.name = key
    cache.set(key, material)
  }
  return material
}

const baked = new Map<string, BakedSurface>()

// A material on a recipe's textures, which are baked once and shared.
function standard(recipe: SurfaceRecipe, parameters: THREE.MeshStandardMaterialParameters) {
  if (headless) return new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...parameters })
  let textures = baked.get(recipe.key)
  if (!textures) {
    textures = bakeSurface(getRenderer(), recipe)
    baked.set(recipe.key, textures)
  }
  return new THREE.MeshStandardMaterial({
    map: textures.map,
    normalMap: textures.normalMap,
    aoMap: textures.ormMap,
    roughnessMap: textures.ormMap,
    metalnessMap: textures.ormMap,
    roughness: 1,
    metalness: 1,
    ...parameters,
  })
}

// Extra `parameters` (e.g. vertexColors) make separate materials sharing the
// recipe's textures. `grime` off for surfaces that are the ground themselves
// (sidewalks, road paint): the mud band would cover them whole.
function surface(recipe: SurfaceRecipe, parameters: THREE.MeshStandardMaterialParameters = {}, grime = true) {
  return memo(recipe.key + JSON.stringify(parameters) + (grime ? '' : ':clean'), () => {
    const material = standard(recipe, parameters)
    if (grime) material.onBeforeCompile = addGroundGrime
    return material
  })
}

// Facade walls: their geometry carries bay/storey uvs, and the rooms behind
// the glass light up (facade.ts).
function facade(style: FacadeStyle) {
  return memo(`facade:${style}`, () => {
    const { recipe, rooms } = FACADES[style]
    const material = withOwnUVs(standard(recipe, {}))
    material.onBeforeCompile = (shader) => {
      addGroundGrime(shader)
      addRooms(shader, rooms)
    }
    return material
  })
}

let glowTexture: THREE.Texture | undefined

// Additive glow sprites and signs: HDR colour (above 1 blooms), no depth writes.
function additive(key: string, map: () => THREE.Texture, color: string, intensity: number) {
  return memo(key, () =>
    withOwnUVs(
      new THREE.MeshBasicMaterial({
        map: map(),
        color: new THREE.Color(color).multiplyScalar(intensity),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        fog: false, // fogging an additive glow brightens it toward the haze instead of fading it
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    ),
  )
}

// Materials whose geometry carries its own 0..1 uvs (decals, banners) opt out
// of the metre-based box projection applied when meshes are merged.
function withOwnUVs<T extends THREE.Material>(material: T): T {
  material.userData.ownUVs = true
  return material
}

let emblemTexture: THREE.Texture | undefined
const emblem = () => (emblemTexture ??= createEmblemTexture())

export interface Livery {
  paint: string
  patch: string
}

export const LIVERIES = {
  hazard: { paint: '#f58220', patch: '#2d1654' }, // Saffron Orange & Royal Purple
  crimson: { paint: '#d9268a', patch: '#260e36' }, // Vibrant Magenta & Deep Plum
  cobalt: { paint: '#14b8a6', patch: '#1a103b' }, // Turquoise & Royal Indigo
} satisfies Record<string, Livery>

export const materials = {
  // vehicles — lacquered bronze, saffron, midnight enamel, hammered brass
  paint: (livery: Livery) => surface(plating({ ...livery, bare: '#c9a66b', rust: 0.12, wear: 0.22 })),
  hazard: (livery: Livery) => surface(steel({ bare: '#c9a66b', rust: 0.15, stripes: [livery.paint, livery.patch] })),
  steel: () => surface(steel({ bare: '#8f7349', rust: 0.15 })), // warm temple bronze
  rustySteel: () => surface(steel({ bare: '#694d2f', rust: 0.28 })), // aged dark bronze
  darkSteel: () => surface(steel({ bare: '#2e2620', rust: 0.08, size: 512 })), // wrought iron / dark bronze
  perforated: () => surface(steel({ bare: '#a68652', rust: 0.12, holes: 40, size: 512 })),
  olive: () => surface(plating({ paint: '#4a5436', patch: '#384028', bare: '#9e8455', rust: 0.12, wear: 0.25, rows: 12, rivets: false, size: 256 })),
  rubber: () => surface(rubber()),
  charred: () => surface(steel({ bare: '#1c1816', rust: 0.25, size: 512 })),
  glass: () => memo('glass', () => new THREE.MeshStandardMaterial({ color: '#0b121c', roughness: 0.05, metalness: 0.55 })),
  grate: () =>
    memo('grate', () => {
      const map = createGrateTexture()
      map.repeat.setScalar(1 / 0.24)
      return new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, color: '#9c7c48', metalness: 0.85, roughness: 0.45 })
    }),
  emblem: () =>
    memo('emblem', () =>
      withOwnUVs(new THREE.MeshStandardMaterial({ map: emblem(), alphaTest: 0.4, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 })),
    ),
  light: (color: string, intensity: number) =>
    memo(`light:${color}:${intensity}`, () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: intensity })),

  // arena — carved sandstone, red Agra stone, courtyard paving, sacred water
  concrete: () => surface(concrete({ tint: '#b58b60', cracks: 0.15 })),
  barrier: () => surface(concrete({ tint: '#9c744c', stripe: '#d4942a', cracks: 0.12 })),
  corrugated: (paint: string, rust = 0.2) => surface(corrugated({ paint, rust, size: 512 })),
  wreck: () => surface(plating({ paint: '#c9a87c', patch: '#9e7d56', bare: '#b08e62', rust: 0.2, wear: 0.35, rivets: false, size: 512 }), { vertexColors: true }),
  drum: () => surface(plating({ paint: '#d4a84f', patch: '#8f6a32', bare: '#c9a66b', rust: 0.15, wear: 0.25, rows: 3, rivets: false, size: 512 })),
  aluminium: () => surface(plating({ paint: '#d9c5a0', patch: '#b59e78', bare: '#e0cfa9', rust: 0.08, wear: 0.3, rows: 4, size: 512 })),
  mud: () => surface(mud()),
  banner: () =>
    memo('banner', () => withOwnUVs(new THREE.MeshStandardMaterial({ map: createBannerTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }))),
  // royal avenue & courtyards
  asphalt: () => surface(asphalt(), {}, false),
  pavement: () => surface(pavement(), {}, false),
  grass: () => surface(grass(), {}, false),
  roadPaint: (color: string) => surface(roadPaint(color), {}, false),
  roof: () => surface(concrete({ tint: '#9e7852', cracks: 0.12 })),
  bodywork: (paint: string) => surface(plating({ paint, patch: paint, bare: '#c9a66b', rust: 0.1, wear: 0.15, rows: 2, rivets: false, size: 512 })),
  bark: () => surface(bark()),
  // sacred ghat reservoir: bright turquoise-teal reflective daytime water
  water: () => memo('water', () => new THREE.MeshStandardMaterial({ color: '#147a87', roughness: 0.08, metalness: 0.4 })),
  facade,
  glow: (color: string, intensity: number) => additive(`glow:${color}:${intensity}`, () => (glowTexture ??= createGlowTexture()), color, intensity),
  neon: (text: string, color: string, vertical = false) =>
    additive(`neon:${text}:${color}:${vertical}`, () => createNeonTexture(text, color, vertical), '#ffd280', 1.8),
  billboard: (variant: number) =>
    memo(`billboard:${variant}`, () => {
      const map = createBillboardTexture(variant)
      return withOwnUVs(new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffcf87', emissiveIntensity: 0.45, roughness: 0.55 }))
    }),
  floorCrest: () =>
    memo('floorCrest', () =>
      withOwnUVs(
        new THREE.MeshStandardMaterial({ map: emblem(), color: '#d4a84f', alphaTest: 0.4, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -2 }),
      ),
    ),
}
