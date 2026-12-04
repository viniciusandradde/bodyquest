// Motor 3D do BodyQuest.
//
// Dois modos de corpo:
// - "realista": carrega o modelo anatômico do pacote open-anatomy-3d (BodyParts3D,
//   CC BY 4.0). Cada parte do jogo aponta para estruturas do modelo pelo campo `models`.
// - "leve": usa a geometria simplificada gerada por código (`build()` de cada parte).
//   Serve como reserva para computadores lentos ou quando o modelo não carrega.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh'
import catalog from 'open-anatomy-3d/catalog.json'

const CATALOG = new Map(catalog.map(s => [s.key, s]))

// Raycast acelerado: com ~1 milhão de triângulos, o clique precisa de uma BVH.
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree
THREE.Mesh.prototype.raycast = acceleratedRaycast

const NO_RAYCAST = () => {}

// Estruturas do modelo que ficam ocultas nesta versão (sistema genital).
export const HIDDEN_STRUCTURES = new Set([
  'reproductive', 'prostate', 'breast_l', 'breast_r', 'uterus',
  'ovary_l', 'ovary_r', 'fallopian_tubes', 'vagina',
])

// Sistema do catálogo (nó-pai no modelo) -> sistema do jogo, para estruturas de contexto.
const CONTEXT_SYSTEM = {
  skeleton: 'skeletal', muscles: 'muscular', vessels: 'cardiovascular',
  nerves: 'nervous', organs: null, skin: 'senses',
}

// Aparência por sistema do catálogo. Ideia adaptada do visualizador do
// open-anatomy-3d (MIT): ossos um pouco transparentes para ver os órgãos atrás.
const SYSTEM_LOOK = {
  skeleton: { opacity: 0.6, roughness: 0.7 },
  muscles: { opacity: 0.92, roughness: 0.6 },
  organs: { opacity: 1, roughness: 0.45 },
  vessels: { opacity: 1, roughness: 0.35 },
  nerves: { opacity: 1, roughness: 0.5 },
}

// Prioridade de clique: quem olha o peito quer o coração, não a costela.
const PICK_PRIORITY = { organs: 3, muscles: 2, vessels: 1, nerves: 1, skeleton: 0, skin: -1 }

