# Especificação dos módulos de sistema do BodyQuest

Cada sistema do corpo é um módulo ES em `src/systems/<id>.js`. O motor 3D importa o
módulo, chama `build()` em cada parte e cuida do clique, do destaque, do aprendizado
e dos quizzes. Este documento é o contrato que todo módulo segue.

## Sistema de coordenadas

- As unidades são aproximadamente metros. O eixo y aponta para cima. y = 0 é o chão;
  o corpo tem cerca de 1,75 de altura.
- +x é o lado ESQUERDO anatômico do corpo (a direita de quem olha de frente).
  Por isso o coração fica em x positivo pequeno e o fígado em x negativo.
- +z é anterior (sai do peito em direção à câmera). A coluna fica perto de z = -0,06.
- Use as constantes de referência `BODY` de `./helpers.js` sempre que existirem.
  Não invente coordenadas para um ponto que `BODY` já define.

## Contrato do módulo

```js
import {
  BODY, v3, organMaterial, sphereMesh, ellipsoidMesh, tubeMesh,
  capsuleMesh, latheMesh, torusMesh, coneMesh, place, group,
} from './helpers.js'

export default {
  id: 'cardiovascular',          // id estável em inglês, kebab-case (vai para o save)
  name: 'Sistema Cardiovascular',
  tagline: 'Uma frase curta mostrada no painel',
  intro: '2 ou 3 frases explicando para que serve o sistema como um todo.',
  color: '#e63946',              // cor de destaque na interface
  order: 2,                      // ordem no painel
  hiddenByDefault: false,        // true = começa oculto (ex.: músculos cobrem os órgãos)
  bncc: ['EF05CI07'],            // habilidades da BNCC relacionadas (opcional)
  glossary: [                    // 3 a 6 termos difíceis usados nos textos
    { term: 'Artéria', def: 'Vaso que leva o sangue do coração para o corpo.' },
  ],
  parts: [
    {
      id: 'heart',               // kebab-case, estável; NÃO mude ids existentes
      name: 'Coração',
      build() {                  // DEVE retornar um THREE.Object3D já posicionado
        const heart = ellipsoidMesh(0.048, 0.062, 0.045, '#c0392b')
        place(heart, BODY.heart.x, BODY.heart.y, BODY.heart.z, { z: -0.35 })
        return group(heart)
      },
      info: {
        function: '2 ou 3 frases simples sobre o que a parte faz e por que importa.',
        facts: ['curiosidade 1', 'curiosidade 2', 'curiosidade 3'],
        bioengineering: '2 ou 3 frases ligando a parte a ciência e tecnologia reais.',
        healthTip: '1 ou 2 frases com um hábito saudável geral ligado a esta parte.',
      },
      quiz: [
        { question: '...?', choices: ['a', 'b', 'c', 'd'], answer: 0, explain: 'Uma frase.' },
        { question: '...?', choices: ['a', 'b', 'c', 'd'], answer: 2, explain: 'Uma frase.' },
        { question: '...?', choices: ['a', 'b', 'c', 'd'], answer: 1, explain: 'Uma frase.' },
      ],
    },
  ],
}
```

## Modelo 3D realista (open-anatomy-3d)

O modo principal do jogo usa os modelos anatômicos do pacote
[`open-anatomy-3d`](https://github.com/MervinR07/open-anatomy-3d) (BodyParts3D e
outros, licença CC BY 4.0). Cada estrutura do modelo tem um nome (chave do catálogo),
por exemplo `heart`, `lung_l`, `femur_r`. Uma parte do jogo aponta para as estruturas
reais com o campo `models`:

```js
{
  id: 'heart',
  name: 'Coração',
  models: ['heart', 'coronary_arteries'],   // chaves do catálogo do open-anatomy-3d
  build() { ... },                          // opcional: geometria do "modo leve"
  info: { ... },
  quiz: [ ... ],
}
```

- `models`: lista de chaves do catálogo que formam a parte no modo realista.
- `anchored(box)`: opcional, para estruturas que NÃO existem no modelo (ex.: tireoide).
  Recebe `box(chave)`, que devolve a `THREE.Box3` de uma estrutura do modelo, e deve
  devolver um `THREE.Object3D` posicionado em relação a ela.
- `build()`: opcional quando há `models` ou `anchored`. É a geometria simplificada usada
  no **modo leve** (computadores lentos ou quando o modelo não carrega). Partes sem
  `build()` continuam no jogo pelo cartão e pela lista, mas não aparecem no modo leve.
- `pickLast: true`: a parte só é selecionada pelo clique quando nada mais está na frente
  (usado na pele, que envolve o corpo todo).
- Estruturas do modelo que não pertencem a nenhuma parte ficam visíveis como contexto
  (sem clique), exceto as do sistema genital, que ficam ocultas nesta versão.

Chaves disponíveis no catálogo: veja `node_modules/open-anatomy-3d/catalog.json`.

## API dos helpers (`src/systems/helpers.js`)

- `BODY`: pontos de referência (head, brain, neckBase/neckTop, shoulders, elbows,
  wrists, chest, heart, lungL/lungR, diaphragmY, abdomen, stomach, liver, pancreas,
  kidneyL/kidneyR, pelvis, bladder, spineZ, spineTopY, spineBottomY, hips, knees, ankles).
  Os sufixos de lado são anatômicos: `lungR` é o pulmão direito do corpo (x negativo).
