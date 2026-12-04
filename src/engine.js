import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const NO_RAYCAST = () => {}

// Respeita quem pediu ao sistema operacional para reduzir animações.
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function createEngine(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0d14)
  scene.fog = new THREE.Fog(0x0a0d14, 4.5, 9)

  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 40)
  camera.position.set(0.55, 1.5, 2.05)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  container.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 1.12, 0)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 0.22
  controls.maxDistance = 4.5
  controls.maxPolarAngle = 1.72
  controls.autoRotate = !prefersReducedMotion()
  controls.autoRotateSpeed = 0.6

  scene.add(new THREE.HemisphereLight(0x93b4e0, 0x3a3442, 0.85))
  const up = new THREE.DirectionalLight(0xb8a890, 0.3)
  up.position.set(0.5, -1, 1.5)
  scene.add(up)
  const key = new THREE.DirectionalLight(0xffffff, 1.15)
  key.position.set(1.5, 2.6, 2)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0x8fa8ff, 0.35)
  fill.position.set(-2, 1.2, -1.2)
  scene.add(fill)
  const rim = new THREE.DirectionalLight(0x6fe8d0, 0.4)
  rim.position.set(0, 1.8, -2.5)
  scene.add(rim)

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(2.8, 64).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x0e1320, roughness: 1, metalness: 0 }),
  )
  ground.raycast = NO_RAYCAST
  scene.add(ground)

  const grid = new THREE.PolarGridHelper(2.8, 16, 8, 64, 0x1d2c45, 0x16213a)
  grid.position.y = 0.001
  grid.material.transparent = true
  grid.material.opacity = 0.5
  grid.raycast = NO_RAYCAST
  scene.add(grid)

  buildShell(scene)

  // ---------- registro das partes ----------
  const entries = new Map()
  const systemGroups = new Map()

  function registerSystems(systems) {
    for (const sys of systems) {
      const g = new THREE.Group()
      g.name = sys.id
      for (const part of sys.parts) {
        const object = part.build()
        const key2 = sys.id + '/' + part.id
        const meshes = []
        object.traverse(o => {
          if (o.isMesh) {
            o.userData.partKey = key2
            o.userData.base = {
              emissive: o.material.emissive ? o.material.emissive.getHex() : 0,
              emissiveIntensity: o.material.emissiveIntensity ?? 1,
              opacity: o.material.opacity,
              transparent: o.material.transparent,
              depthWrite: o.material.depthWrite,
            }
            meshes.push(o)
          }
        })
        entries.set(key2, { key: key2, system: sys, part, object, meshes })
        g.add(object)
      }
      if (sys.hiddenByDefault) g.visible = false
      systemGroups.set(sys.id, g)
      scene.add(g)
    }
  }

  // ---------- destacar / esmaecer ----------
  function setEmissive(entry, hex, intensity) {
    for (const m of entry.meshes) {
      if (!m.material.emissive) continue
      m.material.emissive.setHex(hex)
      m.material.emissiveIntensity = intensity
    }
  }
  function resetEmissive(entry) {
    for (const m of entry.meshes) {
      if (!m.material.emissive) continue
      m.material.emissive.setHex(m.userData.base.emissive)
      m.material.emissiveIntensity = m.userData.base.emissiveIntensity
    }
  }
  function setDimmed(entry, dim) {
    for (const m of entry.meshes) {
      const b = m.userData.base
      if (dim) {
        m.material.transparent = true
        m.material.opacity = 0.1
        m.material.depthWrite = false
      } else {
        m.material.transparent = b.transparent
        m.material.opacity = b.opacity
        m.material.depthWrite = b.depthWrite
      }
    }
  }

  let hovered = null
  let selected = null

  const accentFor = entry => new THREE.Color(entry.system.color).getHex()

  function hover(entry) {
    if (hovered === entry) return
    if (hovered && hovered !== selected) resetEmissive(hovered)
    hovered = entry
    if (hovered && hovered !== selected) setEmissive(hovered, accentFor(hovered), 0.35)
    renderer.domElement.style.cursor = hovered ? 'pointer' : ''
  }

  function select(key2, { focus = true, dimOthers = true } = {}) {
    const entry = key2 ? entries.get(key2) : null
    if (selected) resetEmissive(selected)
    for (const e of entries.values()) setDimmed(e, false)
    selected = entry
    if (entry) {
      setEmissive(entry, accentFor(entry), 0.5)
      if (dimOthers) for (const e of entries.values()) if (e !== entry) setDimmed(e, true)
      if (focus) focusOn(entry)
    }
  }

  // ---------- visibilidade ----------
  const setSystemVisible = (id, v) => { const g = systemGroups.get(id); if (g) g.visible = v }
  const isSystemVisible = id => systemGroups.get(id)?.visible ?? false
  const soloSystem = id => { for (const [sid, g] of systemGroups) g.visible = sid === id }
  // "Mostrar todos" respeita os sistemas que começam ocultos (ex.: músculos cobrem os órgãos).
  const showAllSystems = ({ includeHidden = false } = {}) => {
    for (const [sid, g] of systemGroups) {
      const sys = [...entries.values()].find(e => e.system.id === sid)?.system
      g.visible = includeHidden || !sys?.hiddenByDefault
    }
  }
  const getVisibility = () => {
    const o = {}
    for (const [sid, g] of systemGroups) o[sid] = g.visible
    return o
  }
  const setVisibility = map => {
    for (const [sid, g] of systemGroups) if (sid in map) g.visible = map[sid]
  }

  // ---------- seleção por clique (raycast) ----------
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()

  function chainVisible(o) {
    while (o) {
      if (!o.visible) return false
      o = o.parent
    }
    return true
  }

  function entryAt(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(scene.children, true)
    for (const h of hits) {
      const key2 = h.object.userData.partKey
      if (!key2) continue
      if (!chainVisible(h.object)) continue
      return entries.get(key2)
    }
    return null
  }

  // ---------- foco da câmera ----------
  let tween = null

  function flyTo(center, dist) {
    controls.autoRotate = false
    const dir = camera.position.clone().sub(controls.target)
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1)
    else dir.normalize()
    tween = {
      t0: performance.now(),
      dur: prefersReducedMotion() ? 1 : 750,
      fromT: controls.target.clone(),
      toT: center.clone(),
      fromP: camera.position.clone(),
      toP: center.clone().addScaledVector(dir, dist),
    }
  }

  function focusOn(entry) {
    const box = new THREE.Box3().setFromObject(entry.object)
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    flyTo(sphere.center, THREE.MathUtils.clamp(sphere.radius * 3.0, 0.3, 1.8))
  }

  function focusSystem(id) {
    const g = systemGroups.get(id)
    if (!g) return
    const box = new THREE.Box3().setFromObject(g)
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    flyTo(sphere.center, THREE.MathUtils.clamp(sphere.radius * 2.4, 0.5, 2.4))
  }

  const resetView = () => flyTo(new THREE.Vector3(0, 1.12, 0), 2.2)

  // ---------- brilho de resposta do quiz ----------
  function flash(key2, hex, ms = 1000) {
    const entry = entries.get(key2)
    if (!entry) return
    setEmissive(entry, hex, 0.9)
    setTimeout(() => { if (entry !== selected) resetEmissive(entry) }, ms)
  }

  // ---------- entrada (mouse e toque) ----------
  let downAt = null
  renderer.domElement.addEventListener('pointerdown', e => {
    controls.autoRotate = false
    tween = null
    downAt = { x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType === 'touch' }
  })
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt) return
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y)
    const dt = performance.now() - downAt.t
    const touch = downAt.touch
    // No toque o dedo treme mais e o toque dura mais: tolerância maior.
    downAt = null
    if (moved > (touch ? 12 : 6) || dt > (touch ? 600 : 400)) return
    api.onPartClick?.(entryAt(e.clientX, e.clientY))
  })
  renderer.domElement.addEventListener('pointerleave', () => {
    hover(null)
    api.onPartHover?.(null)
  })
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return // sem "passar o mouse" no celular
    const entry = entryAt(e.clientX, e.clientY)
    hover(entry)
    api.onPartHover?.(entry, e)
  })

  // ---------- laço de animação ----------
  function animate() {
    requestAnimationFrame(animate)
    const t = performance.now()
    if (tween) {
      let k = (t - tween.t0) / tween.dur
      if (k >= 1) k = 1
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      controls.target.lerpVectors(tween.fromT, tween.toT, e)
      camera.position.lerpVectors(tween.fromP, tween.toP, e)
      if (k === 1) tween = null
    }
    if (selected) {
      const pulse = 0.5 + 0.25 * Math.sin(t * 0.005)
      setEmissive(selected, accentFor(selected), pulse)
    }
    controls.update()
    renderer.render(scene, camera)
  }
  animate()

  function onResize() {
    const w = container.clientWidth
    const h = container.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  new ResizeObserver(onResize).observe(container)
  onResize()

  const api = {
    scene, camera, controls,
    registerSystems, entries,
    select, focusOn, focusSystem, resetView, flash,
    setSystemVisible, isSystemVisible, soloSystem, showAllSystems, getVisibility, setVisibility,
    getEntry: key2 => entries.get(key2),
    setAutoRotate: on => { controls.autoRotate = on && !prefersReducedMotion() },
    onPartClick: null,
    onPartHover: null,
  }
  return api
}

