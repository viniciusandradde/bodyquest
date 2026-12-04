import { sphereMesh, group } from './helpers.js'

export default {
  id: 'immune',
  name: 'Sistema Imunológico e Linfático',
  tagline: 'O exército que defende o corpo contra os germes',
  intro:
    'O sistema imunológico é a defesa do corpo contra germes, como vírus e bactérias. Os glóbulos brancos, também chamados de leucócitos, patrulham o corpo e atacam os invasores, e a linfa, um líquido claro, leva essas células de defesa por uma rede de vasos própria. As vacinas ensinam o sistema imunológico a reconhecer um germe antes de ele aparecer de verdade, como um treino antes do jogo.',
  color: '#06d6a0',
  order: 9,
  bncc: ['EF07CI10'],
  glossary: [
    { term: 'Leucócito', def: 'Glóbulo branco, a célula de defesa que reconhece e combate os germes.' },
    { term: 'Anticorpo', def: 'Proteína produzida pelo corpo que gruda em um germe específico e ajuda a destruí-lo.' },
    { term: 'Antígeno', def: 'Pedacinho de um germe que o sistema imunológico reconhece como estranho.' },
    { term: 'Linfa', def: 'Líquido claro que corre pelos vasos linfáticos levando células de defesa e sobras dos tecidos.' },
    { term: 'Vacina', def: 'Preparado com germes enfraquecidos, inativados ou só com partes deles, que treina o corpo a se defender.' },
  ],
  parts: [
    {
      id: 'spleen',
      name: 'Baço',
      models: ['spleen'],
      info: {
        function:
          'O baço fica no lado esquerdo da barriga, logo abaixo das costelas. Ele funciona como um filtro de piscina para o sangue: tira as hemácias velhas e os germes que estão circulando. Também guarda glóbulos brancos prontos para defender o corpo.',
        facts: [
          'O baço tem mais ou menos o tamanho do seu punho fechado.',
          'Ele fica protegido pelas últimas costelas do lado esquerdo do corpo.',
          'É possível viver sem o baço, porque o fígado e outros órgãos assumem parte do trabalho dele.',
        ],
        bioengineering:
          'Exames de ultrassom e tomografia mostram o tamanho do baço sem nenhum corte. Engenheiros e médicos estudam dispositivos que imitam o baço e filtram germes do sangue fora do corpo, ainda em fase de pesquisa.',
        healthTip:
          'Use cinto de segurança no carro e equipamentos de proteção nos esportes: eles protegem a barriga e órgãos como o baço.',
      },
      quiz: [
        {
          question: 'De que lado do corpo fica o baço?',
          choices: [
            'No lado direito, perto do fígado',
            'No lado esquerdo, abaixo das costelas',
            'No meio do peito, atrás do coração',
            'Na parte de baixo da barriga, perto da bexiga',
          ],
          answer: 1,
          explain: 'O baço fica no lado esquerdo do abdômen, protegido pelas últimas costelas.',
        },
        {
          question: 'Qual é uma das funções do baço?',
          choices: [
            'Produzir a bile para digerir gorduras',
            'Levar o ar até os pulmões',
            'Produzir a urina',
            'Filtrar o sangue e retirar hemácias velhas',
          ],
          answer: 3,
          explain: 'O baço filtra o sangue, removendo hemácias velhas e germes.',
        },
        {
          question: 'Com qual sistema o baço trabalha diretamente ao filtrar o sangue?',
          choices: [
            'Sistema cardiovascular',
            'Sistema esquelético',
            'Sistema respiratório',
            'Sistema urinário',
          ],
          answer: 0,
          explain: 'O sangue que o coração bombeia passa pelo baço, que faz parte da limpeza do sistema cardiovascular.',
        },
      ],
    },
    {
      id: 'thymus',
      name: 'Timo',
      models: ['thymus'],
      info: {
        function:
          'O timo é uma glândula que fica no peito, atrás do osso esterno e na frente do coração. É nele que os linfócitos T, um tipo de glóbulo branco, "vão para a escola" e aprendem a diferenciar o que é do corpo do que é invasor. Ele é bem ativo na infância e na adolescência.',
        facts: [
          'O timo é grande nas crianças e nos adolescentes e vai diminuindo na vida adulta.',
          'A letra "T" dos linfócitos T vem justamente do nome timo.',
          'Com o passar dos anos, boa parte do timo é substituída por gordura.',
        ],
        bioengineering:
          'Cientistas pesquisam como cultivar tecido do timo em laboratório a partir de células-tronco. Esse trabalho ajuda a entender como os linfócitos T aprendem a defender o corpo e pode, no futuro, apoiar novos tratamentos.',
        healthTip:
          'Dormir bem e ter uma alimentação variada, com frutas e verduras, ajuda todo o sistema de defesa do corpo a funcionar.',
      },
      quiz: [
        {
          question: 'Qual tipo de célula de defesa amadurece no timo?',
          choices: ['Hemácias', 'Plaquetas', 'Linfócitos T', 'Neurônios'],
          answer: 2,
          explain: 'Os linfócitos T aprendem no timo a reconhecer os invasores, e o "T" vem de timo.',
        },
        {
          question: 'Onde fica o timo?',
          choices: [
            'No peito, atrás do osso esterno',
            'Dentro do crânio, na base do cérebro',
            'Em cima de cada rim',
            'No pescoço, atrás da língua',
          ],
          answer: 0,
          explain: 'O timo fica no peito, logo atrás do esterno e na frente do coração.',
        },
        {
          question: 'O que acontece com o timo ao longo da vida?',
          choices: [
            'Ele só aparece na vida adulta',
            'Ele cresce sem parar até a velhice',
            'Ele muda de lugar para a barriga',
            'Ele é grande na infância e diminui na vida adulta',
          ],
          answer: 3,
          explain: 'O timo trabalha muito na infância e na adolescência e depois vai encolhendo.',
        },
      ],
    },
    {
      id: 'lymph-nodes',
      name: 'Linfonodos',
      // Os linfonodos não existem no modelo realista: são desenhados como pequenos
      // grãos no pescoço, nas axilas, na barriga e na virilha, posicionados em
      // relação a estruturas reais do modelo.
      anchored(box) {
        const nodes = []
        const add = (x, y, z, r = 0.0055) => {
          const n = sphereMesh(r, '#8fd3b6', { widthSegments: 12, heightSegments: 8 })
          n.position.set(x, y, z)
          nodes.push(n)
        }
        const larynx = box('larynx')
        if (larynx) {
          const cy = (larynx.min.y + larynx.max.y) / 2
          const cz = larynx.min.z
          for (const sd of [1, -1]) {
            for (let i = 0; i < 3; i++) add(sd * (0.035 + i * 0.006), cy - i * 0.02, cz + 0.005)
          }
        }
        for (const [k, sd] of [['humerus_l', 1], ['humerus_r', -1]]) {
          const h = box(k)
          if (!h) continue
          const x = sd > 0 ? h.min.x : h.max.x
          const y = h.max.y - 0.07
          const z = (h.min.z + h.max.z) / 2
          for (let i = 0; i < 3; i++) add(x - sd * (0.015 + i * 0.008), y - i * 0.012, z + (i - 1) * 0.008)
        }
        for (const [k, sd] of [['femur_l', 1], ['femur_r', -1]]) {
          const f = box(k)
          if (!f) continue
          const x = sd > 0 ? f.min.x : f.max.x
          const y = f.max.y - 0.04
          const z = f.max.z
          for (let i = 0; i < 3; i++) add(x - sd * (0.005 + i * 0.008), y - i * 0.01, z - 0.005)
        }
        const gut = box('small_intestine')
        if (gut) {
          const c = gut.getCenter(gut.min.clone())
          for (const [dx, dy] of [[0, 0.02], [-0.02, 0], [0.02, -0.01], [0, -0.025]]) add(c.x + dx, c.y + dy, gut.min.z + 0.02, 0.005)
        }
        return nodes.length ? group(...nodes) : null
      },
      info: {
        function:
          'Os linfonodos são pequenos caroços em forma de feijão espalhados pelo corpo, ligados pelos vasos linfáticos. Eles filtram a linfa e prendem os germes, como um posto de controle cheio de glóbulos brancos. Muita gente chama os linfonodos de "ínguas".',
        facts: [
          'O corpo tem centenas de linfonodos, muitos no pescoço, nas axilas e na virilha.',
          'Quando o corpo combate uma infecção, os linfonodos podem inchar e ficar doloridos, sinal de que estão trabalhando.',
          'A maioria dos linfonodos mede menos de 1 centímetro, parecida com um grão de feijão.',
        ],
        bioengineering:
          'Exames de imagem, como o ultrassom, ajudam os médicos a ver os linfonodos por dentro do corpo. Pesquisadores no Brasil e no mundo criam vacinas que levam as instruções para os linfonodos, onde as células de defesa aprendem a reconhecer o germe.',
        healthTip:
          'Lavar bem as mãos com água e sabão e manter a carteira de vacinação em dia ajudam o corpo a se defender dos germes.',
      },
      quiz: [
        {
          question: 'Qual é o nome popular dos linfonodos?',
          choices: ['Pintas', 'Espinhas', 'Calos', 'Ínguas'],
          answer: 3,
          explain: 'No dia a dia, muita gente chama os linfonodos inchados de ínguas.',
        },
        {
          question: 'Por que os linfonodos podem inchar?',
          choices: [
            'Porque estão combatendo uma infecção',
            'Porque a pessoa bebeu muita água',
            'Porque os ossos estão crescendo',
            'Porque a pessoa dormiu demais',
          ],
          answer: 0,
          explain: 'Quando há germes, os glóbulos brancos se multiplicam nos linfonodos e eles aumentam de tamanho.',
        },
        {
          question: 'Em quais regiões do corpo há muitos linfonodos?',
          choices: [
            'Nas unhas, nos cabelos e nos dentes',
            'Dentro dos ossos das pernas',
            'No pescoço, nas axilas e na virilha',
            'Somente na ponta dos dedos',
          ],
          answer: 2,
          explain: 'Pescoço, axilas e virilha concentram muitos linfonodos, por isso é ali que as ínguas costumam aparecer.',
        },
      ],
    },
  ],
}
