// Instalação como app (PWA). O navegador avisa com "beforeinstallprompt" quando
// o jogo pode ser instalado; guardamos o aviso para mostrar o botão "Instalar".
let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach(fn => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    deferred = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export const isStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

export const isIOS = () =>
  typeof navigator !== 'undefined' &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

export const canPromptInstall = () => deferred !== null

export function onInstallChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Abre a janela de instalação do navegador. Devolve true se a pessoa aceitou.
export async function promptInstall() {
  if (!deferred) return false
  const e = deferred
  deferred = null
  e.prompt()
  const { outcome } = await e.userChoice
  notify()
  return outcome === 'accepted'
}

// Service worker: guarda o jogo e os modelos 3D para abrir mais rápido e sem internet.
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
