import { BODY, ellipsoidMesh, tubeMesh, place, group } from './helpers.js'

// Espelha uma lista de pontos na linha média do corpo (+x é o lado ESQUERDO anatômico).
function mirrorX(points) {
  return points.map((p) => ({ x: -p.x, y: p.y, z: p.z }))
}

export default {
  id: 'nervous',
  name: 'Sistema Nervoso',
  tagline: 'A central de comando e a rede elétrica do corpo',
  intro:
    'O sistema nervoso é a central de comando do corpo. Ele recebe informações dos sentidos, decide o que fazer e manda ordens para músculos e órgãos em frações de segundo. É formado pelo encéfalo, pela medula espinal e por uma rede de nervos que chega a cada cantinho do corpo.',
  color: '#9b5de5',
  order: 6,
  bncc: ['EF06CI07', 'EF06CI10'],
  glossary: [
    { term: 'Neurônio', def: 'Célula do sistema nervoso que recebe e envia mensagens elétricas.' },
    { term: 'Encéfalo', def: 'Conjunto formado pelo cérebro, pelo cerebelo e pelo tronco encefálico, protegido pelo crânio.' },
    { term: 'Impulso nervoso', def: 'Sinal elétrico que viaja pelos neurônios levando uma mensagem.' },
    { term: 'Reflexo', def: 'Resposta rápida e automática do corpo, como piscar ou tirar a mão de algo quente.' },
    { term: 'Sistema nervoso central', def: 'Parte formada pelo encéfalo e pela medula espinal, que recebe e organiza as informações.' },
    { term: 'Sistema nervoso periférico', def: 'Parte formada pelos nervos, que ligam o sistema nervoso central ao resto do corpo.' },
  ],
  parts: [
    {
      id: 'cerebrum',
      name: 'Cérebro',
      models: ['brain'],
      build() {
        const opts = { flatShading: true, widthSegments: 10, heightSegments: 8 }
        const left = ellipsoidMesh(0.042, 0.065, 0.085, '#c9a0a8', opts)
        place(left, BODY.brain.x + 0.022, BODY.brain.y, BODY.brain.z)
        const right = ellipsoidMesh(0.042, 0.065, 0.085, '#c9a0a8', opts)
        place(right, BODY.brain.x - 0.022, BODY.brain.y, BODY.brain.z)
        return group(left, right)
      },
      info: {
        function:
          'O cérebro é a maior parte do encéfalo e fica dentro do crânio. É com ele que você pensa, aprende, lembra das coisas, percebe o mundo pelos sentidos e decide mexer o corpo. Ele tem duas metades, os hemisférios, ligadas por uma ponte de fibras para trabalharem juntas.',
        facts: [
          'O cérebro gasta cerca de 20% da energia do corpo, mesmo pesando só uns 2% do seu peso.',
          'A camada de fora, o córtex, é cheia de dobras, como uma folha de papel amassada para caber dentro do crânio.',
          'O lado esquerdo do cérebro controla principalmente o lado direito do corpo, e o lado direito controla o esquerdo.',
        ],
        bioengineering:
          'Interfaces cérebro-máquina usam sensores que leem a atividade elétrica do cérebro e a transformam em comandos para um computador ou um braço robótico. No projeto Andar de Novo, liderado pelo neurocientista brasileiro Miguel Nicolelis, um jovem com paralisia nas pernas usou um exoesqueleto comandado pela atividade do cérebro no chute inicial da Copa do Mundo de 2014. Exames como a ressonância magnética também mostram quais áreas do cérebro trabalham em cada tarefa.',
        healthTip:
          'Dormir bem todas as noites ajuda o cérebro a organizar e guardar o que você aprendeu no dia. Deixar o celular longe da cama facilita pegar no sono.',
      },
      quiz: [
        {
          question: 'Qual é a principal função do cérebro?',
          choices: [
            'Filtrar o sangue e produzir a urina',
            'Pensar, sentir e comandar os movimentos que você decide fazer',
            'Bombear o sangue para todo o corpo',
            'Produzir as células do sangue',
          ],
          answer: 1,
          explain: 'O cérebro é o centro do pensamento, dos sentidos e dos movimentos voluntários.',
        },
        {
          question: 'Se o lado esquerdo do cérebro sofrer uma lesão, qual lado do corpo tende a ser mais afetado?',
          choices: [
            'O lado esquerdo',
            'Os dois lados igualmente',
            'Nenhum, só a memória é afetada',
            'O lado direito',
          ],
          answer: 3,
          explain: 'As vias nervosas se cruzam, então cada hemisfério controla o lado oposto do corpo.',
        },
        {
          question: 'Por que o córtex cerebral é cheio de dobras?',
          choices: [
            'Para caber mais superfície dentro do crânio',
            'Para esfriar o sangue mais rápido',
            'Para guardar o ar que respiramos',
            'Para produzir os hormônios do crescimento',
          ],
          answer: 0,
          explain: 'As dobras permitem que uma superfície enorme de neurônios caiba no espaço pequeno do crânio.',
        },
      ],
    },
    {
      id: 'cerebellum',
      name: 'Cerebelo',
      models: ['cerebellum'],
      build() {
        const cb = ellipsoidMesh(0.042, 0.028, 0.034, '#b58e96')
        place(cb, 0, 1.565, -0.055)
        return group(cb)
      },
      info: {
        function:
          'O cerebelo fica na parte de trás da cabeça, logo abaixo do cérebro. Ele não começa os movimentos, mas deixa todos eles certinhos: cuida do equilíbrio, da postura e da coordenação. É ele que vai ajustando seus movimentos até você aprender a andar de bicicleta ou chutar uma bola.',
        facts: [
          'Cerebelo quer dizer "pequeno cérebro" em latim.',
          'Mesmo sendo pequeno, ele tem mais da metade de todos os neurônios do encéfalo.',
          'Quando o cerebelo é lesionado, a pessoa consegue se mexer, mas os movimentos ficam desajeitados e sem equilíbrio.',
        ],
        bioengineering:
          'O jeito como o cerebelo corrige erros o tempo todo inspira programas que mantêm robôs, próteses de perna e exoesqueletos equilibrados. Engenheiros também criam sensores de movimento, parecidos com os de um celular, que medem o equilíbrio e a coordenação para ajudar médicos e fisioterapeutas.',
        healthTip:
          'Brincar, dançar, andar de bicicleta e praticar esportes treinam o cerebelo e melhoram o seu equilíbrio. Use capacete e joelheiras quando andar de bicicleta, skate ou patins.',
      },
      quiz: [
        {
          question: 'Qual é o principal trabalho do cerebelo?',
          choices: [
            'Produzir os hormônios do crescimento',
            'Guardar a memória de fatos e datas',
            'Coordenar os movimentos, o equilíbrio e a postura',
            'Controlar a digestão dos alimentos',
          ],
          answer: 2,
          explain: 'O cerebelo faz o ajuste fino dos movimentos para que fiquem suaves e equilibrados.',
        },
        {
          question: 'O que acontece quando o cerebelo é lesionado?',
          choices: [
            'A pessoa perde a visão',
            'Os movimentos ficam desajeitados e sem coordenação',
            'As pernas ficam totalmente paralisadas',
            'A pessoa perde o olfato',
          ],
          answer: 1,
          explain: 'Sem o ajuste fino do cerebelo, a pessoa ainda se mexe, mas perde a coordenação e o equilíbrio.',
        },
        {
          question: 'Onde fica o cerebelo?',
          choices: [
            'Na testa, logo atrás dos olhos',
            'Dentro da coluna, na altura da cintura',
            'No pescoço, ao lado da garganta',
            'Na parte de trás da cabeça, abaixo do cérebro',
          ],
          answer: 3,
          explain: 'O cerebelo fica na nuca, encaixado embaixo da parte de trás do cérebro.',
        },
      ],
    },
    {
      id: 'brainstem',
      name: 'Tronco encefálico',
      models: ['brainstem'],
      build() {
        const stem = tubeMesh(
          [
            { x: 0, y: 1.585, z: -0.025 },
            { x: 0, y: 1.545, z: -0.042 },
            { x: 0, y: BODY.spineTopY, z: -0.055 },
          ],
          0.011,
          '#d9c0c4',
        )
        return group(stem)
      },
      info: {
        function:
          'O tronco encefálico liga o encéfalo à medula espinal e mantém você vivo sem que você precise pensar nisso. Ele controla a respiração, os batimentos do coração e a pressão do sangue, além de ações como engolir. Quase todas as mensagens entre o encéfalo e o corpo passam por ele.',
        facts: [
          'Ele tem três partes: o mesencéfalo, a ponte e o bulbo.',
          'O bulbo tem os centros que comandam a respiração e os batimentos do coração.',
          'É no tronco encefálico que muitas fibras nervosas trocam de lado, por isso cada lado do cérebro comanda o lado oposto do corpo.',
        ],
        bioengineering:
          'Quando o tronco encefálico não consegue fazer o seu trabalho, aparelhos ajudam: ventiladores mecânicos auxiliam a respiração e marca-passos mantêm o ritmo do coração. Existe também o implante auditivo de tronco encefálico, que coloca pequenos contatos elétricos ali para ajudar algumas pessoas surdas a perceber sons.',
        healthTip:
          'Use sempre o cinto de segurança no carro e o capacete na bicicleta. Eles protegem a cabeça e o pescoço, onde ficam o tronco encefálico e a medula.',
      },
      quiz: [
        {
          question: 'Quais funções vitais o tronco encefálico controla automaticamente?',
          choices: [
            'Leitura e escrita',
            'Respiração, batimentos do coração e pressão do sangue',
            'Visão das cores',
            'Movimentos finos dos dedos',
          ],
          answer: 1,
          explain: 'O tronco encefálico cuida de funções vitais, como respirar e manter o coração batendo, sem você perceber.',
        },
        {
          question: 'Quais são as três partes do tronco encefálico?',
          choices: [
            'Córtex, tálamo e hipocampo',
            'Cérebro, cerebelo e medula',
            'Mesencéfalo, ponte e bulbo',
            'Lobos frontal, parietal e occipital',
          ],
          answer: 2,
          explain: 'De cima para baixo, o tronco encefálico é formado pelo mesencéfalo, pela ponte e pelo bulbo.',
        },
        {
          question: 'O tronco encefálico faz a ligação entre quais estruturas?',
          choices: [
            'O encéfalo e a medula espinal',
            'O coração e os pulmões',
            'O estômago e o intestino',
            'Os olhos e as orelhas',
          ],
          answer: 0,
          explain: 'Ele fica entre o encéfalo e a medula espinal, como um elo entre os dois.',
        },
      ],
    },
    {
      id: 'spinal-cord',
      name: 'Medula espinal',
      models: ['spinal_cord'],
      build() {
        const cord = tubeMesh(
          [
            { x: 0, y: BODY.spineTopY, z: -0.055 },
            { x: 0, y: 1.38, z: -0.062 },
            { x: 0, y: 1.2, z: -0.065 },
            { x: 0, y: 1.05, z: -0.058 },
            { x: 0, y: BODY.spineBottomY, z: -0.05 },
          ],
          0.007,
          '#e8d9a0',
        )
        return group(cord)
      },
      info: {
        function:
          'A medula espinal é como uma estrada principal de mensagens entre o encéfalo e o corpo. Ela desce por dentro da coluna vertebral, que a protege como um tubo de ossos. Além de levar e trazer mensagens, ela comanda reflexos rápidos sem esperar o cérebro.',
        facts: [
          'Em um adulto, a medula espinal tem cerca de 45 centímetros de comprimento e é mais fina que o seu dedo.',
          'Dela saem 31 pares de nervos espinais, que levam mensagens para o tronco, os braços e as pernas.',
          'Ela é protegida pelas vértebras e fica envolvida por um líquido que funciona como amortecedor.',
        ],
        bioengineering:
          'Cientistas testam estimuladores elétricos colocados sobre a medula, abaixo de uma lesão, e algumas pessoas com paralisia voltaram a dar passos com apoio durante esses estudos. Outros grupos pesquisam materiais e células-tronco, células que podem virar outros tipos de célula, para servir de ponte em trechos lesionados, porque a medula não se regenera sozinha. São pesquisas promissoras, mas ainda em andamento.',
        healthTip:
          'Nunca mergulhe de cabeça em lugares rasos ou que você não conhece, como rios, lagos e piscinas rasas. Esse cuidado simples protege o pescoço e a medula espinal.',
      },
      quiz: [
        {
          question: 'Você tira a mão de uma panela quente antes mesmo de sentir dor. Onde esse reflexo é processado primeiro?',
          choices: [
            'No cérebro',
            'No cerebelo',
            'No coração',
            'Na medula espinal',
          ],
          answer: 3,
          explain: 'Os reflexos simples passam pela medula espinal, que responde antes de o cérebro entrar em ação.',
        },
        {
          question: 'Quantos pares de nervos saem da medula espinal?',
          choices: ['12', '24', '31', '46'],
          answer: 2,
          explain: 'São 31 pares de nervos espinais; os 12 pares de nervos cranianos saem do encéfalo.',
        },
        {
          question: 'O que protege a medula espinal?',
          choices: [
            'As costelas',
            'As vértebras da coluna',
            'O crânio',
            'O músculo do coração',
          ],
          answer: 1,
          explain: 'A medula passa por dentro das vértebras, que formam um tubo de ossos ao redor dela.',
        },
      ],
    },
    {
      id: 'nerves',
      name: 'Nervos',
      models: ['cranial_nerves'],
      build() {
        const color = '#f4d35e'
        const r = 0.0035

        // Nervo isquiático: sai da parte de baixo da medula, passa pelo quadril
        // e desce pela parte de TRÁS da perna até o tornozelo (lado esquerdo, espelhado para o direito).
        const sciaticPathL = [
          { x: 0.02, y: 0.97, z: -0.05 },
          { x: 0.08, y: 0.88, z: -0.01 },
          { x: BODY.kneeL.x - 0.005, y: 0.7, z: -0.01 },
          { x: BODY.kneeL.x, y: BODY.kneeL.y, z: BODY.kneeL.z - 0.02 },
          { x: BODY.ankleL.x, y: 0.28, z: -0.01 },
          { x: BODY.ankleL.x, y: BODY.ankleL.y, z: BODY.ankleL.z - 0.02 },
        ]

        // Nervo do braço: sai da medula no pescoço, passa pelo ombro
        // e desce pelo braço até o punho (lado esquerdo, espelhado para o direito).
        const armPathL = [
          { x: 0.04, y: 1.44, z: -0.02 },
          { x: BODY.shoulderL.x, y: BODY.shoulderL.y, z: BODY.shoulderL.z },
          { x: 0.215, y: 1.28, z: 0.005 },
          { x: BODY.elbowL.x, y: BODY.elbowL.y, z: BODY.elbowL.z },
          { x: BODY.wristL.x, y: BODY.wristL.y, z: BODY.wristL.z },
        ]

        return group(
          tubeMesh(sciaticPathL, r, color),
          tubeMesh(mirrorX(sciaticPathL), r, color),
          tubeMesh(armPathL, r, color),
          tubeMesh(mirrorX(armPathL), r, color),
        )
      },
      info: {
        function:
          'Os nervos são como cabos que ligam o encéfalo e a medula a todo o resto do corpo: músculos, pele e órgãos. Eles levam as ordens de movimento para fora e trazem de volta informações como toque, calor, frio e dor. A maioria sai da medula, mas 12 pares, os nervos cranianos, saem direto do encéfalo e cuidam principalmente da cabeça e do rosto.',
        facts: [
          'O nervo isquiático, também chamado de ciático, desce da parte de baixo das costas por cada perna e é o maior nervo do corpo.',
          'O nervo óptico é um dos 12 pares de nervos cranianos: ele leva as informações da visão dos olhos até o cérebro.',
          'Diferente da medula, um nervo machucado pode crescer de novo, bem devagar: cerca de 1 milímetro por dia.',
        ],
        bioengineering:
          'Algumas próteses de braço modernas se conectam aos nervos da pessoa, que passa a comandar a mão robótica só com a intenção de mexer, e certos modelos até devolvem a sensação de toque. Engenheiros também criam pequenos tubos guia que ajudam as pontas de um nervo cortado a se reencontrarem e crescerem de novo.',
        healthTip:
          'O seu sistema nervoso ainda está em desenvolvimento. Álcool, cigarro, cigarro eletrônico e outras drogas atrapalham a comunicação entre os neurônios, então ficar longe deles é uma ótima forma de cuidar do seu cérebro e dos seus nervos.',
      },
      quiz: [
        {
          question: 'Qual é o maior nervo do corpo humano?',
          choices: [
            'O nervo isquiático',
            'O nervo óptico',
            'O nervo vago',
            'O nervo mediano',
          ],
          answer: 0,
          explain: 'O nervo isquiático desce da parte de baixo das costas por cada perna e é o maior do corpo.',
        },
        {
          question: 'O que pode acontecer com um nervo do braço ou da perna depois de uma lesão?',
          choices: [
            'Nunca se recupera de jeito nenhum',
            'Pode crescer de novo, bem devagar',
            'Cicatriza por completo em poucas horas',
            'É substituído por osso',
          ],
          answer: 1,
          explain: 'Os nervos periféricos conseguem crescer de novo aos poucos, algo que a medula espinal não consegue.',
        },
        {
          question: 'O que o nervo óptico, um dos nervos cranianos, leva até o cérebro?',
          choices: [
            'Os sons que você ouve',
            'Os cheiros do ar',
            'O sabor dos alimentos',
            'As informações da visão',
          ],
          answer: 3,
          explain: 'O nervo óptico sai direto do encéfalo e liga cada olho ao cérebro, levando tudo o que você vê.',
        },
      ],
    },
  ],
}
