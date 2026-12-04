# 🧬 BodyQuest Brasil

**Um jogo para aprender o corpo humano em 3D, sistema por sistema.** Feito para
estudantes de **10 a 15 anos** (Ensino Fundamental, anos finais), em português do
Brasil e alinhado à **BNCC**.

Gire um corpo humano realista, toque em um órgão para descobrir o que ele faz,
responda quizzes, enfrente o Desafio Relâmpago e suba de nível de
**Célula Curiosa** até **Cientista do Futuro**.

Tudo roda no navegador, sem cadastro e sem servidor. O progresso fica salvo só no
próprio aparelho, e o jogo não coleta nenhum dado pessoal.

## O que tem no jogo

- **Corpo 3D realista** (modelos anatômicos reais, corpo masculino e feminino),
  com estilo manequim: sem órgãos genitais visíveis, adequado à faixa etária.
  Para computadores mais simples há o **modo leve**, com um corpo estilizado.
- **10 sistemas, 54 partes clicáveis**: esquelético, muscular, cardiovascular,
  respiratório, digestório, nervoso, órgãos dos sentidos, endócrino,
  imunológico/linfático e urinário.
- **Cartão de cada parte**: o que faz, 3 curiosidades, "Ciência e tecnologia"
  (com exemplos do Brasil), "Cuide-se" (hábitos saudáveis), leitura em voz alta e
  palavras do glossário.
- **Quiz por sistema** (162 perguntas): múltipla escolha e "encontre a parte no
  corpo 3D". Com 80% ou mais, o sistema fica dominado. No final, revisão dos erros
  com a explicação.
- **Desafio Relâmpago**: encontre o maior número de partes em 60 segundos.
- **Revisão Inteligente**: as perguntas que você errou voltam em 1, 3 e 7 dias
  (repetição espaçada).
- **Sequência de dias** estudando 🔥, **15 conquistas**, **7 níveis** e um
  **certificado** para imprimir quando você dominar todos os sistemas.
- **Ferramentas de exploração**: rótulos com nomes, mostrar ou esconder a pele,
  esconder uma parte para ver o que há atrás (como numa dissecação), mostrar ou
  esconder sistemas.
- **Glossário** com 57 termos e busca.
- **Instalável como app** no celular e no computador (PWA): fica na tela inicial,
  abre em tela cheia e funciona **sem internet** depois de aberto uma vez.
- **Acessível**: navegação por teclado, leitor de tela (regiões `aria-live`),
  respeito a "reduzir animações", layout para celular e tablet.

## Como jogar

1. **Explore**: arraste para girar, use a roda do mouse (ou dois dedos) para
   aproximar. No painel, mostre, esconda ou foque um sistema.
2. **Aprenda**: toque em uma parte do corpo ou escolha na lista do painel. Ler o
   cartão dá XP e marca a parte como aprendida.
3. **Domine**: aprendendo todas as partes de um sistema, o quiz é liberado.
4. **Jogue todo dia**: no botão 🎮 **Jogar** estão o Desafio Relâmpago e a
   Revisão Inteligente.

Atalhos no quiz: teclas **1 a 4** escolhem a alternativa, **Enter** avança e
**Esc** sai.

## Instalar no celular

- **Android (Chrome)**: abra o site e toque em **⋮ → Instalar app**, ou use o botão
  **📲 Instalar o app** em ⚙ Configurações.
- **iPhone e iPad (Safari)**: toque em **Compartilhar → Adicionar à Tela de Início**.
- **Computador (Chrome ou Edge)**: ícone de instalar na barra de endereço.

Depois de aberto uma vez com internet, o jogo e o modelo 3D escolhido ficam
guardados no aparelho. Cada nova publicação atualiza a cópia sozinha.

## Como rodar no seu computador

Você precisa do [Node.js](https://nodejs.org/) 20 ou mais novo.

```bash
npm install      # instala as dependências
npm run dev      # abre o servidor de desenvolvimento
```

Abra o endereço que aparecer (normalmente http://localhost:5173).

Outros comandos:

```bash
npm test         # testes automáticos (lógica do jogo, conteúdo e motor 3D)
npm run build    # gera a versão de produção em dist/
npm run preview  # serve a versão de produção localmente
```

## Publicação no GitHub Pages

O repositório já tem o fluxo `.github/workflows/deploy.yml`. Para ativar:

1. No GitHub, abra **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Envie um commit para a branch `main`. O site é publicado em
   `https://<seu-usuário>.github.io/<nome-do-repositório>/`.

O build usa caminhos relativos (`base: './'`), então funciona em qualquer subpasta.
Os modelos 3D (cerca de 16 MB) são servidos junto com o site, sem depender de CDN.

Também há `Dockerfile`, `nginx.conf` e `fly.toml` do projeto original, para quem
preferir hospedar em contêiner.

## Tecnologia

- [Three.js](https://threejs.org/) para a cena 3D, com
  [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) para o clique
  rápido em modelos grandes.
- [open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d) para os modelos
  anatômicos (GLB com compressão meshopt).
- [Vite](https://vitejs.dev/) e [Vitest](https://vitest.dev/).
- JavaScript, HTML e CSS puros, sem framework.

```
src/
  main.js        ponto de entrada
  pwa/           instalação como app e service worker (modo sem internet)
  engine.js      cena 3D: carrega o modelo, clique, câmera, destaque, rótulos
  game.js        regras: XP, níveis, quizzes, revisão, desafio, conquistas, salvamento
  ui.js          interface: painel, cartões, quiz, janelas, desafio, configurações
  systems/       um arquivo por sistema do corpo (conteúdo + ligação com o modelo)
docs/            análise do projeto, comparação com outras plataformas, guia do professor
tests/           testes automáticos
```

## Documentação

- [Análise do projeto (engenharia reversa)](docs/ANALISE.md)
- [Análise de outras plataformas e próximos módulos](docs/ANALISE-DE-PLATAFORMAS.md)
- [Guia do professor (BNCC e sugestões de aula)](docs/GUIA-DO-PROFESSOR.md)
- [Como contribuir](CONTRIBUTING.md)
- [Formato dos módulos de conteúdo](src/systems/SPEC.md)

## Créditos e licenças

- **Código**: licença MIT ([LICENSE](LICENSE)). Baseado no BodyQuest original de
  Max Lagrell, traduzido, adaptado e ampliado.
- **Modelos 3D**: licença CC BY 4.0. A atribuição completa está em
  [NOTICE.md](NOTICE.md) e aparece também dentro do jogo (link "Créditos", no
  canto da tela, e na janela de ajuda).

> Anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0);
> female organs: Human Reference Atlas 3D Reference Organs, HuBMAP (CC BY 4.0);
> female body: MakeHuman (CC0). Modified by open-anatomy-3d
> (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.

O BodyQuest modifica esses modelos ao carregá-los: alisa a região genital da pele
masculina, recorta a uretra que acompanha a bexiga e oculta as estruturas do
sistema genital.

O conteúdo é educativo e não substitui orientação médica. Encontrou um erro?
Abra uma [issue de conteúdo](.github/ISSUE_TEMPLATE/erro-de-conteudo.md).
