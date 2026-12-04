import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { trimMesh, smoothPelvis } from '../src/engine.js'

// grade plana de vértices no plano x/y, na frente do corpo (z fixo)
function grid({ x0, x1, y0, y1, z, n = 20, quantized = false }) {
  const pos = []
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n, z)
  const index = []
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i
    index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
  }
  const g = new THREE.BufferGeometry()
  if (quantized) {
    // como no GLB: Int16 normalizado com escala no nó
    const s = 2
    g.setAttribute('position', new THREE.BufferAttribute(Int16Array.from(pos, v => Math.round(v / s * 32767)), 3, true))
    g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(pos, (_, k) => (k % 3 === 2 ? 127 : 0)), 3, true))
    g.setIndex(index)
    const m = new THREE.Mesh(g)
    m.scale.setScalar(s)
    return m
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  return new THREE.Mesh(g)
}

describe('trimMesh', () => {
  it('remove os triângulos da região e compacta os vértices', () => {
    const m = grid({ x0: -0.1, x1: 0.1, y0: 0.7, y1: 0.95, z: 0.07, quantized: true })
    const before = m.geometry.attributes.position.count
    const removed = trimMesh(m, p => p.y < 0.8)
    const pos = m.geometry.attributes.position
    expect(removed).toBeGreaterThan(0)
    expect(pos.count).toBe(before - removed)
    expect(pos.array).toBeInstanceOf(Int16Array) // continua quantizado
    m.geometry.computeBoundingBox()
    const box = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
    expect(box.min.y).toBeGreaterThanOrEqual(0.8 - 1e-3)
    expect(box.max.y).toBeCloseTo(0.95, 3) // o resto não mudou de lugar
    for (const i of m.geometry.index.array) expect(i).toBeLessThan(pos.count)
  })

  it('não mexe na malha quando nada é cortado', () => {
    const m = grid({ x0: -0.1, x1: 0.1, y0: 0.9, y1: 1, z: 0 })
    expect(trimMesh(m, p => p.y < 0.5)).toBe(0)
  })
})

describe('smoothPelvis (estilo manequim)', () => {
  it('leva a pele saliente da região genital para a superfície lisa', () => {
    // uma "saliência" bem à frente (z = 0.11) cobrindo a região
    const m = grid({ x0: -0.03, x1: 0.03, y0: 0.74, y1: 0.86, z: 0.11, quantized: true })
    const moved = smoothPelvis(m, 'male')
    expect(moved).toBeGreaterThan(0)
    const pos = m.geometry.attributes.position, v = new THREE.Vector3()
    let maxZ = -1, minY = 9
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)
      maxZ = Math.max(maxZ, v.z); minY = Math.min(minY, v.y)
    }
    expect(maxZ).toBeLessThan(0.085)  // nada fica à frente do púbis
    expect(minY).toBeGreaterThan(0.77) // nada pende abaixo da virilha
    // normais recalculadas em Float32 e válidas (as quantizadas zerariam)
    const n = m.geometry.attributes.normal
    expect(n.array).toBeInstanceOf(Float32Array)
    for (let i = 0; i < n.count; i++) expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 3)
  })

  it('não altera o corpo fora da região nem o modelo feminino', () => {
    const coxa = grid({ x0: 0.09, x1: 0.15, y0: 0.74, y1: 0.86, z: 0.07 })
    expect(smoothPelvis(coxa, 'male')).toBe(0)
    const f = grid({ x0: -0.03, x1: 0.03, y0: 0.74, y1: 0.86, z: 0.11 })
    expect(smoothPelvis(f, 'female')).toBe(0)
  })
})
