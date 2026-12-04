import { describe, it, expect } from 'vitest'
import { createGame, shuffleChoices, SAVE_KEY, PASS_PCT } from '../src/game.js'

function memStore(init = {}) {
  const m = new Map(Object.entries(init))
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), m }
}

const mcq = (n) => Array.from({ length: 3 }, (_, i) => ({
  question: `Pergunta ${n}.${i}?`, choices: ['a', 'b', 'c', 'd'], answer: i % 4, explain: 'Porque sim.',
}))
const sys = (id, nParts) => ({
  id, name: id, parts: Array.from({ length: nParts }, (_, i) => ({ id: `p${i}`, name: `Parte ${i}`, quiz: mcq(i) })),
})
const SYSTEMS = [sys('a', 3), sys('b', 4)]

function learnAll(game, s) { for (const p of s.parts) game.learnPart(`${s.id}/${p.id}`) }
function playQuiz(game, s, nCorrect) {
  const q = game.buildQuiz(s)
  q.questions.forEach((question, i) => {
    const right = question.type === 'locate' ? question.partKey : question.answer
    const wrong = question.type === 'locate' ? 'x/y' : (question.answer + 1) % 4
    game.answer(q, i < nCorrect ? right : wrong)
    game.advance(q)
  })
  return game.finishQuiz(q)
}

describe('XP e níveis', () => {
  it('aprender dá XP uma única vez', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    expect(g.learnPart('a/p0').gained).toBe(10)
    expect(g.learnPart('a/p0')).toBeNull()
    expect(g.computeXP()).toBe(10)
  })

  it('ignora chaves de partes inexistentes', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    expect(g.learnPart('zzz/p0')).toBeNull()
  })

  it('não permite farmar XP repetindo quiz reprovado', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    learnAll(g, SYSTEMS[0])
    const first = playQuiz(g, SYSTEMS[0], 2)
    expect(first.passed).toBe(false)
    const xp = g.computeXP()
    const second = playQuiz(g, SYSTEMS[0], 2)
    expect(second.gained).toBe(0)
    expect(g.computeXP()).toBe(xp)
  })

  it('o nível máximo é alcançado ao dominar tudo, e não antes de aprender tudo', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    const top = g.LEVELS.length
    for (const s of SYSTEMS) learnAll(g, s)
    expect(g.levelInfo().level).toBeLessThan(top)
    for (const s of SYSTEMS) {
      const total = g.quizLength(s)
      const r = playQuiz(g, s, Math.ceil((PASS_PCT / 100) * total))
      expect(r.passed).toBe(true)
    }
    expect(g.allMastered()).toBe(true)
    expect(g.levelInfo().level).toBe(top)
  })

  it('limiares de nível são crescentes', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    for (let i = 1; i < g.LEVELS.length; i++) expect(g.LEVELS[i].xp).toBeGreaterThan(g.LEVELS[i - 1].xp)
  })
})

describe('quiz', () => {
  it('tem uma pergunta de localizar por parte e até 5 de múltipla escolha', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    const q = g.buildQuiz(SYSTEMS[1])
    expect(q.questions.filter(x => x.type === 'locate')).toHaveLength(4)
    expect(q.questions.filter(x => x.type === 'mcq')).toHaveLength(5)
    expect(q.questions[0].type).toBe('locate')
  })

  it('cobre partes diferentes nas perguntas de múltipla escolha', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    const q = g.buildQuiz(SYSTEMS[1])
    const parts = new Set(q.questions.filter(x => x.type === 'mcq').map(x => x.partKey))
    expect(parts.size).toBe(4)
  })

  it('embaralhar alternativas preserva a resposta certa', () => {
    const q = { choices: ['certa', 'b', 'c', 'd'], answer: 0 }
    for (let i = 0; i < 50; i++) {
      const s = shuffleChoices(q)
      expect(s.choices[s.answer]).toBe('certa')
      expect([...s.choices].sort()).toEqual([...q.choices].sort())
    }
  })

  it('registra os erros para revisão', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    learnAll(g, SYSTEMS[0])
    const r = playQuiz(g, SYSTEMS[0], 1)
    expect(r.mistakes.length).toBe(r.total - 1)
  })
})

