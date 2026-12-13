import {
  Scene,
  WebGLRenderer,
  PerspectiveCamera,
  PlaneGeometry,
  ExtrudeGeometry,
  Shape,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector3,
  TextureLoader,
  CanvasTexture,
  DataTexture,
  RedFormat,
  RepeatWrapping,
  LinearFilter,
} from 'three'
import { lettering, noiseField, wall } from './art.js'
import { smooth, clamp, projectAt } from './timeline.js'
import fragmentShader from './glass.glsl?raw'

const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vEye;
  varying vec3 vPosition;
  void main() {
    vPosition = position;
    vNormal = normalMatrix * normal;
    vec4 mv = modelViewMatrix * vec4(position,1.);
    vEye = -mv.xyz;
    #ifdef GLASS
      gl_Position = projectionMatrix * mv;
    #else
      gl_Position = vec4(position.xy,1.,1.);
    #endif
  }`

function createX() {
  const shape = new Shape()
  const side = 0.31
  const tip = 0.68
  const contour = [
    [-1, 1],
    [-side, 1],
    [0, tip],
    [side, 1],
    [1, 1],
    [1, side],
    [tip, 0],
    [1, -side],
    [1, -1],
    [side, -1],
    [0, -tip],
    [-side, -1],
    [-1, -1],
    [-1, -side],
    [-tip, 0],
    [-1, side],
  ]
  shape.moveTo(...contour[0])
  for (const point of contour.slice(1)) shape.lineTo(...point)
  shape.closePath()
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelSize: 0.016,
    bevelThickness: 0.016,
    bevelSegments: 3,
    curveSegments: 1,
  })
  geometry.center()
  return geometry
}

const lights = [
  [0.07, 0.09, 0.6],
  [0.72, 0.26, 0.09],
  [0.18, 0.45, 0.73],
  [0.87, 0.27, 0.72],
  [0.01, 0.16, 1],
  [0.13, 0.31, 0.76],
  [0.04, 0.1, 0.36],
]
const screenPaths = [
  '/work/work0.webp',
  '/work/work1.webp',
  '/work/otaku.webp',
  '/work/work3.webp',
  '/work/work4.webp',
  '/work/work5.webp',
  '/work/work0.webp',
]

export function startScene(canvas, invalidate) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
  })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(50, 1, 0.1, 30)
  camera.position.z = 1 / Math.tan((Math.PI * 25) / 180)
  const noise = new DataTexture(noiseField(), 256, 256, RedFormat)
  noise.wrapS = noise.wrapT = RepeatWrapping
  noise.magFilter = noise.minFilter = LinearFilter
  noise.needsUpdate = true
  const room = new CanvasTexture(wall())
  room.wrapS = room.wrapT = RepeatWrapping
  const panels = new Map()
  const loader = new TextureLoader()
  const uniforms = {
    signMap: { value: new CanvasTexture(lettering()) },
    wallMap: { value: room },
    noiseMap: { value: noise },
    resolution: { value: new Vector2() },
    pointer: { value: new Vector2() },
    progress: { value: 0 },
    seconds: { value: 0 },
    phone: { value: 0 },
    opening: { value: 0 },
    magnification: { value: 1 },
    landing: { value: 1 },
    portfolio: { value: 0 },
    accent: { value: new Vector3() },
    screenMap: { value: room },
  }
  const shared = { uniforms, vertexShader, fragmentShader }
  const backdrop = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({ ...shared, depthWrite: false, depthTest: false })
  )
  backdrop.frustumCulled = false
  backdrop.renderOrder = -10
  const glass = new Mesh(createX(), new ShaderMaterial({ ...shared, defines: { GLASS: 1 } }))
  scene.add(backdrop, glass)

  let mobile,
    aspect,
    slowFrames = 0,
    density = 1,
    w = 0,
    h = 0
  function setResolution() {
    renderer.setPixelRatio(density)
    renderer.setSize(w, h, false)
    renderer.getDrawingBufferSize(uniforms.resolution.value)
  }
  function resize(width, height) {
    if (w === width && h === height) return
    w = width
    h = height
    mobile = width <= 760 && width / height < 1.2
    aspect = width / height
    const budget = mobile ? 720000 : 1450000
    density = Math.min(devicePixelRatio, 1.55, Math.sqrt(budget / (width * height)))
    setResolution()
    uniforms.phone.value = mobile ? 1 : 0
    camera.aspect = aspect
    camera.updateProjectionMatrix()
  }
  canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('painted'))
  canvas.addEventListener('webglcontextrestored', () => {
    setResolution()
    invalidate()
  })
  function panelLight(p) {
    const f = Math.min(6, Math.max(0, projectAt(p)))
    const current = Math.round(f)
    const index = Math.floor(f)
    const fade = smooth(0.16, 0.84, f - index)
    const start = lights[index]
    const end = lights[Math.min(index + 1, 6)]
    uniforms.accent.value.set(...start.map((v, i) => v + (end[i] - v) * fade))
    const path = screenPaths[current]
    if (!panels.has(path)) {
      panels.set(path, loader.load(path, invalidate))
    }
    uniforms.screenMap.value = panels.get(path)
  }
  function render(p, x, y, clock, age, still, delta) {
    if (p > 25.36 || (p > 11.1 && p < 18.75) || context.isContextLost()) return
    // A machine rendering in software needs a smaller framebuffer.
    if (!still && delta > 59 && delta < 850 && density > 0.58) {
      if (++slowFrames > 12) {
        density = Math.max(0.56, density * 0.8)
        setResolution()
        slowFrames = 0
      }
    } else if (delta < 32) slowFrames = Math.max(0, slowFrames - 1)
    const intro = 1 - smooth(0.015, 0.145, p)
    const open = (still ? 0 : 1 - smooth(0.18, 3.45, age)) * intro
    const pull = 1 + open * (mobile ? 0.62 : 1.04)
    const gallery = smooth(2.95, 3.72, p) * (1 - smooth(9.07, 9.88, p))
    if (gallery > 0) panelLight(p)
    const stillness = still ? 0 : 1
    const viewTilt = (1 - smooth(9.35, 10.55, p)) * smooth(0.015, 0.55, p)
    const turn =
      1.24 * smooth(0.07, 1.39, p) +
      1.21 * smooth(1.42, 3.21, p) +
      0.61 * smooth(3.09, 4.7, p) +
      2.03 * smooth(4, 8.1, p) +
      1.19 * smooth(8.05, 10.46, p)
    const pitch =
      0.055 * Math.sin(p * 1.4) +
      0.17 * smooth(0.6, 1.85, p) * (1 - smooth(2.62, 3.86, p)) +
      viewTilt * (y * 0.66 + 0.075 * Math.cos(clock * 0.32))
    const yaw = -turn + viewTilt * (x * 0.98 + 0.095 * Math.sin(clock * 0.32)) + 0.051 * x
    const roll =
      viewTilt *
        (0.06 * Math.sin(p * 1.9) +
          x * 0.51 -
          0.31 * smooth(0.36, 1.36, p) * (1 - smooth(2.6, 3.73, p))) +
      0.025 * y
    const breath = 0.009 * stillness * Math.sin(clock * 0.84)
    const ending = smooth(9.46, 10.55, p)
    const width = mobile ? Math.min(0.43, aspect * 0.9) : Math.min(0.665, aspect * 0.7)
    const size =
      width *
      pull *
      (1 + breath) *
      (1 - 0.1 * smooth(0.04, 0.51, p) - 0.09 * gallery + ending * (mobile ? 0.45 : -0.024))
    glass.scale.set(size, size * (0.875 + 0.08 * viewTilt), size * 0.97)
    glass.position.set(
      0.055 * x + 0.06 * Math.sin(p * 1.6) * viewTilt,
      -0.032 + 0.06 * y + 0.009 * Math.sin(clock * 0.64) * stillness,
      0
    )
    glass.rotation.set(pitch, yaw, roll, 'YXZ')
    glass.visible = p < 11.2
    uniforms.progress.value = p
    uniforms.seconds.value = clock
    uniforms.opening.value = open
    uniforms.magnification.value = pull * (1 + 0.006 * Math.sin(clock * 0.6) * stillness)
    uniforms.landing.value = intro
    uniforms.portfolio.value = gallery
    uniforms.pointer.value.set(x, y)
    renderer.render(scene, camera)
    if (!canvas.classList.contains('painted')) canvas.classList.add('painted')
  }
  return { resize, render }
}
