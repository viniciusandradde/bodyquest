// Confere automaticamente as regras de conteúdo de src/systems/SPEC.md.
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { systems } from '../src/systems/index.js'
import catalog from 'open-anatomy-3d/catalog.json' with { type: 'json' }

const CATALOG_KEYS = new Set(catalog.map(s => s.key))

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/
const EM_DASH = /—/

function allStrings(obj, out = []) {
  if (typeof obj === 'string') out.push(obj)
  else if (Array.isArray(obj)) obj.forEach(o => allStrings(o, out))
  else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) if (k !== 'build') allStrings(v, out)
  }
  return out
}

describe('registro de sistemas', () => {
  it('tem ids únicos e ordem definida', () => {
    const ids = systems.map(s => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of systems) expect(typeof s.order).toBe('number')
  })

  it('não usa a mesma estrutura do modelo em duas partes', () => {
    const used = systems.flatMap(s => s.parts.flatMap(p => p.models ?? []))
    expect(used.filter((k, i) => used.indexOf(k) !== i)).toEqual([])
  })

  it('não repete ids de partes dentro do jogo todo', () => {
    const keys = systems.flatMap(s => s.parts.map(p => s.id + '/' + p.id))
    expect(new Set(keys).size).toBe(keys.length)
  })
})

for (const sys of systems) {
  describe(`sistema: ${sys.id}`, () => {
    it('tem os campos obrigatórios', () => {
      expect(sys.id).toMatch(KEBAB)
      expect(sys.name.length).toBeGreaterThan(3)
      expect(sys.tagline.length).toBeGreaterThan(5)
      expect(sys.intro.length).toBeGreaterThan(30)
      expect(sys.color).toMatch(/^#[0-9a-f]{6}$/i)
      expect(sys.parts.length).toBeGreaterThanOrEqual(3)
    })

    it('tem glossário com 3 a 6 termos', () => {
      expect(Array.isArray(sys.glossary)).toBe(true)
      expect(sys.glossary.length).toBeGreaterThanOrEqual(3)
      expect(sys.glossary.length).toBeLessThanOrEqual(6)
      for (const g of sys.glossary) {
        expect(g.term.length).toBeGreaterThan(1)
        expect(g.def.length).toBeGreaterThan(10)
      }
    })

    it('não usa travessão em nenhum texto', () => {
      for (const s of allStrings(sys)) expect(s, s).not.toMatch(EM_DASH)
    })

    for (const part of sys.parts) {
      describe(`parte: ${part.id}`, () => {
        it('tem id e nome válidos', () => {
          expect(part.id).toMatch(KEBAB)
          expect(part.name.length).toBeGreaterThan(2)
        })

        it('tem as informações completas', () => {
          const i = part.info
          expect(i.function.length).toBeGreaterThan(40)
          expect(i.facts).toHaveLength(3)
          for (const f of i.facts) expect(f.length).toBeGreaterThan(10)
          expect(i.bioengineering.length).toBeGreaterThan(40)
          expect(i.healthTip.length).toBeGreaterThan(20)
        })

        it('tem exatamente 3 perguntas bem formadas', () => {
          expect(part.quiz).toHaveLength(3)
          for (const q of part.quiz) {
            expect(q.question.trim().endsWith('?'), q.question).toBe(true)
            expect(q.choices).toHaveLength(4)
            expect(new Set(q.choices).size, q.question).toBe(4)
            expect(Number.isInteger(q.answer)).toBe(true)
            expect(q.answer).toBeGreaterThanOrEqual(0)
            expect(q.answer).toBeLessThan(4)
            expect(q.explain.length).toBeGreaterThan(10)
            for (const c of q.choices) {
              expect(c.toLowerCase(), q.question).not.toMatch(/(todas|nenhuma) as (alternativas )?anteriores/)
            }
          }
        })

        it('aponta para estruturas reais do modelo ou tem geometria própria', () => {
          const hasModels = Array.isArray(part.models) && part.models.length > 0
          expect(hasModels || typeof part.anchored === 'function' || typeof part.build === 'function').toBe(true)
          for (const k of part.models ?? []) expect(CATALOG_KEYS.has(k), `chave desconhecida: ${k}`).toBe(true)
        })

        it.runIf(typeof part.build === 'function')('constrói geometria válida, sem materiais compartilhados', () => {
          const obj = part.build()
          expect(obj).toBeInstanceOf(THREE.Object3D)
          const meshes = []
          obj.traverse(o => { if (o.isMesh) meshes.push(o) })
          expect(meshes.length).toBeGreaterThan(0)
          const mats = new Set(meshes.map(m => m.material))
          expect(mats.size).toBe(meshes.length)
          const box = new THREE.Box3().setFromObject(obj)
          expect(box.min.y).toBeGreaterThanOrEqual(-0.001)
          expect(box.max.y).toBeLessThan(1.8)
        })
      })
    }

    it('fica abaixo de ~60 meshes', () => {
      let n = 0
      for (const p of sys.parts) p.build?.().traverse(o => { if (o.isMesh) n++ })
      expect(n).toBeLessThanOrEqual(60)
    })
  })
}
