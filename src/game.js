const SAVE_KEY = 'bodyquest-save-v1'

export const LEVELS = [
  { xp: 0, title: 'Cell Novice' },
  { xp: 120, title: 'Tissue Apprentice' },
  { xp: 300, title: 'Organ Explorer' },
  { xp: 550, title: 'System Specialist' },
  { xp: 850, title: 'Anatomy Adept' },
  { xp: 1200, title: 'Body Master' },
  { xp: 1600, title: 'Future Bioengineer' },
]

export const XP = { learn: 10, quizCorrect: 15, masteryBonus: 50 }

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function createGame(systems) {
  let state = load() ?? { xp: 0, learned: {}, mastered: {}, helpSeen: false }

  function load() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)) } catch { return null }
  }
  function save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state))
  }

  const totalParts = systems.reduce((n, s) => n + s.parts.length, 0)

  function levelInfo(xp = state.xp) {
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

  function learnPart(key) {
    if (state.learned[key]) return null
    const before = levelInfo().level
    state.learned[key] = true
    state.xp += XP.learn
    save()
    return { gained: XP.learn, leveledUp: levelInfo().level > before }
  }

  const isLearned = key => !!state.learned[key]

  function progress(sys) {
    const learned = sys.parts.filter(p => state.learned[sys.id + '/' + p.id]).length
    return { learned, total: sys.parts.length }
  }

  const canQuiz = sys => progress(sys).learned === sys.parts.length
  const masteryOf = sysId => state.mastered[sysId] ?? null
  const learnedCount = () => Object.keys(state.learned).length
  const allMastered = () => systems.every(s => (state.mastered[s.id] ?? 0) >= 80)

  function buildQuiz(sys) {
    const locate = shuffle([...sys.parts]).map(p => ({
      type: 'locate',
      partKey: sys.id + '/' + p.id,
      name: p.name,
    }))
    const pool = sys.parts.flatMap(p =>
      (p.quiz ?? []).map(q => ({ type: 'mcq', partKey: sys.id + '/' + p.id, ...q })),
    )
    const mcq = shuffle(pool).slice(0, 4)
    return { system: sys, questions: [...locate, ...mcq], i: 0, correct: 0, finished: false }
  }

  function answer(session, payload) {
    const q = session.questions[session.i]
    const correct = q.type === 'locate' ? payload === q.partKey : payload === q.answer
    if (correct) session.correct++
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
    const total = session.questions.length
    const pct = Math.round((session.correct / total) * 100)
    const passed = pct >= 80
    const already = (state.mastered[session.system.id] ?? 0) >= 80
    const before = levelInfo().level
    let gained = 0
    if (!already) {
      gained = session.correct * XP.quizCorrect + (passed ? XP.masteryBonus : 0)
      state.xp += gained
    }
    if (passed) {
      state.mastered[session.system.id] = Math.max(state.mastered[session.system.id] ?? 0, pct)
    }
    save()
    return {
      pct, passed, gained,
      correct: session.correct, total,
      leveledUp: levelInfo().level > before,
      allMastered: allMastered(),
    }
  }

  function reset() {
    state = { xp: 0, learned: {}, mastered: {}, helpSeen: true }
    save()
  }
  function markHelpSeen() {
    state.helpSeen = true
    save()
  }

  return {
    get state() { return state },
    totalParts, levelInfo, learnPart, isLearned, progress, canQuiz,
    masteryOf, learnedCount, allMastered,
    buildQuiz, answer, advance, finishQuiz,
    reset, markHelpSeen,
  }
}
