const $ = sel => document.querySelector(sel)

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

export function createUI({ engine, game, systems }) {
  const topbar = $('#topbar')
  const panel = $('#panel')
  const infocard = $('#infocard')
  const quizhud = $('#quizhud')
  const tooltip = $('#tooltip')
  const toasts = $('#toasts')
  const backdrop = $('#modal-backdrop')
  const modal = $('#modal')

  let quiz = null
  let quizLock = false
  let savedVisibility = null
  let pendingFinale = false

  // ---------- top bar ----------
  function renderTopbar() {
    const li = game.levelInfo()
    const nextTxt = li.next ? `${li.xp} / ${li.next.xp} XP` : `${li.xp} XP · max level`
    topbar.innerHTML = `
      <div class="brand">🧬 BodyQuest</div>
      <div class="hud">
        <span class="lvl">Lv ${li.level} · ${esc(li.title)}</span>
        <div class="xpbar"><div class="xpfill" style="width:${Math.round(li.pct * 100)}%"></div></div>
        <span class="xptext">${nextTxt}</span>
        <span class="parts">${game.learnedCount()}/${game.totalParts} parts</span>
      </div>
      <div class="actions">
        <button class="btn ghost" data-act="reset-view">⟲ View</button>
        <button class="btn ghost" data-act="help">?</button>
        <button class="btn ghost danger" data-act="reset">Reset</button>
      </div>`
  }
  topbar.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'help') showHelp()
    else if (act === 'reset') confirmReset()
    else if (act === 'reset-view') { deselect(); engine.resetView() }
  })

  // ---------- system panel ----------
  function renderPanel() {
    const rows = systems.map(sys => {
      const pr = game.progress(sys)
      const mastery = game.masteryOf(sys.id)
      const visible = engine.isSystemVisible(sys.id)
      const quizBtn = mastery != null && mastery >= 80
        ? `<button class="btn quiz mastered" data-quiz="${sys.id}">🏆 ${mastery}%</button>`
        : game.canQuiz(sys)
          ? `<button class="btn quiz ready" data-quiz="${sys.id}">Quiz</button>`
          : `<button class="btn quiz locked" disabled title="Learn all parts first">🔒 Quiz</button>`
      return `
        <div class="sysrow" data-sys="${sys.id}">
          <button class="eye ${visible ? 'on' : ''}" data-eye="${sys.id}" title="Show or hide">${visible ? '👁' : '◌'}</button>
          <span class="dot" style="background:${sys.color}"></span>
          <button class="sysname" data-focus="${sys.id}" title="${esc(sys.tagline ?? '')}">${esc(sys.name)}</button>
          <span class="prog">${pr.learned}/${pr.total}</span>
          ${quizBtn}
          <div class="minibar"><div style="width:${pr.total ? Math.round((pr.learned / pr.total) * 100) : 0}%;background:${sys.color}"></div></div>
        </div>`
    }).join('')
    panel.innerHTML = `
      <div class="panel-head">Body systems</div>
      ${rows}
      <div class="panel-foot">
        <button class="btn ghost" data-act="show-all">Show all</button>
        <span class="hint">Click an organ to learn it</span>
      </div>`
  }
  panel.addEventListener('click', e => {
    if (quiz) return
    const eye = e.target.closest('[data-eye]')
    if (eye) {
      const id = eye.dataset.eye
      engine.setSystemVisible(id, !engine.isSystemVisible(id))
      renderPanel()
      return
    }
    const foc = e.target.closest('[data-focus]')
    if (foc) {
      engine.soloSystem(foc.dataset.focus)
      deselect()
      engine.focusSystem(foc.dataset.focus)
      renderPanel()
      return
    }
    const qz = e.target.closest('[data-quiz]')
    if (qz) {
      const sys = systems.find(s => s.id === qz.dataset.quiz)
      if (sys) startQuiz(sys)
      return
    }
    if (e.target.closest('[data-act="show-all"]')) {
      engine.showAllSystems()
      renderPanel()
    }
  })

  // ---------- info card ----------
  function showInfo(entry) {
    const { system, part } = entry
    const learnedNow = game.learnPart(entry.key)
    if (learnedNow) {
      toast(`+${learnedNow.gained} XP · ${part.name} learned`, 'xp')
      if (learnedNow.leveledUp) celebrateLevel()
      renderTopbar()
      renderPanel()
    }
    infocard.innerHTML = `
      <button class="close" data-close>✕</button>
      <div class="sys-tag" style="color:${system.color}">● ${esc(system.name)}</div>
      <h2>${esc(part.name)}</h2>
      <div class="learned-badge">✓ Learned</div>
      <h3>What it does</h3>
      <p>${esc(part.info.function)}</p>
      <h3>Key facts</h3>
      <ul>${(part.info.facts ?? []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <div class="bio-box">
        <h3>🔧 Bioengineering angle</h3>
        <p>${esc(part.info.bioengineering)}</p>
      </div>`
    infocard.classList.remove('hidden')
  }
  function hideInfo() { infocard.classList.add('hidden') }
  function deselect() {
    engine.select(null)
    hideInfo()
  }
  infocard.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) deselect()
  })

  // ---------- engine events ----------
  engine.onPartClick = entry => {
    if (quiz) { handleQuizClick(entry); return }
    if (!entry) { deselect(); return }
    engine.select(entry.key)
    showInfo(entry)
  }
  engine.onPartHover = (entry, e) => {
    if (quiz || !entry) { tooltip.classList.add('hidden'); return }
    tooltip.textContent = entry.part.name + (game.isLearned(entry.key) ? ' ✓' : '')
    tooltip.style.left = e.clientX + 14 + 'px'
    tooltip.style.top = e.clientY + 10 + 'px'
    tooltip.classList.remove('hidden')
  }

  // ---------- quiz ----------
  function startQuiz(sys) {
    quiz = game.buildQuiz(sys)
    quizLock = false
    savedVisibility = engine.getVisibility()
    engine.soloSystem(sys.id)
    deselect()
    engine.focusSystem(sys.id)
    tooltip.classList.add('hidden')
    renderQuestion()
    quizhud.classList.remove('hidden')
    panel.classList.add('disabled')
  }

  function quizTop() {
    const dots = quiz.questions.map((_, idx) =>
      `<span class="qdot ${idx < quiz.i ? 'done' : idx === quiz.i ? 'cur' : ''}"></span>`).join('')
    return `
      <div class="quiz-top">
        <span class="quiz-sys" style="color:${quiz.system.color}">${esc(quiz.system.name)} quiz</span>
        <div class="qdots">${dots}</div>
        <button class="btn ghost small" data-quit>Quit</button>
      </div>`
  }

  function renderQuestion() {
    const q = quiz.questions[quiz.i]
    if (q.type === 'locate') {
      quizhud.innerHTML = `
        <div class="quiz-card">
          ${quizTop()}
          <div class="quiz-q">🔍 Find and click: <b>${esc(q.name)}</b></div>
          <div class="quiz-hint">Rotate and zoom freely, then click the part</div>
        </div>`
    } else {
      quizhud.innerHTML = `
        <div class="quiz-card">
          ${quizTop()}
          <div class="quiz-q">${esc(q.question)}</div>
          <div class="quiz-opts">
            ${q.choices.map((c, i) => `<button class="opt" data-opt="${i}">${esc(c)}</button>`).join('')}
          </div>
        </div>`
    }
  }

  quizhud.addEventListener('click', e => {
    if (e.target.closest('[data-quit]')) { endQuiz(); return }
    const opt = e.target.closest('[data-opt]')
    if (!opt || quizLock || !quiz) return
    quizLock = true
    const idx = Number(opt.dataset.opt)
    const { correct, q } = game.answer(quiz, idx)
    quizhud.querySelectorAll('.opt').forEach((b, i) => {
      b.disabled = true
      if (i === q.answer) b.classList.add('correct')
      if (i === idx && !correct) b.classList.add('wrong')
    })
    appendFeedback(correct, q.explain)
    scheduleNext()
  })

  function handleQuizClick(entry) {
    if (quizLock || !entry || !quiz) return
    const q = quiz.questions[quiz.i]
    if (q.type !== 'locate') return
    quizLock = true
    const { correct } = game.answer(quiz, entry.key)
    engine.flash(entry.key, correct ? 0x2ecc71 : 0xe74c3c, 1200)
    if (!correct) engine.flash(q.partKey, 0x2ecc71, 1200)
    appendFeedback(
      correct,
      correct
        ? `That is the ${q.name}.`
        : `That was the ${entry.part.name}. The ${q.name} is glowing green.`,
    )
    scheduleNext()
  }

  function appendFeedback(correct, explain) {
    const div = document.createElement('div')
    div.className = 'quiz-feedback ' + (correct ? 'good' : 'bad')
    div.textContent = (correct ? '✓ Correct! ' : '✗ Not quite. ') + (explain ?? '')
    quizhud.querySelector('.quiz-card')?.appendChild(div)
  }

  function scheduleNext() {
    const session = quiz
    setTimeout(() => nextStep(session), 1700)
  }

  function nextStep(session) {
    if (!quiz || quiz !== session) return
    quizLock = false
    const next = game.advance(quiz)
    if (!next) {
      const sys = quiz.system
      const r = game.finishQuiz(quiz)
      endQuiz()
      showResults(sys, r)
      return
    }
    renderQuestion()
  }

  function endQuiz() {
    quizhud.classList.add('hidden')
    panel.classList.remove('disabled')
    if (savedVisibility) engine.setVisibility(savedVisibility)
    savedVisibility = null
    quiz = null
    quizLock = false
    renderPanel()
    renderTopbar()
    engine.resetView()
  }

  function showResults(sys, r) {
    pendingFinale = r.allMastered && r.passed
    openModal(`
      <div class="result ${r.passed ? 'pass' : 'fail'}">
        <div class="result-emoji">${r.passed ? '🏆' : '📚'}</div>
        <h2>${r.passed ? 'System mastered!' : 'Keep studying'}</h2>
        <p>${esc(sys.name)}: ${r.correct}/${r.total} correct (${r.pct}%)</p>
        ${r.gained ? `<p class="xpgain">+${r.gained} XP</p>` : ''}
        ${r.passed ? '' : '<p class="hint">You need 80% to master a system. Review the parts and try again.</p>'}
        <button class="btn primary" data-close-modal>Continue</button>
      </div>`)
    if (r.leveledUp) celebrateLevel()
  }

  // ---------- toasts / modals ----------
  function toast(msg, cls = '') {
    const t = document.createElement('div')
    t.className = 'toast ' + cls
    t.textContent = msg
    toasts.appendChild(t)
    requestAnimationFrame(() => t.classList.add('show'))
    setTimeout(() => {
      t.classList.remove('show')
      setTimeout(() => t.remove(), 400)
    }, 2600)
  }

  function celebrateLevel() {
    const li = game.levelInfo()
    toast(`⬆ Level ${li.level}: ${li.title}!`, 'level')
  }

  function openModal(html) {
    modal.innerHTML = html
    backdrop.classList.remove('hidden')
  }
  function closeModal() {
    backdrop.classList.add('hidden')
    if (pendingFinale) {
      pendingFinale = false
      showGrandFinale()
    }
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
      toast('Progress reset')
    }
  })

  function showHelp() {
    openModal(`
      <h2>🧬 Welcome to BodyQuest</h2>
      <p>Learn the human body system by system, in 3D.</p>
      <ol class="help-steps">
        <li><b>Explore.</b> Drag to rotate, scroll to zoom. Use the panel to show, hide, or focus a system.</li>
        <li><b>Learn.</b> Click any organ to open its card. Reading it earns XP and marks it learned.</li>
        <li><b>Master.</b> Learn every part of a system to unlock its quiz. Score 80% or more to master it.</li>
      </ol>
      <p>Master all ${systems.length} systems to go from Cell Novice to Future Bioengineer.</p>
      <button class="btn primary" data-close-modal>Start exploring</button>`)
  }

  function confirmReset() {
    openModal(`
      <h2>Reset progress?</h2>
      <p>All XP, learned parts, and mastered systems will be wiped.</p>
      <div class="modal-row">
        <button class="btn ghost" data-close-modal>Cancel</button>
        <button class="btn danger" data-reset-confirm>Reset everything</button>
      </div>`)
  }

  function showGrandFinale() {
    openModal(`
      <div class="result pass">
        <div class="result-emoji">🎓</div>
        <h2>All systems mastered!</h2>
        <p>You know your way around the human body. Next stops on the road to bioengineering: cells, DNA and molecular biology, then physiology.</p>
        <button class="btn primary" data-close-modal>🎉</button>
      </div>`)
  }

  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (!backdrop.classList.contains('hidden')) closeModal()
    else if (quiz) endQuiz()
    else deselect()
  })

  // ---------- init ----------
  renderTopbar()
  renderPanel()
  if (!game.state.helpSeen) {
    showHelp()
    game.markHelpSeen()
  }
}
