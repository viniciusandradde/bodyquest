import skeletal from './skeletal.js'
import muscular from './muscular.js'
import cardiovascular from './cardiovascular.js'
import respiratory from './respiratory.js'
import digestive from './digestive.js'
import nervous from './nervous.js'
import senses from './senses.js'
import endocrine from './endocrine.js'
import immune from './immune.js'
import urinary from './urinary.js'

// Para adicionar um sistema: crie o módulo seguindo SPEC.md e coloque-o nesta lista.
export const systems = [
  skeletal, muscular, cardiovascular, respiratory, digestive,
  nervous, senses, endocrine, immune, urinary,
].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
