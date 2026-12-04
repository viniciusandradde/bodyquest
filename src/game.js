// Lógica do jogo: progresso, XP, níveis, quizzes, conquistas e salvamento local.
//
// O XP é sempre CALCULADO a partir do progresso salvo (partes aprendidas, melhor
// resultado de cada quiz e sistemas dominados). Assim não dá para "farmar" XP
// repetindo um quiz, e o nível máximo é alcançável sempre que todo o conteúdo
// for dominado, mesmo quando novos sistemas forem adicionados.

export const SAVE_KEY = 'bodyquest-br-save-v2'
const LEGACY_SAVE_KEY = 'bodyquest-save-v1'

export const XP = { learn: 10, quizCorrect: 15, masteryBonus: 50 }
export const PASS_PCT = 80
export const MCQ_PER_QUIZ = 5

// Títulos dos níveis. `at` é a fração do XP necessário para dominar tudo.
export const LEVEL_TITLES = [
  { at: 0, title: 'Célula Curiosa' },
  { at: 0.06, title: 'Tecido Aprendiz' },
  { at: 0.16, title: 'Órgão Explorador' },
  { at: 0.3, title: 'Sistema em Ação' },
  { at: 0.48, title: 'Mestre da Anatomia' },
  { at: 0.7, title: 'Lenda do Corpo Humano' },
  { at: 1, title: 'Cientista do Futuro' },
]

export const ACHIEVEMENTS = [
  { id: 'primeira-descoberta', icon: '🔍', title: 'Primeira descoberta', desc: 'Aprenda sua primeira parte do corpo.' },
  { id: 'sistema-completo', icon: '🧩', title: 'Sistema completo', desc: 'Aprenda todas as partes de um sistema.' },
  { id: 'meio-caminho', icon: '🚀', title: 'Meio caminho', desc: 'Aprenda metade de todas as partes do corpo.' },
  { id: 'atlas-completo', icon: '🗺️', title: 'Atlas completo', desc: 'Aprenda todas as partes de todos os sistemas.' },
  { id: 'aprovado', icon: '✅', title: 'Aprovado!', desc: `Tire ${PASS_PCT}% ou mais em um quiz.` },
  { id: 'nota-dez', icon: '💯', title: 'Nota 10', desc: 'Acerte todas as perguntas de um quiz.' },
  { id: 'persistencia', icon: '💪', title: 'Persistência', desc: 'Passe em um quiz depois de ter tentado antes sem passar.' },
  { id: 'dicionario-vivo', icon: '📖', title: 'Dicionário vivo', desc: 'Abra o glossário de termos.' },
  { id: 'bons-ouvidos', icon: '🔊', title: 'Bons ouvidos', desc: 'Use o botão "Ouvir" em um cartão.' },
  { id: 'sequencia-3', icon: '🔥', title: 'Em chamas', desc: 'Estude 3 dias seguidos.' },
  { id: 'sequencia-7', icon: '🌟', title: 'Semana completa', desc: 'Estude 7 dias seguidos.' },
  { id: 'revisao-feita', icon: '🧠', title: 'Memória afiada', desc: 'Termine uma revisão inteligente.' },
  { id: 'relampago', icon: '⚡', title: 'Relâmpago', desc: 'Encontre 10 partes em um Desafio Relâmpago.' },
  { id: 'dissecacao', icon: '🔬', title: 'Olhar de cientista', desc: 'Esconda uma parte para ver o que há atrás dela.' },
  { id: 'corpo-dominado', icon: '🎓', title: 'Corpo humano dominado', desc: 'Domine todos os sistemas do corpo.' },
]

export function shuffle(arr, rand = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Embaralha as alternativas e devolve o novo índice da resposta certa.
export function shuffleChoices(q, rand = Math.random) {
  const order = shuffle(q.choices.map((_, i) => i), rand)
  return {
    ...q,
    choices: order.map(i => q.choices[i]),
    answer: order.indexOf(q.answer),
  }
}

export const CHALLENGE_SECONDS = 60
export const CHALLENGE_MIN_PARTS = 5
// Intervalos da revisão inteligente (em dias) para as caixas 1, 2 e 3 (sistema de Leitner).
export const REVIEW_INTERVALS = [0, 1, 3, 7]
export const REVIEW_PER_SESSION = 8

const DEFAULT_SETTINGS = { mode: 'realistic', sex: 'male', labels: false }

const freshState = () => ({
  version: 2,
  learned: {},
  quizBest: {},
  achievements: {},
  review: {},
  streak: { last: null, count: 0, best: 0 },
  challengeBest: 0,
  settings: { ...DEFAULT_SETTINGS },
  helpSeen: false,
})

// Dia local como número inteiro (dias desde 1970), para a sequência e a revisão.
export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000)
}

