# Análise do projeto: engenharia reversa, o que estava completo e o que faltava

Este documento registra a análise do BodyQuest original (versão em inglês, commit
`4e08fe1`) e o que foi feito para transformá-lo em um jogo educativo em português
do Brasil para estudantes de 10 a 15 anos.

## 1. Como o projeto funciona (engenharia reversa)

O BodyQuest é um site estático, sem servidor: tudo roda no navegador.

```
index.html ─► src/main.js
                 ├─ engine.js   cena Three.js, corpo de "vidro", câmera, clique (raycast)
                 ├─ game.js     XP, níveis, quizzes, conquistas, salvamento (localStorage)
                 ├─ ui.js       barra superior, painel, cartões, quiz, janelas
                 └─ systems/    um módulo por sistema do corpo (geometria + conteúdo)
```

**Fluxo de dados**

1. `main.js` cria o motor 3D, registra os sistemas, cria o estado do jogo e a interface.
2. O motor chama `build()` de cada parte. Cada parte devolve um objeto 3D montado só
   com formas geométricas simples (esferas, tubos, cápsulas). Não há arquivos de
   modelo 3D: o corpo inteiro é gerado por código.
3. Cada malha recebe `userData.partKey = "<sistema>/<parte>"`. Ao clicar, um raio
   (raycaster) encontra a primeira malha visível com `partKey` e avisa a interface.
4. A interface abre o cartão, marca a parte como aprendida e mostra o XP ganho.
5. Com todas as partes de um sistema aprendidas, o quiz é liberado. Ele mistura
   perguntas "encontre e toque na parte" (no próprio 3D) com múltipla escolha.
6. O progresso fica salvo em `localStorage`, no navegador de cada pessoa.

**Contrato de conteúdo.** Cada sistema segue o formato descrito em
[`src/systems/SPEC.md`](../src/systems/SPEC.md). Isso torna fácil adicionar sistemas
novos sem mexer no motor.

## 2. O que estava completo

| Área | Situação original |
| --- | --- |
| Cena 3D | Funcional e bonita: corpo translúcido, iluminação, rotação automática, câmera que voa até o órgão. |
| Clique e destaque | Funcional: passar o mouse destaca, clicar seleciona, os outros órgãos ficam transparentes. |
| Conteúdo | 6 sistemas, 34 partes, cada uma com função, 3 fatos, texto de bioengenharia e 2 perguntas. |
| Progressão | XP, 7 níveis, domínio de sistema com 80% no quiz. |
| Arquitetura | Bem separada (motor, jogo, interface, conteúdo). Contrato de módulo documentado. |
| Deploy | Dockerfile + nginx + Fly.io. |

## 3. O que estava incompleto ou com problema

### 3.1 Bugs encontrados

1. **Nível máximo inalcançável sem "trapaça".** O XP máximo jogando normalmente era
   34 × 10 (aprender) + 58 perguntas × 15 + 6 × 50 (bônus) = **1.510 XP**, mas o
   último nível exigia **1.600 XP**. Só dava para chegar lá repetindo quizzes reprovados.
2. **XP infinito repetindo quiz reprovado.** Enquanto o sistema não era dominado,
   cada tentativa somava XP de novo pelos acertos.
3. **Resposta certa sempre na mesma posição.** As alternativas não eram embaralhadas,
   e em vários sistemas a resposta certa era quase sempre a segunda opção. Uma criança
   percebe esse padrão rapidamente.
4. **Erro de anatomia:** as glândulas suprarrenais (adrenais) estavam dentro do
   Sistema Urinário. Elas ficam sobre os rins, mas fazem parte do Sistema Endócrino.
5. **Salvamento frágil:** se o `localStorage` estivesse bloqueado (modo anônimo,
   computadores de escola), o jogo podia quebrar ao salvar.
6. **Celular:** sem layout responsivo, os painéis se sobrepunham em telas pequenas e
   a dica de "passar o mouse" não faz sentido no toque.

### 3.2 Lacunas para o público de 10 a 15 anos

- Todo o texto estava em inglês e escrito para um adulto (um ex-engenheiro de
  software querendo migrar para bioengenharia).
- Sem relação com o currículo brasileiro (BNCC).
- O quiz avançava sozinho após 1,7 segundo: pouco tempo para ler a explicação.
- Sem revisão dos erros ao final do quiz.
- Sem glossário para palavras difíceis.
- Sem leitura em voz alta (importante para leitores iniciantes e para acessibilidade).
- Sem forma de achar uma parte pelo teclado ou por uma lista (só clicando no 3D).
- Sem conquistas ou metas intermediárias, que motivam essa faixa etária.
- Faltavam sistemas estudados no Ensino Fundamental: muscular e endócrino.

### 3.3 Lacunas de engenharia

- Nenhum teste automatizado.
- Nenhuma integração contínua (CI).
- Caminho absoluto no build, o que quebra a publicação no GitHub Pages em subpasta.
- Documentação só em inglês e voltada ao autor original.

## 4. Comparação com o open-anatomy-3d

Depois da primeira versão, avaliamos o projeto
[open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d) para decidir entre
os dois ou juntar.

| Critério | BodyQuest (original) | open-anatomy-3d |
| --- | --- | --- |
| Corpo 3D | Formas simples geradas por código | Modelos anatômicos reais (BodyParts3D e HuBMAP), masculino e feminino |
| Tamanho | Nenhum arquivo de modelo | ~8 MB por corpo (GLB com compressão meshopt) |
| Conteúdo educativo | Textos, curiosidades, perguntas | Só nomes em inglês e cores |
| Jogo | XP, níveis, quiz, conquistas | Nenhum |
| Licença | MIT | Código MIT, modelos CC BY 4.0 (exige atribuição) |

