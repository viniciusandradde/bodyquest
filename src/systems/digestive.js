import {
  BODY, sphereMesh, ellipsoidMesh, tubeMesh, capsuleMesh, place, group,
} from './helpers.js'

export default {
  id: 'digestive',
  name: 'Sistema Digestório',
  tagline: 'Transforma a comida em nutrientes para o corpo',
  intro:
    'O sistema digestório quebra os alimentos em partes tão pequenas que conseguem passar para o sangue. Esses nutrientes dão energia e material para o corpo crescer e se recuperar. Junto com o sistema respiratório, que traz o oxigênio, e o cardiovascular, que leva tudo pelo corpo, ele mantém as suas células bem nutridas.',
  color: '#f4a261',
  order: 5,
  bncc: ['EF05CI06'],
  glossary: [
    { term: 'Nutriente', def: 'Substância dos alimentos que o corpo usa para ter energia, crescer e se manter saudável.' },
    { term: 'Enzima', def: 'Substância produzida pelo corpo que ajuda a quebrar os alimentos em partes menores.' },
    { term: 'Peristaltismo', def: 'Ondas de contração dos músculos que empurram o alimento pelo tubo digestório.' },
    { term: 'Bile', def: 'Líquido esverdeado feito pelo fígado que ajuda a digerir as gorduras.' },
    { term: 'Vilosidades', def: 'Dobrinhas em forma de dedo dentro do intestino delgado que absorvem os nutrientes.' },
    { term: 'Microbiota', def: 'Conjunto de trilhões de bactérias que vivem no intestino e ajudam o corpo.' },
  ],
  parts: [
    {
      id: 'mouth',
      name: 'Dentes e glândulas salivares',
      models: ['teeth', 'salivary_glands'],
      info: {
        function: 'A digestão começa na boca. Os dentes cortam e trituram a comida em pedaços pequenos, o que se chama digestão mecânica, e as glândulas salivares soltam a saliva, que amolece o alimento e já começa a digerir o amido do pão, do arroz e da batata. A língua mistura tudo e forma uma bolinha fácil de engolir.',
        facts: [
          'As crianças têm 20 dentes de leite, que aos poucos são trocados pelos dentes permanentes; um adulto pode ter até 32 dentes.',
          'As glândulas salivares produzem cerca de 1 litro de saliva por dia.',
          'O esmalte, a camada branca que cobre os dentes, é a substância mais dura do corpo humano.',
        ],
        bioengineering: 'Dentistas usam scanners que fotografam a boca em 3D e impressoras que fabricam coroas e aparelhos sob medida. Os implantes dentários são pinos de titânio colocados no osso da mandíbula, onde se firmam com o tempo para segurar um dente artificial. No Brasil, o SUS oferece atendimento odontológico pelo programa Brasil Sorridente.',
        healthTip: 'Escove os dentes depois das refeições e antes de dormir, e use o fio dental todos os dias para limpar entre eles. Trocar doces por frutas nos lanches também protege o esmalte.',
      },
      quiz: [
        {
          question: 'Quantos dentes de leite uma criança costuma ter?',
          choices: ['12', '20', '28', '32'],
          answer: 1,
          explain: 'São 20 dentes de leite, que depois dão lugar aos dentes permanentes, até 32 num adulto.',
        },
        {
          question: 'Que parte dos alimentos a saliva já começa a digerir na boca?',
          choices: ['A gordura', 'A proteína da carne', 'O amido do pão e do arroz', 'A água'],
          answer: 2,
          explain: 'A saliva tem uma enzima que começa a quebrar o amido; por isso o pão fica um pouco adocicado se você mastigar bastante.',
        },
        {
          question: 'O que é a digestão mecânica que acontece na boca?',
          choices: [
            'O fígado produzindo bile',
            'O estômago produzindo ácido',
            'O intestino absorvendo nutrientes',
            'Os dentes cortando e triturando a comida',
          ],
          answer: 3,
          explain: 'Na digestão mecânica, os dentes quebram a comida em pedaços menores, o que facilita o trabalho das enzimas.',
        },
      ],
    },
    {
      id: 'esophagus',
      name: 'Esôfago',
      models: ['esophagus'],
      build() {
        const tube = tubeMesh([
          { x: 0, y: 1.44, z: -0.005 },
          { x: 0, y: 1.38, z: -0.025 },
          { x: 0, y: 1.3, z: -0.04 },
          { x: 0, y: 1.22, z: -0.04 },
          { x: 0, y: 1.16, z: -0.03 },
          { x: 0.015, y: 1.14, z: -0.005 },
          { x: 0.03, y: 1.13, z: 0.02 },
        ], 0.008, '#c98a7a')
        return group(tube)
      },
      info: {
        function: 'O esôfago é um tubo de músculo que leva a comida da garganta até o estômago. Ele empurra o alimento com ondas de contração, um movimento chamado peristaltismo. Por isso você consegue engolir até deitado.',
        facts: [
          'Num adulto, o esôfago mede cerca de 25 centímetros.',
          'A comida leva só alguns segundos para descer pelo esôfago até o estômago.',
          'No final do esôfago há um anel de músculo que se fecha depois que a comida passa, impedindo que o suco do estômago volte.',
        ],
        bioengineering: 'Quando o esôfago fica estreito, os médicos podem colocar um stent, um tubinho que se expande e mantém a passagem aberta. Cientistas também pesquisam como criar partes de esôfago em laboratório, usando células e moldes em forma de tubo.',
        healthTip: 'Mastigue bem os alimentos e coma com calma: assim a comida desce com mais facilidade pelo esôfago.',
      },
      quiz: [
        {
          question: 'O que faz a comida descer pelo esôfago?',
          choices: [
            'Só a gravidade',
            'Uma sucção feita pelo estômago',
            'Pelinhos chamados cílios',
            'Ondas de contração dos músculos, chamadas peristaltismo',
          ],
          answer: 3,
          explain: 'Os músculos do esôfago se contraem em ondas e empurram a comida até o estômago.',
        },
        {
          question: 'O que impede o suco do estômago de subir pelo esôfago?',
          choices: [
            'A epiglote',
            'Um anel de músculo no final do esôfago',
            'Os dentes',
            'O intestino delgado',
          ],
          answer: 1,
          explain: 'Esse anel de músculo se fecha depois que a comida entra no estômago, como uma porta.',
        },
        {
          question: 'Por que você consegue engolir mesmo deitado?',
          choices: [
            'Porque os músculos do esôfago empurram a comida',
            'Porque a saliva endurece a comida',
            'Porque o estômago suga o alimento como um aspirador',
            'Porque a traqueia ajuda a empurrar',
          ],
          answer: 0,
          explain: 'O peristaltismo empurra o alimento ativamente, então a gravidade não é necessária.',
        },
      ],
    },
    {
      id: 'stomach',
      name: 'Estômago',
      models: ['stomach'],
      build() {
        const body = ellipsoidMesh(0.042, 0.058, 0.04, '#e0986b')
        place(body, BODY.stomach.x, BODY.stomach.y, BODY.stomach.z, { z: 0.5 })
        const pylorus = ellipsoidMesh(0.028, 0.04, 0.03, '#e0986b')
        place(pylorus, 0.025, 1.06, 0.03, { z: -0.4 })
        return group(body, pylorus)
      },
      info: {
        function: 'O estômago é uma bolsa de músculo que estica para guardar a comida. Ele mistura o alimento com o suco gástrico, que tem ácido e enzimas, e forma uma pasta chamada quimo. Depois, solta essa pasta aos pouquinhos para o intestino delgado.',
        facts: [
          'O suco gástrico é muito ácido, parecido com o suco de limão ou até mais forte.',
          'Uma camada de muco, renovada o tempo todo, protege a parede do estômago do próprio ácido.',
          'Uma refeição costuma ficar de 2 a 4 horas no estômago antes de seguir viagem.',
        ],
        bioengineering: 'No exame de endoscopia, um tubo fino com câmera permite ver o estômago por dentro. Cientistas também cultivam mini-estômagos em laboratório, chamados organoides, a partir de células-tronco, para estudar doenças e testar remédios.',
        healthTip: 'Fazer as refeições em horários regulares e comer com calma ajuda o estômago a trabalhar bem.',
      },
      quiz: [
        {
          question: 'Como se chama a pasta que o estômago forma ao misturar a comida com o suco gástrico?',
          choices: ['Bile', 'Plasma', 'Quimo', 'Saliva'],
          answer: 2,
          explain: 'O estômago mexe a comida com ácido e enzimas até formar o quimo, que segue para o intestino.',
        },
        {
          question: 'Por que o estômago não digere a própria parede?',
          choices: [
            'Uma camada de muco protege a parede',
            'A parede dele não tem proteína',
            'O ácido só é produzido enquanto você dorme',
            'As enzimas só funcionam no intestino',
          ],
          answer: 0,
          explain: 'As células da parede produzem muco o tempo todo, e ele funciona como um escudo contra o ácido.',
        },
        {
          question: 'Quanto tempo, em média, uma refeição fica no estômago?',
          choices: ['Cerca de 5 minutos', 'De 2 a 4 horas', 'Uma semana', 'Exatamente 1 dia'],
          answer: 1,
          explain: 'A comida fica algumas horas no estômago, sendo misturada antes de ir para o intestino delgado.',
        },
      ],
    },
    {
      id: 'liver',
      name: 'Fígado',
      models: ['liver'],
      build() {
        const lobe = ellipsoidMesh(0.1, 0.052, 0.075, '#8d3b2f')
        place(lobe, BODY.liver.x, BODY.liver.y, BODY.liver.z, { z: -0.15 })
        const gallbladder = sphereMesh(0.014, '#6b8e4e')
        place(gallbladder, -0.04, 1.08, 0.06)
        return group(lobe, gallbladder)
      },
      info: {
        function: 'O fígado é o maior órgão interno do corpo e funciona como uma grande fábrica química. Ele produz a bile, que ajuda a digerir as gorduras, guarda energia e transforma substâncias que fazem mal para que saiam do corpo. Logo abaixo dele fica a vesícula biliar, a bolsinha verde que guarda a bile.',
        facts: [
          'É o maior órgão interno do corpo: num adulto, pesa cerca de 1,5 quilo.',
          'O fígado consegue se regenerar: se uma parte for retirada, ele cresce de novo até quase o tamanho original.',
          'Ele guarda açúcar na forma de glicogênio e libera essa energia quando o corpo precisa, como entre as refeições.',
        ],
        bioengineering: 'O fígado é um dos órgãos mais transplantados, e o Brasil tem um dos maiores programas públicos de transplante do mundo, pelo SUS. Como o fígado se regenera, uma pessoa viva pode doar um pedaço dele. Cientistas também criam mini-fígados em laboratório para testar se novos remédios são seguros.',
        healthTip: 'Uma alimentação variada, com frutas, verduras e pouca fritura, faz bem para o fígado e para o corpo todo.',
      },
      quiz: [
        {
          question: 'Qual habilidade especial o fígado tem?',
          choices: [
            'Bater sozinho como o coração',
            'Regenerar partes que foram perdidas',
            'Funcionar sem receber sangue',
            'Guardar ar para emergências',
          ],
          answer: 1,
          explain: 'O fígado consegue crescer de novo mesmo depois que uma parte grande dele é retirada.',
        },
        {
          question: 'Qual é o papel da vesícula biliar?',
          choices: [
            'Fabricar insulina',
            'Filtrar a urina',
            'Guardar a bile feita pelo fígado e liberá-la na digestão',
            'Produzir o suco gástrico',
          ],
          answer: 2,
          explain: 'O fígado faz a bile e a vesícula guarda, soltando-a quando chega comida com gordura.',
        },
        {
          question: 'A bile ajuda a digerir principalmente qual tipo de alimento?',
          choices: ['Gorduras', 'Água', 'Fibras', 'Sal'],
          answer: 0,
          explain: 'A bile separa a gordura em gotinhas pequenas, o que facilita o trabalho das enzimas.',
        },
      ],
    },
    {
      id: 'gallbladder',
      name: 'Vesícula biliar',
      models: ['gallbladder'],
      info: {
        function: 'A vesícula biliar é uma bolsinha em forma de pera que fica embaixo do fígado. Ela guarda a bile, o líquido esverdeado que o fígado produz, e a deixa mais concentrada. Quando você come algo com gordura, a vesícula se aperta e solta a bile no intestino delgado, onde ela ajuda a digerir as gorduras.',
        facts: [
          'Num adulto, a vesícula mede cerca de 8 centímetros e guarda perto de 50 mililitros de bile.',
          'A bile age como o detergente na louça: separa a gordura em gotinhas menores, que as enzimas conseguem digerir.',
          'É possível viver bem sem a vesícula: nesse caso, a bile vai direto do fígado para o intestino, aos poucos.',
        ],
        bioengineering: 'Quando a vesícula precisa ser retirada, cirurgiões costumam fazer uma videolaparoscopia: pequenos cortes por onde passam uma câmera e pinças finas. Essa técnica, que depende da engenharia de câmeras e instrumentos, deixa a recuperação mais rápida. O ultrassom, que usa ondas sonoras, mostra a vesícula sem nenhum corte.',
        healthTip: 'Fazer as refeições em horários regulares e comer frutas, verduras e pouca fritura ajuda o fígado e a vesícula a trabalharem bem.',
      },
      quiz: [
        {
          question: 'O que a vesícula biliar guarda?',
          choices: ['Insulina', 'A bile feita pelo fígado', 'Urina', 'Saliva'],
          answer: 1,
          explain: 'A vesícula armazena e concentra a bile produzida pelo fígado até a hora da digestão.',
        },
        {
          question: 'A bile ajuda principalmente na digestão de qual tipo de alimento?',
          choices: ['Das fibras', 'Da água', 'Das gorduras', 'Dos sais minerais'],
          answer: 2,
          explain: 'A bile separa a gordura em gotinhas, deixando mais fácil para as enzimas digerirem.',
        },
        {
          question: 'Onde fica a vesícula biliar?',
          choices: ['Dentro do estômago', 'Atrás do coração', 'Ao lado da bexiga', 'Embaixo do fígado'],
          answer: 3,
          explain: 'A vesícula fica encaixada na parte de baixo do fígado, do lado direito da barriga.',
        },
      ],
    },
    {
      id: 'pancreas',
      name: 'Pâncreas',
      models: ['pancreas'],
      build() {
        const tail = capsuleMesh(
          { x: -0.03, y: 1.06, z: 0.005 },
          { x: 0.055, y: 1.08, z: -0.005 },
          0.014,
          '#d9b380',
        )
        const head = sphereMesh(0.019, '#d9b380')
        place(head, -0.03, 1.06, 0.005)
        return group(tail, head)
      },
      info: {
        function: 'O pâncreas é uma glândula que fica atrás do estômago e tem dois trabalhos. Ele manda enzimas para o intestino delgado, que quebram gorduras, proteínas e carboidratos. Ele também solta no sangue hormônios, como a insulina, que controlam a quantidade de açúcar no sangue.',
        facts: [
          'O pâncreas mede cerca de 15 centímetros e tem uma forma alongada, parecida com um peixe deitado.',
          'Ele produz cerca de 1,5 litro de suco pancreático por dia.',
          'As células que fazem a insulina ficam em pequenos grupos chamados ilhotas pancreáticas.',
        ],
        bioengineering: 'Na diabetes tipo 1, o corpo deixa de produzir insulina suficiente. Hoje existem sensores de glicose presos na pele que trabalham junto com bombas de insulina, funcionando quase como um pâncreas artificial. Cientistas no Brasil e no mundo também pesquisam o transplante de ilhotas pancreáticas.',
        healthTip: 'Comer menos doces e refrigerantes e se mexer todos os dias ajuda o corpo a manter o açúcar do sangue equilibrado.',
      },
      quiz: [
        {
          question: 'Quais são os dois trabalhos do pâncreas?',
          choices: [
            'Filtrar o sangue e guardar a bile',
            'Absorver nutrientes e guardar vitaminas',
            'Produzir ácido e muco',
            'Fazer enzimas digestivas e hormônios que controlam o açúcar do sangue',
          ],
          answer: 3,
          explain: 'O pâncreas manda enzimas para o intestino e solta insulina e glucagon no sangue.',
        },
        {
          question: 'Qual hormônio do pâncreas ajuda a baixar o açúcar no sangue?',
          choices: ['Glucagon', 'Adrenalina', 'Insulina', 'Melatonina'],
          answer: 2,
          explain: 'A insulina ajuda as células a pegar o açúcar do sangue, e o glucagon faz o contrário.',
        },
        {
          question: 'Para onde o pâncreas manda as suas enzimas digestivas?',
          choices: ['Para o intestino delgado', 'Para os pulmões', 'Para o esôfago', 'Para a boca'],
          answer: 0,
          explain: 'As enzimas do pâncreas chegam ao começo do intestino delgado, onde terminam de quebrar os alimentos.',
        },
      ],
    },
    {
      id: 'small-intestine',
      name: 'Intestino delgado',
      models: ['small_intestine'],
      build() {
        const coil = tubeMesh([
          { x: 0.025, y: 1.02, z: 0.025 },
          { x: -0.055, y: 1.005, z: 0.03 },
          { x: -0.068, y: 0.985, z: 0.04 },
          { x: 0.055, y: 0.985, z: 0.02 },
          { x: 0.068, y: 0.962, z: 0.04 },
          { x: -0.055, y: 0.962, z: 0.025 },
          { x: -0.068, y: 0.94, z: 0.045 },
          { x: 0.055, y: 0.94, z: 0.02 },
          { x: 0.068, y: 0.92, z: 0.04 },
          { x: 0.02, y: 0.925, z: 0.045 },
          { x: -0.03, y: 0.93, z: 0.02 },
          { x: -0.065, y: 0.92, z: 0.03 },
        ], 0.012, '#d98a7a')
        return group(coil)
      },
      info: {
        function: 'O intestino delgado é onde a digestão termina e onde quase todos os nutrientes passam para o sangue. Por dentro, ele é coberto de milhões de vilosidades, dobrinhas em forma de dedo que aumentam muito a área para absorver. Depois, o sangue leva esses nutrientes para todas as células do corpo.',
        facts: [
          'Com cerca de 6 metros, é a parte mais longa do tubo digestório.',
          'Ele tem três partes: duodeno, jejuno e íleo.',
          'Ele cabe na barriga porque fica todo enrolado, como uma mangueira guardada.',
        ],
        bioengineering: 'Existem cápsulas com câmera, do tamanho de um comprimido grande, que a pessoa engole para os médicos verem o intestino delgado por dentro. Cientistas também criam o "intestino em um chip", com células vivas, para estudar como nutrientes e remédios são absorvidos.',
        healthTip: 'Comer alimentos variados, como arroz, feijão, frutas, legumes e verduras, dá ao corpo os nutrientes de que ele precisa para crescer.',
      },
      quiz: [
        {
          question: 'Em que órgão acontece a maior parte da absorção dos nutrientes?',
          choices: ['No estômago', 'No intestino grosso', 'No esôfago', 'No intestino delgado'],
          answer: 3,
          explain: 'O intestino delgado termina a digestão e absorve quase todos os nutrientes pelas vilosidades.',
        },
        {
          question: 'Como se chamam as dobrinhas em forma de dedo que cobrem o intestino delgado por dentro?',
          choices: ['Alvéolos', 'Vilosidades', 'Neurônios', 'Brônquios'],
          answer: 1,
          explain: 'As vilosidades aumentam muito a área que absorve os nutrientes para o sangue.',
        },
        {
          question: 'Depois de absorvidos no intestino delgado, como os nutrientes chegam às células do corpo?',
          choices: [
            'Pelo sangue, que os leva para o corpo todo',
            'Pelo ar dos pulmões',
            'Por dentro dos ossos',
            'Pela urina',
          ],
          answer: 0,
          explain: 'Os nutrientes entram nos vasos sanguíneos do intestino e o sangue os distribui para todas as células.',
        },
      ],
    },
    {
      id: 'large-intestine',
      name: 'Intestino grosso',
      models: ['colon', 'appendix'],
      build() {
        const frame = tubeMesh([
          { x: -0.085, y: 0.92, z: 0.03 },
          { x: -0.085, y: 0.98, z: 0.025 },
          { x: -0.085, y: 1.045, z: 0.02 },
          { x: -0.03, y: 1.045, z: 0.02 },
          { x: 0.03, y: 1.045, z: 0.02 },
          { x: 0.085, y: 1.045, z: 0.02 },
          { x: 0.085, y: 0.98, z: 0.025 },
          { x: 0.085, y: 0.92, z: 0.03 },
          { x: 0.05, y: 0.9, z: 0.015 },
          { x: 0.01, y: 0.885, z: 0 },
        ], 0.017, '#b06a5e')
        const appendix = tubeMesh([
          { x: -0.085, y: 0.915, z: 0.032 },
          { x: -0.092, y: 0.898, z: 0.04 },
          { x: -0.096, y: 0.882, z: 0.045 },
        ], 0.005, '#b06a5e')
        return group(frame, appendix)
      },
      info: {
        function: 'O intestino grosso forma uma moldura em volta do intestino delgado e recebe o que sobrou da digestão. Ele absorve água e sais minerais e abriga trilhões de bactérias que ajudam a aproveitar as fibras. O que sobra forma as fezes, que saem do corpo.',
        facts: [
          'Mede cerca de 1,5 metro: é mais curto que o intestino delgado, mas bem mais largo.',
          'Ele é a casa da microbiota intestinal, trilhões de bactérias que ajudam, por exemplo, a produzir algumas vitaminas.',
          'O apêndice é uma pequena bolsinha presa à primeira parte do intestino grosso, chamada ceco.',
        ],
        bioengineering: 'No exame de colonoscopia, um tubo fino com câmera permite que os médicos vejam o intestino grosso por dentro. Cientistas do mundo todo estudam a microbiota para entender como essas bactérias influenciam a saúde, e já existem cápsulas inteligentes que coletam informações enquanto passam pelo intestino.',
        healthTip: 'Beber água e comer alimentos com fibras, como frutas, verduras, feijão e cereais integrais, ajuda o intestino grosso a funcionar bem.',
      },
      quiz: [
        {
          question: 'Qual é o principal trabalho do intestino grosso?',
          choices: [
            'Absorver a maior parte dos nutrientes',
            'Produzir bile',
            'Absorver água e formar as fezes',
            'Produzir insulina',
          ],
          answer: 2,
          explain: 'Quando o alimento chega ao intestino grosso, o que resta é recuperar a água e formar as fezes.',
        },
        {
          question: 'Que estrutura fica presa ao ceco, a primeira parte do intestino grosso?',
          choices: ['O apêndice', 'A vesícula biliar', 'O pâncreas', 'O duodeno'],
          answer: 0,
          explain: 'O apêndice é uma bolsinha em forma de dedo presa ao ceco, no lado direito da parte de baixo da barriga.',
        },
        {
          question: 'O que é a microbiota intestinal?',
          choices: [
            'Um músculo que empurra as fezes',
            'Trilhões de bactérias que vivem no intestino e ajudam o corpo',
            'Um tipo de enzima do estômago',
            'Uma camada de gordura em volta do intestino',
          ],
          answer: 1,
          explain: 'A microbiota é formada por bactérias que vivem em equilíbrio com o corpo e ajudam na digestão.',
        },
      ],
    },
  ],
}