// Memória de reserva para quando o localStorage não estiver disponível
// (modo anônimo de alguns navegadores, bloqueio da escola etc.).
const memoryStore = new Map()
function storage() {
  try {
    const s = globalThis.localStorage
    if (s) {
      const k = '__bodyquest_test__'
      s.setItem(k, '1')
      s.removeItem(k)
      return s
    }
  } catch { /* cai na memória */ }
  return {
    getItem: k => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: (k, v) => memoryStore.set(k, String(v)),
    removeItem: k => memoryStore.delete(k),
  }
}

export function createGame(systems, { store = storage(), rand = Math.random, today = () => dayNumber() } = {}) {
  const partKeys = new Set(systems.flatMap(s => s.parts.map(p => s.id + '/' + p.id)))
  const totalParts = partKeys.size

  const quizLength = sys => sys.parts.length + Math.min(MCQ_PER_QUIZ, sys.parts.reduce((n, p) => n + (p.quiz?.length ?? 0), 0))
  const passCount = sys => Math.ceil((PASS_PCT / 100) * quizLength(sys))

  const maxXP = totalParts * XP.learn
    + systems.reduce((n, s) => n + quizLength(s) * XP.quizCorrect + XP.masteryBonus, 0)
  // XP mínimo para ter dominado TODOS os sistemas: é o limiar do último nível.
  const topXP = totalParts * XP.learn
    + systems.reduce((n, s) => n + passCount(s) * XP.quizCorrect + XP.masteryBonus, 0)

  const LEVELS = LEVEL_TITLES.map((l, i) => ({
    title: l.title,
    xp: i === LEVEL_TITLES.length - 1 ? topXP : Math.round((topXP * l.at) / 10) * 10,
  }))

  let state = load()

  function load() {
    try {
      const raw = store.getItem(SAVE_KEY)
      if (raw) return sanitize(JSON.parse(raw))
      const legacy = store.getItem(LEGACY_SAVE_KEY)
      if (legacy) return migrateV1(JSON.parse(legacy))
    } catch { /* save corrompido: começa do zero */ }
    return freshState()
  }

  function sanitize(s) {
    const st = { ...freshState(), ...(s && typeof s === 'object' ? s : {}) }
    st.learned = Object.fromEntries(Object.keys(st.learned ?? {}).filter(k => partKeys.has(k)).map(k => [k, true]))
    st.quizBest = st.quizBest && typeof st.quizBest === 'object' ? st.quizBest : {}
    st.achievements = st.achievements && typeof st.achievements === 'object' ? st.achievements : {}
    st.review = st.review && typeof st.review === 'object' ? st.review : {}
    st.streak = { last: null, count: 0, best: 0, ...(st.streak ?? {}) }
    st.settings = { ...DEFAULT_SETTINGS, ...(st.settings ?? {}) }
    st.challengeBest = Number(st.challengeBest) || 0
    return st
  }

  // Converte o save da versão original (em inglês) para o formato atual.
  function migrateV1(old) {
    const st = freshState()
    const rename = { 'urinary/adrenal-glands': 'endocrine/adrenal-glands' }
    for (const k of Object.keys(old?.learned ?? {})) {
      const key = rename[k] ?? k
      if (partKeys.has(key)) st.learned[key] = true
    }
    for (const [sysId, pct] of Object.entries(old?.mastered ?? {})) {
      const sys = systems.find(s => s.id === sysId)
      if (!sys || typeof pct !== 'number') continue
      const total = quizLength(sys)
      const correct = Math.min(total, Math.max(passCount(sys), Math.round((pct / 100) * total)))
      st.quizBest[sysId] = { correct, total, pct: Math.round((correct / total) * 100), attempts: 1, passed: true }
    }
    st.helpSeen = !!old?.helpSeen
    return st
  }

  function save() {
    try { store.setItem(SAVE_KEY, JSON.stringify(state)) } catch { /* sem espaço: ignora */ }
  }

  // ---------- XP e níveis ----------
  function computeXP(st = state) {
    let xp = Object.keys(st.learned).length * XP.learn
    for (const sys of systems) {
      const best = st.quizBest[sys.id]
      if (!best) continue
      xp += Math.min(best.correct, quizLength(sys)) * XP.quizCorrect
      if (best.pct >= PASS_PCT) xp += XP.masteryBonus
    }
    return xp
  }

  function levelInfo(xp = computeXP()) {
    let i = 0
    while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++
    const cur = LEVELS[i]
    const next = LEVELS[i + 1] ?? null
    return {
      level: i + 1,
      title: cur.title,
      next,
      pct: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1,
      xp,
    }
  }

  // ---------- aprendizado ----------
  function learnPart(key) {
    if (state.learned[key] || !partKeys.has(key)) return null
    const before = levelInfo().level
    state.learned[key] = true
    touchStreak()
    const achievements = checkAchievements()
    save()
    return { gained: XP.learn, leveledUp: levelInfo().level > before, achievements }
  }

  const isLearned = key => !!state.learned[key]

  function progress(sys) {
    const learned = sys.parts.filter(p => state.learned[sys.id + '/' + p.id]).length
    return { learned, total: sys.parts.length }
  }

  const canQuiz = sys => progress(sys).learned === sys.parts.length
  const masteryOf = sysId => {
    const b = state.quizBest[sysId]
    return b && b.pct >= PASS_PCT ? b.pct : null
  }
  const bestOf = sysId => state.quizBest[sysId] ?? null
  const learnedCount = () => Object.keys(state.learned).length
  const masteredCount = () => systems.filter(s => masteryOf(s.id) != null).length
  const allMastered = () => systems.every(s => masteryOf(s.id) != null)

  // ---------- quiz ----------
  // canLocate(chave) diz se a parte existe na cena 3D atual (no modo leve algumas não existem).
  function buildQuiz(sys, { canLocate = () => true } = {}) {
    const locatable = sys.parts.filter(p => canLocate(sys.id + '/' + p.id))
    const locate = shuffle([...locatable], rand).map(p => ({
      type: 'locate',
      partKey: sys.id + '/' + p.id,
      name: p.name,
    }))
    // Escolhe perguntas de partes diferentes primeiro, para cobrir o sistema todo.
    const byPart = sys.parts.map(p => shuffle(
      (p.quiz ?? []).map((q, qi) => ({ type: 'mcq', partKey: sys.id + '/' + p.id, partName: p.name, qid: `${sys.id}/${p.id}#${qi}`, ...q })),
      rand,
    ))
    const picked = []
    let round = 0
    while (picked.length < MCQ_PER_QUIZ && byPart.some(list => list.length > round)) {
      for (const list of shuffle([...byPart], rand)) {
        if (picked.length >= MCQ_PER_QUIZ) break
        if (list[round]) picked.push(list[round])
      }
      round++
    }
    const mcq = picked.map(q => shuffleChoices(q, rand))
    // Intercala: começa com localizar, depois mistura.
    const questions = shuffle([...locate.slice(1), ...mcq], rand)
    if (locate[0]) questions.unshift(locate[0])
    return { system: sys, questions, i: 0, correct: 0, mistakes: [], finished: false }
  }

  function answer(session, payload) {
    const q = session.questions[session.i]
    const correct = q.type === 'locate' ? payload === q.partKey : payload === q.answer
    if (correct) session.correct++
    else session.mistakes.push({ q, given: payload })
    if (q.qid) scheduleReview(q.qid, correct, session.isReview)
    return { correct, q }
  }

  function advance(session) {
    session.i++
    if (session.i >= session.questions.length) {
      session.finished = true
      return null
    }
    return session.questions[session.i]
  }

  function finishQuiz(session) {
    const sys = session.system
    const total = session.questions.length
    const pct = Math.round((session.correct / total) * 100)
    const passed = pct >= PASS_PCT
    const xpBefore = computeXP()
    const levelBefore = levelInfo(xpBefore).level
    const prev = state.quizBest[sys.id]
    const failedBefore = !!prev && !prev.passed && (prev.attempts ?? 0) > 0
    const attempts = (prev?.attempts ?? 0) + 1
    if (!prev || session.correct > prev.correct) {
      state.quizBest[sys.id] = { correct: session.correct, total, pct, attempts, passed: passed || !!prev?.passed }
    } else {
      state.quizBest[sys.id] = { ...prev, attempts, passed: passed || !!prev.passed }
    }
    touchStreak()
    const achievements = checkAchievements({ quizPct: pct, passed, failedBefore })
    save()
    const xpAfter = computeXP()
    return {
      pct, passed,
      gained: xpAfter - xpBefore,
      correct: session.correct, total,
      mistakes: session.mistakes,
      improved: !prev || session.correct > prev.correct,
      best: state.quizBest[sys.id],
      leveledUp: levelInfo(xpAfter).level > levelBefore,
      allMastered: allMastered(),
      achievements,
    }
  }

  // ---------- sequência de dias ----------
  function touchStreak() {
    const d = today()
    const st = state.streak
    if (st.last === d) return
    st.count = st.last === d - 1 ? st.count + 1 : 1
    st.last = d
    st.best = Math.max(st.best, st.count)
  }
  // Sequência atual: zera se a pessoa pulou um dia inteiro.
  const streakCount = () => (state.streak.last != null && state.streak.last >= today() - 1 ? state.streak.count : 0)
  const studiedToday = () => state.streak.last === today()

  // ---------- revisão inteligente (repetição espaçada) ----------
  const findQuestion = qid => {
    const [key, idx] = qid.split('#')
    const [sysId, partId] = key.split('/')
    const sys = systems.find(s => s.id === sysId)
    const part = sys?.parts.find(p => p.id === partId)
    const q = part?.quiz?.[Number(idx)]
    return q ? { sys, part, q } : null
  }

  function scheduleReview(qid, correct, inReview) {
    const item = state.review[qid]
    if (!correct) {
      state.review[qid] = { box: 1, due: today() }
    } else if (item && inReview) {
      const box = item.box + 1
      if (box >= REVIEW_INTERVALS.length) delete state.review[qid]
      else state.review[qid] = { box, due: today() + REVIEW_INTERVALS[box] }
    }
  }

  const reviewDue = () => Object.entries(state.review)
    .filter(([qid, it]) => it.due <= today() && findQuestion(qid))
    .map(([qid]) => qid)
  const reviewTotal = () => Object.keys(state.review).filter(findQuestion).length

  function buildReview() {
    const due = shuffle(reviewDue(), rand).slice(0, REVIEW_PER_SESSION)
    const questions = due.map(qid => {
      const { sys, part, q } = findQuestion(qid)
      return shuffleChoices({ type: 'mcq', partKey: sys.id + '/' + part.id, partName: part.name, qid, ...q }, rand)
    })
    return { system: null, isReview: true, questions, i: 0, correct: 0, mistakes: [], finished: false }
  }

  function finishReview(session) {
    touchStreak()
    const out = []
    if (session.questions.length) unlock('revisao-feita', out)
    out.push(...checkAchievements())
    save()
    return {
      correct: session.correct,
      total: session.questions.length,
      pct: session.questions.length ? Math.round((session.correct / session.questions.length) * 100) : 0,
      mistakes: session.mistakes,
      remaining: reviewDue().length,
      achievements: out,
    }
  }

  // ---------- desafio relâmpago ----------
  function finishChallenge(score) {
    touchStreak()
    const record = score > state.challengeBest
    if (record) state.challengeBest = score
    const out = []
    if (score >= 10) unlock('relampago', out)
    out.push(...checkAchievements())
    save()
    return { score, best: state.challengeBest, record, achievements: out }
  }

  // ---------- configurações ----------
  const getSetting = k => state.settings[k]
  function setSetting(k, val) {
    state.settings[k] = val
    save()
  }

  // ---------- conquistas ----------
  function unlock(id, out) {
    if (state.achievements[id]) return
    state.achievements[id] = Date.now()
    const a = ACHIEVEMENTS.find(x => x.id === id)
    if (a) out.push(a)
  }

  function checkAchievements(ctx = {}) {
    const out = []
    const n = learnedCount()
    if (n >= 1) unlock('primeira-descoberta', out)
    if (systems.some(canQuiz)) unlock('sistema-completo', out)
    if (n >= Math.ceil(totalParts / 2)) unlock('meio-caminho', out)
    if (n >= totalParts) unlock('atlas-completo', out)
    if (ctx.passed) unlock('aprovado', out)
    if (ctx.quizPct === 100) unlock('nota-dez', out)
    if (ctx.passed && ctx.failedBefore) unlock('persistencia', out)
    if (streakCount() >= 3) unlock('sequencia-3', out)
    if (streakCount() >= 7) unlock('sequencia-7', out)
    if (allMastered()) unlock('corpo-dominado', out)
    return out
  }

  function trigger(id) {
    const out = []
    unlock(id, out)
    if (out.length) save()
    return out
  }

  const hasAchievement = id => !!state.achievements[id]

  function reset() {
    state = { ...freshState(), helpSeen: true, settings: { ...state.settings } }
    save()
  }
  function markHelpSeen() {
    state.helpSeen = true
    save()
  }

  return {
    get state() { return state },
    LEVELS, maxXP, topXP, totalParts,
    computeXP, levelInfo, learnPart, isLearned, progress, canQuiz,
    masteryOf, bestOf, learnedCount, masteredCount, allMastered, quizLength,
    buildQuiz, answer, advance, finishQuiz,
    buildReview, finishReview, reviewDue, reviewTotal,
    finishChallenge, streakCount, studiedToday,
    getSetting, setSetting,
    trigger, hasAchievement,
    reset, markHelpSeen,
  }
}
