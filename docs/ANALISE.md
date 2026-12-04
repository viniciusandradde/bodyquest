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

## 4. O que foi feito

### Conteúdo
- **Tradução e reescrita completa em português do Brasil**, adaptada para 10 a 15 anos:
  frases curtas, comparações do dia a dia, números no formato brasileiro.
- **8 sistemas e 41 partes** (antes 6 e 34):
  - novo **Sistema Muscular** (bíceps e tríceps, peitorais, abdominais, coxas, panturrilhas),
    que começa oculto para não cobrir os órgãos internos;
  - novo **Sistema Endócrino** (hipófise, tireoide e suprarrenais, que saíram do urinário).
- **3 perguntas por parte** (123 no total, antes 68).
- Seção **"Cuide-se"** em cada parte, com um hábito saudável geral (sem conselho médico).
- Seção **"Ciência e tecnologia"** com exemplos reais, incluindo trabalhos no Brasil.
- **Introdução de cada sistema** e **glossário** com 47 termos e busca.
- **Habilidades da BNCC** indicadas em cada sistema.

### Jogo
- XP calculado a partir do progresso: sem farm, e o último nível
  ("Cientista do Futuro") é alcançado exatamente ao dominar todos os sistemas.
- Alternativas embaralhadas e perguntas escolhidas de partes diferentes.
- Botão **"Próxima"** no quiz (cada um no seu ritmo) e botão **"Não sei"** nas
  perguntas de localizar.
- **Revisão dos erros** no final do quiz, com a resposta certa e a explicação.
- **10 conquistas** e tela de níveis.
- Migração automática do save da versão original.

### Interface e acessibilidade
- Lista de partes no painel (acessível por teclado e útil para quem não acha o órgão).
- Cartão do sistema com introdução, partes, glossário e BNCC.
- **Leitura em voz alta** em português (Web Speech API, sem serviços externos).
- Layout para **celular e tablet** (painel lateral recolhível, cartão na parte de baixo).
- Atalhos de teclado, foco visível, regiões `aria-live`, janelas com foco preso.
- Respeito a `prefers-reduced-motion` (sem rotação automática nem confete).

### Engenharia
- **Testes com Vitest**: lógica do jogo e validação automática de todo o conteúdo
  (quantidade de fatos e perguntas, alternativas, glossário, geometria).
- **CI no GitHub Actions** e **publicação automática no GitHub Pages**.
- `base: './'` no Vite para funcionar em qualquer subpasta.
- README, guia do professor e guia de contribuição em português.

## 5. Próximos passos sugeridos

- Sistema imunológico/linfático e órgãos dos sentidos (visão e audição: EF06CI08).
- Sistema genital, com cuidado pedagógico e linguagem científica (EF08CI08), de
  preferência revisado por professores de Ciências.
- Modo professor: exportar o progresso da turma (sem coletar dados pessoais).
- Revisão do conteúdo por professores de Ciências e testes com estudantes.
- Funcionar offline (PWA) para escolas com internet instável.
