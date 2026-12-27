import * as THREE from 'three'
import { NOISE_GLSL } from './materials/noise.ts'

// Celestial Festival twilight over the Sacred Realms: golden late-afternoon sun
// sinking behind distant ridges and temple silhouettes, deep midnight-indigo overhead,
// and warm amber-saffron haze.

const SUN_DIRECTION = new THREE.Vector3(-0.42, 0.44, -0.87).normalize()
const HAZE = new THREE.Color().setRGB(0.28, 0.14, 0.07)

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
    float sunward = pow(max(dot(heading, normalize(uSun.xz)), 0.0), 2.0);

    // Golden-saffron horizon, royal rose-amber mid-sky, deep midnight-indigo zenith
    vec3 horizon = mix(vec3(0.32, 0.14, 0.08), vec3(1.18, 0.54, 0.16), sunward);
    vec3 color = mix(horizon, vec3(0.08, 0.055, 0.13), smoothstep(0.0, 0.18, up));
    color = mix(color, vec3(0.012, 0.02, 0.065), smoothstep(0.22, 0.88, up));
    color += vec3(1.3, 0.65, 0.22) * (pow(sun, 8.0) * 0.45 + pow(sun, 80.0) * 1.4);
    color += vec3(1.2, 0.78, 0.35) * uSunDisc * smoothstep(0.99935, 0.9997, sun);

    if (d.y > 0.0) {
      vec2 p = d.xz / (d.y + 0.12) * 1.35 + vec2(3.7, 1.3);
      float density = clouds(p);
      float cover = smoothstep(-0.18, 0.22, density);
      float edge = clamp((density - clouds(p + normalize(uSun.xz) * 0.08)) * 6.0, 0.0, 1.0);
      float glow = 0.08 + 0.35 * sunward + 2.4 * pow(sun, 6.0);
      vec3 cloud = vec3(0.03, 0.026, 0.05) + vec3(1.25, 0.58, 0.2) * glow * (0.08 + edge * edge) * (1.0 - 0.7 * up);
      color = mix(color, cloud, cover * smoothstep(0.0, 0.08, d.y) * 0.88);
    }

    // Distant mountain range with subtle stepped temple-shikhara silhouettes
    float ridge = 0.032 + 0.028 * noise(heading * 2.5, vec2(4096.0)) + 0.012 * noise(heading * 9.0 + 3.0, vec2(4096.0));
    float spire = step(0.92, noise(heading * 14.0 + 7.0, vec2(4096.0))) * 0.028;
    ridge += spire;
    float land = 1.0 - smoothstep(ridge - 0.002, ridge + 0.002, d.y);
    color = mix(color, mix(vec3(0.035, 0.028, 0.045), uHaze, 0.5 + 0.5 * smoothstep(-0.1, ridge, d.y)), land);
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
  scene.environmentIntensity = 1.5
  // Cool twilight indigo from above, warm sandstone bounce from below
  scene.add(new THREE.HemisphereLight('#768fd1', '#7d522d', 2.4))

  const sun = new THREE.DirectionalLight('#ffc278', 6.2)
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
  skyDome ??= createSky(18)
  scene.add(skyDome)
  scene.fog = new THREE.FogExp2(HAZE, 0.003)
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
