import {
  BODY, sphereMesh, ellipsoidMesh, capsuleMesh, torusMesh, coneMesh, place, group,
} from './helpers.js'

const BONE = '#ece6d8'

// Pilha de costelas: [y, raio do anel]. Mais larga perto do meio do peito.
const RIBS = [
  [1.38, 0.100],
  [1.345, 0.122],
  [1.31, 0.142],
  [1.275, 0.155],
  [1.24, 0.160],
  [1.205, 0.157],
  [1.17, 0.147],
  [1.13, 0.130],
]

export default {
  id: 'skeletal',
  name: 'Sistema Esquelético',
  tagline: '206 ossos que sustentam e protegem o seu corpo',
  intro: 'O esqueleto é a estrutura que sustenta o corpo, como as vigas de um prédio. Ele protege órgãos delicados, como o cérebro, o coração e os pulmões, e trabalha junto com os músculos para você se mexer. Os ossos são vivos: crescem, se renovam e até se consertam quando quebram.',
  color: '#d9d4c5',
  order: 1,
  hiddenByDefault: false,
  bncc: ['EF06CI09'],
  glossary: [
    { term: 'Articulação', def: 'Lugar onde dois ou mais ossos se encontram, como o joelho e o cotovelo.' },
    { term: 'Vértebra', def: 'Cada um dos pequenos ossos empilhados que formam a coluna vertebral.' },
    { term: 'Cartilagem', def: 'Tecido firme e flexível, mais macio que o osso, que existe no nariz, na orelha e entre alguns ossos.' },
    { term: 'Medula espinal', def: 'Cordão de nervos que passa por dentro da coluna e leva mensagens entre o cérebro e o corpo.' },
    { term: 'Sutura', def: 'Encaixe firme, parecido com um zíper, que une os ossos do crânio.' },
    { term: 'Prótese', def: 'Peça criada por engenheiros e médicos para substituir uma parte do corpo que falta ou não funciona bem.' },
  ],
  parts: [
    {
      id: 'skull',
      name: 'Crânio',
      models: ['skull', 'mandible'],
      build() {
        const cranium = sphereMesh(0.10, BONE)
        cranium.scale.set(1, 1.08, 1.12)
        place(cranium, BODY.head.x, BODY.head.y, BODY.head.z)
        const jaw = ellipsoidMesh(0.05, 0.03, 0.055, BONE)
        place(jaw, 0, 1.51, 0.03)
        return group(cranium, jaw)
      },
      info: {
        function: 'O crânio é como um capacete de osso que protege o cérebro e dá forma ao rosto. Ele abriga os olhos, a parte interna das orelhas e o nariz, e segura os músculos que você usa para mastigar e fazer caretas. Só a mandíbula, o osso do queixo, se mexe livremente.',
        facts: [
          'O crânio de um adulto tem 22 ossos, quase todos unidos por encaixes firmes chamados suturas.',
          'A mandíbula é o único osso grande do crânio que se mexe: é ela que abre e fecha a boca.',
          'Os bebês nascem com partes moles entre os ossos do crânio, a famosa moleira, que endurecem nos primeiros anos de vida.',
        ],
        bioengineering: 'Quando uma pessoa perde um pedaço do crânio em um acidente, médicos podem usar uma placa feita sob medida, impressa em 3D a partir de uma tomografia. No Brasil, o Centro de Tecnologia da Informação Renato Archer, em Campinas, imprime modelos 3D de crânios para ajudar cirurgiões a planejar operações. Alguns aparelhos de audição também são presos no osso do crânio, que se une ao titânio com o tempo.',
        healthTip: 'Use capacete sempre que andar de bicicleta, skate ou patins. Ele ajuda o crânio a proteger o seu cérebro em uma queda.',
      },
      quiz: [
        {
          question: 'Qual osso do crânio consegue se mexer livremente?',
          choices: ['O osso da testa', 'A mandíbula', 'O osso do topo da cabeça', 'O osso da nuca'],
          answer: 1,
          explain: 'A mandíbula se articula perto da orelha e abre a boca; os outros ossos do crânio ficam unidos.',
        },
        {
          question: 'Como se chamam os encaixes firmes que unem a maioria dos ossos do crânio de um adulto?',
          choices: ['Tendões', 'Moleiras', 'Suturas', 'Discos de cartilagem'],
          answer: 2,
          explain: 'As suturas são encaixes firmes entre os ossos do crânio; a moleira é a parte mole que existe só nos bebês.',
        },
        {
          question: 'Qual órgão o crânio protege principalmente?',
          choices: ['O cérebro', 'O coração', 'O estômago', 'Os pulmões'],
          answer: 0,
          explain: 'O crânio forma uma caixa dura em volta do cérebro, que é muito delicado.',
        },
      ],
    },
    {
      id: 'spine',
      name: 'Coluna vertebral',
      models: ['spine_cervical', 'spine_thoracic', 'spine_lumbar'],
      build() {
        const parts = []
        const count = 18
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1)
          const y = BODY.spineBottomY + t * (BODY.spineTopY - BODY.spineBottomY)
          const z = -0.05 - 0.02 * Math.sin(Math.PI * t)
          const vertebra = ellipsoidMesh(0.024, 0.008, 0.024, BONE, {
            widthSegments: 14,
            heightSegments: 10,
          })
          place(vertebra, 0, y, z)
          parts.push(vertebra)
        }
        const sacrum = coneMesh(0.035, 0.06, BONE)
        place(sacrum, 0, 0.92, -0.05, { x: Math.PI })
        parts.push(sacrum)
        return group(...parts)
      },
      info: {
        function: 'A coluna vertebral é uma pilha de ossinhos, as vértebras, que segura a cabeça e o tronco e ainda deixa você se curvar e girar. Cada vértebra tem um furo no meio, e juntas elas formam um túnel que protege a medula espinal. Entre as vértebras há discos de cartilagem que funcionam como amortecedores.',
        facts: [
          'A coluna tem 7 vértebras no pescoço, 12 nas costas e 5 na parte de baixo, além do sacro e do cóccix.',
          'Os discos entre as vértebras amortecem o impacto de cada passo, como a mola de um tênis.',
          'Quase todos os mamíferos, do rato à girafa, têm 7 vértebras no pescoço. A da girafa só é bem maior!',
        ],
        bioengineering: 'Quando um disco da coluna se desgasta, cirurgiões podem trocá-lo por um disco artificial ou prender vértebras com parafusos de titânio. Cientistas também estudam implantes elétricos na medula espinal que, em pesquisas, já ajudaram algumas pessoas com paralisia a dar passos com apoio. É uma área em que medicina e engenharia trabalham lado a lado.',
        healthTip: 'Sente com as costas apoiadas e não carregue a mochila em um ombro só. Usar as duas alças divide o peso e ajuda a sua coluna.',
      },
      quiz: [
        {
          question: 'O que passa pelo túnel formado pelas vértebras empilhadas?',
          choices: ['A aorta', 'O esôfago', 'A traqueia', 'A medula espinal'],
          answer: 3,
          explain: 'Os furos das vértebras se alinham e formam um túnel que protege a medula espinal.',
        },
        {
          question: 'Quantas vértebras existem no pescoço humano?',
          choices: ['5', '7', '10', '12'],
          answer: 1,
          explain: 'Temos 7 vértebras no pescoço, o mesmo número de quase todos os mamíferos, inclusive a girafa.',
        },
        {
          question: 'Para que servem os discos de cartilagem entre as vértebras?',
          choices: [
            'Para produzir sangue',
            'Para amortecer impactos',
            'Para guardar gordura',
            'Para levar ar aos pulmões',
          ],
          answer: 1,
          explain: 'Os discos funcionam como amortecedores, protegendo as vértebras quando você anda, corre e pula.',
        },
      ],
    },
    {
      id: 'ribcage',
      name: 'Caixa torácica',
      models: ['ribs_l', 'ribs_r', 'sternum'],
      build() {
        const parts = []
        const arc = 3.4
        for (const [y, R] of RIBS) {
          const rib = torusMesh(R, 0.007, BONE, arc, {
            tubularSegments: 40,
            radialSegments: 8,
          })
          // Gira o arco no próprio plano para a abertura ficar centrada em +y,
          // que vira +z do mundo (a frente) depois da rotação em x abaixo.
          rib.geometry.rotateZ(-Math.PI / 2 - arc / 2)
          rib.scale.set(1, 0.72, 1)
          place(rib, 0, y, -0.01, { x: Math.PI / 2 })
          parts.push(rib)
        }
        const sternum = capsuleMesh(
          { x: 0, y: 1.20, z: 0.105 },
          { x: 0, y: 1.34, z: 0.095 },
          0.012,
          BONE,
        )
        parts.push(sternum)
        return group(...parts)
      },
      info: {
        function: 'A caixa torácica é uma gaiola de ossos que protege o coração e os pulmões. Ela é formada pelas costelas, pelo esterno, o osso no meio do peito, e por parte da coluna. Ela não é dura como uma caixa: as costelas sobem e se abrem quando você puxa o ar, ajudando a respiração.',
        facts: [
          'A maioria das pessoas tem 12 pares de costelas, ou seja, 24 costelas no total.',
          'Os 7 primeiros pares se ligam ao esterno por cartilagem e são chamados de costelas verdadeiras.',
          'Os 2 últimos pares se prendem só na coluna e são chamados de costelas flutuantes.',
        ],
        bioengineering: 'Pacientes que perderam parte do peito em uma cirurgia já receberam costelas e esternos de titânio impressos em 3D, feitos sob medida a partir de exames de imagem. O desafio dos engenheiros é criar uma peça forte para proteger o coração, mas que se mova junto com cada respiração.',
        healthTip: 'Respire fundo algumas vezes e sinta suas costelas se abrindo. Correr, nadar e brincar fortalecem os músculos que movem a caixa torácica.',
      },
      quiz: [
        {
          question: 'Quantos pares de costelas a maioria das pessoas tem?',
          choices: ['8', '10', '16', '12'],
          answer: 3,
          explain: 'A caixa torácica costuma ter 12 pares de costelas, ou seja, 24 costelas.',
        },
        {
          question: 'Por que os dois últimos pares de costelas são chamados de flutuantes?',
          choices: [
            'Porque são as que mais se mexem na respiração',
            'Porque se prendem na coluna, mas não no esterno',
            'Porque não estão presas a nenhum osso',
            'Porque são feitas só de cartilagem',
          ],
          answer: 1,
          explain: 'As costelas flutuantes se prendem às vértebras nas costas, mas não chegam até o esterno na frente.',
        },
        {
          question: 'Quais órgãos a caixa torácica protege?',
          choices: ['Coração e pulmões', 'Rins e bexiga', 'Cérebro e olhos', 'Estômago e intestino'],
          answer: 0,
          explain: 'As costelas formam uma gaiola em volta do coração e dos pulmões, ligando os sistemas esquelético, cardiovascular e respiratório.',
        },
      ],
    },
    {
      id: 'shoulder-girdle',
      name: 'Clavículas e escápulas',
      models: ['clavicle_l', 'clavicle_r', 'scapula_l', 'scapula_r'],
      info: {
        function: 'As clavículas e as escápulas formam a ponte que prende os braços ao tronco. A clavícula é o osso fino e comprido na frente, logo abaixo do pescoço, e a escápula, também chamada de omoplata, é o osso largo e achatado nas costas. Juntas, elas dão ao ombro a maior liberdade de movimento do corpo.',
        facts: [
          'Você consegue sentir a clavícula: passe os dedos logo abaixo do pescoço e vai encontrar um osso em forma de S deitado.',
          'A escápula tem formato de triângulo e desliza sobre as costelas, segura no lugar por vários músculos.',
          'A clavícula está entre os ossos que mais quebram em quedas, porque recebe o impacto quando a pessoa cai apoiada no braço esticado.',
        ],
        bioengineering: 'Quando uma clavícula quebra em vários pedaços, cirurgiões podem uni-los com placas e parafusos de titânio, um metal leve que o corpo aceita bem. Também existem próteses de ombro que trocam as partes gastas da articulação. Engenheiros usam câmeras e sensores de movimento para estudar como nadadores e jogadores de vôlei mexem as escápulas.',
        healthTip: 'Mantenha os ombros relaxados e para trás quando usar o celular ou o computador. Usar a mochila com as duas alças divide o peso entre os ombros.',
      },
      quiz: [
        {
          question: 'Qual é o outro nome da escápula?',
          choices: ['Patela', 'Omoplata', 'Esterno', 'Mandíbula'],
          answer: 1,
          explain: 'Escápula e omoplata são dois nomes para o mesmo osso largo e achatado das costas.',
        },
        {
          question: 'Qual é a principal função das clavículas e das escápulas?',
          choices: [
            'Proteger o cérebro',
            'Sustentar o peso das pernas',
            'Filtrar o sangue',
            'Prender os braços ao tronco',
          ],
          answer: 3,
          explain: 'Esses ossos formam a ponte entre o tronco e os braços e deixam o ombro se mexer em muitas direções.',
        },
        {
          question: 'Onde fica a clavícula?',
          choices: [
            'Na frente do corpo, logo abaixo do pescoço',
            'Nas costas, perto da cintura',
            'Dentro do joelho',
            'No meio da coxa',
          ],
          answer: 0,
          explain: 'A clavícula fica deitada na frente do corpo, entre o esterno e o ombro.',
        },
      ],
    },
    {
      id: 'pelvis',
      name: 'Pelve',
      models: ['pelvis'],
      build() {
        const ring = torusMesh(0.12, 0.025, BONE)
        ring.scale.set(1, 0.8, 1) // o y local vira o z do mundo depois da rotação em x
        place(ring, 0, 0.93, -0.01, { x: Math.PI / 2 })
        const wingL = ellipsoidMesh(0.05, 0.07, 0.03, BONE)
        place(wingL, 0.11, 0.97, -0.03)
        const wingR = ellipsoidMesh(0.05, 0.07, 0.03, BONE)
        place(wingR, -0.11, 0.97, -0.03)
        return group(ring, wingL, wingR)
      },
      info: {
        function: 'A pelve, também chamada de bacia, é um anel de ossos que liga a coluna às pernas. Quando você fica em pé ou anda, ela passa o peso da parte de cima do corpo para os ossos das coxas. Seu formato de tigela também apoia a bexiga e o intestino.',
        facts: [
          'Cada osso do quadril começa como 3 ossos separados, o ílio, o ísquio e o púbis, que se unem na adolescência.',
          'O encaixe do quadril, onde entra a cabeça do fêmur, fica exatamente onde esses 3 ossos se encontram.',
          'A pelve feminina costuma ser mais larga e mais aberta que a masculina, o que permite a passagem do bebê no parto.',
        ],
        bioengineering: 'A prótese de quadril é um dos implantes de maior sucesso da medicina: uma peça em forma de taça fica na pelve e se encaixa em uma bola de cerâmica ou metal presa ao fêmur. Engenheiros escolhem materiais que deslizam bem e duram muitos anos dentro do corpo, permitindo que a pessoa volte a andar sem dor.',
        healthTip: 'Alongar e se mexer todos os dias mantém o quadril flexível. Depois de muito tempo sentado, levante e dê uma caminhada.',
      },
      quiz: [
        {
          question: 'Qual é o principal trabalho da pelve?',
          choices: [
            'Bombear sangue para as pernas',
            'Produzir o ar que respiramos',
            'Passar o peso do tronco para as pernas',
            'Proteger os pulmões',
          ],
          answer: 2,
          explain: 'A pelve é a ponte que leva o peso do tronco até os ossos das coxas quando você fica em pé e anda.',
        },
        {
          question: 'O encaixe do quadril se forma onde quais três ossos se encontram?',
          choices: [
            'Fêmur, tíbia e fíbula',
            'Sacro, cóccix e vértebras',
            'Rádio, ulna e úmero',
            'Ílio, ísquio e púbis',
          ],
          answer: 3,
          explain: 'O ílio, o ísquio e o púbis se unem e formam juntos o encaixe do quadril.',
        },
        {
          question: 'Qual destes órgãos fica apoiado na tigela formada pela pelve?',
          choices: ['O coração', 'A bexiga', 'O cérebro', 'A tireoide'],
          answer: 1,
          explain: 'A bexiga fica na parte de baixo da barriga, apoiada e protegida pelos ossos da pelve.',
        },
      ],
    },
    {
      id: 'arm-bones',
      name: 'Ossos do braço',
      models: ['humerus_l', 'humerus_r', 'forearm_l', 'forearm_r', 'hand_l', 'hand_r'],
      build() {
        const parts = []
        for (const s of [1, -1]) {
          const shoulder = s > 0 ? BODY.shoulderL : BODY.shoulderR
          const elbow = s > 0 ? BODY.elbowL : BODY.elbowR
          const wrist = s > 0 ? BODY.wristL : BODY.wristR
          // Úmero
          parts.push(capsuleMesh(shoulder, elbow, 0.016, BONE))
          // Rádio e ulna, levemente separados em z
          parts.push(capsuleMesh(
            { x: elbow.x, y: elbow.y, z: elbow.z + 0.008 },
            { x: wrist.x, y: wrist.y, z: wrist.z + 0.008 },
            0.009,
            BONE,
          ))
          parts.push(capsuleMesh(
            { x: elbow.x, y: elbow.y, z: elbow.z - 0.008 },
            { x: wrist.x, y: wrist.y, z: wrist.z - 0.008 },
            0.009,
            BONE,
          ))
          // Mão
          const hand = ellipsoidMesh(0.03, 0.05, 0.02, BONE)
          place(hand, s * 0.26, 0.81, 0.05)
          parts.push(hand)
        }
        return group(...parts)
      },
      info: {
        function: 'Os ossos do braço funcionam como alavancas que deixam você alcançar, levantar e girar a mão. O úmero vai do ombro ao cotovelo, e o rádio e a ulna vão lado a lado do cotovelo ao punho. Como o rádio gira em volta da ulna, você vira a palma da mão para cima ou para baixo sem mexer o ombro.',
        facts: [
          'O antebraço tem dois ossos, o rádio e a ulna, que se cruzam quando você vira a palma da mão para baixo.',
          'Cada mão tem 27 ossos, por isso ela consegue fazer movimentos tão precisos, como escrever.',
          'Aquele choque quando você bate o cotovelo não vem do osso, e sim de um nervo que passa bem ali.',
        ],
        bioengineering: 'Algumas próteses de braço modernas têm sensores que captam os sinais elétricos dos músculos e transformam isso em movimentos da mão robótica. Em vários países, inclusive no Brasil, grupos de voluntários e universidades imprimem mãos mecânicas em 3D, de baixo custo, para crianças. Assim a engenharia ajuda pessoas a pegar objetos e fazer tarefas do dia a dia.',
        healthTip: 'Ao levantar algo pesado, dobre os joelhos e segure o objeto perto do corpo. Assim braços e coluna trabalham com menos esforço.',
      },
      quiz: [
        {
          question: 'Quais são os dois ossos do antebraço?',
          choices: [
            'Rádio e ulna',
            'Tíbia e fíbula',
            'Úmero e clavícula',
            'Fêmur e patela',
          ],
          answer: 0,
          explain: 'O rádio e a ulna vão lado a lado do cotovelo até o punho.',
        },
        {
          question: 'Qual movimento permite virar a palma da mão para cima ou para baixo?',
          choices: [
            'O úmero dobrando no meio',
            'Os ossos do punho se soltando',
            'O cotovelo deslizando para o lado',
            'O rádio girando em volta da ulna',
          ],
          answer: 3,
          explain: 'O rádio gira em volta da ulna, e isso vira o antebraço e a palma da mão.',
        },
        {
          question: 'Qual osso vai do ombro até o cotovelo?',
          choices: ['A ulna', 'O úmero', 'O rádio', 'O esterno'],
          answer: 1,
          explain: 'O úmero é o osso longo da parte de cima do braço, entre o ombro e o cotovelo.',
        },
      ],
    },
    {
      id: 'leg-bones',
      name: 'Ossos da perna',
      models: ['femur_l', 'femur_r', 'patella_l', 'patella_r', 'lower_leg_l', 'lower_leg_r', 'foot_l', 'foot_r'],
      build() {
        const parts = []
        for (const s of [1, -1]) {
          const hip = s > 0 ? BODY.hipL : BODY.hipR
          const knee = s > 0 ? BODY.kneeL : BODY.kneeR
          const ankle = s > 0 ? BODY.ankleL : BODY.ankleR
          // Fêmur
          parts.push(capsuleMesh(hip, knee, 0.02, BONE))
          // Tíbia
          parts.push(capsuleMesh(knee, ankle, 0.016, BONE))
          // Fíbula, mais fina e deslocada para o lado de fora da perna
          parts.push(capsuleMesh(
            { x: knee.x + s * 0.02, y: knee.y, z: knee.z },
            { x: ankle.x + s * 0.02, y: ankle.y, z: ankle.z },
            0.008,
            BONE,
          ))
          // Patela
          const patella = sphereMesh(0.018, BONE)
          place(patella, knee.x, knee.y, knee.z + 0.035)
          parts.push(patella)
          // Pé
          const foot = ellipsoidMesh(0.035, 0.018, 0.09, BONE)
          place(foot, s * 0.105, 0.04, 0.07)
          parts.push(foot)
        }
        return group(...parts)
      },
      info: {
        function: 'Os ossos da perna carregam o peso do corpo inteiro e funcionam como alavancas para andar, correr e pular. O fêmur vai do quadril ao joelho; abaixo dele, a tíbia aguenta quase todo o peso e a fíbula, mais fina, dá firmeza pelo lado. A patela, o osso redondinho do joelho, protege a articulação.',
        facts: [
          'O fêmur, o osso da coxa, é o maior e o mais forte osso do corpo humano.',
          'Abaixo do joelho, a tíbia carrega quase todo o peso, enquanto a fíbula carrega bem pouco.',
          'Cada pé tem 26 ossos, que trabalham juntos para equilibrar o corpo.',
        ],
        bioengineering: 'A prótese de joelho cobre as pontas do fêmur e da tíbia com metal e plástico especial, e é um dos implantes mais usados no mundo. Atletas paralímpicos correm com lâminas de fibra de carbono, que funcionam como molas e devolvem energia a cada passada. Engenheiros testam essas peças em laboratório para que fiquem leves, fortes e seguras.',
        healthTip: 'Pular, correr e brincar ao ar livre deixam os ossos das pernas mais fortes. Uma alimentação variada, com frutas e verduras, também ajuda.',
      },
      quiz: [
        {
          question: 'Qual é o maior e mais forte osso do corpo humano?',
          choices: ['A tíbia', 'O úmero', 'A pelve', 'O fêmur'],
          answer: 3,
          explain: 'O fêmur, o osso da coxa, é o maior e o mais forte osso do corpo.',
        },
        {
          question: 'Qual é a função da patela?',
          choices: [
            'Ligar o fêmur direto à pelve',
            'Proteger a articulação do joelho',
            'Carregar quase todo o peso abaixo do joelho',
            'Produzir o sangue das pernas',
          ],
          answer: 1,
          explain: 'A patela fica na frente do joelho, protegendo a articulação e ajudando os músculos da coxa.',
        },
        {
          question: 'Quantos ossos existem em cada pé?',
          choices: ['5', '12', '26', '54'],
          answer: 2,
          explain: 'Cada pé tem 26 ossos, o que dá equilíbrio e flexibilidade para andar em vários tipos de chão.',
        },
      ],
    },
  ],
}
