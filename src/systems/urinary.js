import {
  BODY, ellipsoidMesh, tubeMesh, place, group,
} from './helpers.js'

// side: +1 = lado esquerdo anatômico (+x), -1 = lado direito anatômico (-x)
const SIDES = [1, -1]

function kidneyLandmark(side) {
  return side > 0 ? BODY.kidneyL : BODY.kidneyR
}

export default {
  id: 'urinary',
  name: 'Sistema Urinário',
  tagline: 'A estação de tratamento que limpa o seu sangue',
  intro:
    'O sistema urinário limpa o sangue, tirando os restos que o corpo não usa e a água que sobra. Os rins filtram o sangue e formam a urina, que desce pelos ureteres, fica guardada na bexiga e sai do corpo pela uretra. Ele também ajuda a manter a quantidade certa de água e de sais no corpo.',
  color: '#2ec4b6',
  order: 10,
  bncc: ['EF05CI07'],
  glossary: [
    { term: 'Urina', def: 'Líquido formado nos rins com água, sais e restos que o corpo precisa eliminar.' },
    { term: 'Néfron', def: 'Unidade microscópica do rim que filtra o sangue e forma a urina.' },
    { term: 'Ureia', def: 'Resto produzido pelo corpo ao usar as proteínas, eliminado principalmente pela urina.' },
    { term: 'Peristaltismo', def: 'Contrações em ondas dos músculos de um tubo, que empurram o que está dentro dele.' },
    { term: 'Hemodiálise', def: 'Tratamento em que uma máquina filtra o sangue quando os rins não conseguem fazer esse trabalho.' },
    { term: 'Esfíncter', def: 'Músculo em forma de anel que abre e fecha uma passagem do corpo.' },
  ],
  parts: [
    {
      id: 'kidneys',
      name: 'Rins',
      models: ['kidney_l', 'kidney_r'],
      build() {
        const kidneys = SIDES.map((side) => {
          const lm = kidneyLandmark(side)
          const bean = ellipsoidMesh(0.028, 0.05, 0.024, '#7a3b2e')
          // A rotação positiva em z inclina o topo do rim esquerdo (+x) em direção
          // à linha média, imitando a inclinação real em direção à coluna.
          place(bean, lm.x, lm.y, lm.z, { z: side * 0.25 })
          return bean
        })
        return group(...kidneys)
      },
      info: {
        function:
          'Os rins filtram o sangue o tempo todo, tirando restos, como a ureia, e a água que sobra para formar a urina. Eles também controlam a quantidade de sais e de água no corpo e ajudam a manter a pressão do sangue estável. São dois, cada um mais ou menos do tamanho de um punho fechado, e ficam na parte de trás da barriga, um de cada lado da coluna.',
        facts: [
          'Os rins filtram cerca de 180 litros de líquido do sangue por dia, mas devolvem quase tudo ao corpo, e só 1 a 2 litros viram urina.',
          'Cada rim tem cerca de 1 milhão de néfrons, minúsculos filtros que fazem o trabalho de limpeza.',
          'Os rins produzem um hormônio, a eritropoetina, que avisa a medula óssea, dentro dos ossos, para fabricar mais glóbulos vermelhos.',
        ],
        bioengineering:
          'Quando os rins param de funcionar, a hemodiálise usa uma máquina que faz o papel de rim artificial e filtra o sangue da pessoa. O rim é o órgão mais transplantado do mundo, e o Brasil tem um dos maiores programas públicos de transplantes, pelo SUS. Cientistas também cultivam em laboratório mini-rins, chamados organoides, para estudar doenças e testar remédios.',
        healthTip:
          'Beba água ao longo do dia, principalmente quando estiver calor ou depois de brincar e praticar esportes. Uma dica: urina clarinha, cor de palha, é sinal de que você está bem hidratado.',
      },
      quiz: [
        {
          question: 'Qual é o principal trabalho dos néfrons, dentro dos rins?',
          choices: [
            'Guardar a urina até a hora de sair',
            'Produzir a insulina',
            'Filtrar o sangue e formar a urina',
            'Bombear o sangue para dentro do rim',
          ],
          answer: 2,
          explain: 'Cada néfron filtra o sangue e devolve ao corpo o que ainda é útil, deixando a urina.',
        },
        {
          question: 'Qual hormônio os rins liberam para aumentar a produção de glóbulos vermelhos?',
          choices: ['Insulina', 'Adrenalina', 'Melatonina', 'Eritropoetina'],
          answer: 3,
          explain: 'A eritropoetina produzida nos rins avisa a medula óssea para fabricar mais glóbulos vermelhos.',
        },
        {
          question: 'Dos cerca de 180 litros de líquido que os rins filtram por dia, quanto vira urina?',
          choices: [
            'Cerca de 1 a 2 litros',
            'Todos os 180 litros',
            'Cerca de 50 litros',
            'Menos de uma colher de chá',
          ],
          answer: 0,
          explain: 'Quase todo o líquido filtrado volta para o sangue, e só 1 a 2 litros saem como urina.',
        },
      ],
    },
    {
      id: 'ureters',
      name: 'Ureteres',
      models: ['ureter_l', 'ureter_r'],
      build() {
        const tubes = SIDES.map((side) =>
          tubeMesh(
            [
              { x: side * 0.05, y: 1.02, z: -0.05 },
              { x: side * 0.045, y: 0.99, z: -0.03 },
              { x: side * 0.035, y: 0.96, z: 0.0 },
              { x: side * 0.022, y: 0.94, z: 0.025 },
              { x: side * 0.015, y: 0.93, z: 0.04 },
            ],
            0.004,
            '#d9d2c0',
            { tubularSegments: 32, radialSegments: 8 },
          ),
        )
        return group(...tubes)
      },
      info: {
        function:
          'Os ureteres são dois tubos finos e musculosos que levam a urina dos rins até a bexiga. Suas paredes se contraem em ondas e empurram a urina para baixo, mesmo quando você está deitado. Na entrada da bexiga, eles funcionam como uma válvula que impede a urina de voltar para os rins.',
        facts: [
          'Em um adulto, cada ureter tem cerca de 25 a 30 centímetros de comprimento.',
          'A urina desce pelos ureteres por peristaltismo, ondas de contração dos músculos, e não só pela gravidade.',
          'Às vezes se formam pequenas pedras nos rins, os cálculos, que podem incomodar bastante ao passar pelo ureter.',
        ],
        bioengineering:
          'Quando um ureter fica bloqueado, médicos podem colocar um stent, um tubinho flexível que mantém a urina passando. Engenheiros desenvolvem stents biodegradáveis, que se dissolvem sozinhos depois da recuperação, e aparelhos de ondas de choque que quebram pedras nos rins sem precisar de corte.',
        healthTip:
          'Beber água suficiente todos os dias ajuda a urina a circular bem e diminui a chance de formar pedras nos rins.',
      },
      quiz: [
        {
          question: 'O que os ureteres ligam?',
          choices: [
            'A bexiga ao lado de fora do corpo',
            'Os rins ao fígado',
            'Os rins à bexiga',
            'O estômago à bexiga',
          ],
          answer: 2,
          explain: 'Cada ureter leva a urina de um rim até a bexiga.',
        },
        {
          question: 'Como a urina desce pelos ureteres?',
          choices: [
            'Só pela gravidade',
            'Por ondas de contração dos músculos, o peristaltismo',
            'Empurrada pela pressão do sangue',
            'Varrida por pelinhos chamados cílios',
          ],
          answer: 1,
          explain: 'As ondas de peristaltismo nas paredes dos ureteres empurram a urina, por isso ela desce até quando você está deitado.',
        },
        {
          question: 'Quantos ureteres uma pessoa tem?',
          choices: [
            'Um só, no meio do corpo',
            'Quatro, dois para cada rim',
            'Seis, espalhados pela barriga',
            'Dois, um para cada rim',
          ],
          answer: 3,
          explain: 'Temos dois rins, e cada um tem o seu ureter levando a urina até a bexiga.',
        },
      ],
    },
    {
      id: 'bladder',
      name: 'Bexiga',
      models: ['bladder'],
      build() {
        // Esfera de raio 0,04 achatada para 85% da altura.
        const sac = ellipsoidMesh(0.04, 0.034, 0.04, '#d9b48f')
        place(sac, BODY.bladder.x, BODY.bladder.y, BODY.bladder.z)
        return group(sac)
      },
      info: {
        function:
          'A bexiga é uma bolsa de músculo, elástica como um balão, que guarda a urina até a hora de ir ao banheiro. Conforme ela enche, sensores na sua parede avisam o cérebro, e é isso que você sente como vontade de fazer xixi. Na hora certa, o músculo da bexiga se contrai e empurra a urina para fora.',
        facts: [
          'A bexiga de um adulto guarda com conforto cerca de 400 a 600 mililitros, mais ou menos o volume de uma garrafinha de água.',
          'A parede da bexiga tem um músculo chamado detrusor, que se contrai para esvaziá-la.',
          'Quando está vazia, a parede da bexiga fica cheia de dobras, que se esticam conforme ela enche.',
        ],
        bioengineering:
          'A bexiga foi um dos primeiros órgãos criados em laboratório a serem implantados em pessoas: nos anos 2000, cientistas cultivaram células do próprio paciente sobre um molde que depois se dissolve. Hoje também existem pequenos aparelhos, parecidos com marca-passos, que estimulam os nervos da bexiga e ajudam algumas pessoas a recuperar o controle.',
        healthTip:
          'Vá ao banheiro quando sentir vontade, sem segurar a urina por muito tempo. Beber água ao longo do dia também mantém a bexiga e todo o sistema urinário funcionando bem.',
      },
      quiz: [
        {
          question: 'Qual músculo se contrai para esvaziar a bexiga?',
          choices: [
            'O diafragma',
            'O músculo detrusor',
            'O músculo do coração',
            'O bíceps',
          ],
          answer: 1,
          explain: 'O músculo detrusor, na parede da bexiga, se contrai e empurra a urina para fora.',
        },
        {
          question: 'Quanto de urina, aproximadamente, a bexiga de um adulto guarda com conforto?',
          choices: [
            'Cerca de 10 mililitros',
            'Cerca de 50 mililitros',
            'Cerca de 5 litros',
            'Cerca de 400 a 600 mililitros',
          ],
          answer: 3,
          explain: 'A bexiga de um adulto guarda cerca de meio litro com conforto antes de a vontade ficar forte.',
        },
        {
          question: 'Como o cérebro sabe que a bexiga está ficando cheia?',
          choices: [
            'Sensores na parede da bexiga mandam mensagens pelos nervos',
            'Os rins param de funcionar',
            'O coração bate mais devagar',
            'O estômago envia um hormônio',
          ],
          answer: 0,
          explain: 'Os sensores de estiramento da bexiga avisam o cérebro pelos nervos, e assim surge a vontade de urinar.',
        },
      ],
    },
    {
      id: 'urethra',
      name: 'Uretra',
      // A uretra não existe no modelo realista: é desenhada como um tubo curto
      // saindo da base da bexiga.
      anchored(box) {
        const b = box('bladder')
        if (!b) return null
        const cx = (b.min.x + b.max.x) / 2
        const cz = (b.min.z + b.max.z) / 2
        return group(tubeMesh(
          [
            { x: cx, y: b.min.y + 0.004, z: cz },
            { x: cx, y: b.min.y - 0.018, z: cz + 0.002 },
            { x: cx, y: b.min.y - 0.036, z: cz + 0.006 },
          ],
          0.0035, '#d9a36a',
        ))
      },
      build() {
        const duct = tubeMesh(
          [
            { x: 0, y: 0.87, z: 0.05 },
            { x: 0, y: 0.835, z: 0.046 },
            { x: 0, y: 0.8, z: 0.04 },
          ],
          0.0035,
          '#d9b48f',
          { tubularSegments: 16, radialSegments: 8 },
        )
        return group(duct)
      },
      info: {
        function:
          'A uretra é o último tubo do sistema urinário: ela leva a urina da bexiga para fora do corpo. Dois músculos em forma de anel, os esfíncteres, controlam a saída. Um funciona de forma automática, e o outro obedece à sua vontade, permitindo que você escolha a hora de ir ao banheiro.',
        facts: [
          'A uretra é bem mais curta no corpo feminino, com cerca de 4 centímetros, do que no masculino, com cerca de 20 centímetros.',
          'Bebês ainda não controlam o esfíncter da uretra; esse controle é aprendido nos primeiros anos de vida, conforme o sistema nervoso amadurece.',
          'No corpo masculino, a uretra é compartilhada pelos sistemas urinário e genital.',
        ],
        bioengineering:
          'Pesquisadores já cultivaram em laboratório pedaços de uretra a partir de células do próprio paciente e os implantaram com sucesso, um avanço da medicina regenerativa, área que busca recuperar tecidos do corpo. Para quem perdeu o controle da urina, existem esfíncteres artificiais: um anel macio implantado que a pessoa abre e fecha com uma pequena bomba.',
        healthTip:
          'Lavar as mãos depois de usar o banheiro e manter a higiene íntima em dia ajudam a evitar infecções no sistema urinário.',
      },
      quiz: [
        {
          question: 'Qual é a função da uretra?',
          choices: [
            'Levar a urina do rim até a bexiga',
            'Filtrar os restos do sangue',
            'Levar a urina da bexiga para fora do corpo',
            'Guardar a urina entre as idas ao banheiro',
          ],
          answer: 2,
          explain: 'A uretra é o tubo de saída que esvazia a bexiga para fora do corpo.',
        },
        {
          question: 'Qual estrutura permite que você controle, por vontade própria, a hora de urinar?',
          choices: [
            'O esfíncter externo da uretra',
            'O esfíncter interno da uretra',
            'O músculo detrusor',
            'O esfíncter do estômago',
          ],
          answer: 0,
          explain: 'O esfíncter externo é um músculo que obedece à sua vontade, diferente do interno, que é automático.',
        },
        {
          question: 'Qual é a ordem correta do caminho da urina no corpo?',
          choices: [
            'Bexiga, rins, uretra, ureteres',
            'Rins, ureteres, bexiga, uretra',
            'Ureteres, rins, uretra, bexiga',
            'Rins, uretra, bexiga, ureteres',
          ],
          answer: 1,
          explain: 'A urina é formada nos rins, desce pelos ureteres, fica na bexiga e sai pela uretra.',
        },
      ],
    },
  ],
}