describe('conquistas', () => {
  it('desbloqueia conquistas de aprendizado e de quiz', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    const r = g.learnPart('a/p0')
    expect(r.achievements.map(a => a.id)).toContain('primeira-descoberta')
    learnAll(g, SYSTEMS[0])
    expect(g.hasAchievement('sistema-completo')).toBe(true)
    playQuiz(g, SYSTEMS[0], 0)
    const res = playQuiz(g, SYSTEMS[0], 99)
    const ids = res.achievements.map(a => a.id)
    expect(ids).toEqual(expect.arrayContaining(['aprovado', 'nota-dez', 'persistencia']))
  })

  it('trigger desbloqueia só uma vez', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    expect(g.trigger('dicionario-vivo')).toHaveLength(1)
    expect(g.trigger('dicionario-vivo')).toHaveLength(0)
  })
})

describe('salvamento', () => {
  it('salva e recarrega o progresso', () => {
    const store = memStore()
    const g = createGame(SYSTEMS, { store })
    g.learnPart('a/p1')
    const g2 = createGame(SYSTEMS, { store })
    expect(g2.isLearned('a/p1')).toBe(true)
  })

  it('migra o save da versão original', () => {
    const store = memStore({
      'bodyquest-save-v1': JSON.stringify({ xp: 999, learned: { 'a/p0': true, 'urinary/adrenal-glands': true }, mastered: { a: 100 }, helpSeen: true }),
    })
    const g = createGame(SYSTEMS, { store })
    expect(g.isLearned('a/p0')).toBe(true)
    expect(g.masteryOf('a')).toBe(100)
    expect(g.state.helpSeen).toBe(true)
  })

  it('sobrevive a um save corrompido', () => {
    const g = createGame(SYSTEMS, { store: memStore({ [SAVE_KEY]: '{quebrado' }) })
    expect(g.learnedCount()).toBe(0)
  })

  it('reset apaga tudo', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    learnAll(g, SYSTEMS[0])
    g.reset()
    expect(g.computeXP()).toBe(0)
    expect(g.learnedCount()).toBe(0)
  })
})

describe('sequência de dias', () => {
  it('conta dias seguidos e zera quando pula um dia', () => {
    let d = 1000
    const g = createGame(SYSTEMS, { store: memStore(), today: () => d })
    g.learnPart('a/p0')
    expect(g.streakCount()).toBe(1)
    d = 1001; g.learnPart('a/p1')
    d = 1002; g.learnPart('a/p2')
    expect(g.streakCount()).toBe(3)
    expect(g.hasAchievement('sequencia-3')).toBe(true)
    d = 1005
    expect(g.streakCount()).toBe(0)
  })
})

describe('revisão inteligente', () => {
  it('erros entram na revisão e saem depois de acertos espaçados', () => {
    let d = 500
    const g = createGame(SYSTEMS, { store: memStore(), today: () => d })
    learnAll(g, SYSTEMS[0])
    playQuiz(g, SYSTEMS[0], 0) // erra tudo
    const due = g.reviewDue().length
    expect(due).toBeGreaterThan(0)
    for (const days of [0, 1, 3, 7]) {
      d += days
      const r = g.buildReview()
      r.questions.forEach(q => { g.answer(r, q.answer); g.advance(r) })
      g.finishReview(r)
    }
    expect(g.reviewTotal()).toBe(0)
    expect(g.hasAchievement('revisao-feita')).toBe(true)
  })

  it('a revisão embaralha mas mantém a resposta certa', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    learnAll(g, SYSTEMS[0])
    playQuiz(g, SYSTEMS[0], 0)
    const r = g.buildReview()
    for (const q of r.questions) expect(q.choices[q.answer]).toBe(['a', 'b', 'c', 'd'][Number(q.qid.split('#')[1]) % 4])
  })
})

describe('desafio relâmpago', () => {
  it('guarda o recorde e dá conquista com 10 acertos', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    expect(g.finishChallenge(4).record).toBe(true)
    expect(g.finishChallenge(2).record).toBe(false)
    const r = g.finishChallenge(10)
    expect(r.best).toBe(10)
    expect(r.achievements.map(a => a.id)).toContain('relampago')
  })
})

describe('quiz no modo leve', () => {
  it('não pede para localizar partes que não estão na cena', () => {
    const g = createGame(SYSTEMS, { store: memStore() })
    const q = g.buildQuiz(SYSTEMS[1], { canLocate: k => k !== 'b/p0' })
    const loc = q.questions.filter(x => x.type === 'locate').map(x => x.partKey)
    expect(loc).not.toContain('b/p0')
    expect(loc).toHaveLength(3)
  })
})

describe('configurações', () => {
  it('salva configurações e mantém no reset', () => {
    const store = memStore()
    const g = createGame(SYSTEMS, { store })
    expect(g.getSetting('mode')).toBe('realistic')
    g.setSetting('sex', 'female')
    g.reset()
    expect(createGame(SYSTEMS, { store }).getSetting('sex')).toBe('female')
  })
})
