import { defineConfig } from 'vite'

// base './' gera caminhos relativos: o mesmo build funciona no GitHub Pages
// (https://usuario.github.io/bodyquest/), em qualquer hospedagem estática ou
// abrindo a pasta dist/ servida localmente.
export default defineConfig({
  base: './',
  build: {
    // o Three.js sozinho já tem ~500 kB; o aviso padrão não ajuda aqui
    chunkSizeWarningLimit: 1100,
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
})