// Pele translúcida de "ilustração médica": quase transparente de frente e mais
// densa nas bordas (efeito Fresnel). Adaptado do open-anatomy-3d (MIT).
function makeSkinMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color('#e9b596') },
      uRim: { value: new THREE.Color('#d98c6a') },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uRim;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float f = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
        float rim = pow(f, 2.2);
        vec3 col = mix(uColor, uRim, rim);
        float light = 0.75 + 0.25 * max(dot(normalize(vNormal), normalize(vec3(0.3, 0.6, 0.8))), 0.0);
        gl_FragColor = vec4(col * light, (0.07 + 0.5 * rim) * uOpacity);
      }
    `,
  })
}

// Recortes no modelo: a bexiga do modelo traz junto a uretra, que no corpo
// masculino segue até a região genital (alisada no estilo manequim). O jogo
// desenha a própria uretra, então essa "cauda" à frente e abaixo da bexiga sai.
const TRIM = {
  bladder: p => p.y < 0.855 && p.z > 0.045,
}

// Remove os triângulos com algum vértice que cumpre `cut` (coordenadas do mundo)
// e compacta os atributos, para a caixa da malha ficar certa.
export function trimMesh(mesh, cut) {
  const g = mesh.geometry
  const pos = g?.attributes?.position
  if (!pos) return 0
  mesh.updateMatrixWorld(true)
  const v = new THREE.Vector3()
  const drop = new Uint8Array(pos.count)
  let any = false
  for (let i = 0; i < pos.count; i++) {
    if (cut(v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld))) { drop[i] = 1; any = true }
  }
  if (!any) return 0
  const index = g.index ? g.index.array : [...Array(pos.count).keys()]
  const remap = new Int32Array(pos.count).fill(-1)
  const kept = []
  let next = 0
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2]
    if (drop[a] || drop[b] || drop[c]) continue
    for (const k of [a, b, c]) {
      if (remap[k] < 0) remap[k] = next++
      kept.push(remap[k])
    }
  }
  for (const [name, attr] of Object.entries(g.attributes)) {
    // copia os valores brutos (podem estar quantizados e/ou intercalados)
    const src = attr.isInterleavedBufferAttribute ? attr.data.array : attr.array
    const stride = attr.isInterleavedBufferAttribute ? attr.data.stride : attr.itemSize
    const offset = attr.isInterleavedBufferAttribute ? attr.offset : 0
    const out = new src.constructor(next * attr.itemSize)
    for (let i = 0; i < pos.count; i++) {
      if (remap[i] < 0) continue
      for (let k = 0; k < attr.itemSize; k++) out[remap[i] * attr.itemSize + k] = src[i * stride + offset + k]
    }
    g.setAttribute(name, new THREE.BufferAttribute(out, attr.itemSize, attr.normalized))
  }
  g.setIndex(kept)
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return pos.count - next
}

// Corpo estilo manequim: o público é de 10 a 15 anos, então a pele do modelo
// masculino tem a região genital alisada, como nos atlas escolares. Cada vértice
// dessa região é levado para uma superfície lisa que vai do púbis até a virilha;
// o que pende abaixo da virilha sobe até ela.
// A transição nas laterais é gradual. Medidas em metros, tiradas do modelo
// anatomy-male.glb (pés em y = 0, frente em +z).
const MANNEQUIN = {
  male: {
    yTop: 0.885, zTop: 0.083,     // começo do púbis
    yCrotch: 0.775, zCrotch: 0.058, // ponto mais baixo da virilha, na linha média
    arc: 6,                        // a linha da virilha sobe para os lados (y += arc·x²)
    round: 4,                      // e a superfície se curva para trás nos lados (z -= round·x²)
    halfWidth: 0.04, blend: 0.022, // largura da região e da transição
    yMin: 0.70, zMin: -0.01,       // abaixo/atrás disso nada muda
  },
}
const smoothstep = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export function smoothPelvis(mesh, sex) {
  const c = MANNEQUIN[sex]
  const pos = mesh.geometry?.attributes?.position
  if (!c || !pos) return 0
  mesh.updateMatrixWorld(true)
  const toWorld = mesh.matrixWorld
  const toLocal = toWorld.clone().invert()
  const v = new THREE.Vector3()
  const profile = y => c.zCrotch + (c.zTop - c.zCrotch) * smoothstep(c.yCrotch, c.yTop, y)
  const targets = [] // [índice, normal da superfície (no espaço local), peso]
  const rot = new THREE.Matrix3().getNormalMatrix(toLocal)
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(toWorld)
    if (v.y > c.yTop + 0.015 || v.y < c.yMin || v.z < c.zMin) continue
    const w = (1 - smoothstep(c.halfWidth, c.halfWidth + c.blend, Math.abs(v.x))) *
      (1 - smoothstep(c.yTop, c.yTop + 0.015, v.y))
    if (w <= 0) continue
    // toda a pele da região vai para a superfície lisa (arredondada para os lados)
    const x = v.x
    const ty = Math.max(v.y, c.yCrotch + c.arc * x * x)
    const tz = profile(ty) - c.round * x * x
    v.y += (ty - v.y) * w
    v.z += (tz - v.z) * w
    pos.setXYZ(i, ...v.applyMatrix4(toLocal).toArray())
    // normal da superfície lisa, para não sobrar sombra dos triângulos comprimidos
    const e = 0.002
    const dzdy = (profile(ty + e) - profile(ty - e)) / (2 * e)
    const n = new THREE.Vector3(2 * c.round * x, -dzdy, 1).applyMatrix3(rot).normalize()
    targets.push([i, n, w])
  }
  if (targets.length) {
    pos.needsUpdate = true
    // normais quantizadas (Int8) zeram ao acumular: recalcula em Float32
    mesh.geometry.deleteAttribute('normal')
    mesh.geometry.computeVertexNormals()
    const normal = mesh.geometry.attributes.normal
    const m = new THREE.Vector3()
    for (const [i, n, w] of targets) {
      m.fromBufferAttribute(normal, i).lerp(n, w).normalize()
      normal.setXYZ(i, m.x, m.y, m.z)
    }
    mesh.geometry.computeBoundingBox()
    mesh.geometry.computeBoundingSphere()
  }
  return targets.length
}

// Respeita quem pediu ao sistema operacional para reduzir animações.
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function createEngine(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0d14)
  scene.fog = new THREE.Fog(0x0a0d14, 4.5, 9)

  const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 40)
  camera.position.set(0.55, 1.5, 2.05)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  container.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 1.0, 0)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.minDistance = 0.12
  controls.maxDistance = 4.5
  controls.maxPolarAngle = 1.72
  controls.autoRotate = !prefersReducedMotion()
  controls.autoRotateSpeed = 0.6

  scene.add(new THREE.HemisphereLight(0x93b4e0, 0x3a3442, 0.9))
  const up = new THREE.DirectionalLight(0xb8a890, 0.3)
  up.position.set(0.5, -1, 1.5)
  scene.add(up)
  const key = new THREE.DirectionalLight(0xffffff, 1.2)
  key.position.set(1.5, 2.6, 2)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0x8fa8ff, 0.4)
  fill.position.set(-2, 1.2, -1.2)
  scene.add(fill)
  const rim = new THREE.DirectionalLight(0x6fe8d0, 0.45)
  rim.position.set(0, 1.8, -2.5)
  scene.add(rim)
  // luz que acompanha a câmera: ilumina sempre o lado que a pessoa está vendo
  const headlight = new THREE.DirectionalLight(0xffffff, 0.35)
  camera.add(headlight)
  scene.add(camera)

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

  // ---------- corpo atual ----------
  const body = new THREE.Group()
  scene.add(body)
  const entries = new Map()
  const systemGroups = new Map()
  const hiddenParts = new Set()
  let mode = null
  let sex = 'male'
  let loadingSex = null // corpo sendo montado agora (para o estilo manequim)
  let skinMeshes = []    // malhas de pele do corpo realista atual
  let loadToken = 0

  function disposeObject(o) {
    o.traverse(n => {
      if (n.geometry) { n.geometry.disposeBoundsTree?.(); n.geometry.dispose() }
      if (n.material) [].concat(n.material).forEach(m => m.dispose())
    })
  }

  function clearBody() {
    for (const c of [...body.children]) { body.remove(c); disposeObject(c) }
    entries.clear()
    systemGroups.clear()
    hiddenParts.clear()
    hovered = null
    selected = null
  }

  function makeGroups(systems, prevVisibility) {
    for (const sys of systems) {
      const g = new THREE.Group()
      g.name = 'system:' + sys.id
      g.visible = prevVisibility?.[sys.id] ?? !sys.hiddenByDefault
      systemGroups.set(sys.id, g)
      body.add(g)
    }
  }

  function prepareMesh(o, partKeyValue) {
    if (partKeyValue) o.userData.partKey = partKeyValue
    else o.raycast = NO_RAYCAST
    // nomes repetidos no GLB ganham sufixo no carregador (ex.: "skin" vira "skin_1")
    const info = CATALOG.get(o.name) ?? CATALOG.get(o.name.replace(/_\d+$/, ''))
    if (info?.system === 'skin') {
      if (loadingSex) smoothPelvis(o, loadingSex)
      o.material = makeSkinMaterial()
      skinMeshes.push(o)
      o.renderOrder = 10
    } else if (info) {
      // o modelo vem sem materiais: a cor natural vem do catálogo
      const look = SYSTEM_LOOK[info.system] ?? SYSTEM_LOOK.organs
      o.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(info.color),
        roughness: look.roughness,
        metalness: 0,
        transparent: look.opacity < 1,
        opacity: look.opacity,
        depthWrite: look.opacity >= 1,
      })
    } else {
      // cada mesh com o próprio material: o motor muda cor e transparência
      o.material = o.material.clone()
    }
    o.userData.base = {
      emissive: o.material.emissive ? o.material.emissive.getHex() : 0,
      emissiveIntensity: o.material.emissiveIntensity ?? 1,
      opacity: o.material.opacity,
      transparent: o.material.transparent,
      depthWrite: o.material.depthWrite,
    }
  }

  function registerEntry(sys, part, object) {
    const k = sys.id + '/' + part.id
    const meshes = []
    object.traverse(o => {
      if (!o.isMesh) return
      prepareMesh(o, k)
      meshes.push(o)
    })
    if (!meshes.length) return
    object.name = k
    const firstInfo = CATALOG.get(part.models?.[0])
    const priority = part.pickLast ? -1 : PICK_PRIORITY[firstInfo?.system] ?? PICK_PRIORITY.organs
    entries.set(k, { key: k, system: sys, part, object, meshes, priority })
    systemGroups.get(sys.id).add(object)
  }

  // ---------- modo leve ----------
  function buildLight(systems) {
    const prev = mode ? getVisibility() : null
    clearBody()
    makeGroups(systems, prev)
    for (const sys of systems) {
      for (const part of sys.parts) {
        if (typeof part.build !== 'function') continue
        registerEntry(sys, part, part.build())
      }
    }
    body.add(buildShell())
    mode = 'light'
  }

  // ---------- modo realista ----------
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

  async function buildRealistic(systems, url, { onProgress, sex: bodySex = 'male' } = {}) {
    const token = ++loadToken
    const gltf = await loader.loadAsync(url, e => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total)
    })
    if (token !== loadToken) { disposeObject(gltf.scene); return false }
    const prev = mode ? getVisibility() : null
    clearBody()
    makeGroups(systems, prev)
    loadingSex = bodySex

    const model = gltf.scene
    model.updateMatrixWorld(true)
    const byName = new Map()
    model.traverse(o => { if (o.name) byName.set(o.name, o) })
    for (const [name, cut] of Object.entries(TRIM)) {
      byName.get(name)?.traverse(o => { if (o.isMesh) trimMesh(o, cut) })
    }

    const boxOf = k => {
      const o = byName.get(k)
      return o ? new THREE.Box3().setFromObject(o) : null
    }

    // 1) partes ligadas a estruturas do modelo
    const used = new Set()
    for (const sys of systems) {
      for (const part of sys.parts) {
        const holder = new THREE.Group()
        for (const k of part.models ?? []) {
          const o = byName.get(k)
          if (!o) continue
          used.add(o)
          holder.attach(o) // mantém a posição no mundo
        }
        if (typeof part.anchored === 'function') {
          const extra = part.anchored(boxOf)
          if (extra) holder.add(extra)
        }
        if (holder.children.length) registerEntry(sys, part, holder)
      }
    }

    // 2) estruturas sem parte: contexto visual, sem clique
    const leftovers = []
    model.traverse(o => {
      if (!o.isMesh || used.has(o)) return
      let n = o
      while (n && !used.has(n)) n = n.parent
      if (n) return // já foi movido junto com um nó pai
      leftovers.push(o)
    })
    for (const o of leftovers) {
      let structure = o
      while (structure.parent && structure.parent !== model && !CONTEXT_SYSTEM.hasOwnProperty(structure.parent.name)) structure = structure.parent
      const sysName = structure.parent?.name
      if (HIDDEN_STRUCTURES.has(structure.name) || HIDDEN_STRUCTURES.has(o.name)) continue
      const target = systemGroups.get(CONTEXT_SYSTEM[sysName]) ?? body
      prepareMesh(o, null)
      target.attach(o)
    }
    disposeObject(model)
    loadingSex = null

    // Pré-passada só de profundidade: a pele translúcida mostra apenas a camada
    // mais externa (sem escurecer onde a malha se sobrepõe, como braço e tronco).
    // É "transparente" para ser desenhada depois do esqueleto translúcido.
    for (const skin of skinMeshes) {
      const depth = new THREE.Mesh(skin.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true }))
      depth.renderOrder = skin.renderOrder - 1
      depth.raycast = NO_RAYCAST
      skin.add(depth)
    }
    skinMeshes = []

    for (const e of entries.values()) {
      for (const m of e.meshes) m.geometry.computeBoundsTree?.()
    }
    mode = 'realistic'
    return true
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
      if (m.material.uniforms?.uOpacity) { m.material.uniforms.uOpacity.value = dim ? 0.3 : 1; continue }
      const b = m.userData.base
      if (dim) {
        m.material.transparent = true
        m.material.opacity = Math.min(b.opacity, 0.08)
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
  const sysOf = id => [...entries.values()].find(e => e.system.id === id)?.system
  // "Mostrar todos" respeita os sistemas que começam ocultos (ex.: músculos cobrem os órgãos).
  const showAllSystems = ({ includeHidden = false } = {}) => {
    for (const [sid, g] of systemGroups) g.visible = includeHidden || !sysOf(sid)?.hiddenByDefault
  }
  const getVisibility = () => {
    const o = {}
    for (const [sid, g] of systemGroups) o[sid] = g.visible
    return o
  }
  const setVisibility = map => {
    for (const [sid, g] of systemGroups) if (sid in map) g.visible = map[sid]
  }

  // Esconder uma parte (como numa dissecação) para ver o que há atrás.
  function setPartHidden(key2, hidden) {
    const e = entries.get(key2)
    if (!e) return
    e.object.visible = !hidden
    hidden ? hiddenParts.add(key2) : hiddenParts.delete(key2)
  }
  function showHiddenParts() {
    for (const k of [...hiddenParts]) setPartHidden(k, false)
  }

  // ---------- seleção por clique (raycast) ----------
  const raycaster = new THREE.Raycaster()
  raycaster.firstHitOnly = true // a mais próxima de cada mesh; a prioridade decide entre elas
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
    const hits = raycaster.intersectObjects(body.children, true)
    // A prioridade só vale para estruturas logo atrás da primeira (ex.: costela e
    // coração). Assim, clicar na coluna pelas costas não seleciona um órgão distante.
    const WINDOW = 0.08
    let best = null
    let firstDist = null
    for (const h of hits) {
      if (firstDist != null && h.distance > firstDist + WINDOW) break
      const key2 = h.object.userData.partKey
      if (!key2) continue
      if (!chainVisible(h.object)) continue
      const e = entries.get(key2)
      if (!e) continue
      // partes esmaecidas (fantasmas) não "roubam" o clique de quem está selecionado
      if (selected && e !== selected && h.object.material.opacity < 0.2) continue
      if (e.priority < 0) { best ??= e; continue } // pele: só se não houver nada atrás
      firstDist ??= h.distance
      if (!best || best.priority < 0 || e.priority > best.priority) best = e
    }
    return best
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

  function boundsOf(obj) {
    return new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere())
  }

  function focusOn(entry) {
    const s = boundsOf(entry.object)
    flyTo(s.center, THREE.MathUtils.clamp(s.radius * 3.2, mode === 'realistic' ? 0.42 : 0.22, 2.0))
  }

  function focusSystem(id) {
    const g = systemGroups.get(id)
    if (!g || !g.children.length) return
    const s = boundsOf(g)
    flyTo(s.center, THREE.MathUtils.clamp(s.radius * 2.4, 0.45, 2.6))
  }

  const resetView = () => flyTo(new THREE.Vector3(0, 1.0, 0), 2.6)

  // ---------- brilho de resposta do quiz ----------
  function flash(key2, hex, ms = 1000) {
    const entry = entries.get(key2)
    if (!entry) return
    setEmissive(entry, hex, 0.9)
    setTimeout(() => { if (entry !== selected) resetEmissive(entry) }, ms)
  }

  // ---------- rótulos com o nome das partes ----------
  let labelLayer = null
  let labelKeys = []
  const labelCenters = new Map()
  function setLabels(keys) {
    labelKeys = keys ?? []
    if (!labelLayer) {
      labelLayer = document.createElement('div')
      labelLayer.className = 'labels-layer'
      labelLayer.setAttribute('aria-hidden', 'true')
      container.appendChild(labelLayer)
    }
    labelLayer.innerHTML = ''
    labelCenters.clear()
    for (const k of labelKeys) {
      const e = entries.get(k)
      if (!e) continue
      labelCenters.set(k, boundsOf(e.object).center)
      const el = document.createElement('span')
      el.className = 'part-label'
      el.textContent = e.part.name
      el.style.borderColor = e.system.color
      el.dataset.key = k
      labelLayer.appendChild(el)
    }
  }
  const v = new THREE.Vector3()
  function updateLabels() {
    if (!labelLayer || !labelKeys.length) return
    const w = container.clientWidth
    const h = container.clientHeight
    for (const el of labelLayer.children) {
      const k = el.dataset.key
      const e = entries.get(k)
      const visible = e && chainVisible(e.object)
      v.copy(labelCenters.get(k)).project(camera)
      if (!visible || v.z > 1) { el.style.display = 'none'; continue }
      el.style.display = ''
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%, -50%)`
    }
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
    downAt = null
    // No toque o dedo treme mais e o toque dura mais: tolerância maior.
    if (moved > (touch ? 12 : 6) || dt > (touch ? 600 : 400)) return
    api.onPartClick?.(entryAt(e.clientX, e.clientY))
  })
  renderer.domElement.addEventListener('pointerleave', () => {
    pendingHover = null
    hover(null)
    api.onPartHover?.(null)
  })
  // o hover é calculado no máximo uma vez por quadro
  let pendingHover = null
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return // sem "passar o mouse" no celular
    if (downAt) return // arrastando: não calcula hover
    pendingHover = { clientX: e.clientX, clientY: e.clientY }
  })

  // ---------- laço de animação ----------
  function animate() {
    requestAnimationFrame(animate)
    const t = performance.now()
    if (pendingHover) {
      const p = pendingHover
      pendingHover = null
      const entry = entryAt(p.clientX, p.clientY)
      hover(entry)
      api.onPartHover?.(entry, p)
    }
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
    updateLabels()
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
    scene, camera, controls, renderer,
    entries,
    get mode() { return mode },
    get sex() { return sex },
    buildLight,
    async loadRealistic(systems, url, opts) {
      const ok = await buildRealistic(systems, url, opts)
      if (ok && opts?.sex) sex = opts.sex
      return ok
    },
    select, focusOn, focusSystem, resetView, flash,
    setSystemVisible, isSystemVisible, soloSystem, showAllSystems, getVisibility, setVisibility,
    setPartHidden, showHiddenParts, get hiddenCount() { return hiddenParts.size },
    setLabels,
    hasEntry: key2 => entries.has(key2),
    getEntry: key2 => entries.get(key2),
    setAutoRotate: on => { controls.autoRotate = on && !prefersReducedMotion() },
    onPartClick: null,
    onPartHover: null,
  }
  return api
}

// Corpo de "vidro" translúcido do modo leve.
function buildShell() {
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
  return g
}