// Corpo de "vidro" translúcido onde os órgãos ficam.
function buildShell(scene) {
  const front = new THREE.MeshStandardMaterial({
    color: 0x9cc3e8, transparent: true, opacity: 0.07,
    roughness: 0.3, metalness: 0.1, depthWrite: false,
  })
  const back = new THREE.MeshStandardMaterial({
    color: 0x5d86b8, transparent: true, opacity: 0.14,
    roughness: 0.5, metalness: 0.1, depthWrite: false, side: THREE.BackSide,
  })
  const g = new THREE.Group()

  const add = (geo, px, py, pz, quat = null) => {
    for (const [mat, order] of [[back, 8], [front, 9]]) {
      const m = new THREE.Mesh(geo, mat)
      m.position.set(px, py, pz)
      if (quat) m.quaternion.copy(quat)
      m.renderOrder = order
      m.raycast = NO_RAYCAST
      g.add(m)
    }
  }

  const cap = (a, b, r) => {
    const A = new THREE.Vector3(...a)
    const B = new THREE.Vector3(...b)
    const d = B.clone().sub(A)
    const len = d.length()
    const geo = new THREE.CapsuleGeometry(r, len, 6, 16)
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
    const mid = A.clone().add(B).multiplyScalar(0.5)
    add(geo, mid.x, mid.y, mid.z, quat)
  }

  // cabeça + pescoço
  add(new THREE.SphereGeometry(0.115, 28, 20).scale(1, 1.15, 1.05), 0, 1.6, 0)
  cap([0, 1.43, 0], [0, 1.53, 0], 0.055)
  // tronco
  add(new THREE.SphereGeometry(1, 28, 20).scale(0.185, 0.205, 0.125), 0, 1.26, 0)
  add(new THREE.SphereGeometry(1, 24, 18).scale(0.155, 0.15, 0.11), 0, 1.05, 0)
  add(new THREE.SphereGeometry(1, 24, 18).scale(0.17, 0.125, 0.115), 0, 0.93, 0)
  // ombros + braços
  for (const s of [1, -1]) {
    add(new THREE.SphereGeometry(0.06, 18, 14), s * 0.19, 1.42, 0)
    cap([s * 0.19, 1.42, 0], [s * 0.235, 1.13, 0.01], 0.047)
    cap([s * 0.235, 1.13, 0.01], [s * 0.255, 0.87, 0.03], 0.037)
    add(new THREE.SphereGeometry(0.045, 16, 12).scale(1, 1.25, 1), s * 0.26, 0.8, 0.045)
    // pernas + pés
    cap([s * 0.09, 0.9, 0], [s * 0.1, 0.5, 0.02], 0.07)
    cap([s * 0.1, 0.5, 0.02], [s * 0.105, 0.07, 0], 0.05)
    cap([s * 0.105, 0.045, 0], [s * 0.105, 0.045, 0.13], 0.04)
  }

  scene.add(g)
}
