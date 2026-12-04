import skeletal from './skeletal.js'
import cardiovascular from './cardiovascular.js'
import respiratory from './respiratory.js'
import digestive from './digestive.js'
import nervous from './nervous.js'
import urinary from './urinary.js'
import muscular from './muscular.js'
import endocrine from './endocrine.js'

export const systems = [skeletal, cardiovascular, respiratory, digestive, nervous, urinary, muscular, endocrine]
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
