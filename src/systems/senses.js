export default {
  id: 'senses',
  name: 'Órgãos dos Sentidos',
  tagline: 'As janelas do corpo para o mundo lá fora',
  intro:
    'Os órgãos dos sentidos têm receptores, células especiais que captam luz, sabores, toques, sons e cheiros. Essas informações viajam pelos nervos até o cérebro, que as interpreta e diz o que você está vendo, provando ou sentindo. Aqui você explora os olhos, a língua e a pele, mas lembre que a audição, nas orelhas, e o olfato, no nariz, também são sentidos muito importantes.',
  color: '#ffd166',
  order: 7,
  bncc: ['EF06CI08'],
  glossary: [
    { term: 'Receptor', def: 'Célula ou estrutura que capta um estímulo, como luz, calor ou pressão, e avisa os nervos.' },
    { term: 'Retina', def: 'Camada fina no fundo do olho com células que captam a luz e mandam sinais ao cérebro.' },
    { term: 'Córnea', def: 'Parte transparente e curva na frente do olho que deixa a luz entrar e ajuda a focar.' },
    { term: 'Pupila', def: 'Abertura preta no centro do olho que aumenta ou diminui para controlar a entrada de luz.' },
    { term: 'Papila gustativa', def: 'Saliência da língua onde ficam os botões gustativos, que sentem os sabores.' },
  ],
  parts: [
    {
      id: 'eyes',
      name: 'Olhos',
      models: ['eye_l', 'eye_r'],
      info: {
        function:
          'Os olhos captam a luz que vem dos objetos. A córnea e o cristalino, uma lente natural dentro do olho, focam essa luz sobre a retina, que transforma a luz em sinais elétricos. O nervo óptico leva esses sinais ao cérebro, que monta a imagem que você enxerga.',
        facts: [
          'O olho de um adulto tem cerca de 2,5 centímetros de diâmetro, um pouco menor que uma bola de pingue-pongue.',
          'A imagem se forma de cabeça para baixo na retina, e o cérebro a coloca na posição certa.',
          'A pupila fica maior no escuro e menor na claridade para controlar quanta luz entra.',
        ],
        bioengineering:
          'Óculos e lentes de contato são lentes que corrigem o foco: na miopia a pessoa vê mal de longe, e na hipermetropia vê mal de perto. Existem cirurgias a laser que remodelam a córnea, e cientistas testam implantes de retina que ajudam algumas pessoas com perda de visão a perceber luz e formas.',
        healthTip:
          'Faça pausas ao usar telas, olhando para longe de vez em quando, e use óculos escuros com proteção contra os raios do sol.',
      },
      quiz: [
        {
          question: 'Qual parte do olho capta a luz e manda sinais para o cérebro?',
          choices: ['A retina', 'A pálpebra', 'O cílio', 'A sobrancelha'],
          answer: 0,
          explain: 'A retina tem células que transformam a luz em sinais elétricos enviados ao cérebro.',
        },
        {
          question: 'Para que servem os óculos de uma pessoa com miopia?',
          choices: [
            'Para mudar a cor dos olhos',
            'Para proteger os olhos da poeira apenas',
            'Para corrigir o foco e enxergar melhor de longe',
            'Para deixar a pupila sempre aberta',
          ],
          answer: 2,
          explain: 'As lentes dos óculos desviam a luz para que a imagem fique focada na retina.',
        },
        {
          question: 'Quem realmente "monta" a imagem que você enxerga?',
          choices: ['O cristalino', 'O cérebro', 'A córnea', 'As lágrimas'],
          answer: 1,
          explain: 'O olho capta a luz, mas é o cérebro que interpreta os sinais e forma a imagem.',
        },
      ],
    },
    {
      id: 'tongue',
      name: 'Língua',
      models: ['tongue'],
      info: {
        function:
          'A língua é um músculo coberto de papilas, onde ficam os botões gustativos que sentem os sabores doce, salgado, azedo, amargo e umami. Ela também ajuda a mastigar, a engolir e a falar. O nariz trabalha junto: boa parte do que chamamos de sabor vem do cheiro da comida.',
        facts: [
          'Todas as regiões da língua conseguem sentir todos os sabores, não existe um "mapa" de sabores.',
          'O umami é o sabor de comidas como tomate maduro, queijo e caldos, e foi descrito no Japão há mais de 100 anos.',
          'A língua tem milhares de botões gustativos, e eles se renovam a cada uma ou duas semanas.',
        ],
        bioengineering:
          'Pesquisadores da Embrapa, no Brasil, criaram uma "língua eletrônica": um conjunto de sensores que identifica sabores e ajuda a avaliar a qualidade de alimentos e bebidas, como o café. Sensores parecidos também são estudados para analisar a água.',
        healthTip:
          'Escove os dentes e a língua depois das refeições: isso mantém a boca limpa e ajuda você a sentir melhor os sabores.',
      },
      quiz: [
        {
          question: 'Qual destes é um dos sabores básicos que a língua sente?',
          choices: ['Gelado', 'Crocante', 'Umami', 'Picante'],
          answer: 2,
          explain: 'Doce, salgado, azedo, amargo e umami são os sabores básicos; picante é uma sensação de ardência.',
        },
        {
          question: 'Por que a comida parece sem graça quando o nariz está entupido?',
          choices: [
            'Porque o olfato ajuda a sentir o sabor',
            'Porque a língua para de funcionar',
            'Porque a saliva acaba',
            'Porque os dentes ficam moles',
          ],
          answer: 0,
          explain: 'Boa parte do sabor vem do cheiro da comida, que o nariz capta.',
        },
        {
          question: 'Além de sentir sabores, a língua ajuda em qual atividade?',
          choices: [
            'Respirar pelos pulmões',
            'Bombear o sangue',
            'Enxergar no escuro',
            'Falar e engolir',
          ],
          answer: 3,
          explain: 'A língua move a comida para mastigar e engolir e ajuda a formar os sons das palavras.',
        },
      ],
    },
    {
      id: 'skin',
      name: 'Pele',
      models: ['skin'],
      pickLast: true,
      info: {
        function:
          'A pele é o maior órgão do corpo e cobre você inteiro como uma capa protetora. Ela tem receptores que sentem toque, pressão, calor, frio e dor, avisando o cérebro sobre o que acontece ao seu redor. Ela também segura germes do lado de fora e produz suor, que ajuda a refrescar o corpo.',
        facts: [
          'A pele de um adulto cobre cerca de 2 metros quadrados, mais ou menos o tamanho de uma porta.',
          'As pontas dos dedos têm muitos receptores de toque, por isso são tão sensíveis.',
          'A camada de fora da pele se renova mais ou menos a cada mês.',
        ],
        bioengineering:
          'No Brasil, médicos do Ceará criaram um curativo com pele de tilápia, um peixe, para ajudar na recuperação de queimaduras. Cientistas também cultivam pele em laboratório e desenvolvem "peles eletrônicas", sensores finos que dão a robôs e próteses a capacidade de sentir toque.',
        healthTip:
          'Use protetor solar, chapéu e camiseta quando ficar no sol, e beba água para repor o que você perde no suor.',
      },
      quiz: [
        {
          question: 'Qual é o maior órgão do corpo humano?',
          choices: ['O fígado', 'A pele', 'O intestino', 'O cérebro'],
          answer: 1,
          explain: 'A pele cobre o corpo inteiro e é o maior órgão que temos.',
        },
        {
          question: 'Como o suor ajuda o corpo?',
          choices: [
            'Deixa os músculos mais fortes',
            'Faz o cabelo crescer',
            'Esfria a pele quando evapora',
            'Ajuda a digerir a comida',
          ],
          answer: 2,
          explain: 'Quando o suor evapora, ele leva calor embora e refresca o corpo.',
        },
        {
          question: 'A pele manda informações de toque e temperatura para qual sistema?',
          choices: [
            'Sistema digestório',
            'Sistema urinário',
            'Sistema respiratório',
            'Sistema nervoso',
          ],
          answer: 3,
          explain: 'Os receptores da pele enviam sinais pelos nervos até o cérebro, parte do sistema nervoso.',
        },
      ],
    },
  ],
}
