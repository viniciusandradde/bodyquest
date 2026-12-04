// Service worker do BodyQuest. Este arquivo é um modelo: no build, o Vite troca
// os marcadores pela versão e pela lista de arquivos (veja vite.config.js).
const VERSION = '__VERSION__'
const APP_CACHE = 'bodyquest-app-' + VERSION
const MODEL_CACHE = 'bodyquest-modelos'
const PRECACHE = __PRECACHE__
const MODEL_FILES = __MODELS__

const isModel = url => url.pathname.endsWith('.glb')

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // apaga versões antigas do app
    for (const key of await caches.keys()) {
      if (key.startsWith('bodyquest-app-') && key !== APP_CACHE) await caches.delete(key)
    }
    // modelos 3D: mantém só os arquivos da versão atual (são grandes)
    const models = await caches.open(MODEL_CACHE)
    const current = MODEL_FILES.map(f => new URL(f, self.location).pathname)
    for (const req of await models.keys()) {
      if (!current.includes(new URL(req.url).pathname)) await models.delete(req)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // páginas: primeiro a rede (para pegar atualizações), sem internet usa a cópia
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone()
          caches.open(APP_CACHE).then(c => c.put(new URL('./', self.location), copy))
          return res
        })
        .catch(async () => (await caches.match(new URL('./', self.location))) ?? Response.error()),
    )
    return
  }

  // modelos 3D e arquivos com hash no nome: primeiro a cópia guardada
  const cacheName = isModel(url) ? MODEL_CACHE : APP_CACHE
  event.respondWith((async () => {
    const hit = await caches.match(req)
    if (hit) return hit
    const res = await fetch(req)
    if (res.ok && res.type === 'basic') {
      const copy = res.clone()
      caches.open(cacheName).then(c => c.put(req, copy))
    }
    return res
  })())
})
