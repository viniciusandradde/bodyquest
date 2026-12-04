import './style.css'
import { createEngine } from './engine.js'
import { createGame } from './game.js'
import { createUI } from './ui.js'
import { systems } from './systems/index.js'
// Modelos anatômicos do open-anatomy-3d (CC BY 4.0). O Vite copia os arquivos para o
// build, então o jogo funciona sem depender de CDN externo.
import maleUrl from 'open-anatomy-3d/models/anatomy-male.glb?url'
import femaleUrl from 'open-anatomy-3d/models/anatomy-female.glb?url'

const engine = createEngine(document.getElementById('scene'))
const game = createGame(systems)
const ui = createUI({ engine, game, systems, modelUrls: { male: maleUrl, female: femaleUrl } })

// Acesso pelo console do navegador, útil para depurar e para testes automatizados.
window.__bodyquest = { engine, game, systems, ui }