**Decisão: juntar.** O open-anatomy-3d virou a camada 3D e o BodyQuest continua
sendo o jogo e o conteúdo. Cada parte do jogo aponta para as estruturas do modelo
pelo campo `models` (chaves do catálogo). O corpo estilizado antigo ficou como
**modo leve**, para computadores simples ou internet lenta.

### Desafios técnicos resolvidos

- **O modelo não tem materiais**: as cores vêm do `catalog.json`; a pele recebe
  um material translúcido com borda (efeito Fresnel) e uma pré-passada de
  profundidade, para mostrar só a camada externa.
- **Clique em um modelo de ~1 milhão de triângulos**: `three-mesh-bvh` acelera o
  raycast. Uma prioridade por tipo (órgão > músculo > vaso/nervo > osso > pele)
  evita que uma costela "roube" o clique do coração.
- **Estruturas que o modelo não tem** (tireoide, uretra, linfonodos): desenhadas
  com formas simples e posicionadas a partir das caixas de outras estruturas
  (laringe, bexiga, úmero, fêmur...), com a função `anchored(box)`.
- **Adequação à idade**: o sistema genital fica oculto (`HIDDEN_STRUCTURES`), a
  pele masculina é alisada na região genital (estilo manequim, `smoothPelvis`) e
  a uretra que acompanha a bexiga no modelo é recortada (`trimMesh`). Os
  arquivos originais não mudam: tudo acontece ao carregar.
- **Nomes repetidos**: o GLB tem um nó de sistema e uma malha chamados `skin`; o
  carregador renomeia a malha para `skin_1`, então a busca no catálogo ignora o
  sufixo numérico.
- **Normais quantizadas**: ao alterar a pele, as normais (Int8) zeravam ao serem
  recalculadas; agora são recalculadas em Float32.
- **Atribuição CC BY 4.0**: link "Créditos" sempre visível e texto completo na
  ajuda e em [NOTICE.md](../NOTICE.md).

## 5. O que foi feito

### Conteúdo
- **Tradução e reescrita completa em português do Brasil**, adaptada para 10 a 15 anos:
  frases curtas, comparações do dia a dia, números no formato brasileiro.
- **10 sistemas e 54 partes** (antes 6 e 34). Novos: **muscular**, **endócrino**
  (as suprarrenais saíram do urinário), **órgãos dos sentidos** e
  **imunológico/linfático**. Novas partes como vesícula biliar, faringe, boca,
  glúteos e cintura escapular.
- **3 perguntas por parte** (162 no total, antes 68).
- Seção **"Cuide-se"** em cada parte, com um hábito saudável geral (sem conselho médico).
- Seção **"Ciência e tecnologia"** com exemplos reais, incluindo trabalhos no Brasil.
- **Introdução de cada sistema** e **glossário** com 57 termos e busca.
- **Habilidades da BNCC** indicadas em cada sistema (8 habilidades).

### Jogo
- XP calculado a partir do progresso: sem farm, e o último nível
  ("Cientista do Futuro") é alcançado exatamente ao dominar todos os sistemas.
- Alternativas embaralhadas e perguntas escolhidas de partes diferentes.
- Botão **"Próxima"** no quiz (cada um no seu ritmo) e botão **"Não sei"** nas
  perguntas de localizar.
- **Revisão dos erros** no final do quiz, com a resposta certa e a explicação.
- **Desafio Relâmpago** (60 s), **Revisão Inteligente** (repetição espaçada),
  **sequência de dias**, **15 conquistas** e **certificado** para imprimir.
- Migração automática do save da versão original.

Detalhes e inspirações: [ANALISE-DE-PLATAFORMAS.md](ANALISE-DE-PLATAFORMAS.md).

### Interface e acessibilidade
- Lista de partes no painel (acessível por teclado e útil para quem não acha o órgão).
- Cartão do sistema com introdução, partes, glossário e BNCC.
- Ferramentas: rótulos, pele, esconder partes, corpo masculino/feminino, modo leve.
- **Leitura em voz alta** em português (Web Speech API, sem serviços externos).
- Layout para **celular e tablet** (painel lateral recolhível, cartão na parte de baixo).
- Atalhos de teclado, foco visível, regiões `aria-live`, janelas com foco preso.
- Respeito a `prefers-reduced-motion` (sem rotação automática nem confete).

### Engenharia
- **Testes com Vitest**: lógica do jogo, validação de todo o conteúdo (incluindo
  as chaves do catálogo do modelo) e funções de geometria do motor.
- **CI no GitHub Actions** e **publicação automática no GitHub Pages**.
- `base: './'` no Vite para funcionar em qualquer subpasta; modelos servidos junto
  com o site, sem CDN.
- README, guia do professor e guia de contribuição em português.
- **App instalável (PWA)** com service worker: funciona sem internet depois da
  primeira visita; o build gera o service worker com a versão e a lista de arquivos.

## 6. Próximos passos sugeridos

A lista completa, com a justificativa de cada item, está em
[ANALISE-DE-PLATAFORMAS.md](ANALISE-DE-PLATAFORMAS.md#3-próximos-módulos-sugeridos).
Os mais importantes:

- Modo professor: exportar o progresso da turma por código, sem dados pessoais.
- Jornadas guiadas ("o caminho do alimento") e animações de processos.
- Sistema genital como módulo opcional, com abordagem pedagógica (EF08CI08),
  revisado por professores de Ciências.
- Revisão do conteúdo por professores e testes com estudantes.
