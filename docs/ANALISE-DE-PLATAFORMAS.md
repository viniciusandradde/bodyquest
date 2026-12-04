# Análise de outras plataformas: o que trouxemos e o que vem depois

Este documento compara o BodyQuest com plataformas conhecidas de anatomia e de
aprendizagem gamificada. Para cada uma, registra a ideia que funciona e como ela
foi adaptada para estudantes de 10 a 15 anos, sem cadastro e sem coleta de dados.

## 1. Plataformas analisadas

| Plataforma | Tipo | O que ela faz bem | Ponto fraco para o nosso público |
| --- | --- | --- | --- |
| BioDigital Human, Complete Anatomy, Visible Body | Atlas 3D profissionais | Modelos detalhados, esconder ou esmaecer estruturas, rótulos, camadas (pele, músculo, osso) | Feitos para medicina: termos técnicos, milhares de estruturas, pagos ou com cadastro |
| open-anatomy-3d | Biblioteca de modelos 3D | Modelos reais e leves, catálogo com cores, licença aberta | É só o modelo: não tem conteúdo, jogo nem pedagogia |
| Duolingo | Aprendizagem gamificada | Sequência de dias (streak), metas curtas, níveis, conquistas | Pode virar pressão; o foco deve ser aprender, não manter números |
| Anki, Quizlet | Cartões de estudo | Repetição espaçada: o que você erra volta no momento certo | Exige montar baralhos; pouco visual |
| Kahoot!, Quizizz | Quiz em sala | Ritmo rápido, tempo limitado, energia de jogo | Precisa de professor e conta; tempo pode atrapalhar quem lê devagar |
| Seterra | Jogo de "encontre no mapa" | Aprender localização tocando no lugar certo, contra o relógio | Só localização, sem explicação |
| Khan Academy | Plataforma de estudo | Níveis de domínio, revisão de erros com explicação | Interface pensada para texto e vídeo, não para exploração 3D |
| Code.org | Ensino de programação | Certificado de conclusão que a criança leva para casa | — |
| PhET (Universidade do Colorado) | Simulações | Explorar livremente, acessibilidade, funciona em qualquer navegador | Simulações de física e química; pouca anatomia |

## 2. O que foi adotado no BodyQuest

| Ideia | Inspiração | Como ficou no BodyQuest |
| --- | --- | --- |
| Corpo 3D realista | Atlas profissionais, open-anatomy-3d | Modelos do open-anatomy-3d, com cores do catálogo, pele translúcida, corpo masculino e feminino. Estilo manequim e sistema genital oculto para a faixa etária |
| Esconder parte (dissecação) | BioDigital, Complete Anatomy | Botão **✂ Esconder** no cartão e **↺ Mostrar escondidas** na barra |
| Rótulos | Atlas 3D | Botão **🏷 Rótulos**: nomes das partes do sistema em foco (ou de todos os visíveis), que acompanham o giro |
| Camada de pele | Atlas 3D | Botão **🧍 Pele** (a pele também é uma parte que se aprende, nos Órgãos dos Sentidos) |
| Encontre no corpo, contra o relógio | Seterra, Kahoot! | **⚡ Desafio Relâmpago**: 60 segundos para tocar no maior número de partes já aprendidas, com recorde salvo |
| Repetição espaçada | Anki, Quizlet | **🧠 Revisão Inteligente**: cada pergunta errada volta em 1, 3 e 7 dias (caixas de Leitner); o botão Jogar mostra quantas estão pendentes |
| Sequência de dias | Duolingo | **🔥** na barra superior, com conquistas de 3 e 7 dias. Sem punição: perder a sequência só zera o contador |
| Revisão dos erros | Khan Academy | Ao final do quiz, cada erro aparece com a resposta certa e a explicação |
| Certificado | Code.org | Ao dominar todos os sistemas, certificado para imprimir. O nome é digitado na hora e não é salvo |
| Ritmo próprio | PhET, Khan Academy | Botão **Próxima** no quiz (nada avança sozinho) e **Não sei** nas perguntas de localizar |
| Acessibilidade | PhET | Teclado, leitor de tela, leitura em voz alta, "reduzir animações", celular |
| App instalável e offline | PhET, Duolingo | PWA: instala na tela inicial, abre em tela cheia e funciona sem internet depois da primeira vez (bom para escolas com conexão instável) |
| Modo leve | — | Corpo estilizado gerado por código, para computadores de escola mais simples ou internet lenta |

### Por que não copiar tudo

- **Sem ranking público nem multijogador online**: exigiria contas e dados de
  crianças. O recorde do Desafio Relâmpago fica só no aparelho.
- **Sem cronômetro no quiz principal**: o tempo fica só no Desafio, que é opcional.
  Quem lê devagar não é prejudicado na avaliação de domínio.
- **Sem milhares de estruturas**: 54 partes escolhidas pelo currículo do Ensino
  Fundamental, com texto curto e comparações do dia a dia.

## 3. Próximos módulos sugeridos

Em ordem de impacto para a escola, do mais simples ao mais trabalhoso.

1. **Modo professor sem dados pessoais**: o estudante gera um código (ou QR code)
   com o próprio progresso, e o professor cola os códigos numa planilha da turma.
   Nada passa por servidor.
2. **Jornadas guiadas**: missões em sequência, como "o caminho do alimento"
   (boca → esôfago → estômago → intestinos) ou "a viagem de uma gota de sangue".
   A câmera acompanha o trajeto e cada parada tem uma pergunta.
3. **Monte o corpo**: arrastar órgãos para o lugar certo (como num quebra-cabeça),
   usando as posições do próprio modelo.
4. **Animações de processos**: batimento do coração, respiração (diafragma e
   pulmões), movimento peristáltico. Bom para EF05CI06 e EF06CI07.
5. **Corpo em ação**: escolher uma atividade (dormir, andar, correr) e ver o que
   muda: batimentos, respiração, gasto de energia.
6. **Mais opções de acessibilidade**: alto contraste, fonte maior, fonte para
   dislexia e integração com o VLibras (tradutor para Libras do governo federal).
7. **Sistema genital com abordagem pedagógica** (EF08CI08), como módulo opcional
   ativado pelo professor, com linguagem científica e revisão de educadores.
8. **Quiz em sala, sem contas**: o professor projeta as perguntas e a turma
   responde em papel ou levantando a mão. É o espírito do Kahoot!, sem cadastro.

## 4. Como medir se está funcionando

O jogo não coleta dados, então a avaliação é feita com a turma:

- antes e depois: um mini-teste em papel com 10 perguntas do quiz;
- observação: o estudante consegue apontar o órgão no próprio corpo?;
- conversa: que curiosidade você contou para alguém em casa?