- `v3(p)`: recebe {x,y,z} ou Vector3 e devolve um novo Vector3.
- `organMaterial(color, {roughness, metalness, flatShading})`: material padrão de órgão.
- `sphereMesh(r, color, opts)`: opts vão para SphereGeometry
  (widthSegments, heightSegments, phiStart, phiLength, thetaStart, thetaLength).
- `ellipsoidMesh(rx, ry, rz, color, opts)`: esfera unitária escalada pelos raios.
- `tubeMesh(points, radius, color, opts)`: tubo suave (CatmullRom) passando por uma lista
  de pontos {x,y,z}. opts: tubularSegments, radialSegments, tension.
- `capsuleMesh(p1, p2, radius, color, opts)`: cápsula entre dois pontos.
- `latheMesh(profile, color, opts)`: profile = [[raio, y], ...] girado em torno do eixo y
  local. Criado na origem; posicione com `place()`.
- `torusMesh(R, r, color, arc, opts)`: anel ou arco no plano XY local; gire para deitar.
- `coneMesh(r, h, color, opts)`.
- `place(obj, x, y, z, {x, y, z})`: posição e rotação de Euler opcional em radianos.
- `group(...children)`: novo THREE.Group com os filhos.

## Regras de geometria

- Construa tudo com os helpers acima. Sem MeshBasicMaterial, Points, Lines ou texturas.
- Cada mesh tem o próprio material (os helpers já fazem isso). Nunca compartilhe um
  material entre partes; o motor altera os materiais para destacar.
- Estilizado, mas reconhecível: uma ilustração didática limpa, não um exame médico.
- Use cores naturais para cada órgão. A `color` do sistema é só o destaque da interface.
- Órgãos do tronco ficam dentro do corpo: aproximadamente |x| < 0,18, 0,85 < y < 1,45,
  |z| < 0,13. Estruturas dos membros seguem os pontos dos membros. Nada abaixo de y = 0.
- Estruturas em par (rins, membros, pares de vasos) formam UMA parte com os dois lados,
  a menos que a lista de partes diga o contrário (os pulmões são a exceção).
- Mantenha leve: no máximo ~60 meshes por sistema (de preferência menos de 40), poucos segmentos
  (tubos com no máximo 64 segmentos).
- `build()` deve ser síncrono e determinístico e não pode mexer na cena, nas luzes,
  na câmera ou no DOM.

## Regras de conteúdo

O público são **estudantes de 10 a 15 anos** (do 5º ao 9º ano do Ensino Fundamental),
estudando em português do Brasil.

- Escreva em **português do Brasil**, com frases curtas e vocabulário do dia a dia.
  Use "você". Explique todo termo técnico na primeira vez que aparecer
  (ou coloque-o no `glossary` do sistema).
- Use comparações concretas que uma criança entende ("do tamanho do seu punho",
  "como uma esponja", "como um filtro de piscina").
- Números no formato brasileiro: vírgula decimal ("2,5 centímetros"), ponto para milhar
  ("100.000 vezes"), unidades por extenso ou no SI.
- `info.function`: 2 ou 3 frases curtas.
- `info.facts`: exatamente 3 curiosidades curtas. Só dados bem estabelecidos e
  arredondados ("o coração bate cerca de 100.000 vezes por dia"). Nada obscuro ou polêmico.
- `info.bioengineering`: 2 ou 3 frases ligando a parte a ciência e tecnologia reais:
  próteses, marca-passo, hemodiálise, transplante, órgãos impressos em 3D, sensores,
  exames de imagem. Mostre que cientistas e engenheiros brasileiros e do mundo todo
  trabalham com isso, sem exagero e sem prometer curas.
- `info.healthTip`: 1 ou 2 frases com um hábito saudável **geral** (beber água, dormir
  bem, se mexer, usar capacete, lavar as mãos, comer frutas e verduras, não fumar,
  boa postura). Nunca dê conselho médico, diagnóstico, dose de remédio ou dieta.
- `quiz`: exatamente 3 perguntas de múltipla escolha por parte. 4 alternativas, só uma
  claramente correta (`answer` = índice dela), distratores plausíveis, `explain` com
  1 frase. As alternativas são embaralhadas pelo jogo, então não use
  "todas as anteriores" nem "nenhuma das anteriores". Varie o tipo: função, localização,
  curiosidade, ligação com outro sistema.
- `glossary`: 3 a 6 termos por sistema, cada um com definição de 1 frase.
- Tom: acolhedor, curioso e respeitoso, sem infantilizar. Nada de sustos, sangue
  explícito ou doenças graves contadas de forma assustadora.
- Assuntos do corpo são tratados com naturalidade e linguagem científica adequada à idade.
- **Não use travessão (—)**; prefira vírgula, dois-pontos ou ponto.

## Verifique antes de terminar

Na raiz do projeto, rode:

```
node --input-type=module --check < src/systems/<id>.js
npm test
```

e corrija qualquer erro antes de entregar. O teste `tests/content.test.js` confere
automaticamente as regras de conteúdo acima.
