import {
  BODY, ellipsoidMesh, place, group,
} from './helpers.js'

// side: +1 = lado esquerdo anatômico (+x), -1 = lado direito anatômico (-x)
const SIDES = [1, -1]

const MUSCLE = '#c0504a'
const MUSCLE_DARK = '#b5413a'
const MUSCLE_DEEP = '#a83a34'
const SEG = { widthSegments: 16, heightSegments: 12 }

function lerp(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  }
}

function landmarks(side) {
  return side > 0
    ? { shoulder: BODY.shoulderL, elbow: BODY.elbowL, hip: BODY.hipL, knee: BODY.kneeL, ankle: BODY.ankleL }
    : { shoulder: BODY.shoulderR, elbow: BODY.elbowR, hip: BODY.hipR, knee: BODY.kneeR, ankle: BODY.ankleR }
}

// Inclinação de um segmento do membro (de baixo para cima) como rotação de Euler,
// para que um elipsoide "em pé" acompanhe o eixo do braço ou da perna.
function limbTilt(top, bottom) {
  const dx = top.x - bottom.x
  const dy = top.y - bottom.y
  const dz = top.z - bottom.z
  return { x: Math.atan2(dz, dy), z: -Math.atan2(dx, dy) }
}

export default {
  id: 'muscular',
  name: 'Sistema Muscular',
  tagline: 'Mais de 600 músculos que puxam e fazem você se mexer',
  intro:
    'Os músculos são feitos de fibras que se contraem, ou seja, ficam mais curtas e puxam. Os músculos esqueléticos, presos aos ossos por tendões, são voluntários: você decide quando mexê-los, e o sistema nervoso leva a ordem até eles. Existem ainda o músculo cardíaco, que faz o coração bater sozinho, e o músculo liso, que move o alimento no intestino sem você precisar pensar.',
  color: '#ff7b54',
  order: 2,
  hiddenByDefault: true,
  bncc: ['EF06CI09'],
  glossary: [
    { term: 'Contração', def: 'Quando as fibras do músculo ficam mais curtas e puxam o osso ao qual estão presas.' },
    { term: 'Tendão', def: 'Cordão forte e resistente que prende o músculo ao osso.' },
    { term: 'Músculo voluntário', def: 'Músculo que você controla quando quer, como os do braço e da perna.' },
    { term: 'Músculo liso', def: 'Músculo das paredes de órgãos como o estômago e o intestino, que trabalha sem você mandar.' },
    { term: 'Músculo cardíaco', def: 'Músculo que forma o coração e se contrai sozinho a vida inteira.' },
    { term: 'Articulação', def: 'Lugar onde dois ossos se encontram e onde o movimento acontece, como o cotovelo e o joelho.' },
  ],
  parts: [
    {
      id: 'arm-muscles',
      name: 'Bíceps e tríceps',
      models: ['upper_arm_muscles_l', 'upper_arm_muscles_r', 'forearm_muscles_l', 'forearm_muscles_r', 'hand_muscles_l', 'hand_muscles_r'],
      build() {
        const meshes = []
        for (const side of SIDES) {
          const { shoulder, elbow } = landmarks(side)
          const rot = limbTilt(shoulder, elbow)
          // Bíceps na frente do braço, mais volumoso perto do cotovelo.
          const bc = lerp(shoulder, elbow, 0.55)
          const biceps = ellipsoidMesh(0.022, 0.085, 0.02, MUSCLE, SEG)
          place(biceps, bc.x, bc.y, bc.z + 0.024, rot)
          // Tríceps atrás do braço, um pouco mais alto e comprido.
          const tc = lerp(shoulder, elbow, 0.47)
          const triceps = ellipsoidMesh(0.024, 0.095, 0.02, MUSCLE_DARK, SEG)
          place(triceps, tc.x, tc.y, tc.z - 0.022, rot)
          meshes.push(biceps, triceps)
        }
        return group(...meshes)
      },
      info: {
        function:
          'O bíceps fica na frente do braço e dobra o cotovelo. O tríceps fica atrás e estica o braço de novo. Como um músculo só consegue puxar, eles trabalham em dupla: quando um se contrai, o outro relaxa.',
        facts: [
          'Bíceps quer dizer "duas cabeças": ele se prende ao ombro por dois tendões.',
          'Tríceps quer dizer "três cabeças", e ele é maior que o bíceps.',
          'Nenhum músculo consegue empurrar: todo movimento acontece porque algum músculo puxa um osso.',
        ],
        bioengineering:
          'Próteses mioelétricas usam sensores na pele que captam os pequenos sinais elétricos dos músculos do braço e transformam esses sinais em movimentos de uma mão robótica. No Brasil e no mundo, engenheiros e fisioterapeutas trabalham juntos para deixar essas próteses mais leves e fáceis de controlar.',
        healthTip:
          'Brincar, nadar, pendurar-se no trepa-trepa ou carregar a mochila nos dois ombros fortalece os braços sem forçar as costas.',
      },
      quiz: [
        {
          question: 'Por que o bíceps e o tríceps precisam trabalhar em dupla?',
          choices: [
            'Porque um músculo só consegue puxar, nunca empurrar',
            'Porque cada um funciona só em um dia da semana',
            'Porque juntos produzem o sangue do braço',
            'Porque um deles é feito de osso',
          ],
          answer: 0,
          explain: 'O bíceps puxa para dobrar o cotovelo e o tríceps puxa para esticar, cada um num sentido.',
        },
        {
          question: 'Quando você dobra o cotovelo para levar um copo à boca, qual músculo se contrai?',
          choices: ['O tríceps', 'A panturrilha', 'O bíceps', 'O peitoral'],
          answer: 2,
          explain: 'O bíceps, na frente do braço, se contrai e puxa o antebraço para cima.',
        },
        {
          question: 'Qual sistema manda a ordem para o bíceps se contrair?',
          choices: [
            'O sistema digestório',
            'O sistema urinário',
            'O sistema respiratório',
            'O sistema nervoso',
          ],
          answer: 3,
          explain: 'Os nervos levam o sinal do cérebro até o músculo, que então puxa o osso.',
        },
      ],
    },
    {
      id: 'shoulders-back',
      name: 'Pescoço, ombros e costas',
      models: ['neck_muscles_l', 'neck_muscles_r', 'deltoid_l', 'deltoid_r', 'trapezius_l', 'trapezius_r', 'back_muscles_l', 'back_muscles_r', 'rotator_cuff_l', 'rotator_cuff_r', 'shoulder_muscles_l', 'shoulder_muscles_r'],
      info: {
        function:
          'Os músculos do pescoço, dos ombros e das costas seguram a cabeça, levantam os braços e ajudam você a ficar em pé. O deltoide, que dá o formato arredondado do ombro, levanta o braço para o lado. O trapézio e os músculos das costas puxam os ombros para trás e mantêm a coluna firme.',
        facts: [
          'O trapézio tem esse nome porque os dois lados juntos formam um desenho parecido com um trapézio nas costas.',
          'O manguito rotador é um grupo de 4 músculos pequenos que mantêm o osso do braço bem encaixado no ombro.',
          'A cabeça de um adulto pesa cerca de 5 quilos, e são os músculos do pescoço que a mantêm equilibrada o dia todo.',
        ],
        bioengineering:
          'Fisioterapeutas e engenheiros usam a eletromiografia, um exame com sensores que medem a atividade elétrica dos músculos, para estudar a postura e planejar exercícios. Alguns exoesqueletos de ombro ajudam trabalhadores que passam horas com os braços levantados. A ergonomia, a ciência que adapta cadeiras, mesas e ferramentas ao corpo, também usa esses estudos.',
        healthTip:
          'Segure o celular na altura dos olhos em vez de dobrar o pescoço para baixo. Depois de muito tempo sentado, levante e gire os ombros devagar.',
      },
      quiz: [
        {
          question: 'Qual músculo dá o formato arredondado do ombro?',
          choices: ['O bíceps', 'O trapézio', 'O deltoide', 'O diafragma'],
          answer: 2,
          explain: 'O deltoide cobre o ombro como uma capa e levanta o braço para o lado.',
        },
        {
          question: 'O que é o manguito rotador?',
          choices: [
            'Um osso do pescoço',
            'Um grupo de músculos que segura o braço encaixado no ombro',
            'Um tendão do calcanhar',
            'Um nervo das costas',
          ],
          answer: 1,
          explain: 'Os 4 músculos do manguito rotador abraçam o ombro e mantêm o osso do braço no lugar.',
        },
        {
          question: 'Por que os músculos do pescoço trabalham o dia todo?',
          choices: [
            'Para fazer o coração bater',
            'Para empurrar a comida até o estômago',
            'Para produzir a voz',
            'Para equilibrar o peso da cabeça',
          ],
          answer: 3,
          explain: 'A cabeça é pesada, e os músculos do pescoço a seguram e a movem o tempo todo em que você está acordado.',
        },
      ],
    },
    {
      id: 'pectorals',
      name: 'Peitorais',
      models: ['chest_muscles_l', 'chest_muscles_r'],
      build() {
        const meshes = SIDES.map((side) => {
          const pec = ellipsoidMesh(0.072, 0.046, 0.016, MUSCLE, SEG)
          // Achatados sobre as costelas, com a ponta de fora subindo em direção ao ombro
          // e curvando para trás, acompanhando o peito.
          place(pec, side * 0.077, 1.33, 0.077, { y: side * 0.5, z: side * 0.3 })
          return pec
        })
        return group(...meshes)
      },
      info: {
        function:
          'Os peitorais são músculos largos na frente do peito que ligam as costelas e o esterno ao osso do braço. Eles puxam o braço para a frente e para o meio do corpo, como num abraço. Você usa os peitorais para empurrar uma porta ou fazer flexão.',
        facts: [
          'O peitoral maior tem forma de leque, com fibras que se juntam num tendão preso ao osso do braço.',
          'Embaixo do peitoral maior existe um músculo menor, o peitoral menor.',
          'Na natação, os peitorais ajudam a puxar a água em quase todos os estilos.',
        ],
        bioengineering:
          'Exoesqueletos são estruturas vestíveis com motores que ajudam os músculos a levantar peso, usadas em fábricas e na reabilitação de pessoas. Engenheiros medem a atividade elétrica dos músculos do peito e dos ombros para projetar esses equipamentos de forma segura.',
        healthTip:
          'Manter uma boa postura, com os ombros relaxados para trás, ajuda os músculos do peito e das costas a trabalharem em equilíbrio.',
      },
      quiz: [
        {
          question: 'Onde ficam os músculos peitorais?',
          choices: [
            'Atrás das coxas',
            'Na frente do peito',
            'Dentro do abdome',
            'Na parte de trás da perna',
          ],
          answer: 1,
          explain: 'Os peitorais cobrem a frente das costelas, entre o esterno e o ombro.',
        },
        {
          question: 'Qual movimento usa bastante os músculos peitorais?',
          choices: [
            'Piscar os olhos',
            'Ficar na ponta dos pés',
            'Dobrar os dedos dos pés',
            'Dar um abraço apertado',
          ],
          answer: 3,
          explain: 'Os peitorais puxam os braços para a frente e para o meio, como num abraço.',
        },
        {
          question: 'O que prende o peitoral maior ao osso do braço?',
          choices: ['Um tendão', 'Uma veia', 'Um nervo', 'Uma cartilagem do nariz'],
          answer: 0,
          explain: 'As fibras do peitoral se juntam num tendão forte que se prende ao úmero, o osso do braço.',
        },
      ],
    },
    {
      id: 'abdominals',
      name: 'Abdominais',
      models: ['abdominal_muscles'],
      build() {
        const rows = [1.13, 1.065, 1.0]
        const meshes = []
        for (const y of rows) {
          for (const side of SIDES) {
            const block = ellipsoidMesh(0.021, 0.029, 0.011, MUSCLE, SEG)
            place(block, side * 0.024, y, 0.084, { y: side * 0.15 })
            meshes.push(block)
          }
        }
        return group(...meshes)
      },
      info: {
        function:
          'Os abdominais formam uma parede de músculos na frente da barriga. Eles protegem os órgãos de dentro, ajudam a dobrar o tronco para a frente e deixam o corpo firme para você ficar em pé e se equilibrar. Também ajudam a soltar o ar com força quando você tosse ou assopra.',
        facts: [
          'O músculo que forma os "gominhos" se chama reto do abdome.',
          'Os gominhos aparecem porque faixas de tendão cruzam o músculo de um lado ao outro.',
          'Os abdominais trabalham junto com os músculos das costas para manter a coluna estável.',
        ],
        bioengineering:
          'Na reabilitação, fisioterapeutas usam aparelhos de eletroestimulação, que dão pequenos estímulos elétricos para ajudar músculos fracos a se contraírem. Sensores de movimento e plataformas de equilíbrio ajudam cientistas a estudar como os músculos do tronco nos mantêm firmes.',
        healthTip:
          'Correr, pular corda e brincar de pega-pega já fortalecem os músculos da barriga e das costas, que seguram a sua postura.',
      },
      quiz: [
        {
          question: 'Como se chama o músculo que forma os "gominhos" da barriga?',
          choices: ['Bíceps', 'Reto do abdome', 'Diafragma', 'Quadríceps'],
          answer: 1,
          explain: 'O reto do abdome é dividido por faixas de tendão, o que forma os gominhos.',
        },
        {
          question: 'Qual destas é uma função dos músculos abdominais?',
          choices: [
            'Filtrar o sangue',
            'Produzir hormônios do crescimento',
            'Proteger os órgãos da barriga e firmar o tronco',
            'Fazer a digestão dos alimentos',
          ],
          answer: 2,
          explain: 'A parede de músculos da barriga protege os órgãos e ajuda o corpo a ficar firme.',
        },
        {
          question: 'Com quais outros músculos os abdominais trabalham para manter a coluna estável?',
          choices: [
            'Com os músculos das costas',
            'Com os músculos dos olhos',
            'Com o músculo do coração',
            'Com os músculos da língua',
          ],
          answer: 0,
          explain: 'Barriga e costas funcionam como um cinto de músculos em volta da coluna.',
        },
      ],
    },
    {
      id: 'glutes',
      name: 'Glúteos e quadril',
      models: ['gluteal_l', 'gluteal_r', 'iliopsoas_l', 'iliopsoas_r'],
      info: {
        function:
          'Os glúteos são os músculos grandes do bumbum, e o iliopsoas é um músculo profundo que liga a coluna e a pelve à coxa. Os glúteos esticam o quadril e empurram o corpo para a frente quando você anda, sobe escadas ou levanta da cadeira. O iliopsoas faz o contrário: dobra o quadril e levanta a perna, como quando você chuta uma bola.',
        facts: [
          'O glúteo máximo é o maior músculo do corpo humano.',
          'Os glúteos ajudam a manter o corpo em pé e equilibrado, sem tombar para a frente.',
          'O iliopsoas fica escondido bem no fundo da barriga, ao lado da coluna, e desce até a parte de cima do fêmur.',
        ],
        bioengineering:
          'Engenheiros de biomecânica usam câmeras e plataformas que medem a força dos pés no chão para estudar como os glúteos trabalham na corrida e no salto. Esses estudos ajudam a criar próteses de perna e tênis esportivos melhores e ajudam fisioterapeutas a planejar a recuperação depois de uma lesão.',
        healthTip:
          'Ficar muito tempo sentado deixa o quadril rígido. Levante, caminhe, suba escadas e brinque de agachar para manter esses músculos fortes.',
      },
      quiz: [
        {
          question: 'Qual é o maior músculo do corpo humano?',
          choices: ['O glúteo máximo', 'O bíceps', 'O deltoide', 'O peitoral maior'],
          answer: 0,
          explain: 'O glúteo máximo, no bumbum, é o maior músculo do corpo e é muito usado para andar e subir.',
        },
        {
          question: 'Qual movimento o iliopsoas ajuda a fazer?',
          choices: [
            'Fechar a mão',
            'Virar a cabeça',
            'Levantar a perna dobrando o quadril',
            'Abrir a boca',
          ],
          answer: 2,
          explain: 'O iliopsoas puxa a coxa para cima e dobra o quadril, como no movimento de chutar ou de marchar.',
        },
        {
          question: 'Em qual destas atividades os glúteos trabalham bastante?',
          choices: ['Piscar os olhos', 'Mastigar', 'Respirar dormindo', 'Subir escadas'],
          answer: 3,
          explain: 'Para subir um degrau, os glúteos esticam o quadril e empurram o corpo para cima.',
        },
      ],
    },
    {
      id: 'thigh-muscles',
      name: 'Quadríceps e posteriores da coxa',
      models: ['quadriceps_l', 'quadriceps_r', 'hamstrings_l', 'hamstrings_r', 'adductors_l', 'adductors_r'],
      build() {
        const meshes = []
        for (const side of SIDES) {
          const { hip, knee } = landmarks(side)
          const rot = limbTilt(hip, knee)
          const at = (t) => lerp(hip, knee, t)
          // Quadríceps na frente: reto femoral no meio, vasto lateral por fora,
          // vasto medial em gota perto do joelho, por dentro.
          const rf = at(0.42)
          const rectus = ellipsoidMesh(0.028, 0.15, 0.026, MUSCLE, SEG)
          place(rectus, rf.x, rf.y, rf.z + 0.04, rot)
          const vl = at(0.5)
          const lateral = ellipsoidMesh(0.028, 0.14, 0.032, MUSCLE_DARK, SEG)
          place(lateral, vl.x + side * 0.03, vl.y, vl.z + 0.012, rot)
          const vm = at(0.78)
          const medial = ellipsoidMesh(0.026, 0.07, 0.026, MUSCLE_DARK, SEG)
          place(medial, vm.x - side * 0.022, vm.y, vm.z + 0.03, rot)
          // Posteriores da coxa, atrás.
          const hm = at(0.48)
          for (const off of [-0.018, 0.018]) {
            const ham = ellipsoidMesh(0.022, 0.15, 0.03, MUSCLE_DEEP, SEG)
            place(ham, hm.x + off, hm.y, hm.z - 0.032, rot)
            meshes.push(ham)
          }
          meshes.push(rectus, lateral, medial)
        }
        return group(...meshes)
      },
      info: {
        function:
          'O quadríceps fica na frente da coxa e estica o joelho, como quando você chuta uma bola. Os posteriores da coxa ficam atrás e dobram o joelho. Os dois grupos trabalham em dupla, como o bíceps e o tríceps do braço, para você andar, correr, pular e subir escadas.',
        facts: [
          'Quadríceps quer dizer "quatro cabeças": ele é formado por quatro músculos.',
          'O quadríceps é um dos grupos de músculos mais fortes do corpo.',
          'O tendão do quadríceps passa pela patela, o osso do joelho, e se prende na tíbia, o osso da canela.',
        ],
        bioengineering:
          'Exoesqueletos para as pernas, com motores nos quadris e joelhos, ajudam pessoas com lesão na medula a ficar em pé e dar passos com apoio. Na abertura da Copa do Mundo de 2014, em São Paulo, um jovem usou um exoesqueleto controlado por sinais do cérebro, num projeto liderado pelo cientista brasileiro Miguel Nicolelis.',
        healthTip:
          'Andar de bicicleta, correr e subir escadas fortalecem as coxas. Antes de esportes, um aquecimento leve prepara os músculos.',
      },
      quiz: [
        {
          question: 'Qual é o principal movimento feito pelo quadríceps?',
          choices: [
            'Dobrar o cotovelo',
            'Girar a cabeça',
            'Esticar o joelho',
            'Fechar a mão',
          ],
          answer: 2,
          explain: 'O quadríceps puxa a canela pela frente, esticando o joelho, como num chute.',
        },
        {
          question: 'Quantos músculos formam o quadríceps?',
          choices: ['Dois', 'Três', 'Seis', 'Quatro'],
          answer: 3,
          explain: 'O nome quadríceps vem de "quatro cabeças", porque ele reúne quatro músculos.',
        },
        {
          question: 'Ao chutar uma bola, quais sistemas trabalham juntos para mover a perna?',
          choices: [
            'Muscular, esquelético e nervoso',
            'Urinário, digestório e endócrino',
            'Respiratório e urinário apenas',
            'Somente o sistema esquelético',
          ],
          answer: 0,
          explain: 'O nervo leva a ordem, o músculo se contrai e puxa o osso, que funciona como alavanca.',
        },
      ],
    },
    {
      id: 'calf-muscles',
      name: 'Panturrilhas',
      models: ['calf_l', 'calf_r', 'shin_muscles_l', 'shin_muscles_r', 'foot_muscles_l', 'foot_muscles_r'],
      build() {
        const meshes = []
        for (const side of SIDES) {
          const { knee, ankle } = landmarks(side)
          const rot = limbTilt(knee, ankle)
          // Gastrocnêmio: duas cabeças arredondadas logo abaixo do joelho.
          const g = lerp(knee, ankle, 0.33)
          for (const off of [-0.014, 0.014]) {
            const head = ellipsoidMesh(0.019, 0.085, 0.022, MUSCLE, SEG)
            place(head, g.x + off, g.y, g.z - 0.02, rot)
            meshes.push(head)
          }
          // Sóleo: mais achatado, por baixo, descendo até o tendão do calcanhar.
          const s = lerp(knee, ankle, 0.55)
          const soleus = ellipsoidMesh(0.03, 0.085, 0.017, MUSCLE_DARK, SEG)
          place(soleus, s.x, s.y, s.z - 0.022, rot)
          meshes.push(soleus)
        }
        return group(...meshes)
      },
      info: {
        function:
          'As panturrilhas ficam atrás da perna, entre o joelho e o tornozelo. Elas puxam o calcanhar para cima, o que permite ficar na ponta dos pés, andar, correr e pular. Também ajudam o sangue das pernas a voltar para o coração, apertando as veias quando se contraem.',
        facts: [
          'A panturrilha é formada principalmente por dois músculos: o gastrocnêmio e o sóleo.',
          'Eles se prendem ao calcanhar pelo tendão de Aquiles, o tendão mais forte do corpo.',
          'Por empurrarem o sangue para cima, as panturrilhas são chamadas de "segundo coração".',
        ],
        bioengineering:
          'Próteses de perna com lâminas de fibra de carbono guardam e devolvem energia a cada passo, imitando a mola do tendão de Aquiles. Atletas paralímpicos, inclusive brasileiros, correm com essas lâminas, e engenheiros testam pés robóticos com motores que empurram como uma panturrilha de verdade.',
        healthTip:
          'Em viagens longas ou quando passar muito tempo sentado, levante, ande um pouco e fique na ponta dos pés para ativar as panturrilhas.',
      },
      quiz: [
        {
          question: 'Qual tendão prende os músculos da panturrilha ao calcanhar?',
          choices: [
            'O tendão do bíceps',
            'O tendão de Aquiles',
            'O tendão do quadríceps',
            'O tendão do peitoral',
          ],
          answer: 1,
          explain: 'O tendão de Aquiles liga a panturrilha ao calcanhar e é o mais forte do corpo.',
        },
        {
          question: 'Qual movimento as panturrilhas permitem fazer?',
          choices: [
            'Mastigar os alimentos',
            'Levantar os braços',
            'Virar o pescoço',
            'Ficar na ponta dos pés',
          ],
          answer: 3,
          explain: 'Ao se contraírem, as panturrilhas puxam o calcanhar para cima.',
        },
        {
          question: 'Por que as panturrilhas são chamadas de "segundo coração"?',
          choices: [
            'Porque batem no mesmo ritmo do coração',
            'Porque produzem sangue novo',
            'Porque ajudam a empurrar o sangue das pernas de volta ao coração',
            'Porque ficam dentro do peito',
          ],
          answer: 2,
          explain: 'Ao se contraírem, elas apertam as veias da perna e empurram o sangue para cima.',
        },
      ],
    },
  ],
}
