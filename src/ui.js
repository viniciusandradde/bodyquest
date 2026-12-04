// Interface do BodyQuest: barra superior, painel de sistemas, cartões de estudo,
// quiz, glossário, conquistas, avisos e janelas.
import { ACHIEVEMENTS, PASS_PCT, CHALLENGE_SECONDS, CHALLENGE_MIN_PARTS, shuffle } from './game.js'
import { ATTRIBUTION } from 'open-anatomy-3d'
import { isStandalone, isIOS, canPromptInstall, promptInstall, onInstallChange } from './pwa/install.js'

const $ = sel => document.querySelector(sel)

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const isNarrow = () => window.matchMedia?.('(max-width: 760px)').matches

// ---------- leitura em voz alta (Web Speech API) ----------
const speech = (() => {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  let voice = null
  function pickVoice() {
    if (!synth) return
    const voices = synth.getVoices()
    voice = voices.find(v => v.lang === 'pt-BR')
      ?? voices.find(v => v.lang?.toLowerCase().startsWith('pt'))
      ?? null
  }
  if (synth) {
    pickVoice()
    synth.addEventListener?.('voiceschanged', pickVoice)
  }
  return {
    supported: !!synth && typeof SpeechSynthesisUtterance !== 'undefined',
    get speaking() { return !!synth?.speaking },
    speak(text, onEnd) {
      if (!synth) return
      synth.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'pt-BR'
      if (voice) u.voice = voice
      u.rate = 0.95
      u.onend = u.onerror = () => onEnd?.()
      synth.speak(u)
    },
    stop() { synth?.cancel() },
  }
})()

