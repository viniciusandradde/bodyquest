import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// Gera o service worker (dist/sw.js) a partir de src/pwa/sw.js, com a versão e a
// lista de arquivos deste build. Assim, cada publicação nova substitui a cópia
// guardada no celular, e os modelos 3D antigos são apagados.
function serviceWorker() {
  return {
    name: 'bodyquest-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).sort()
      const precache = [
        './',
        ...files.filter(f => /\.(js|css)$/.test(f)).map(f => './' + f),
        './manifest.webmanifest',
        './icons/icon-192.png',
        './icons/icon-512.png',
      ]
      const models = files.filter(f => f.endsWith('.glb')).map(f => './' + f)
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 10)
      const source = readFileSync(new URL('./src/pwa/sw.js', import.meta.url), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache))
        .replace('__MODELS__', JSON.stringify(models))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

// base './' gera caminhos relativos: o mesmo build funciona no GitHub Pages
// (https://usuario.github.io/bodyquest/), em qualquer hospedagem estática ou
// abrindo a pasta dist/ servida localmente.
export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: {
    // o Three.js sozinho já tem ~500 kB; o aviso padrão não ajuda aqui
    chunkSizeWarningLimit: 1100,
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
})
