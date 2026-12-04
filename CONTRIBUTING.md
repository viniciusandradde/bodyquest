# Como contribuir

Obrigado por querer ajudar! O BodyQuest Brasil é feito para estudantes de 10 a 15
anos, então toda contribuição segue três princípios:

1. **Ciência correta**: só fatos bem estabelecidos, sem exagero.
2. **Linguagem para a idade**: frases curtas, palavras do dia a dia, termos
   técnicos explicados no glossário.
3. **Privacidade**: nada de contas, rastreamento, anúncios ou envio de dados.

## Jeitos de contribuir

- **Professores e especialistas**: revisar o conteúdo e apontar erros (use o
  modelo de issue "Erro de conteúdo").
- **Estudantes**: contar o que foi difícil, chato ou legal (issue "Problema no
  jogo").
- **Programadores**: corrigir bugs e criar os módulos sugeridos em
  [docs/ANALISE-DE-PLATAFORMAS.md](docs/ANALISE-DE-PLATAFORMAS.md).

## Preparando o ambiente

```bash
npm install
npm run dev   # servidor de desenvolvimento
npm test      # rode antes de enviar
```

## Conteúdo (sistemas do corpo)

Cada sistema é um arquivo em `src/systems/` e segue o contrato de
[src/systems/SPEC.md](src/systems/SPEC.md). Resumindo:

- cada parte tem função, exatamente 3 curiosidades, "Ciência e tecnologia",
  "Cuide-se" e 3 perguntas de 4 alternativas;
- `models` liga a parte às estruturas do modelo 3D (chaves do catálogo do
  open-anatomy-3d);
- "Cuide-se" traz hábitos gerais de saúde, nunca conselho médico;
- números no formato brasileiro (1.000; 3,5).

Os testes em `tests/content.test.js` conferem essas regras automaticamente.

## Código

- JavaScript puro em módulos ES, sem framework.
- Comentários e textos da interface em português do Brasil.
- Regras do jogo em `src/game.js` (testáveis sem navegador), cena 3D em
  `src/engine.js`, interface em `src/ui.js`.
- Novas regras do jogo precisam de teste em `tests/game.test.js`.

## Adequação à faixa etária

O corpo 3D usa estilo manequim e oculta o sistema genital (veja
`HIDDEN_STRUCTURES`, `TRIM` e `MANNEQUIN` em `src/engine.js`). Mudanças nessa área
precisam de discussão em uma issue antes do pull request.

## Licença

Ao contribuir, você concorda que o código fica sob a licença MIT do projeto. Os
modelos 3D seguem a licença CC BY 4.0 (veja [NOTICE.md](NOTICE.md)).
