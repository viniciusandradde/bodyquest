import {
  BODY, ellipsoidMesh, capsuleMesh, coneMesh, place, group,
} from './helpers.js'

// side: +1 = lado esquerdo anatômico (+x), -1 = lado direito anatômico (-x)
const SIDES = [1, -1]

function kidneyLandmark(side) {
  return side > 0 ? BODY.kidneyL : BODY.kidneyR
}

export default {
  id: 'endocrine',
  name: 'Sistema Endócrino',
  tagline: 'Glândulas que mandam mensagens químicas pelo sangue',
  intro:
    'O sistema endócrino é formado por glândulas que produzem hormônios: mensageiros químicos que viajam pelo sangue e avisam outras partes do corpo o que fazer. Os hormônios controlam o crescimento, a energia, o sono e a resposta ao estresse. O pâncreas, além de ajudar na digestão, produz a insulina, que controla o açúcar no sangue. Na puberdade, a hipófise comanda outras glândulas a liberar os hormônios que fazem o corpo amadurecer, uma fase natural da vida de todo mundo.',
  color: '#f15bb5',
  order: 8,
  bncc: ['EF08CI08'],
  glossary: [
    { term: 'Hormônio', def: 'Substância química produzida por uma glândula que viaja pelo sangue e leva uma mensagem a outras partes do corpo.' },
    { term: 'Glândula', def: 'Órgão ou grupo de células que produz e libera substâncias que o corpo usa.' },
    { term: 'Metabolismo', def: 'Conjunto de reações químicas que transformam os alimentos em energia e materiais para o corpo.' },
    { term: 'Puberdade', def: 'Fase de mudanças no corpo, que costuma começar entre os 8 e os 14 anos, em que ele passa de infantil para adulto.' },
    { term: 'Insulina', def: 'Hormônio feito pelo pâncreas que ajuda o açúcar do sangue a entrar nas células.' },
  ],
  parts: [
    {
      id: 'pituitary',
      name: 'Hipófise',
      models: ['pituitary'],
      build() {
        const gland = ellipsoidMesh(0.009, 0.0075, 0.009, '#d98880', {
          widthSegments: 16,
          heightSegments: 12,
        })
        place(gland, 0, 1.585, 0.01)
        // Haste fina que liga a hipófise ao hipotálamo, logo acima.
        const stalk = capsuleMesh(
          { x: 0, y: 1.591, z: 0.009 },
          { x: 0, y: 1.603, z: 0.006 },
          0.0022,
          '#d4a09a',
          { radialSegments: 8, capSegments: 3 },
        )
        return group(gland, stalk)
      },
      info: {
        function:
          'A hipófise é uma glândula do tamanho de uma ervilha que fica na base do cérebro. Ela é chamada de "glândula mestra" porque manda recados para a tireoide, as suprarrenais e outras glândulas, dizendo quando trabalhar mais ou menos. Ela também produz o hormônio do crescimento.',
        facts: [
          'A hipófise tem mais ou menos o tamanho de uma ervilha, cerca de 1 centímetro.',
          'Ela fica protegida dentro de uma pequena cavidade do osso do crânio, chamada sela turca.',
          'Boa parte do hormônio do crescimento é liberada durante o sono profundo.',
        ],
        bioengineering:
          'Exames de ressonância magnética mostram a hipófise com detalhes, mesmo ela sendo tão pequena e escondida. Desde os anos 1980, o hormônio do crescimento usado em tratamentos é produzido por bactérias modificadas em laboratório, uma conquista da biotecnologia.',
        healthTip:
          'Dormir bem, de 8 a 10 horas por noite na sua idade, ajuda o corpo a liberar o hormônio do crescimento na hora certa.',
      },
      quiz: [
        {
          question: 'Por que a hipófise é chamada de "glândula mestra"?',
          choices: [
            'Porque é a maior glândula do corpo',
            'Porque comanda o trabalho de outras glândulas',
            'Porque produz todo o sangue do corpo',
            'Porque é a única glândula do cérebro que pensa',
          ],
          answer: 1,
          explain: 'A hipófise libera hormônios que dizem a outras glândulas, como a tireoide, quando trabalhar.',
        },
        {
          question: 'Onde fica a hipófise?',
          choices: [
            'No pescoço, na frente da traqueia',
            'Em cima de cada rim',
            'Dentro do coração',
            'Na base do cérebro',
          ],
          answer: 3,
          explain: 'A hipófise fica logo abaixo do cérebro, protegida por um encaixe do osso do crânio.',
        },
        {
          question: 'Em qual momento o corpo libera boa parte do hormônio do crescimento?',
          choices: [
            'Durante o sono profundo',
            'Logo depois de comer doces',
            'Somente quando está frio',
            'Apenas durante o recreio',
          ],
          answer: 0,
          explain: 'Grande parte do hormônio do crescimento sai da hipófise enquanto você dorme profundamente.',
        },
      ],
    },
    {
      id: 'thyroid',
      name: 'Tireoide',
      // A tireoide não existe no modelo realista: é desenhada logo abaixo da
      // laringe, abraçando a frente da traqueia.
      anchored(box) {
        const larynx = box('larynx')
        const trachea = box('trachea')
        if (!larynx || !trachea) return null
        const color = '#b8565e'
        const cx = (trachea.min.x + trachea.max.x) / 2
        const half = (trachea.max.x - trachea.min.x) / 2
        const y = larynx.min.y - 0.012
        const z = trachea.max.z - 0.002
        const lobeL = ellipsoidMesh(0.008, 0.019, 0.008, color)
        place(lobeL, cx + half + 0.004, y, z - 0.004, { z: -0.15 })
        const lobeR = ellipsoidMesh(0.008, 0.019, 0.008, color)
        place(lobeR, cx - half - 0.004, y, z - 0.004, { z: 0.15 })
        const isthmus = capsuleMesh(
          { x: cx - half, y: y - 0.008, z: z + 0.002 },
          { x: cx + half, y: y - 0.008, z: z + 0.002 },
          0.004, color,
        )
        return group(lobeL, lobeR, isthmus)
      },
      build() {
        const color = '#b8565e'
        const opts = { widthSegments: 16, heightSegments: 12 }
        const lobes = SIDES.map((side) => {
          const lobe = ellipsoidMesh(0.009, 0.017, 0.008, color, opts)
          // Lobos dos lados da laringe e da traqueia, polos de cima um pouco para fora.
          place(lobe, side * 0.018, 1.445, 0.028, { y: side * 0.35, z: side * -0.12 })
          return lobe
        })
        // Istmo: a ponte fina que passa na frente da traqueia e une os lobos.
        const isthmus = ellipsoidMesh(0.014, 0.005, 0.0045, color, opts)
        place(isthmus, 0, 1.437, 0.032)
        return group(...lobes, isthmus)
      },
      info: {
        function:
          'A tireoide é uma glândula em forma de borboleta que fica na frente do pescoço. Ela produz hormônios que regulam o metabolismo, ou seja, a velocidade com que o corpo usa energia. Esses hormônios também ajudam no crescimento e no desenvolvimento do cérebro.',
        facts: [
          'A tireoide tem dois lobos unidos por uma ponte fina chamada istmo, lembrando as asas de uma borboleta.',
          'Ela precisa de iodo para fabricar seus hormônios.',
          'No Brasil, o sal de cozinha recebe iodo por lei para ajudar a tireoide a funcionar bem.',
        ],
        bioengineering:
          'O ultrassom, um exame que usa sons que não conseguimos ouvir, mostra a tireoide sem nenhum corte. Hoje existe hormônio da tireoide fabricado em laboratório, e cientistas estudam sensores que medem hormônios em pequenas gotas de sangue ou até no suor.',
        healthTip:
          'Comer refeições variadas, com frutas, verduras e um pouco de peixe ou ovos, dá ao corpo os nutrientes que a tireoide usa.',
      },
      quiz: [
        {
          question: 'Qual é a forma da tireoide?',
          choices: [
            'Parece um feijão grande',
            'Parece um tubo comprido',
            'Parece uma borboleta',
            'Parece uma estrela',
          ],
          answer: 2,
          explain: 'Os dois lobos unidos pelo istmo lembram as asas abertas de uma borboleta.',
        },
        {
          question: 'Qual substância a tireoide precisa para fabricar seus hormônios?',
          choices: ['Ferro', 'Iodo', 'Cálcio', 'Flúor'],
          answer: 1,
          explain: 'Sem iodo a tireoide não consegue produzir seus hormônios, por isso ele é adicionado ao sal.',
        },
        {
          question: 'O que os hormônios da tireoide controlam principalmente?',
          choices: [
            'A cor dos olhos',
            'A quantidade de dentes',
            'O tamanho dos pés',
            'A velocidade com que o corpo usa energia',
          ],
          answer: 3,
          explain: 'Os hormônios da tireoide regulam o metabolismo, como um acelerador do gasto de energia.',
        },
      ],
    },
    {
      id: 'adrenal-glands',
      name: 'Glândulas suprarrenais',
      models: ['adrenal_l', 'adrenal_r'],
      build() {
        const glands = SIDES.map((side) => {
          const lm = kidneyLandmark(side)
          const cap = coneMesh(0.016, 0.024, '#e8c468')
          // Ficam sobre o polo superior de cada rim, com a ponta voltada para o meio do corpo.
          place(cap, lm.x - side * 0.012, lm.y + 0.055, lm.z, { z: side * 0.2 })
          return cap
        })
        return group(...glands)
      },
      info: {
        function:
          'As glândulas suprarrenais são duas pequenas glândulas que ficam em cima dos rins, como chapeuzinhos. Elas produzem a adrenalina, que prepara o corpo para agir rápido num susto, e o cortisol, que ajuda a lidar com o estresse ao longo do dia. Também fazem um hormônio que avisa os rins quanto sal e água guardar.',
        facts: [
          'Cada suprarrenal tem duas camadas: a parte de fora faz cortisol e a parte de dentro faz adrenalina.',
          'A adrenalina pode acelerar o coração em poucos segundos, na reação de "lutar ou fugir".',
          'O nome suprarrenal quer dizer "acima do rim".',
        ],
        bioengineering:
          'Engenheiros desenvolvem biossensores vestíveis, como adesivos na pele, que medem o cortisol no suor e mostram como o corpo reage ao estresse. Cientistas também cultivam células parecidas com as das suprarrenais a partir de células-tronco, para entender melhor como elas funcionam.',
        healthTip:
          'Quando ficar nervoso, respire devagar e fundo algumas vezes: isso ajuda o corpo a se acalmar depois da descarga de adrenalina.',
      },
      quiz: [
        {
          question: 'Onde ficam as glândulas suprarrenais?',
          choices: [
            'Atrás da bexiga',
            'Na base do cérebro',
            'Em cima de cada rim',
            'Embaixo do fígado',
          ],
          answer: 2,
          explain: 'Cada suprarrenal fica como um pequeno chapéu sobre a parte de cima de um rim.',
        },
        {
          question: 'Qual hormônio das suprarrenais prepara o corpo para "lutar ou fugir"?',
          choices: ['Insulina', 'Hormônio do crescimento', 'Adrenalina', 'Hormônio da tireoide'],
          answer: 2,
          explain: 'A adrenalina acelera o coração e a respiração, deixando o corpo pronto para agir.',
        },
        {
          question: 'Além dos hormônios do estresse, as suprarrenais ajudam qual outro sistema a controlar sal e água?',
          choices: [
            'O sistema urinário, avisando os rins',
            'O sistema respiratório, avisando os pulmões',
            'O sistema digestório, avisando o estômago',
            'O sistema esquelético, avisando os ossos',
          ],
          answer: 0,
          explain: 'Um hormônio das suprarrenais diz aos rins quanto sal e água devem guardar no corpo.',
        },
      ],
    },
  ],
}
