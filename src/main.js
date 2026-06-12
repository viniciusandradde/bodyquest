import './style.css'
import { createEngine } from './engine.js'
import { createGame } from './game.js'
import { createUI } from './ui.js'
import { systems } from './systems/index.js'

const engine = createEngine(document.getElementById('scene'))
engine.registerSystems(systems)
const game = createGame(systems)
createUI({ engine, game, systems })

window.__bodyquest = { engine, game, systems }
