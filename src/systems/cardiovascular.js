import {
  BODY, ellipsoidMesh, tubeMesh, capsuleMesh, place, group,
} from './helpers.js'

// Sistema cardiovascular: coração e os vasos principais, estilizados como uma
// ilustração didática limpa. +x é o lado ESQUERDO anatômico do corpo.

export default {
  id: 'cardiovascular',
  name: 'Sistema Cardiovascular',
  tagline: 'A bomba e os canos que levam 5 litros de sangue pelo corpo',
  intro: 'O sistema cardiovascular é formado pelo coração, pelos vasos sanguíneos e pelo sangue. O coração funciona como uma bomba que empurra o sangue por uma rede enorme de tubos, levando oxigênio e nutrientes a todas as células e recolhendo o que elas não usam. Ele trabalha sem parar, de dia e de noite, junto com o sistema respiratório.',
  color: '#e63946',
  order: 3,
  hiddenByDefault: false,
  bncc: ['EF05CI07'],
  glossary: [
    { term: 'Artéria', def: 'Vaso que leva o sangue do coração para o corpo ou para os pulmões.' },
    { term: 'Veia', def: 'Vaso que traz o sangue de volta para o coração.' },
    { term: 'Átrio', def: 'Cavidade de cima do coração, que recebe o sangue que chega.' },
    { term: 'Ventrículo', def: 'Cavidade de baixo do coração, que bombeia o sangue para fora.' },
    { term: 'Oxigênio', def: 'Gás que respiramos e que as células usam para obter energia dos alimentos.' },
    { term: 'Pulso', def: 'Batida que você sente na pele quando o sangue passa com força por uma artéria.' },
  ],
  parts: [
    {
      id: 'heart',
      name: 'Coração',
      models: ['heart', 'coronary_arteries'],
      build() {
        // Corpo muscular principal, inclinado para a ponta apontar para baixo e para a esquerda.
        const body = ellipsoidMesh(0.048, 0.062, 0.045, '#c0392b')
        place(body, BODY.heart.x, BODY.heart.y, BODY.heart.z, { z: -0.35 })

        // Átrios formando um volume em cima dos ventrículos.
        const atria = ellipsoidMesh(0.04, 0.028, 0.04, '#b03a2e')
        place(atria, BODY.heart.x, BODY.heart.y + 0.045, BODY.heart.z)

        // Dois pedaços curtos dos grandes vasos saindo do topo.
        const stubA = tubeMesh(
          [
            { x: 0.012, y: 1.322, z: 0.035 },
            { x: 0.006, y: 1.36, z: 0.03 },
          ],
          0.011, '#c75b4e',
        )
        const stubB = tubeMesh(
          [
            { x: 0.038, y: 1.322, z: 0.02 },
            { x: 0.046, y: 1.355, z: 0.015 },
          ],
          0.011, '#6b7fc4',
        )

        return group(body, atria, stubA, stubB)
      },
      info: {
        function:
          'O coração é uma bomba feita de músculo, mais ou menos do tamanho do seu punho fechado. Ele empurra o sangue por dois caminhos: um curto, até os pulmões, para buscar oxigênio, e um longo, pelo resto do corpo, para entregar esse oxigênio. Todas as células dependem desse fluxo constante.',
        facts: [
          'O coração bate cerca de 100.000 vezes por dia.',
          'Ele tem quatro cavidades: dois átrios, que recebem o sangue, e dois ventrículos, que bombeiam o sangue para fora.',
          'Em repouso, ele bombeia cerca de 5 litros de sangue por minuto, quase todo o sangue do seu corpo.',
        ],
        bioengineering:
          'O marca-passo é um pequeno aparelho que envia sinais elétricos para ajudar o coração a bater no ritmo certo. Em 1968, o cirurgião Euryclides Zerbini fez em São Paulo o primeiro transplante de coração do Brasil, e hoje o país tem um dos maiores programas públicos de transplantes do mundo, pelo SUS. Cientistas também estudam válvulas artificiais e bombas que ajudam corações cansados a trabalhar.',
        healthTip: 'Se mexer todos os dias, correndo, dançando ou jogando bola, deixa o coração mais forte. Não fumar também protege o coração e os vasos sanguíneos.',
      },
      quiz: [
        {
          question: 'O que fazem os ventrículos do coração?',
          choices: [
            'Recebem o sangue que volta do corpo',
            'Bombeiam o sangue para fora do coração',
            'Filtram as impurezas do sangue',
            'Produzem as células do sangue',
          ],
          answer: 1,
          explain: 'Os dois ventrículos são as cavidades que bombeiam o sangue, enquanto os átrios recebem o sangue que chega.',
        },
        {
          question: 'Mais ou menos quanto sangue o coração bombeia por minuto em repouso?',
          choices: ['Meio litro', '20 litros', '50 litros', '5 litros'],
          answer: 3,
          explain: 'Em repouso o coração bombeia cerca de 5 litros por minuto, quase todo o sangue do corpo.',
        },
        {
          question: 'O coração tem mais ou menos o tamanho de quê?',
          choices: ['De um punho fechado', 'De uma bola de futebol', 'De uma uva', 'De uma melancia'],
          answer: 0,
          explain: 'O coração de uma pessoa tem mais ou menos o tamanho do punho fechado dela.',
        },
      ],
    },
    {
      id: 'aorta',
      name: 'Aorta',
      models: ['aorta'],
      build() {
        // Aorta ascendente, arco e aorta descendente na frente da coluna.
        const arch = tubeMesh(
          [
            { x: 0.02, y: 1.32, z: 0.03 },
            { x: 0.012, y: 1.38, z: 0.018 },
            { x: 0, y: 1.4, z: 0 },
            { x: 0.006, y: 1.388, z: -0.025 },
            { x: 0.01, y: 1.36, z: -0.04 },
            { x: 0.01, y: 1.25, z: -0.045 },
            { x: 0.01, y: 1.1, z: -0.045 },
            { x: 0.01, y: 0.96, z: -0.04 },
          ],
          0.012, '#e63946',
        )

        // Ramos ilíacos em direção a cada quadril.
        const iliacL = tubeMesh(
          [
            { x: 0.01, y: 0.96, z: -0.04 },
            { x: 0.045, y: 0.92, z: -0.02 },
            { x: 0.07, y: 0.88, z: 0 },
          ],
          0.009, '#e63946',
        )
        const iliacR = tubeMesh(
          [
            { x: 0.01, y: 0.96, z: -0.04 },
            { x: -0.035, y: 0.92, z: -0.02 },
            { x: -0.07, y: 0.88, z: 0 },
          ],
          0.009, '#e63946',
        )

        return group(arch, iliacL, iliacR)
      },
      info: {
        function:
          'A aorta é a artéria principal do corpo. Ela recebe o sangue rico em oxigênio que sai do ventrículo esquerdo, faz uma curva por cima do coração e desce na frente da coluna. No caminho, ela se divide em ramos que levam sangue para a cabeça, os braços, os órgãos e as pernas.',
        facts: [
          'A aorta é a maior artéria do corpo, com cerca de 2,5 centímetros de largura em um adulto.',
          'Sua parede é elástica: estica a cada batida do coração e volta ao lugar, ajudando o sangue a seguir em frente.',
          'Perto da bacia, ela se divide em duas artérias, as ilíacas, que levam sangue para as pernas.',
        ],
        bioengineering:
          'Quando a parede da aorta fica fraca e forma uma dilatação, médicos podem colocar um stent, um tubinho de malha metálica coberto de tecido, que entra por um vaso da perna sem precisar abrir o peito. Há décadas, pedaços doentes da aorta também são trocados por tubos de tecido sintético. Engenheiros de tecidos pesquisam vasos feitos em laboratório que poderiam crescer junto com o paciente.',
        healthTip: 'Comer frutas e verduras e evitar exagero no sal ajuda a manter as artérias saudáveis. Brincar e praticar esportes também faz bem para elas.',
      },
      quiz: [
        {
          question: 'De onde vem o sangue que entra na aorta?',
          choices: ['Do ventrículo direito', 'Do fígado', 'Direto dos pulmões', 'Do ventrículo esquerdo'],
          answer: 3,
          explain: 'O ventrículo esquerdo bombeia sangue rico em oxigênio para dentro da aorta a cada batida.',
        },
        {
          question: 'Por que a parede da aorta é elástica?',
          choices: [
            'Para filtrar o sangue que passa',
            'Para absorver oxigênio dos músculos',
            'Para esticar a cada batida e manter o sangue andando entre as batidas',
            'Para deixar as células de defesa saírem',
          ],
          answer: 2,
          explain: 'A parede estica e volta, transformando os empurrões do coração em um fluxo mais contínuo.',
        },
        {
          question: 'Em que lugar a aorta desce pelo tronco?',
          choices: ['Na frente da coluna', 'Dentro do estômago', 'Por fora das costelas', 'Dentro do braço esquerdo'],
          answer: 0,
          explain: 'Depois de fazer o arco sobre o coração, a aorta desce bem na frente da coluna vertebral.',
        },
      ],
    },
    {
      id: 'vena-cava',
      name: 'Veias cavas',
      models: ['vena_cava_inferior', 'vena_cava_superior'],
      build() {
        // Veia cava inferior subindo pelo lado direito anatômico da coluna.
        const inferior = tubeMesh(
          [
            { x: -0.04, y: 0.9, z: -0.03 },
            { x: -0.025, y: 1.0, z: -0.04 },
            { x: -0.018, y: 1.1, z: -0.04 },
            { x: -0.013, y: 1.2, z: -0.01 },
            { x: -0.01, y: 1.28, z: 0.01 },
          ],
          0.013, '#3d5a99',
        )

        // Veia cava superior descendo da base do pescoço até o coração.
        const superior = tubeMesh(
          [
            { x: -0.015, y: 1.42, z: -0.01 },
            { x: -0.013, y: 1.36, z: 0 },
            { x: -0.01, y: 1.3, z: 0.012 },
          ],
          0.013, '#3d5a99',
        )

        return group(inferior, superior)
      },
      info: {
        function:
          'As veias cavas são as duas maiores veias do corpo. A veia cava superior traz o sangue com pouco oxigênio da cabeça e dos braços, e a veia cava inferior traz o sangue da barriga e das pernas. As duas entregam esse sangue no átrio direito do coração, fechando o grande caminho do sangue pelo corpo.',
        facts: [
          'As duas veias cavas desembocam no átrio direito do coração.',
          'O sangue que elas trazem tem pouco oxigênio e logo seguirá para os pulmões.',
          'As paredes das veias são mais finas que as das artérias, porque nelas o sangue corre com menos pressão.',
        ],
        bioengineering:
          'Em hospitais, médicos colocam cateteres, tubinhos finos e flexíveis, cuja ponta fica perto da veia cava superior, para dar remédios e fazer exames. Também existem pequenos filtros, colocados na veia cava inferior, que seguram coágulos vindos das pernas. Criar aparelhos para vasos de parede fina e pressão baixa é um desafio clássico da engenharia biomédica.',
        healthTip: 'Beber água ao longo do dia ajuda o sangue a circular bem. Em viagens longas, levante e caminhe um pouco de vez em quando.',
      },
      quiz: [
        {
          question: 'Para onde as veias cavas levam o sangue?',
          choices: ['Para o átrio esquerdo', 'Para o átrio direito', 'Para a aorta', 'Direto para os pulmões'],
          answer: 1,
          explain: 'As duas grandes veias desembocam no átrio direito, que depois manda o sangue em direção aos pulmões.',
        },
        {
          question: 'Que tipo de sangue as veias cavas transportam?',
          choices: [
            'Sangue rico em oxigênio vindo dos pulmões',
            'Sangue filtrado só pelos rins',
            'Sangue sem nenhuma célula vermelha',
            'Sangue com pouco oxigênio voltando do corpo',
          ],
          answer: 3,
          explain: 'Elas trazem de volta ao coração o sangue com pouco oxigênio que já passou pelo corpo.',
        },
        {
          question: 'Por que a parede das veias é mais fina que a das artérias?',
          choices: [
            'Porque o sangue nas veias corre com menos pressão',
            'Porque as veias não levam sangue',
            'Porque as veias ficam fora do corpo',
            'Porque as veias são feitas de osso',
          ],
          answer: 0,
          explain: 'O sangue chega às veias com pouca pressão, então a parede delas não precisa ser tão grossa.',
        },
      ],
    },
    {
      id: 'pulmonary-vessels',
      name: 'Vasos pulmonares',
      models: ['pulmonary_vessels'],
      build() {
        // Artérias pulmonares: do topo do coração até o centro de cada pulmão.
        const arteryL = tubeMesh(
          [
            { x: 0, y: 1.31, z: 0.02 },
            { x: 0.045, y: 1.305, z: 0.01 },
            { x: 0.085, y: 1.28, z: 0 },
          ],
          0.009, '#5577cc',
        )
        const arteryR = tubeMesh(
          [
            { x: 0, y: 1.31, z: 0.02 },
            { x: -0.045, y: 1.305, z: 0.01 },
            { x: -0.085, y: 1.28, z: 0 },
          ],
          0.009, '#5577cc',
        )

        // Veias pulmonares: de cada pulmão de volta ao coração, um pouco mais baixas.
        const veinL = tubeMesh(
          [
            { x: 0.085, y: 1.265, z: 0.005 },
            { x: 0.05, y: 1.275, z: 0.018 },
            { x: 0.012, y: 1.292, z: 0.028 },
          ],
          0.007, '#d98c8c',
        )
        const veinR = tubeMesh(
          [
            { x: -0.085, y: 1.265, z: 0.005 },
            { x: -0.045, y: 1.275, z: 0.018 },
            { x: 0.005, y: 1.292, z: 0.028 },
          ],
          0.007, '#d98c8c',
        )

        return group(arteryL, arteryR, veinL, veinR)
      },
      info: {
        function:
          'Os vasos pulmonares ligam o coração aos pulmões. As artérias pulmonares levam o sangue com pouco oxigênio do lado direito do coração até os pulmões, e as veias pulmonares trazem o sangue já cheio de oxigênio para o lado esquerdo. É nesse caminho curto que o sangue troca gás carbônico por oxigênio.',
        facts: [
          'As artérias pulmonares são as únicas artérias que levam sangue com pouco oxigênio.',
          'As veias pulmonares são as únicas veias que levam sangue rico em oxigênio.',
          'Todo o sangue que o coração bombeia passa pelos pulmões a cada volta completa pelo corpo.',
        ],
        bioengineering:
          'Em algumas cirurgias do coração, uma máquina chamada coração-pulmão artificial assume esse trabalho por algumas horas, colocando oxigênio no sangue fora do corpo. Uma técnica parecida, chamada ECMO, ajuda pacientes graves nas UTIs enquanto os pulmões se recuperam. Engenheiros também criam tubos e válvulas para corrigir os vasos de bebês que nascem com problemas no coração.',
        healthTip: 'Não fume e fique longe da fumaça de cigarro. Ar limpo nos pulmões ajuda o sangue a pegar mais oxigênio.',
      },
      quiz: [
        {
          question: 'O que as artérias pulmonares têm de diferente das outras artérias?',
          choices: [
            'Levam sangue em direção ao coração',
            'Não têm parede',
            'Levam sangue com pouco oxigênio',
            'Carregam suco digestivo',
          ],
          answer: 2,
          explain: 'Artérias sempre saem do coração e, neste caminho, o sangue ainda está com pouco oxigênio indo para os pulmões.',
        },
        {
          question: 'O que acontece com o sangue quando ele passa pelos pulmões?',
          choices: [
            'É filtrado pelos rins',
            'Pega oxigênio e libera gás carbônico',
            'Ganha novas células vermelhas',
            'É aquecido pelo fígado',
          ],
          answer: 1,
          explain: 'Nos pulmões o sangue recebe oxigênio do ar e entrega o gás carbônico, que sai quando você expira.',
        },
        {
          question: 'Para qual lado do coração as veias pulmonares levam o sangue?',
          choices: ['Para o lado esquerdo', 'Para o lado direito', 'Para a veia cava', 'Para o estômago'],
          answer: 0,
          explain: 'As veias pulmonares chegam ao lado esquerdo do coração, que depois bombeia esse sangue rico em oxigênio para o corpo.',
        },
      ],
    },
    {
      id: 'body-vessels',
      name: 'Artérias e veias do corpo',
      models: ['arteries_thorax', 'arteries_abdomen', 'arteries_pelvis', 'arteries_arm_l', 'arteries_arm_r', 'veins_thorax', 'veins_abdomen', 'veins_pelvis', 'veins_arm_l', 'veins_arm_r'],
      info: {
        function:
          'As artérias e as veias formam uma rede de canos que chega a todas as partes do corpo. As artérias levam o sangue que sai do coração, as veias trazem o sangue de volta, e entre elas ficam os capilares, vasos finíssimos onde o sangue entrega oxigênio e nutrientes às células. É um circuito fechado: o mesmo sangue dá voltas e mais voltas pelo corpo.',
        facts: [
          'Somando todos os vasos de um adulto, eles teriam cerca de 100.000 quilômetros, o suficiente para dar mais de 2 voltas na Terra.',
          'Os capilares são tão finos que as células do sangue passam por eles uma de cada vez, em fila.',
          'Você sente o pulso no punho, do lado do polegar, porque ali uma artéria passa bem perto da pele.',
        ],
        bioengineering:
          'Quando uma artéria fica estreita, médicos podem colocar um stent, uma pequena malha de metal que mantém o vaso aberto. Engenheiros também criam vasos artificiais de materiais especiais para substituir pedaços danificados. Os relógios inteligentes usam uma luz que percebe as mudanças do sangue nos vasos do punho para contar os batimentos.',
        healthTip: 'Brincar, correr e pedalar fazem o sangue circular melhor por todo o corpo. Comer frutas e verduras e não fumar também protegem os vasos.',
      },
      quiz: [
        {
          question: 'Qual é a diferença entre artérias e veias?',
          choices: [
            'Artérias levam o sangue que sai do coração e veias trazem o sangue de volta',
            'Artérias levam ar e veias levam comida',
            'Artérias existem só nas pernas e veias só nos braços',
            'Artérias são feitas de osso e veias de cartilagem',
          ],
          answer: 0,
          explain: 'O sangue sai do coração pelas artérias e volta para ele pelas veias, num circuito fechado.',
        },
        {
          question: 'Em quais vasos o sangue entrega oxigênio e nutrientes às células?',
          choices: ['Na aorta', 'Nas veias cavas', 'Nos capilares', 'Nas carótidas'],
          answer: 2,
          explain: 'Os capilares têm paredes tão finas que o oxigênio e os nutrientes passam por elas até as células.',
        },
        {
          question: 'Por que dá para sentir o pulso no punho?',
          choices: [
            'Porque o osso do punho bate sozinho',
            'Porque ali fica um pedaço do coração',
            'Porque um nervo faz a pele tremer',
            'Porque uma artéria passa bem perto da pele',
          ],
          answer: 3,
          explain: 'A cada batida do coração, o sangue empurra a parede da artéria do punho, e você sente isso como o pulso.',
        },
      ],
    },
    {
      id: 'neck-vessels',
      name: 'Artérias carótidas',
      models: ['carotid_l', 'carotid_r', 'arteries_head'],
      build() {
        // Artérias carótidas, um pouco mais à frente e mais perto do centro.
        const carotidL = capsuleMesh(
          { x: 0.03, y: 1.4, z: 0.025 },
          { x: 0.03, y: 1.56, z: 0.025 },
          0.005, '#e63946',
        )
        const carotidR = capsuleMesh(
          { x: -0.03, y: 1.4, z: 0.025 },
          { x: -0.03, y: 1.56, z: 0.025 },
          0.005, '#e63946',
        )

        // Veias jugulares, um pouco mais para os lados e mais para trás.
        const jugularL = capsuleMesh(
          { x: 0.045, y: 1.4, z: 0.015 },
          { x: 0.045, y: 1.56, z: 0.015 },
          0.006, '#3d5a99',
        )
        const jugularR = capsuleMesh(
          { x: -0.045, y: 1.4, z: 0.015 },
          { x: -0.045, y: 1.56, z: 0.015 },
          0.006, '#3d5a99',
        )

        return group(carotidL, carotidR, jugularL, jugularR)
      },
      info: {
        function:
          'As artérias carótidas sobem pelos dois lados do pescoço levando sangue rico em oxigênio para a cabeça. Lá em cima, elas se dividem em artérias menores que alimentam o cérebro, o rosto, os olhos e o couro cabeludo. Ao lado delas correm as veias jugulares, suas parceiras, que fazem o caminho de volta até o coração.',
        facts: [
          'Você pode sentir o pulso da carótida encostando dois dedos de leve no pescoço, ao lado da garganta.',
          'O cérebro recebe cerca de 15 a 20% do sangue bombeado pelo coração, mesmo pesando só uns 2% do corpo.',
          'No pescoço, cada carótida se divide em dois ramos: a carótida interna, que vai para o cérebro, e a externa, que leva sangue ao rosto e ao couro cabeludo.',
        ],
        bioengineering:
          'O ultrassom Doppler é um exame que usa ondas sonoras para medir a velocidade do sangue nas carótidas, sem cortes e sem dor. Outro exame, a angiotomografia, monta imagens em 3D das artérias da cabeça para os médicos planejarem tratamentos. Esses aparelhos são resultado do trabalho conjunto de médicos, físicos e engenheiros.',
        healthTip: 'Depois de correr ou pular, encoste dois dedos no pescoço e conte seu pulso: você vai ver como o coração acelera com o exercício. Dormir bem também ajuda o coração a descansar.',
      },
      quiz: [
        {
          question: 'Para onde as artérias carótidas levam sangue principalmente?',
          choices: ['Para as pernas', 'Para os pulmões', 'Para os rins', 'Para o cérebro e a cabeça'],
          answer: 3,
          explain: 'As carótidas sobem pelo pescoço levando sangue rico em oxigênio para a cabeça e o cérebro.',
        },
        {
          question: 'Qual ramo da carótida leva sangue para o cérebro?',
          choices: ['A carótida externa', 'A carótida interna', 'A artéria femoral', 'A artéria do braço'],
          answer: 1,
          explain: 'A carótida interna entra no crânio e alimenta o cérebro; a externa cuida do rosto e do couro cabeludo.',
        },
        {
          question: 'Qual exame usa ondas sonoras para medir o fluxo de sangue nas carótidas?',
          choices: ['Raio X', 'Teste de visão', 'Ultrassom Doppler', 'Exame de urina'],
          answer: 2,
          explain: 'O ultrassom Doppler usa ondas sonoras que batem no sangue em movimento e mostram a velocidade do fluxo.',
        },
      ],
    },
    {
      id: 'leg-vessels',
      name: 'Vasos femorais',
      models: ['arteries_leg_l', 'arteries_leg_r', 'veins_leg_l', 'veins_leg_r'],
      build() {
        // Artéria (vermelha, mais ao centro) e veia (azul, mais ao lado) em cada perna, separadas ~0,012.
        const arteryL = tubeMesh(
          [
            { x: 0.064, y: 0.88, z: 0.01 },
            { x: 0.085, y: 0.7, z: 0.018 },
            { x: 0.094, y: 0.5, z: 0.026 },
            { x: 0.1, y: 0.28, z: 0.012 },
            { x: 0.099, y: 0.07, z: 0.004 },
          ],
          0.006, '#e63946',
        )
        const veinL = tubeMesh(
          [
            { x: 0.076, y: 0.88, z: 0.004 },
            { x: 0.097, y: 0.7, z: 0.012 },
            { x: 0.106, y: 0.5, z: 0.02 },
            { x: 0.112, y: 0.28, z: 0.006 },
            { x: 0.111, y: 0.07, z: -0.002 },
          ],
          0.007, '#3d5a99',
        )
        const arteryR = tubeMesh(
          [
            { x: -0.064, y: 0.88, z: 0.01 },
            { x: -0.085, y: 0.7, z: 0.018 },
            { x: -0.094, y: 0.5, z: 0.026 },
            { x: -0.1, y: 0.28, z: 0.012 },
            { x: -0.099, y: 0.07, z: 0.004 },
          ],
          0.006, '#e63946',
        )
        const veinR = tubeMesh(
          [
            { x: -0.076, y: 0.88, z: 0.004 },
            { x: -0.097, y: 0.7, z: 0.012 },
            { x: -0.106, y: 0.5, z: 0.02 },
            { x: -0.112, y: 0.28, z: 0.006 },
            { x: -0.111, y: 0.07, z: -0.002 },
          ],
          0.007, '#3d5a99',
        )

        return group(arteryL, veinL, arteryR, veinR)
      },
      info: {
        function:
          'A artéria femoral é o principal caminho de sangue para a perna: ela sai da região do quadril e desce pela coxa. A veia femoral corre ao lado e traz o sangue de volta. Juntas, elas alimentam os maiores músculos do corpo, que precisam de muito mais sangue quando você corre.',
        facts: [
          'As veias das pernas têm válvulas que funcionam como portinhas de mão única, impedindo o sangue de voltar para baixo.',
          'Quando você anda, os músculos da perna apertam as veias e ajudam a empurrar o sangue de volta para o coração.',
          'Você pode sentir o pulso da artéria femoral na dobra entre a coxa e a barriga, a virilha.',
        ],
        bioengineering:
          'Muitos tratamentos do coração começam pela artéria femoral: um cateter fino entra pela virilha e é guiado por dentro dos vasos até o coração, sem abrir o peito. Por isso, boa parte da engenharia de cateteres, stents e até válvulas cardíacas é pensada para esse caminho. Meias e aparelhos de compressão, que imitam a bomba dos músculos da perna, ajudam pacientes que precisam ficar muito tempo deitados.',
        healthTip: 'Caminhar, pedalar e subir escadas fazem os músculos da perna ajudarem o sangue a voltar para o coração. Evite passar horas seguidas sentado sem se mexer.',
      },
      quiz: [
        {
          question: 'Por que as veias das pernas têm válvulas de mão única?',
          choices: [
            'Para acelerar o sangue',
            'Para filtrar coágulos',
            'Para colocar oxigênio no sangue',
            'Para impedir que o sangue volte para baixo',
          ],
          answer: 3,
          explain: 'As válvulas mantêm o sangue subindo em direção ao coração, mesmo contra a gravidade.',
        },
        {
          question: 'Por que a artéria femoral é tão importante para engenheiros de aparelhos médicos?',
          choices: [
            'Porque é a única artéria sem pulso',
            'Porque leva sangue com pouco oxigênio',
            'Porque é uma entrada comum para levar cateteres até o coração',
            'Porque se liga direto ao cérebro',
          ],
          answer: 2,
          explain: 'Muitos cateteres e aparelhos entram na circulação pela artéria femoral, na virilha.',
        },
        {
          question: 'O que ajuda a empurrar o sangue das pernas de volta para o coração quando você anda?',
          choices: [
            'Os músculos da perna apertando as veias',
            'O estômago fazendo a digestão',
            'Os ossos produzindo pressão',
            'Os pulmões puxando o sangue',
          ],
          answer: 0,
          explain: 'Ao se contrair, os músculos da perna apertam as veias e funcionam como uma bomba extra para o sangue.',
        },
      ],
    },
  ],
}
