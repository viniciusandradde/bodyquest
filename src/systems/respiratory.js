import {
  BODY, ellipsoidMesh, tubeMesh, latheMesh, torusMesh, place, group,
} from './helpers.js'

// lado: +1 = esquerdo anatômico (+x), -1 = direito anatômico (-x)
const SIDES = [1, -1]

const AIRWAY_COLOR = '#d9c8b8'
const LUNG_COLOR = '#d88a8a'

// A traqueia vai de logo abaixo da laringe até a carina,
// inclinando um pouco para trás no caminho.
const TRACHEA_TOP = { x: 0, y: 1.435, z: 0.02 }
const TRACHEA_BOTTOM = { x: 0, y: 1.345, z: 0.012 }

function lungLandmark(side) {
  return side > 0 ? BODY.lungL : BODY.lungR
}

function lungMeshes(landmark, rx) {
  const body = ellipsoidMesh(rx, 0.125, 0.08, LUNG_COLOR)
  place(body, landmark.x, landmark.y, landmark.z)
  // Um elipsoide menor no ápice afina o topo num pico arredondado.
  const apex = ellipsoidMesh(rx * 0.66, 0.05, 0.055, LUNG_COLOR)
  place(apex, landmark.x, landmark.y + 0.08, landmark.z)
  return [body, apex]
}