export function createUI({ engine, game, systems, modelUrls }) {
  const topbar = $('#topbar')
  const panel = $('#panel')
  const infocard = $('#infocard')
  const quizhud = $('#quizhud')
  const tooltip = $('#tooltip')
  const toasts = $('#toasts')
  const backdrop = $('#modal-backdrop')
  const modal = $('#modal')
  const loader = $('#loader')
  const toolbar = $('#toolbar')
  const challengeHud = $('#challengehud')

  let quiz = null
  let quizLock = false
  let challenge = null
  let focusedSystem = null
  let savedVisibility = null
  let pendingFinale = false
  let currentCard = null // { type: 'part', key } | { type: 'system', id }
  let lastFocus = null
  const expanded = new Set()

  const sysById = id => systems.find(s => s.id === id)
  const partKey = (sys, p) => sys.id + '/' + p.id
  const partIndex = new Map(systems.flatMap(sys => sys.parts.map(part => [partKey(sys, part), { key: partKey(sys, part), system: sys, part }])))
  const partInfo = k => engine.getEntry(k) ?? partIndex.get(k)
  const busy = () => !!quiz || !!challenge

  // ---------- barra superior ----------
  function renderTopbar() {
    const li = game.levelInfo()
    const nextTxt = li.next ? `${li.xp} / ${li.next.xp} XP` : `${li.xp} XP · nível máximo`
    const unlocked = ACHIEVEMENTS.filter(a => game.hasAchievement(a.id)).length
    topbar.innerHTML = `
      <button class="btn ghost menu-btn" data-act="menu" aria-label="Abrir lista de sistemas" aria-expanded="${panel.classList.contains('open')}">☰</button>
      <div class="brand">🧬 <span>BodyQuest</span></div>
      <div class="hud" aria-label="Seu progresso">
        <span class="lvl" title="Seu nível">Nv ${li.level} · ${esc(li.title)}</span>
        <div class="xpbar" role="progressbar" aria-label="Experiência até o próximo nível"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(li.pct * 100)}">
          <div class="xpfill" style="width:${Math.round(li.pct * 100)}%"></div>
        </div>
        <span class="xptext">${nextTxt}</span>
        <span class="parts" title="Partes aprendidas">${game.learnedCount()}/${game.totalParts} partes</span>
        <span class="streak ${game.studiedToday() ? 'on' : ''}" title="Dias seguidos estudando${game.studiedToday() ? '' : ' (estude hoje para manter!)'}">🔥 ${game.streakCount()}</span>
      </div>
      <div class="actions">
        <button class="btn play" data-act="play" aria-label="Jogar: desafios e revisão">🎮<span class="lbl"> Jogar</span>${game.reviewDue().length ? `<span class="pill">${game.reviewDue().length}</span>` : ''}</button>
        <button class="btn ghost" data-act="achievements" aria-label="Conquistas">🏅<span class="lbl"> ${unlocked}/${ACHIEVEMENTS.length}</span></button>
        <button class="btn ghost" data-act="glossary" aria-label="Glossário">📖<span class="lbl"> Glossário</span></button>
        <button class="btn ghost" data-act="reset-view" aria-label="Voltar a câmera para o início">⟲<span class="lbl"> Vista</span></button>
        <button class="btn ghost" data-act="settings" aria-label="Configurações">⚙</button>
        <button class="btn ghost" data-act="help" aria-label="Ajuda">?</button>
      </div>`
  }
  topbar.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'help') showHelp()
    else if (act === 'glossary') showGlossary()
    else if (act === 'achievements') showAchievements()
    else if (act === 'menu') togglePanel()
    else if (act === 'play') { if (!busy()) showPlayMenu() }
    else if (act === 'settings') { if (!busy()) showSettings() }
    else if (act === 'reset-view') { deselect(); engine.resetView() }
  })

  function togglePanel(force) {
    const open = force ?? !panel.classList.contains('open')
    panel.classList.toggle('open', open)
    topbar.querySelector('[data-act="menu"]')?.setAttribute('aria-expanded', String(open))
  }

  // ---------- painel de sistemas ----------
  function quizButton(sys) {
    const mastery = game.masteryOf(sys.id)
    if (mastery != null) {
      return `<button class="btn quiz mastered" data-quiz="${sys.id}" aria-label="Refazer quiz de ${esc(sys.name)}, melhor nota ${mastery}%">🏆 ${mastery}%</button>`
    }
    if (game.canQuiz(sys)) {
      return `<button class="btn quiz ready" data-quiz="${sys.id}">Quiz</button>`
    }
    return `<button class="btn quiz locked" disabled title="Aprenda todas as partes primeiro" aria-label="Quiz bloqueado: aprenda todas as partes primeiro">🔒 Quiz</button>`
  }

  function renderPanel() {
    const rows = systems.map(sys => {
      const pr = game.progress(sys)
      const visible = engine.isSystemVisible(sys.id)
      const open = expanded.has(sys.id)
      const parts = open ? `
        <ul class="partlist" id="parts-${sys.id}">
          ${sys.parts.map(p => {
            const key = partKey(sys, p)
            const learned = game.isLearned(key)
            const inScene = engine.hasEntry(key)
            return `<li><button class="partbtn ${learned ? 'learned' : ''} ${inScene ? '' : 'noscene'}" data-part="${key}" ${inScene ? '' : 'title="Esta parte só aparece no modo realista"'}>
              <span class="pmark" aria-hidden="true">${learned ? '✓' : '○'}</span>${esc(p.name)}
              <span class="sr-only">${learned ? '(aprendida)' : '(nova)'}</span></button></li>`
          }).join('')}
        </ul>` : ''
      return `
        <div class="sysrow ${open ? 'open' : ''}" data-sys="${sys.id}">
          <button class="eye ${visible ? 'on' : ''}" data-eye="${sys.id}"
            aria-pressed="${visible}" aria-label="${visible ? 'Ocultar' : 'Mostrar'} ${esc(sys.name)}">${visible ? '👁' : '◌'}</button>
          <span class="dot" style="background:${sys.color}" aria-hidden="true"></span>
          <button class="sysname" data-focus="${sys.id}" title="${esc(sys.tagline ?? '')}">${esc(sys.name)}</button>
          <button class="caret" data-expand="${sys.id}" aria-expanded="${open}" aria-controls="parts-${sys.id}"
            aria-label="${open ? 'Esconder' : 'Ver'} partes de ${esc(sys.name)}">
            <span class="prog">${pr.learned}/${pr.total}</span> <span aria-hidden="true">${open ? '▴' : '▾'}</span>
          </button>
          ${quizButton(sys)}
          <div class="minibar" aria-hidden="true"><div style="width:${pr.total ? Math.round((pr.learned / pr.total) * 100) : 0}%;background:${sys.color}"></div></div>
          ${parts}
        </div>`
    }).join('')
    panel.innerHTML = `
      <div class="panel-head">
        <span>Sistemas do corpo</span>
        <button class="btn ghost small close-panel" data-act="close-panel" aria-label="Fechar lista">✕</button>
      </div>
      <div class="panel-body">${rows}</div>
      <div class="panel-foot">
        <button class="btn ghost small" data-act="show-all">Mostrar todos</button>
        <span class="hint">Toque ou clique em um órgão</span>
      </div>`
  }

  panel.addEventListener('click', e => {
    if (busy()) return
    if (e.target.closest('[data-act="close-panel"]')) { togglePanel(false); return }
    const eye = e.target.closest('[data-eye]')
    if (eye) {
      const id = eye.dataset.eye
      engine.setSystemVisible(id, !engine.isSystemVisible(id))
      refreshLabels()
      renderPanel()
      panel.querySelector(`[data-eye="${id}"]`)?.focus()
      return
    }
    const exp = e.target.closest('[data-expand]')
    if (exp) {
      const id = exp.dataset.expand
      expanded.has(id) ? expanded.delete(id) : expanded.add(id)
      renderPanel()
      panel.querySelector(`[data-expand="${id}"]`)?.focus()
      return
    }
    const part = e.target.closest('[data-part]')
    if (part) {
      const entry = partInfo(part.dataset.part)
      if (entry) {
        engine.setSystemVisible(entry.system.id, true)
        if (engine.hasEntry(entry.key)) engine.setPartHidden(entry.key, false)
        selectPart(entry)
        if (isNarrow()) togglePanel(false)
      }
      return
    }
    const foc = e.target.closest('[data-focus]')
    if (foc) {
      openSystem(foc.dataset.focus)
      if (isNarrow()) togglePanel(false)
      return
    }
    const qz = e.target.closest('[data-quiz]')
    if (qz) {
      const sys = sysById(qz.dataset.quiz)
      if (sys) startQuiz(sys)
      return
    }
    if (e.target.closest('[data-act="show-all"]')) {
      engine.showAllSystems()
      focusedSystem = null
      refreshLabels()
      renderPanel()
    }
  })

  // ---------- cartões ----------
  function selectPart(entry) {
    engine.select(engine.hasEntry(entry.key) ? entry.key : null)
    showPart(entry)
  }

  function openSystem(id) {
    const sys = sysById(id)
    if (!sys) return
    engine.soloSystem(id)
    engine.select(null)
    engine.focusSystem(id)
    focusedSystem = id
    expanded.add(id)
    showSystem(sys)
    refreshLabels()
    renderPanel()
  }

  function rewardLearn(entry) {
    const r = game.learnPart(entry.key)
    if (!r) return
    toast(`+${r.gained} XP · ${entry.part.name} aprendido!`, 'xp')
    if (r.leveledUp) celebrateLevel()
    announceAchievements(r.achievements)
    renderTopbar()
    renderPanel()
  }

  function speakButton(id) {
    return speech.supported
      ? `<button class="btn ghost small speak" data-speak="${id}" aria-label="Ouvir este cartão em voz alta">🔊 Ouvir</button>`
      : ''
  }

  function showPart(entry) {
    const { system, part } = entry
    rewardLearn(entry)
    speech.stop()
    currentCard = { type: 'part', key: entry.key }
    const idx = system.parts.indexOf(part)
    const prev = system.parts[idx - 1]
    const next = system.parts[idx + 1]
    const quizReady = game.canQuiz(system)
    infocard.innerHTML = `
      <button class="close" data-close aria-label="Fechar cartão">✕</button>
      <button class="sys-tag" data-open-system="${system.id}" style="color:${system.color}">● ${esc(system.name)}</button>
      <h2 id="card-title">${esc(part.name)}</h2>
      <div class="card-row">
        <span class="learned-badge">✓ Aprendido</span>
        <span class="card-tools">
          ${engine.hasEntry(entry.key) ? '<button class="btn ghost small" data-hide-part aria-label="Esconder esta parte para ver o que está atrás">✂ Esconder</button>' : ''}
          ${speakButton('part')}
        </span>
      </div>
      ${engine.hasEntry(entry.key) ? '' : '<p class="hint">Esta parte aparece no 3D só no modo realista (⚙ Configurações).</p>'}
      <h3>O que faz</h3>
      <p>${esc(part.info.function)}</p>
      <h3>Curiosidades</h3>
      <ul>${(part.info.facts ?? []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <div class="bio-box">
        <h3>🔬 Ciência e tecnologia</h3>
        <p>${esc(part.info.bioengineering)}</p>
      </div>
      ${part.info.healthTip ? `
      <div class="health-box">
        <h3>💚 Cuide-se</h3>
        <p>${esc(part.info.healthTip)}</p>
      </div>` : ''}
      <div class="card-nav">
        ${prev ? `<button class="btn ghost small" data-goto="${partKey(system, prev)}">← ${esc(prev.name)}</button>` : '<span></span>'}
        ${next ? `<button class="btn ghost small" data-goto="${partKey(system, next)}">${esc(next.name)} →</button>` : '<span></span>'}
      </div>
      ${quizReady ? `<button class="btn primary wide" data-quiz-card="${system.id}">🎯 Fazer o quiz: ${esc(system.name)}</button>` : `
        <p class="hint center">Faltam ${system.parts.length - game.progress(system).learned} parte(s) para liberar o quiz deste sistema.</p>`}`
    infocard.classList.remove('hidden')
    infocard.scrollTop = 0
  }

  function showSystem(sys) {
    speech.stop()
    currentCard = { type: 'system', id: sys.id }
    const pr = game.progress(sys)
    const best = game.bestOf(sys.id)
    infocard.innerHTML = `
      <button class="close" data-close aria-label="Fechar cartão">✕</button>
      <div class="sys-tag" style="color:${sys.color}">● Sistema do corpo</div>
      <h2 id="card-title">${esc(sys.name)}</h2>
      <p class="tagline">${esc(sys.tagline ?? '')}</p>
      <div class="card-row">
        <span class="learned-badge">${pr.learned}/${pr.total} partes aprendidas</span>
        ${speakButton('system')}
      </div>
      <p>${esc(sys.intro ?? '')}</p>
      ${sys.bncc?.length ? `<div class="chips" aria-label="Habilidades da BNCC">${sys.bncc.map(c => `<span class="chip" title="Habilidade da Base Nacional Comum Curricular">BNCC ${esc(c)}</span>`).join('')}</div>` : ''}
      <h3>Partes</h3>
      <ul class="card-parts">
        ${sys.parts.map(p => {
          const key = partKey(sys, p)
          return `<li><button class="partbtn ${game.isLearned(key) ? 'learned' : ''}" data-goto="${key}">
            <span class="pmark" aria-hidden="true">${game.isLearned(key) ? '✓' : '○'}</span>${esc(p.name)}</button></li>`
        }).join('')}
      </ul>
      ${sys.glossary?.length ? `
        <h3>Palavras importantes</h3>
        <dl class="mini-gloss">${sys.glossary.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.def)}</dd>`).join('')}</dl>` : ''}
      ${game.canQuiz(sys)
        ? `<button class="btn primary wide" data-quiz-card="${sys.id}">🎯 ${best ? 'Refazer' : 'Fazer'} o quiz</button>`
        : '<p class="hint center">Aprenda todas as partes para liberar o quiz.</p>'}
      ${best ? `<p class="hint center">Melhor resultado: ${best.correct}/${best.total} (${best.pct}%)</p>` : ''}`
    infocard.classList.remove('hidden')
    infocard.scrollTop = 0
  }

  function cardSpeechText() {
    if (!currentCard) return ''
    if (currentCard.type === 'part') {
      const { part } = partInfo(currentCard.key)
      const i = part.info
      return [part.name, i.function, 'Curiosidades.', ...(i.facts ?? []), 'Ciência e tecnologia.', i.bioengineering, i.healthTip ? 'Cuide-se. ' + i.healthTip : ''].join(' ')
    }
    const sys = sysById(currentCard.id)
    return [sys.name, sys.tagline, sys.intro].join('. ')
  }

  function hideInfo() {
    speech.stop()
    currentCard = null
    infocard.classList.add('hidden')
  }
  function deselect() {
    engine.select(null)
    hideInfo()
  }

  infocard.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { deselect(); return }
    if (e.target.closest('[data-hide-part]') && currentCard?.type === 'part') {
      engine.setPartHidden(currentCard.key, true)
      deselect()
      announceAchievements(game.trigger('dissecacao'))
      toast('Parte escondida. Use "Mostrar escondidas" para trazê-la de volta.')
      renderTopbar()
      renderToolbar()
      return
    }
    const sp = e.target.closest('[data-speak]')
    if (sp) {
      if (speech.speaking) { speech.stop(); sp.textContent = '🔊 Ouvir'; return }
      sp.textContent = '⏹ Parar'
      speech.speak(cardSpeechText(), () => { sp.textContent = '🔊 Ouvir' })
      announceAchievements(game.trigger('bons-ouvidos'))
      renderTopbar()
      return
    }
    const go = e.target.closest('[data-goto]')
    if (go) {
      const entry = partInfo(go.dataset.goto)
      if (entry) {
        if (engine.hasEntry(entry.key)) { engine.setSystemVisible(entry.system.id, true); engine.setPartHidden(entry.key, false) }
        selectPart(entry)
      }
      return
    }
    const os = e.target.closest('[data-open-system]')
    if (os) { openSystem(os.dataset.openSystem); return }
    const qz = e.target.closest('[data-quiz-card]')
    if (qz) {
      const sys = sysById(qz.dataset.quizCard)
      if (sys) startQuiz(sys)
    }
  })

  // ---------- eventos do motor 3D ----------
  engine.onPartClick = entry => {
    if (challenge) { handleChallengeClick(entry); return }
    if (quiz) { handleQuizClick(entry); return }
    if (!entry) { deselect(); return }
    selectPart(entry)
  }
  engine.onPartHover = (entry, e) => {
    if (busy() || !entry || !e) { tooltip.classList.add('hidden'); return }
    tooltip.textContent = entry.part.name + (game.isLearned(entry.key) ? ' ✓' : '')
    tooltip.style.left = e.clientX + 14 + 'px'
    tooltip.style.top = e.clientY + 10 + 'px'
    tooltip.classList.remove('hidden')
  }

  // ---------- quiz ----------
  function startQuiz(sys) {
    closeModal({ silent: true })
    quiz = game.buildQuiz(sys, { canLocate: k => engine.hasEntry(k) })
    quizLock = false
    savedVisibility = engine.getVisibility()
    engine.showHiddenParts()
    engine.setLabels([])
    engine.soloSystem(sys.id)
    deselect()
    engine.focusSystem(sys.id)
    tooltip.classList.add('hidden')
    togglePanel(false)
    renderQuestion()
    quizhud.classList.remove('hidden')
    panel.classList.add('disabled')
    toolbar.classList.add('hidden')
  }

  function startReview() {
    closeModal({ silent: true })
    const session = game.buildReview()
    if (!session.questions.length) { toast('Nada para revisar agora. Volte amanhã!'); return }
    quiz = session
    quizLock = false
    savedVisibility = null
    deselect()
    togglePanel(false)
    renderQuestion()
    quizhud.classList.remove('hidden')
    panel.classList.add('disabled')
    toolbar.classList.add('hidden')
  }

  function quizTop() {
    const dots = quiz.questions.map((_, idx) =>
      `<span class="qdot ${idx < quiz.i ? 'done' : idx === quiz.i ? 'cur' : ''}"></span>`).join('')
    return `
      <div class="quiz-top">
        <span class="quiz-sys" style="color:${quiz.system?.color ?? 'var(--accent)'}">${quiz.isReview ? '🧠 Revisão inteligente' : `Quiz: ${esc(quiz.system.name)}`}</span>
        <div class="qdots" aria-label="Pergunta ${quiz.i + 1} de ${quiz.questions.length}">${dots}</div>
        <button class="btn ghost small" data-quit>Sair</button>
      </div>`
  }

  function renderQuestion() {
    const q = quiz.questions[quiz.i]
    if (q.type === 'locate') {
      quizhud.innerHTML = `
        <div class="quiz-card">
          ${quizTop()}
          <div class="quiz-q" id="quiz-q">🔍 Encontre e toque em: <b>${esc(q.name)}</b></div>
          <div class="quiz-hint">Gire e aproxime o corpo à vontade, depois toque na parte.
            <button class="btn ghost small" data-dunno>Não sei 🤔</button></div>
          <div class="quiz-feedback-slot" role="status" aria-live="polite"></div>
        </div>`
    } else {
      quizhud.innerHTML = `
        <div class="quiz-card">
          ${quizTop()}
          ${quiz.isReview ? `<div class="quiz-part">${esc(q.partName)}</div>` : ''}
          <div class="quiz-q" id="quiz-q">${esc(q.question)}</div>
          <div class="quiz-opts" role="group" aria-labelledby="quiz-q">
            ${q.choices.map((c, i) => `<button class="opt" data-opt="${i}"><span class="optn">${i + 1}</span>${esc(c)}</button>`).join('')}
          </div>
          <div class="quiz-feedback-slot" role="status" aria-live="polite"></div>
        </div>`
      quizhud.querySelector('.opt')?.focus({ preventScroll: true })
    }
  }

  function chooseOption(idx) {
    if (quizLock || !quiz) return
    const q = quiz.questions[quiz.i]
    if (q.type !== 'mcq') return
    quizLock = true
    const { correct } = game.answer(quiz, idx)
    quizhud.querySelectorAll('.opt').forEach((b, i) => {
      b.disabled = true
      if (i === q.answer) b.classList.add('correct')
      if (i === idx && !correct) b.classList.add('wrong')
    })
    showFeedback(correct, q.explain)
  }

  quizhud.addEventListener('click', e => {
    if (e.target.closest('[data-quit]')) { confirmQuit(); return }
    if (e.target.closest('[data-next]')) { nextStep(); return }
    if (e.target.closest('[data-dunno]')) { dunno(); return }
    const opt = e.target.closest('[data-opt]')
    if (opt) chooseOption(Number(opt.dataset.opt))
  })

  function dunno() {
    if (quizLock || !quiz) return
    const q = quiz.questions[quiz.i]
    if (q.type !== 'locate') return
    quizLock = true
    game.answer(quiz, null)
    engine.flash(q.partKey, 0x2ecc71, 2500)
    showFeedback(false, `Sem problema! A parte "${q.name}" está brilhando em verde.`)
  }

  function handleQuizClick(entry) {
    if (quizLock || !entry || !quiz) return
    const q = quiz.questions[quiz.i]
    if (q.type !== 'locate') return
    quizLock = true
    const { correct } = game.answer(quiz, entry.key)
    engine.flash(entry.key, correct ? 0x2ecc71 : 0xe74c3c, 2000)
    if (!correct) engine.flash(q.partKey, 0x2ecc71, 2500)
    showFeedback(
      correct,
      correct
        ? `Isso mesmo, é a parte "${q.name}".`
        : `Você tocou em "${entry.part.name}". A parte "${q.name}" está brilhando em verde.`,
    )
  }

  function showFeedback(correct, explain) {
    const slot = quizhud.querySelector('.quiz-feedback-slot')
    if (!slot) return
    const last = quiz.i + 1 >= quiz.questions.length
    slot.innerHTML = `
      <div class="quiz-feedback ${correct ? 'good' : 'bad'}">
        ${correct ? '✓ Acertou! ' : '✗ Quase! '}${esc(explain ?? '')}
      </div>
      <button class="btn primary next" data-next>${last ? 'Ver resultado' : 'Próxima'} →</button>`
    slot.querySelector('[data-next]')?.focus({ preventScroll: true })
  }

  function nextStep() {
    if (!quiz || !quizLock) return
    quizLock = false
    const next = game.advance(quiz)
    if (!next) {
      if (quiz.isReview) {
        const r = game.finishReview(quiz)
        endQuiz()
        showReviewResults(r)
        return
      }
      const sys = quiz.system
      const r = game.finishQuiz(quiz)
      endQuiz()
      showResults(sys, r)
      return
    }
    renderQuestion()
  }

  function confirmQuit() {
    openModal(`
      <h2 id="modal-title">Sair ${quiz?.isReview ? 'da revisão' : 'do quiz'}?</h2>
      <p>${quiz?.isReview ? 'Você pode continuar a revisão depois.' : 'As respostas deste quiz não serão salvas. Você pode tentar de novo quando quiser.'}</p>
      <div class="modal-row">
        <button class="btn ghost" data-close-modal>Continuar no quiz</button>
        <button class="btn danger" data-quit-confirm>Sair</button>
      </div>`)
  }

  function endQuiz() {
    const wasReview = quiz?.isReview
    quizhud.classList.add('hidden')
    panel.classList.remove('disabled')
    toolbar.classList.remove('hidden')
    if (!isNarrow()) togglePanel(true)
    if (savedVisibility) engine.setVisibility(savedVisibility)
    savedVisibility = null
    quiz = null
    quizLock = false
    renderPanel()
    renderTopbar()
    refreshLabels()
    if (!wasReview) engine.resetView()
  }

  function showReviewResults(r) {
    openModal(`
      <div class="result ${r.pct >= PASS_PCT ? 'pass' : 'fail'}">
        <div class="result-emoji" aria-hidden="true">🧠</div>
        <h2 id="modal-title">Revisão concluída!</h2>
        <p>${r.correct} de ${r.total} acertos (${r.pct}%)</p>
        <p class="hint">${r.remaining ? `Ainda há ${r.remaining} pergunta(s) para revisar hoje.` : 'As perguntas que você acertou voltam daqui a alguns dias, para fixar na memória.'}</p>
      </div>
      ${r.mistakes.length ? `
        <details class="review">
          <summary>Ver ${r.mistakes.length === 1 ? 'o erro' : `os ${r.mistakes.length} erros`}</summary>
          <ul>${r.mistakes.map(m => mistakeHTML(m, null)).join('')}</ul>
        </details>` : ''}
      <div class="modal-row">
        ${r.remaining ? '<button class="btn ghost" data-review-start>↻ Continuar revisando</button>' : ''}
        <button class="btn primary" data-close-modal>Continuar</button>
      </div>`)
    announceAchievements(r.achievements)
    renderTopbar()
  }

  function mistakeHTML(m, sys) {
    const q = m.q
    if (q.type === 'locate') {
      const given = m.given ? engine.getEntry(m.given)?.part.name : null
      return `<li><b>Encontrar: ${esc(q.name)}</b><br>
        <span class="bad">${given ? `Você tocou em: ${esc(given)}` : 'Você pediu ajuda'}</span><br>
        <span class="muted">Dica: abra o cartão de "${esc(q.name)}" na lista${sys ? ` do ${esc(sys.name)}` : ''}.</span></li>`
    }
    return `<li>${q.partName ? `<span class="muted">${esc(q.partName)}</span><br>` : ''}<b>${esc(q.question)}</b><br>
      <span class="bad">Sua resposta: ${esc(q.choices[m.given] ?? '')}</span><br>
      <span class="good">Resposta certa: ${esc(q.choices[q.answer])}</span><br>
      <span class="muted">${esc(q.explain ?? '')}</span></li>`
  }

  function showResults(sys, r) {
    pendingFinale = r.allMastered && r.passed && r.achievements.some(a => a.id === 'corpo-dominado')
    openModal(`
      <div class="result ${r.passed ? 'pass' : 'fail'}">
        <div class="result-emoji" aria-hidden="true">${r.passed ? '🏆' : '📚'}</div>
        <h2 id="modal-title">${r.passed ? (r.pct === 100 ? 'Nota 10! Sistema dominado!' : 'Sistema dominado!') : 'Continue estudando!'}</h2>
        <p>${esc(sys.name)}: ${r.correct} de ${r.total} acertos (${r.pct}%)</p>
        ${r.gained ? `<p class="xpgain">+${r.gained} XP</p>` : (r.improved ? '' : `<p class="hint">Seu melhor resultado continua ${r.best.correct}/${r.best.total}. Supere para ganhar mais XP!</p>`)}
        ${r.passed ? '' : `<p class="hint">Você precisa de ${PASS_PCT}% para dominar um sistema. Revise as partes e tente de novo.</p>`}
      </div>
      ${r.mistakes.length ? `
        <details class="review" ${r.passed ? '' : 'open'}>
          <summary>Revisar ${r.mistakes.length === 1 ? 'o erro' : `os ${r.mistakes.length} erros`}</summary>
          <ul>${r.mistakes.map(m => mistakeHTML(m, sys)).join('')}</ul>
        </details>` : ''}
      <div class="modal-row">
        <button class="btn ghost" data-retry="${sys.id}">↻ Tentar de novo</button>
        <button class="btn primary" data-close-modal>Continuar</button>
      </div>`)
    if (r.passed) confetti()
    if (r.leveledUp) celebrateLevel()
    announceAchievements(r.achievements)
  }

  window.addEventListener('keydown', e => {
    const modalOpen = !backdrop.classList.contains('hidden')
    if (e.key === 'Escape') {
      if (modalOpen) closeModal()
      else if (challenge) endChallenge(true)
      else if (quiz) confirmQuit()
      else if (panel.classList.contains('open')) togglePanel(false)
      else deselect()
      return
    }
    if (modalOpen && e.key === 'Tab') { trapFocus(e); return }
    if (!quiz || modalOpen) return
    if (/^[1-4]$/.test(e.key) && !quizLock) chooseOption(Number(e.key) - 1)
    if (e.key === 'Enter' && quizLock && document.activeElement?.dataset?.next === undefined) nextStep()
  })

  // ---------- avisos (toasts) ----------
  function toast(msg, cls = '') {
    const t = document.createElement('div')
    t.className = 'toast ' + cls
    t.textContent = msg
    toasts.appendChild(t)
    requestAnimationFrame(() => t.classList.add('show'))
    setTimeout(() => {
      t.classList.remove('show')
      setTimeout(() => t.remove(), 400)
    }, 3000)
  }

  function celebrateLevel() {
    const li = game.levelInfo()
    toast(`⬆ Nível ${li.level}: ${li.title}!`, 'level')
    confetti()
  }

  function announceAchievements(list = []) {
    for (const a of list) toast(`${a.icon} Conquista: ${a.title}`, 'level')
  }

  function confetti() {
    if (reducedMotion()) return
    const colors = systems.map(s => s.color)
    const box = document.createElement('div')
    box.className = 'confetti'
    box.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('i')
      c.style.left = Math.random() * 100 + '%'
      c.style.background = colors[i % colors.length]
      c.style.animationDelay = Math.random() * 0.4 + 's'
      c.style.animationDuration = 1.6 + Math.random() * 1.2 + 's'
      c.style.transform = `rotate(${Math.random() * 360}deg)`
      box.appendChild(c)
    }
    document.body.appendChild(box)
    setTimeout(() => box.remove(), 3400)
  }

  // ---------- janelas (modais) ----------
  function openModal(html) {
    if (backdrop.classList.contains('hidden')) lastFocus = document.activeElement
    modal.innerHTML = html
    backdrop.classList.remove('hidden')
    const first = modal.querySelector('input, .btn.primary, button')
    first?.focus({ preventScroll: true })
  }
  function closeModal({ silent = false } = {}) {
    if (backdrop.classList.contains('hidden')) return
    backdrop.classList.add('hidden')
    modal.innerHTML = ''
    if (!silent) lastFocus?.focus?.({ preventScroll: true })
    if (pendingFinale && !silent) {
      pendingFinale = false
      showGrandFinale()
    }
  }
  function trapFocus(e) {
    const items = [...modal.querySelectorAll('button, input, summary, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop || e.target.closest('[data-close-modal]')) closeModal()
  })
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-reset-confirm]')) {
      game.reset()
      pendingFinale = false
      closeModal()
      deselect()
      renderTopbar()
      renderPanel()
      toast('Progresso apagado. Bora recomeçar!')
      return
    }
    if (e.target.closest('[data-reset]')) { confirmReset(); return }
    if (e.target.closest('[data-quit-confirm]')) { closeModal({ silent: true }); endQuiz(); return }
    if (e.target.closest('[data-review-start]')) { pendingFinale = false; startReview(); return }
    if (e.target.closest('[data-challenge-start]')) { startChallenge(); return }
    if (e.target.closest('[data-certificate]')) { showCertificate(); return }
    if (e.target.closest('[data-print]')) { printCertificate(); return }
    if (e.target.closest('[data-install]')) {
      promptInstall().then(ok => {
        if (ok) toast('📲 BodyQuest instalado! Procure o ícone na tela inicial.')
        if (modal.querySelector('[data-install]')) showSettings()
      })
      return
    }
    const setting = e.target.closest('[data-setting]')
    if (setting) { applySetting(setting.dataset.setting, setting.dataset.value); return }
    const retry = e.target.closest('[data-retry]')
    if (retry) {
      const sys = sysById(retry.dataset.retry)
      pendingFinale = false
      if (sys) startQuiz(sys)
    }
  })
  modal.addEventListener('input', e => {
    if (e.target.matches('#gloss-search')) filterGlossary(e.target.value)
  })

  function showHelp() {
    openModal(`
      <h2 id="modal-title">🧬 Bem-vindo ao BodyQuest!</h2>
      <p>Explore o corpo humano em 3D, sistema por sistema, e vire especialista.</p>
      <ol class="help-steps">
        <li><b>Explore.</b> Arraste para girar e use a roda do mouse (ou dois dedos) para aproximar. No painel você mostra, esconde ou abre cada sistema.</li>
        <li><b>Aprenda.</b> Toque em um órgão (ou escolha na lista do painel) para abrir o cartão. Ler o cartão dá XP. Use 🔊 para ouvir o texto.</li>
        <li><b>Domine.</b> Aprenda todas as partes de um sistema para liberar o quiz. Acerte ${PASS_PCT}% ou mais para dominar o sistema.</li>
      </ol>
      <p>Domine os ${systems.length} sistemas para ir de <b>Célula Curiosa</b> até <b>Cientista do Futuro</b>. Ganhe conquistas pelo caminho! 🏅</p>
      <p class="hint">Atalhos: <kbd>1</kbd>–<kbd>4</kbd> respondem o quiz, <kbd>Enter</kbd> avança, <kbd>Esc</kbd> fecha.
        Seu progresso fica salvo só neste navegador, nenhum dado pessoal é enviado.</p>
      <div class="modal-row spread">
        <button class="btn ghost danger small" data-reset>Apagar progresso</button>
        <button class="btn primary" data-close-modal>Começar a explorar</button>
      </div>
      <p class="credits">Projeto de código aberto (licença MIT), baseado no BodyQuest original de Max Lagrell.
        ${creditsHTML()}</p>`)
  }

  function confirmReset() {
    openModal(`
      <h2 id="modal-title">Apagar todo o progresso?</h2>
      <p>Todo o XP, as partes aprendidas, os quizzes e as conquistas serão apagados deste navegador.</p>
      <div class="modal-row">
        <button class="btn ghost" data-close-modal>Cancelar</button>
        <button class="btn danger" data-reset-confirm>Apagar tudo</button>
      </div>`)
  }

  const glossaryItems = () => systems
    .flatMap(s => (s.glossary ?? []).map(g => ({ ...g, sys: s })))
    .sort((a, b) => a.term.localeCompare(b.term, 'pt-BR'))

  const normalize = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  function showGlossary() {
    const items = glossaryItems()
    openModal(`
      <h2 id="modal-title">📖 Glossário</h2>
      <p class="hint">${items.length} palavras importantes para estudar o corpo humano.</p>
      <input id="gloss-search" type="search" placeholder="Buscar palavra..." aria-label="Buscar no glossário" autocomplete="off">
      <dl class="glossary">
        ${items.map(g => `
          <div class="gitem" data-term="${esc(normalize(g.term + ' ' + g.def))}">
            <dt>${esc(g.term)} <span class="gsys" style="color:${g.sys.color}">${esc(g.sys.name)}</span></dt>
            <dd>${esc(g.def)}</dd>
          </div>`).join('')}
      </dl>
      <p class="hint gempty hidden">Nenhuma palavra encontrada.</p>
      <div class="modal-row"><button class="btn primary" data-close-modal>Fechar</button></div>`)
    modal.classList.add('wide')
    announceAchievements(game.trigger('dicionario-vivo'))
    renderTopbar()
  }

  function filterGlossary(text) {
    const q = normalize(text.trim())
    let shown = 0
    modal.querySelectorAll('.gitem').forEach(el => {
      const ok = !q || el.dataset.term.includes(q)
      el.classList.toggle('hidden', !ok)
      if (ok) shown++
    })
    modal.querySelector('.gempty')?.classList.toggle('hidden', shown > 0)
  }

  function showAchievements() {
    const li = game.levelInfo()
    openModal(`
      <h2 id="modal-title">🏅 Conquistas</h2>
      <p>Nível ${li.level}: <b>${esc(li.title)}</b> · ${li.xp} XP ·
        ${game.masteredCount()}/${systems.length} sistemas dominados</p>
      <ul class="badges">
        ${ACHIEVEMENTS.map(a => {
          const got = game.hasAchievement(a.id)
          return `<li class="badge ${got ? 'got' : ''}">
            <span class="bicon" aria-hidden="true">${got ? a.icon : '🔒'}</span>
            <span><b>${esc(a.title)}</b><br><span class="muted">${esc(a.desc)}</span></span>
            <span class="sr-only">${got ? 'desbloqueada' : 'bloqueada'}</span>
          </li>`
        }).join('')}
      </ul>
      ${game.allMastered() ? '<button class="btn primary wide" data-certificate>🎓 Gerar meu certificado</button>' : `<p class="hint">Domine todos os sistemas para ganhar um certificado. 🎓</p>`}
      <h3 class="levels-head">Níveis</h3>
      <ol class="levels">
        ${game.LEVELS.map((l, i) => `<li class="${i + 1 <= li.level ? 'got' : ''}"><span>${esc(l.title)}</span><span class="muted">${l.xp} XP</span></li>`).join('')}
      </ol>
      <div class="modal-row"><button class="btn primary" data-close-modal>Fechar</button></div>`)
    modal.classList.add('wide')
  }

  // remove a classe "wide" quando a janela fecha
  new MutationObserver(() => {
    if (backdrop.classList.contains('hidden')) modal.classList.remove('wide')
  }).observe(backdrop, { attributes: true, attributeFilter: ['class'] })

  function showGrandFinale() {
    confetti()
    openModal(`
      <div class="result pass">
        <div class="result-emoji" aria-hidden="true">🎓</div>
        <h2 id="modal-title">Você dominou todos os sistemas!</h2>
        <p>Agora você conhece o corpo humano por dentro. Próximas paradas para quem quer ser cientista:
          as células, o DNA e como os sistemas trabalham juntos.</p>
        <div class="modal-row">
          <button class="btn ghost" data-certificate>🎓 Ver certificado</button>
          <button class="btn primary" data-close-modal>🎉 Incrível!</button>
        </div>
      </div>`)
  }

  // ---------- créditos dos modelos 3D (obrigatório pela licença CC BY 4.0) ----------
  function creditsHTML() {
    return `<br><b>Modelos 3D:</b> ${esc(ATTRIBUTION)} Cores e estruturas exibidas adaptadas pelo BodyQuest.
      <a href="https://creativecommons.org/licenses/by/4.0/deed.pt_BR" target="_blank" rel="noopener">Licença CC BY 4.0</a>.`
  }
  $('#credits-link')?.addEventListener('click', e => {
    e.preventDefault()
    openModal(`
      <h2 id="modal-title">Créditos</h2>
      <p>BodyQuest é um projeto de código aberto (licença MIT), baseado no BodyQuest original de Max Lagrell.</p>
      <p class="credits">${creditsHTML()}</p>
      <p class="hint">Os modelos são para educação e visualização. Não servem para diagnóstico.</p>
      <div class="modal-row"><button class="btn primary" data-close-modal>Fechar</button></div>`)
  })

  // ---------- ferramentas de exploração ----------
  function refreshLabels() {
    if (!game.getSetting('labels') || busy()) { engine.setLabels([]); return }
    const ids = focusedSystem && engine.isSystemVisible(focusedSystem)
      ? [focusedSystem]
      : systems.filter(s => engine.isSystemVisible(s.id)).map(s => s.id)
    const keys = systems
      .filter(s => ids.includes(s.id))
      .flatMap(s => s.parts.map(p => partKey(s, p)))
      .filter(k => engine.hasEntry(k))
    engine.setLabels(keys)
  }

  function renderToolbar() {
    const labels = game.getSetting('labels')
    const skin = engine.hasEntry('senses/skin') && engine.getEntry('senses/skin').object.visible && engine.isSystemVisible('senses')
    const hidden = engine.hiddenCount
    toolbar.innerHTML = `
      <button class="btn ghost small ${labels ? 'on' : ''}" data-tool="labels" aria-pressed="${labels}">🏷 Rótulos</button>
      ${engine.hasEntry('senses/skin') ? `<button class="btn ghost small ${skin ? 'on' : ''}" data-tool="skin" aria-pressed="${skin}">🧍 Pele</button>` : ''}
      ${hidden ? `<button class="btn ghost small" data-tool="unhide">↺ Mostrar escondidas (${hidden})</button>` : ''}`
  }
  toolbar.addEventListener('click', e => {
    const tool = e.target.closest('[data-tool]')?.dataset.tool
    if (!tool || busy()) return
    if (tool === 'labels') { game.setSetting('labels', !game.getSetting('labels')); refreshLabels() }
    if (tool === 'skin') {
      const e2 = engine.getEntry('senses/skin')
      const show = !(e2.object.visible && engine.isSystemVisible('senses'))
      if (show) engine.setSystemVisible('senses', true)
      engine.setPartHidden('senses/skin', !show)
      renderPanel()
    }
    if (tool === 'unhide') engine.showHiddenParts()
    renderToolbar()
  })

  // ---------- menu Jogar ----------
  function locatablePool() {
    return systems.flatMap(s => s.parts
      .map(p => partKey(s, p))
      .filter(k => game.isLearned(k) && engine.hasEntry(k) && engine.isSystemVisible(s.id) && engine.getEntry(k).object.visible && k !== 'senses/skin'))
  }

  function showPlayMenu() {
    const due = game.reviewDue().length
    const total = game.reviewTotal()
    const pool = locatablePool().length
    const best = game.state.challengeBest
    openModal(`
      <h2 id="modal-title">🎮 Jogar</h2>
      <p>🔥 Sequência: <b>${game.streakCount()} dia(s)</b> ${game.studiedToday() ? '· você já estudou hoje!' : '· estude hoje para manter a sequência.'}</p>
      <div class="modes">
        <div class="mode">
          <div class="mode-icon" aria-hidden="true">⚡</div>
          <div>
            <h3>Desafio Relâmpago</h3>
            <p>Encontre o máximo de partes em ${CHALLENGE_SECONDS} segundos, entre as que você já aprendeu e que estão visíveis.
              ${best ? `Seu recorde: <b>${best}</b>.` : ''}</p>
            ${pool >= CHALLENGE_MIN_PARTS
              ? '<button class="btn primary" data-challenge-start>Começar desafio</button>'
              : `<p class="hint">Aprenda pelo menos ${CHALLENGE_MIN_PARTS} partes visíveis para liberar (agora: ${pool}).</p>`}
          </div>
        </div>
        <div class="mode">
          <div class="mode-icon" aria-hidden="true">🧠</div>
          <div>
            <h3>Revisão Inteligente</h3>
            <p>As perguntas que você errou voltam em dias espaçados (hoje, amanhã, em 3 dias, em 7 dias) até ficarem na memória.</p>
            ${due
              ? `<button class="btn primary" data-review-start>Revisar ${due} pergunta(s)</button>`
              : `<p class="hint">${total ? `Nada para hoje. ${total} pergunta(s) agendada(s) para os próximos dias.` : 'Nenhum erro para revisar. Faça quizzes!'}</p>`}
          </div>
        </div>
        <div class="mode">
          <div class="mode-icon" aria-hidden="true">🎯</div>
          <div>
            <h3>Quizzes dos sistemas</h3>
            <p>Aprenda todas as partes de um sistema no painel para liberar o quiz dele. ${game.masteredCount()}/${systems.length} sistemas dominados.</p>
          </div>
        </div>
      </div>
      <div class="modal-row"><button class="btn ghost" data-close-modal>Fechar</button></div>`)
    modal.classList.add('wide')
  }

  // ---------- Desafio Relâmpago ----------
  function startChallenge() {
    closeModal({ silent: true })
    const pool = locatablePool()
    if (pool.length < CHALLENGE_MIN_PARTS) return
    deselect()
    engine.setLabels([])
    togglePanel(false)
    panel.classList.add('disabled')
    toolbar.classList.add('hidden')
    challenge = {
      pool, queue: shuffle([...pool]), score: 0, misses: 0,
      endsAt: performance.now() + CHALLENGE_SECONDS * 1000, lock: false, timer: null,
    }
    nextTarget()
    challengeHud.classList.remove('hidden')
    challenge.timer = setInterval(tickChallenge, 200)
    tickChallenge()
  }

  function nextTarget() {
    if (!challenge.queue.length) challenge.queue = shuffle([...challenge.pool])
    challenge.target = challenge.queue.pop()
    challenge.lock = false
    renderChallenge()
  }

  function renderChallenge(feedback = '') {
    const t = Math.max(0, Math.ceil((challenge.endsAt - performance.now()) / 1000))
    const target = partInfo(challenge.target)
    challengeHud.innerHTML = `
      <div class="quiz-card challenge-card">
        <div class="quiz-top">
          <span class="quiz-sys">⚡ Desafio Relâmpago</span>
          <span class="ch-time ${t <= 10 ? 'low' : ''}" aria-label="${t} segundos restantes">⏱ ${t}s</span>
          <span class="ch-score">✓ ${challenge.score}</span>
          <button class="btn ghost small" data-ch-quit>Parar</button>
        </div>
        <div class="quiz-q">Toque em: <b>${esc(target.part.name)}</b> <span class="muted">(${esc(target.system.name)})</span></div>
        <div class="ch-row">
          <span class="ch-feedback" role="status" aria-live="polite">${feedback}</span>
          <button class="btn ghost small" data-ch-skip>Pular ⏭</button>
        </div>
      </div>`
  }

  function tickChallenge() {
    if (!challenge) return
    const left = challenge.endsAt - performance.now()
    if (left <= 0) { endChallenge(false); return }
    const el = challengeHud.querySelector('.ch-time')
    if (el) {
      const t = Math.ceil(left / 1000)
      el.textContent = `⏱ ${t}s`
      el.classList.toggle('low', t <= 10)
    }
  }

  function handleChallengeClick(entry) {
    if (!challenge || challenge.lock || !entry) return
    challenge.lock = true
    if (entry.key === challenge.target) {
      challenge.score++
      engine.flash(entry.key, 0x2ecc71, 600)
      renderChallenge(`✓ Isso! ${esc(entry.part.name)}`)
      setTimeout(() => challenge && nextTarget(), 450)
    } else {
      challenge.misses++
      engine.flash(entry.key, 0xe74c3c, 700)
      engine.flash(challenge.target, 0x2ecc71, 900)
      renderChallenge(`✗ Isso é: ${esc(entry.part.name)}. O alvo brilhou em verde.`)
      setTimeout(() => challenge && nextTarget(), 1100)
    }
  }

  challengeHud.addEventListener('click', e => {
    if (!challenge) return
    if (e.target.closest('[data-ch-quit]')) { endChallenge(true); return }
    if (e.target.closest('[data-ch-skip]') && !challenge.lock) {
      challenge.lock = true
      engine.flash(challenge.target, 0x2ecc71, 900)
      renderChallenge('Pulou. O alvo brilhou em verde.')
      setTimeout(() => challenge && nextTarget(), 900)
    }
  })

  function endChallenge(quit) {
    if (!challenge) return
    clearInterval(challenge.timer)
    const { score, misses } = challenge
    challenge = null
    challengeHud.classList.add('hidden')
    panel.classList.remove('disabled')
    toolbar.classList.remove('hidden')
    if (!isNarrow()) togglePanel(true)
    refreshLabels()
    const r = game.finishChallenge(score)
    renderTopbar()
    openModal(`
      <div class="result ${r.record && score ? 'pass' : ''}">
        <div class="result-emoji" aria-hidden="true">${r.record && score ? '🏆' : '⚡'}</div>
        <h2 id="modal-title">${quit ? 'Desafio encerrado' : 'Tempo esgotado!'}</h2>
        <p>Você encontrou <b>${score}</b> parte(s)${misses ? ` e errou ${misses}` : ''}.</p>
        <p>${r.record && score ? '🎉 Novo recorde!' : `Recorde: ${r.best}`}</p>
      </div>
      <div class="modal-row">
        <button class="btn ghost" data-challenge-start>↻ Jogar de novo</button>
        <button class="btn primary" data-close-modal>Continuar</button>
      </div>`)
    if (r.record && score) confetti()
    announceAchievements(r.achievements)
  }

  // ---------- configurações e carregamento do corpo 3D ----------
  function showSettings() {
    const mode = game.getSetting('mode')
    const sex = game.getSetting('sex')
    const opt = (k, v, label, cur) => `<button class="seg ${cur === v ? 'on' : ''}" data-setting="${k}" data-value="${v}" aria-pressed="${cur === v}">${label}</button>`
    openModal(`
      <h2 id="modal-title">⚙ Configurações</h2>
      <h3 class="levels-head">Modelo 3D</h3>
      <div class="segmented">
        ${opt('mode', 'realistic', '🫀 Realista', mode)}
        ${opt('mode', 'light', '⚡ Leve', mode)}
      </div>
      <p class="hint">O modo realista usa um modelo anatômico de verdade (cerca de 8 MB). O modo leve é desenhado por código e funciona melhor em computadores e celulares mais simples.</p>
      ${mode === 'realistic' ? `
        <h3 class="levels-head">Corpo</h3>
        <div class="segmented">
          ${opt('sex', 'male', 'Masculino', sex)}
          ${opt('sex', 'female', 'Feminino', sex)}
        </div>
        <p class="hint">Os órgãos do sistema genital não aparecem nesta versão.</p>` : ''}
      <h3 class="levels-head">Rótulos</h3>
      <div class="segmented">
        ${opt('labels', 'on', 'Mostrar nomes', game.getSetting('labels') ? 'on' : 'off')}
        ${opt('labels', 'off', 'Esconder nomes', game.getSetting('labels') ? 'on' : 'off')}
      </div>
      ${installHTML()}
      <div class="modal-row"><button class="btn primary" data-close-modal>Pronto</button></div>`)
  }

  // Seção "Instalar o app" (PWA): botão quando o navegador permite, senão o passo a passo.
  function installHTML() {
    let body
    if (isStandalone()) {
      body = '<p class="hint">✓ O BodyQuest já está instalado neste aparelho.</p>'
    } else if (canPromptInstall()) {
      body = `<div class="modal-row left"><button class="btn primary" data-install>📲 Instalar o app</button></div>
        <p class="hint">O BodyQuest fica na tela inicial, abre em tela cheia e funciona sem internet depois de aberto uma vez.</p>`
    } else if (isIOS()) {
      body = '<p class="hint">No iPhone ou iPad, abra no Safari, toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>'
    } else {
      body = '<p class="hint">Abra o menu do navegador (⋮) e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. Se a opção não aparecer, recarregue a página e espere ela terminar de carregar.</p>'
    }
    return `<h3 class="levels-head">Instalar no celular ou computador</h3>${body}`
  }
  onInstallChange(() => {
    if (!backdrop.classList.contains('hidden') && modal.querySelector('[data-setting]')) showSettings()
  })

  function applySetting(k, v) {
    if (k === 'labels') {
      game.setSetting('labels', v === 'on')
      refreshLabels()
      renderToolbar()
      showSettings()
      return
    }
    if (game.getSetting(k) === v) return
    game.setSetting(k, v)
    closeModal({ silent: true })
    loadBody()
  }

  function setLoader(pct, text) {
    loader.classList.remove('hidden')
    loader.querySelector('.ld-fill').style.width = Math.round(pct * 100) + '%'
    loader.querySelector('.ld-text').textContent = text
  }

  let loadingNow = false
  async function loadBody() {
    if (loadingNow) return
    loadingNow = true
    deselect()
    const mode = game.getSetting('mode')
    const sex = game.getSetting('sex')
    if (mode === 'light' || !modelUrls) {
      engine.buildLight(systems)
    } else {
      setLoader(0, 'Carregando o corpo humano em 3D...')
      try {
        await engine.loadRealistic(systems, modelUrls[sex] ?? modelUrls.male, {
          sex,
          onProgress: p => setLoader(p, `Carregando o corpo humano em 3D... ${Math.round(p * 100)}%`),
        })
      } catch (err) {
        console.error(err)
        engine.buildLight(systems)
        game.setSetting('mode', 'light')
        toast('Não foi possível carregar o modelo realista. Usando o modo leve.')
      }
    }
    loader.classList.add('hidden')
    loadingNow = false
    refreshLabels()
    renderToolbar()
    renderPanel()
    renderTopbar()
  }
  loader.addEventListener('click', e => {
    if (e.target.closest('[data-ld-light]')) {
      game.setSetting('mode', 'light')
      engine.buildLight(systems)
      loader.classList.add('hidden')
      renderToolbar()
      renderPanel()
    }
  })

  // ---------- certificado ----------
  function showCertificate() {
    openModal(`
      <h2 id="modal-title">🎓 Certificado</h2>
      <p>Digite seu nome para colocar no certificado. Ele não é salvo nem enviado para lugar nenhum.</p>
      <input id="cert-name" type="text" maxlength="60" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off">
      <div class="modal-row">
        <button class="btn ghost" data-close-modal>Cancelar</button>
        <button class="btn primary" data-print>🖨 Imprimir ou salvar em PDF</button>
      </div>`)
  }

  function printCertificate() {
    const name = modal.querySelector('#cert-name')?.value.trim() || 'Estudante'
    const li = game.levelInfo()
    const date = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    let cert = $('#certificate')
    if (!cert) {
      cert = document.createElement('div')
      cert.id = 'certificate'
      document.body.appendChild(cert)
    }
    cert.innerHTML = `
      <div class="cert-inner">
        <div class="cert-logo">🧬 BodyQuest</div>
        <h1>Certificado de Conclusão</h1>
        <p>Certificamos que</p>
        <p class="cert-name">${esc(name)}</p>
        <p>explorou o corpo humano em 3D e dominou todos os <b>${systems.length} sistemas</b>:
          ${systems.map(s => esc(s.name.replace('Sistema ', ''))).join(', ')}.</p>
        <p>Nível alcançado: <b>${esc(li.title)}</b> · ${li.xp} XP</p>
        <p class="cert-date">${esc(date)}</p>
      </div>`
    closeModal({ silent: true })
    window.print()
  }

  // ---------- início ----------
  renderTopbar()
  renderPanel()
  renderToolbar()
  if (!isNarrow()) togglePanel(true)
  if (!game.state.helpSeen) {
    showHelp()
    game.markHelpSeen()
  }
  loadBody()

  return { loadBody }
}

