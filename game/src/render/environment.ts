import * as THREE from 'three'
import { NOISE_GLSL } from './materials/noise.ts'

// Bright daytime Holi festival sky: clear azure zenith, warm golden sun,
// soft white clouds, and light atmospheric distance haze.

const SUN_DIRECTION = new THREE.Vector3(-0.45, 0.72, -0.53).normalize() // ~46° elevation: crisp daytime shadows
const HAZE = new THREE.Color().setRGB(0.68, 0.8, 0.92) // light daytime sky haze

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position.z = gl_Position.w;
  }
`

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uHaze;
  uniform float uSunDisc;
  varying vec3 vDirection;

  ${NOISE_GLSL}

  float clouds(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += amp * noise(p, vec2(4096.0));
      p = p * 2.03 + 11.7;
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 d = normalize(vDirection);
    float sun = max(dot(d, uSun), 0.0);
    float up = clamp(d.y, 0.0, 1.0);
    vec2 heading = normalize(d.xz + 1e-5);

    // Clear blue daytime sky: warm sunlit horizon -> bright sky blue -> deep azure zenith
    vec3 horizon = vec3(0.76, 0.86, 0.96);
    vec3 midSky = vec3(0.32, 0.62, 0.94);
    vec3 zenith = vec3(0.11, 0.36, 0.78);
    vec3 color = mix(horizon, midSky, smoothstep(0.0, 0.25, up));
    color = mix(color, zenith, smoothstep(0.25, 0.9, up));

    // Warm sun halo and disc
    color += vec3(1.0, 0.88, 0.65) * (pow(sun, 10.0) * 0.28 + pow(sun, 90.0) * 0.8);
    color += vec3(1.4, 1.25, 0.95) * uSunDisc * smoothstep(0.99935, 0.9997, sun);

    if (d.y > 0.0) {
      vec2 p = d.xz / (d.y + 0.14) * 1.2 + vec2(3.7, 1.3);
      float density = clouds(p);
      float cover = smoothstep(0.02, 0.32, density);
      vec3 cloud = mix(vec3(0.88, 0.92, 0.97), vec3(1.08, 1.04, 0.96), pow(sun, 3.0));
      color = mix(color, cloud, cover * smoothstep(0.0, 0.1, d.y) * 0.72);
    }

    // Distant sandstone hills and temple-shikhara silhouettes
    float ridge = 0.026 + 0.022 * noise(heading * 2.5, vec2(4096.0)) + 0.008 * noise(heading * 9.0 + 3.0, vec2(4096.0));
    float spire = step(0.92, noise(heading * 14.0 + 7.0, vec2(4096.0))) * 0.022;
    ridge += spire;
    float land = 1.0 - smoothstep(ridge - 0.002, ridge + 0.002, d.y);
    color = mix(color, mix(vec3(0.45, 0.42, 0.48), uHaze, 0.65 + 0.35 * smoothstep(-0.1, ridge, d.y)), land);
    gl_FragColor = vec4(color, 1.0);
  }
`

function createSky(sunDisc: number) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1000, 48, 24),
    new THREE.ShaderMaterial({
      uniforms: { uSun: { value: SUN_DIRECTION }, uHaze: { value: HAZE }, uSunDisc: { value: sunDisc } },
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  )
}

let skyEnvironment: THREE.Texture | undefined

function getSkyEnvironment(renderer: THREE.WebGLRenderer) {
  if (!skyEnvironment) {
    const sky = createSky(0)
    const pmrem = new THREE.PMREMGenerator(renderer)
    skyEnvironment = pmrem.fromScene(new THREE.Scene().add(sky), 0, 1, 2000).texture
    pmrem.dispose()
    sky.geometry.dispose()
    sky.material.dispose()
  }
  return skyEnvironment
}

export function addSunsetLighting(scene: THREE.Scene, renderer: THREE.WebGLRenderer, shadowExtent: number) {
  scene.environment = getSkyEnvironment(renderer)
  scene.environmentIntensity = 0.95
  // Bright daytime sky fill + warm sandstone bounce
  scene.add(new THREE.HemisphereLight('#a8d4ff', '#c9a679', 1.75))

  const sun = new THREE.DirectionalLight('#fff2d6', 3.4)
  sun.position.copy(SUN_DIRECTION).multiplyScalar(shadowExtent * 2.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.radius = 2
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.03
  const camera = sun.shadow.camera
  camera.left = camera.bottom = -shadowExtent
  camera.right = camera.top = shadowExtent
  camera.near = 1
  camera.far = shadowExtent * 5
  scene.add(sun, sun.target)
  return sun
}

let skyDome: THREE.Mesh | undefined

export function addSunsetSky(scene: THREE.Scene) {
  skyDome ??= createSky(14)
  scene.add(skyDome)
  scene.fog = new THREE.FogExp2(HAZE, 0.0017)
}

const shadowRight = new THREE.Vector3()
const shadowUp = new THREE.Vector3()

export function followShadow(sun: THREE.DirectionalLight, focus: THREE.Vector3) {
  const { camera, mapSize } = sun.shadow
  const texel = (camera.right - camera.left) / mapSize.x
  shadowRight.crossVectors(sun.up, SUN_DIRECTION).normalize()
  shadowUp.crossVectors(SUN_DIRECTION, shadowRight)
  const across = Math.round(focus.dot(shadowRight) / texel) * texel
  const rise = Math.round(focus.dot(shadowUp) / texel) * texel
  sun.target.position.copy(shadowRight).multiplyScalar(across).addScaledVector(shadowUp, rise).addScaledVector(SUN_DIRECTION, focus.dot(SUN_DIRECTION))
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, camera.right * 2.5)
}