export default {
  id: 'respiratory',
  name: 'Sistema Respiratório',
  tagline: 'O oxigênio entra, o gás carbônico sai',
  intro:
    'O sistema respiratório leva o ar de fora do corpo até os pulmões. Lá, o oxigênio passa para o sangue e o gás carbônico, produzido pelas células, sai do corpo quando você expira. Com esse oxigênio, as células conseguem tirar energia dos nutrientes que vêm da digestão.',
  color: '#4ea8de',
  order: 4,
  bncc: ['EF05CI06'],
  glossary: [
    { term: 'Alvéolo', def: 'Saquinho de ar minúsculo no pulmão, onde o oxigênio passa para o sangue.' },
    { term: 'Gás carbônico', def: 'Gás que as células produzem ao usar energia e que sai do corpo quando você expira.' },
    { term: 'Cartilagem', def: 'Material firme e flexível, mais mole que o osso, como o da ponta do nariz e da orelha.' },
    { term: 'Cílios', def: 'Pelinhos microscópicos que se mexem e varrem a sujeira das vias respiratórias.' },
    { term: 'Lobo', def: 'Cada uma das grandes partes em que um pulmão é dividido.' },
    { term: 'Pleura', def: 'Película dupla e escorregadia que envolve cada pulmão.' },
  ],
  parts: [
    {
      id: 'pharynx',
      name: 'Faringe',
      models: ['pharynx'],
      info: {
        function:
          'A faringe é a garganta, um tubo de músculo que fica atrás do nariz e da boca. Ela é um caminho compartilhado: por ela passam tanto o ar, que segue para a laringe, quanto a comida, que segue para o esôfago. Quando você engole, a epiglote, uma tampinha de cartilagem, fecha a entrada da laringe para a comida não ir para o lugar errado.',
        facts: [
          'Perto da faringe ficam as amígdalas, grupos de células de defesa que ajudam a vigiar o que entra pela boca e pelo nariz.',
          'Engolir é tão bem coordenado que, por um instante, a respiração para enquanto a comida passa.',
          'Quando a garganta fica irritada num resfriado, muitas vezes é a faringe que está inflamada: isso se chama faringite.',
        ],
        bioengineering:
          'Médicos e fonoaudiólogos usam a videoendoscopia, uma câmera minúscula na ponta de um tubo fino, para ver a faringe por dentro enquanto a pessoa engole. Com essas imagens, eles ajudam pacientes que têm dificuldade para engolir. Alguns aparelhos usados durante o sono sopram ar de leve para manter a faringe aberta e ajudar pessoas que roncam muito a respirar melhor.',
        healthTip:
          'Mastigue bem, coma com calma e evite falar ou rir com a boca cheia. Assim a epiglote tem tempo de fechar a passagem do ar na hora certa.',
      },
      quiz: [
        {
          question: 'O que passa pela faringe?',
          choices: ['Só o ar', 'Só a comida', 'O ar e a comida', 'O sangue'],
          answer: 2,
          explain: 'A faringe é um caminho compartilhado: o ar segue para a laringe e a comida segue para o esôfago.',
        },
        {
          question: 'Que estruturas de defesa ficam perto da faringe?',
          choices: ['Os alvéolos', 'As amígdalas', 'Os brônquios', 'As costelas'],
          answer: 1,
          explain: 'As amígdalas têm células de defesa que vigiam o que entra pela boca e pelo nariz.',
        },
        {
          question: 'Por que é melhor não falar com a boca cheia?',
          choices: [
            'Porque a comida esfria mais rápido',
            'Porque os dentes param de mastigar',
            'Porque o estômago fica cheio de ar',
            'Porque a epiglote precisa fechar a passagem do ar na hora de engolir',
          ],
          answer: 3,
          explain: 'Falar abre a passagem do ar, e a comida pode escorregar para a laringe se a epiglote não fechar a tempo.',
        },
      ],
    },
    {
      id: 'larynx',
      name: 'Laringe',
      models: ['larynx'],
      build() {
        // Perfil de torno: uma caixinha curta de cartilagem, mais larga logo abaixo
        // do meio e fechada nas duas pontas. Meia altura 0,0175 (altura total 0,035), raio máx. 0,018.
        const larynx = latheMesh(
          [
            [0.002, -0.0175],
            [0.013, -0.0155],
            [0.018, -0.004],
            [0.016, 0.007],
            [0.010, 0.016],
            [0.002, 0.0175],
          ],
          '#c9b59a',
        )
        place(larynx, 0, 1.455, 0.022)
        return group(larynx)
      },
      info: {
        function:
          'A laringe fica no pescoço, logo acima da traqueia, e é por ela que o ar passa. Dentro dela estão as pregas vocais (também chamadas de cordas vocais), que vibram com o ar e produzem a sua voz. Quando você engole, uma tampinha chamada epiglote fecha a entrada da laringe para a comida seguir pelo esôfago.',
        facts: [
          'O "pomo de adão", aquele carocinho na frente do pescoço, é a parte da frente de uma cartilagem da laringe.',
          'Na puberdade, a laringe cresce e as pregas vocais ficam mais longas e grossas, por isso a voz fica mais grave.',
          'A voz fica mais aguda quando pequenos músculos esticam as pregas vocais e elas vibram mais rápido.',
        ],
        bioengineering:
          'Pessoas que precisaram retirar a laringe podem voltar a falar com próteses de voz, pequenas válvulas colocadas entre a traqueia e o esôfago. Outra opção é a laringe eletrônica, um aparelho que vibra encostado no pescoço. Fonoaudiólogos, médicos e engenheiros trabalham juntos para melhorar essas tecnologias.',
        healthTip:
          'Para cuidar da voz, beba água ao longo do dia e evite gritar por muito tempo. Se a voz cansar, dê um descanso para ela.',
      },
      quiz: [
        {
          question: 'Que estruturas da laringe vibram e produzem a sua voz?',
          choices: ['Os alvéolos', 'As amígdalas', 'As pregas vocais', 'A epiglote'],
          answer: 2,
          explain: 'O ar que passa pelas pregas vocais faz elas vibrarem, e essa vibração é o som da sua voz.',
        },
        {
          question: 'O que impede a comida de entrar na traqueia quando você engole?',
          choices: [
            'O diafragma fecha o peito',
            'A epiglote fecha a entrada da laringe',
            'As pregas vocais trituram a comida',
            'Os brônquios se apertam',
          ],
          answer: 1,
          explain: 'A epiglote abaixa como uma tampa sobre a laringe e manda a comida para o esôfago.',
        },
        {
          question: 'Por que a voz de muitos adolescentes fica mais grave na puberdade?',
          choices: [
            'A laringe cresce e as pregas vocais ficam mais longas',
            'Os pulmões diminuem de tamanho',
            'A traqueia perde os anéis de cartilagem',
            'O diafragma para de se mexer',
          ],
          answer: 0,
          explain: 'Pregas vocais mais longas e grossas vibram mais devagar, e isso deixa o som mais grave.',
        },
      ],
    },
    {
      id: 'trachea',
      name: 'Traqueia',
      models: ['trachea'],
      build() {
        const tube = tubeMesh(
          [
            TRACHEA_TOP,
            { x: 0, y: 1.405, z: 0.0175 },
            { x: 0, y: 1.375, z: 0.0145 },
            TRACHEA_BOTTOM,
          ],
          0.011,
          AIRWAY_COLOR,
        )
        // O tubo inclina um pouco para trás; os anéis acompanham essa inclinação.
        const dy = TRACHEA_TOP.y - TRACHEA_BOTTOM.y
        const dz = TRACHEA_TOP.z - TRACHEA_BOTTOM.z
        const tilt = Math.atan2(dz, dy)
        const rings = []
        const ringCount = 6
        for (let i = 0; i < ringCount; i += 1) {
          const t = (i + 0.5) / ringCount
          const ring = torusMesh(0.013, 0.003, AIRWAY_COLOR)
          place(
            ring,
            0,
            TRACHEA_TOP.y - dy * t,
            TRACHEA_TOP.z - dz * t,
            { x: Math.PI / 2 + tilt },
          )
          rings.push(ring)
        }
        return group(tube, ...rings)
      },
      info: {
        function:
          'A traqueia é o tubo que leva o ar da laringe até os pulmões. Anéis de cartilagem mantêm esse tubo sempre aberto, mesmo quando você vira o pescoço. Por dentro, ela tem muco, uma camada pegajosa que prende poeira e micróbios antes que cheguem aos pulmões.',
        facts: [
          'Num adulto, a traqueia mede cerca de 10 a 12 centímetros de comprimento e uns 2 centímetros de largura.',
          'Ela tem de 16 a 20 anéis de cartilagem em forma de letra C. A parte aberta do C fica virada para o esôfago, que passa logo atrás.',
          'Os cílios da traqueia batem como pequenos remos e empurram o muco com sujeira para cima, até a garganta.',
        ],
        bioengineering:
          'Quando a traqueia fica estreita, os médicos podem colocar um stent, um tubinho que segura a passagem aberta. Para alguns bebês com a traqueia muito mole, cientistas criaram suportes feitos em impressora 3D que ajudam o ar a passar e depois são absorvidos pelo corpo conforme a criança cresce.',
        healthTip:
          'Não fume e fique longe da fumaça de cigarro: ela atrapalha os cílios que limpam as suas vias respiratórias.',
      },
      quiz: [
        {
          question: 'O que impede a traqueia de se fechar quando você respira?',
          choices: [
            'Ossos grudados ao longo dela',
            'Anéis de cartilagem em forma de C',
            'Um músculo que fica sempre contraído',
            'A pressão do estômago',
          ],
          answer: 1,
          explain: 'Os anéis de cartilagem deixam a traqueia firme, então a passagem do ar fica sempre aberta.',
        },
        {
          question: 'Qual é a função dos cílios que revestem a traqueia por dentro?',
          choices: [
            'Levar oxigênio direto para o sangue',
            'Vibrar para produzir a voz',
            'Empurrar o muco com sujeira para cima, para fora das vias respiratórias',
            'Bombear o ar para dentro dos pulmões',
          ],
          answer: 2,
          explain: 'Os cílios se mexem em ondas e levam o muco, com poeira e micróbios presos, até a garganta.',
        },
        {
          question: 'Qual órgão passa logo atrás da traqueia, junto da parte aberta dos anéis?',
          choices: ['O fígado', 'O coração', 'O estômago', 'O esôfago'],
          answer: 3,
          explain: 'O esôfago fica atrás da traqueia, e a abertura dos anéis deixa espaço para a comida passar por ele.',
        },
      ],
    },
    {
      id: 'bronchi',
      name: 'Brônquios',
      models: ['bronchi'],
      build() {
        const branches = SIDES.flatMap((side) => {
          const main = tubeMesh(
            [
              TRACHEA_BOTTOM,
              { x: side * 0.022, y: 1.328, z: 0.007 },
              { x: side * 0.05, y: 1.30, z: 0 },
            ],
            0.008,
            AIRWAY_COLOR,
          )
          const upper = tubeMesh(
            [
              { x: side * 0.05, y: 1.30, z: 0 },
              { x: side * 0.065, y: 1.325, z: 0 },
              { x: side * 0.078, y: 1.35, z: 0 },
            ],
            0.005,
            AIRWAY_COLOR,
          )
          const lower = tubeMesh(
            [
              { x: side * 0.05, y: 1.30, z: 0 },
              { x: side * 0.07, y: 1.27, z: 0.005 },
              { x: side * 0.088, y: 1.235, z: 0.008 },
            ],
            0.005,
            AIRWAY_COLOR,
          )
          return [main, upper, lower]
        })
        return group(...branches)
      },
      info: {
        function:
          'Os brônquios são os tubos que levam o ar da traqueia para dentro de cada pulmão. Eles se dividem muitas vezes em tubos cada vez mais finos, como os galhos de uma árvore. Assim o ar chega a todos os cantos do pulmão, até os alvéolos.',
        facts: [
          'A traqueia se divide em dois brônquios principais: um vai para o pulmão direito e o outro para o esquerdo.',
          'O brônquio direito é mais largo e mais reto que o esquerdo. Por isso, objetos aspirados sem querer costumam ir parar no pulmão direito.',
          'Os tubos mais finos, chamados bronquíolos, têm menos de 1 milímetro de largura. Todo esse conjunto é chamado de "árvore brônquica".',
        ],
        bioengineering:
          'Os médicos usam o broncoscópio, um tubo fino e flexível com uma câmera na ponta, para olhar os brônquios por dentro. Engenheiros também estudam o formato da árvore brônquica para criar bombinhas de asma que levam o remédio até o lugar certo.',
        healthTip:
          'Respire pelo nariz sempre que puder: ele filtra, aquece e umedece o ar antes de ele chegar aos brônquios.',
      },
      quiz: [
        {
          question: 'Por que objetos aspirados sem querer costumam ir para o pulmão direito?',
          choices: [
            'O pulmão direito puxa o ar com mais força',
            'O pulmão esquerdo não tem brônquio',
            'O brônquio direito é mais largo e mais reto',
            'A traqueia é torta para a direita',
          ],
          answer: 2,
          explain: 'Como o brônquio direito é mais largo e desce mais reto, o objeto tende a seguir por ele.',
        },
        {
          question: 'Os brônquios se dividem em tubos cada vez mais finos, parecidos com o quê?',
          choices: [
            'Os galhos de uma árvore',
            'Os degraus de uma escada',
            'As camadas de uma cebola',
            'Os elos de uma corrente',
          ],
          answer: 0,
          explain: 'Por se ramificarem como galhos, os brônquios formam o que chamamos de árvore brônquica.',
        },
        {
          question: 'Como se chamam os tubos mais finos que saem dos brônquios?',
          choices: ['Alvéolos', 'Bronquíolos', 'Capilares', 'Vilosidades'],
          answer: 1,
          explain: 'Os bronquíolos são os ramos mais finos e terminam nos alvéolos, onde acontece a troca de gases.',
        },
      ],
    },
    {
      id: 'lung-right',
      name: 'Pulmão direito',
      models: ['lung_r'],
      build() {
        return group(...lungMeshes(BODY.lungR, 0.068))
      },
      info: {
        function:
          'O pulmão direito recebe o ar e faz a troca de gases: o oxigênio passa para o sangue e o gás carbônico sai do sangue para ser expirado. Essa troca acontece nos alvéolos, saquinhos de ar cercados de vasos sanguíneos bem finos. O sangue então leva o oxigênio para todas as células do corpo.',
        facts: [
          'O pulmão direito tem três lobos, um a mais que o esquerdo.',
          'Ele é um pouco mais curto que o esquerdo porque o fígado, logo abaixo, empurra o diafragma para cima desse lado.',
          'Juntos, os pulmões têm centenas de milhões de alvéolos. Abertos e esticados, eles cobririam cerca de 70 metros quadrados, quase metade de uma quadra de vôlei.',
        ],
        bioengineering:
          'Quando os pulmões de uma pessoa não conseguem trabalhar, uma máquina chamada ECMO pode fazer esse papel por um tempo, colocando oxigênio no sangue fora do corpo. Cientistas também criaram o "pulmão em um chip", um aparelhinho com células vivas que imita a respiração e ajuda a testar remédios.',
        healthTip:
          'Atividades físicas como correr, pedalar, nadar ou brincar ao ar livre ajudam a manter seus pulmões fortes. E não fumar é um dos melhores presentes que você pode dar a eles.',
      },
      quiz: [
        {
          question: 'Quantos lobos tem o pulmão direito?',
          choices: ['Um', 'Dois', 'Três', 'Quatro'],
          answer: 2,
          explain: 'O pulmão direito tem três lobos, enquanto o esquerdo tem dois.',
        },
        {
          question: 'Em que parte do pulmão o oxigênio passa para o sangue?',
          choices: ['Na traqueia', 'Na laringe', 'No diafragma', 'Nos alvéolos'],
          answer: 3,
          explain: 'O oxigênio atravessa a parede fininha dos alvéolos e entra nos vasos sanguíneos em volta deles.',
        },
        {
          question: 'Depois de entrar no sangue, para onde o oxigênio é levado?',
          choices: [
            'Para todas as células do corpo, que o usam para tirar energia dos nutrientes',
            'Só para o estômago, para ajudar a digerir',
            'De volta para a traqueia',
            'Para o intestino grosso, onde fica guardado',
          ],
          answer: 0,
          explain: 'As células usam o oxigênio para liberar a energia dos nutrientes que vieram da digestão.',
        },
      ],
    },
    {
      id: 'lung-left',
      name: 'Pulmão esquerdo',
      models: ['lung_l'],
      build() {
        // Um pouco mais estreito que o pulmão direito: a incisura cardíaca
        // deixa espaço para o coração deste lado.
        return group(...lungMeshes(BODY.lungL, 0.060))
      },
      info: {
        function:
          'O pulmão esquerdo faz o mesmo trabalho que o direito: leva oxigênio para o sangue e tira o gás carbônico pelos alvéolos. Ele é um pouco menor porque divide o lado esquerdo do peito com o coração. Os dois pulmões enchem e esvaziam juntos a cada respiração.',
        facts: [
          'O pulmão esquerdo tem dois lobos, um a menos que o direito.',
          'Na borda da frente, ele tem um recorte chamado incisura cardíaca, onde o coração se encaixa.',
          'Cada pulmão fica dentro da pleura, uma bolsa dupla com um pouquinho de líquido que deixa o pulmão deslizar sem atrito quando você respira.',
        ],
        bioengineering:
          'Bebês que nascem muito antes do tempo podem ter pouco surfactante, uma substância que impede os alvéolos de murchar. Hoje eles recebem surfactante produzido pela indústria farmacêutica, um avanço que salvou muitas vidas. Também existem máquinas que mantêm pulmões doados funcionando fora do corpo antes de um transplante.',
        healthTip:
          'Lavar as mãos com frequência e cobrir a boca com o braço ao tossir ajuda a evitar gripes e resfriados, que afetam o sistema respiratório.',
      },
      quiz: [
        {
          question: 'Por que o pulmão esquerdo é um pouco menor que o direito?',
          choices: [
            'Ele recebe menos ar da traqueia',
            'O coração ocupa espaço no lado esquerdo do peito',
            'Ele não tem alvéolos',
            'O estômago fica dentro dele',
          ],
          answer: 1,
          explain: 'O coração fica mais para o lado esquerdo, então o pulmão desse lado é menor e tem um recorte para ele.',
        },
        {
          question: 'Quantos lobos tem o pulmão esquerdo?',
          choices: ['Dois', 'Um', 'Três', 'Quatro'],
          answer: 0,
          explain: 'O pulmão esquerdo tem dois lobos, deixando espaço para o coração, e o direito tem três.',
        },
        {
          question: 'Que gás produzido pelas células os pulmões jogam para fora quando você expira?',
          choices: ['Oxigênio', 'Hélio', 'Gás carbônico', 'Hidrogênio'],
          answer: 2,
          explain: 'O gás carbônico sai das células, vai pelo sangue até os alvéolos e é eliminado na expiração.',
        },
      ],
    },
    {
      id: 'diaphragm',
      name: 'Diafragma',
      models: ['diaphragm'],
      build() {
        const dome = ellipsoidMesh(0.15, 0.055, 0.105, '#b06a5a', {
          thetaLength: Math.PI / 2,
        })
        place(dome, 0, BODY.diaphragmY, 0)
        return group(dome)
      },
      info: {
        function:
          'O diafragma é um músculo em forma de cúpula que fica embaixo dos pulmões e é o principal motor da respiração. Quando ele se contrai, desce e fica mais reto, o peito ganha espaço e o ar entra. Quando relaxa, ele volta a subir e o ar sai.',
        facts: [
          'O diafragma separa o tórax, onde ficam os pulmões e o coração, do abdômen, onde ficam o estômago e os intestinos.',
          'O soluço acontece quando o diafragma se contrai de repente, sem você querer.',
          'Você respira sem precisar pensar, mas também consegue controlar o diafragma, como quando prende a respiração para mergulhar.',
        ],
        bioengineering:
          'Algumas pessoas com lesão grave na medula espinhal usam um marca-passo de diafragma: eletrodos que dão pequenos estímulos elétricos para o músculo se contrair e ajudar na respiração. Engenheiros também usam sensores para criar aparelhos de respiração que acompanham o ritmo do próprio paciente.',
        healthTip:
          'Experimente respirar devagar, enchendo a barriga de ar: isso usa bem o diafragma e ajuda a acalmar. Uma boa postura também deixa mais espaço para os pulmões.',
      },
      quiz: [
        {
          question: 'O que acontece quando o diafragma se contrai?',
          choices: [
            'Ele sobe e empurra o ar para fora',
            'Ele desce, o peito ganha espaço e o ar entra nos pulmões',
            'Os pulmões se fecham para guardar o ar',
            'O coração para por um instante',
          ],
          answer: 1,
          explain: 'Ao se contrair, o diafragma desce e aumenta o espaço no peito, então o ar é puxado para os pulmões.',
        },
        {
          question: 'O que causa o soluço?',
          choices: [
            'Uma contração repentina e involuntária do diafragma',
            'Um engasgo da traqueia',
            'Uma tosse que vem do estômago',
            'Um bocejo que não terminou',
          ],
          answer: 0,
          explain: 'O soluço é um "pulo" do diafragma que acontece sem você querer.',
        },
        {
          question: 'Quais partes do corpo o diafragma separa?',
          choices: [
            'A cabeça e o pescoço',
            'O braço e o antebraço',
            'O tórax e o abdômen',
            'A boca e o nariz',
          ],
          answer: 2,
          explain: 'O diafragma é a divisória entre o tórax, com pulmões e coração, e o abdômen, com os órgãos da digestão.',
        },
      ],
    },
  ],
}
