# slide-sem-olhar (item 3.3 da varredura, que a coordenação mandou virar proposta)

**Título:** Completar a frase sem o texto à vista
**Texto:** Hoje a revisão pede para completar de memória com a resposta escrita logo acima. Na proposta, o texto some enquanto você escreve e volta quando você confere.

Linha pronta do `const P`:

```json
{"id":"slide-sem-olhar","grupo":"Revisão em slides","titulo":"Completar a frase sem o texto à vista","texto":"Hoje a revisão pede para completar de memória com a resposta escrita logo acima. Na proposta, o texto some enquanto você escreve e volta quando você confere.","antes":"soA","depois":"soD","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Tela maior"],["note","Notebook"],["escuro","Tela maior, escuro"],["foto","Slide com foto"],["his","História"]]}
```

- Imagens: `soA-*.jpg` (no ar) e `soD-*.jpg` (proposta), no mesmo instante: o aluno escrevendo. `soD-pc-abre.jpg`: o slide ao abrir, com o texto para ler. `soD-pc-confere.jpg`: depois de conferir, com o texto de volta. `borrao.jpg`: saltam o título e a caixa da frase.
- **Medida:** 1.143 slides pedem uma frase. Em 211 (um em cada cinco), o texto acima traz pelo menos 60% das palavras da resposta, pela mesma conta que o site usa para dizer "Lembrei". Em outros 24, o próprio título já é a frase: esses abrem direto, sem pergunta.
- **Como funciona:** o slide abre como hoje. Ao entrar no campo, o texto e a lista de baixo ficam borrados no mesmo lugar (nada pula). Voltam ao conferir, ao pedir "Não lembro: mostrar" ou ao sair do campo vazio. Foto, fonte e botões não mudam. Nenhuma letra, cor ou tamanho muda.
- **O que eu testei e descartei:** esconder o texto desde a abertura do slide. Muitas frases viram adivinhação ("Especiarias, metais e fé: ___"), e cada "Não lembrei" faz o conteúdo inteiro voltar no dia seguinte: a agenda do aluno ficaria errada.
- **Referências:** [Spoiler text, no 21st](https://21st.dev/@xevrion/components/xevrion-spoiler-text) (o trecho escondido continua no lugar). Estudo de McDaniel, Howard e Einstein, 2009 ([ler, recitar, reler](https://profiles.wustl.edu/en/publications/the-read-recite-review-study-strategy-effective-and-portable-rese/)): quem lê e recita lembrou mais do que quem só relê ou anota. Li o resultado no resumo da busca; a página do estudo não abriu aqui.
- **Código:** ramo `atelie-slide-lembrar`, feito em cima de `atelie-entrega-3`, com teste (`slideSemOlhar.test.ts`). Só vai ao site com o Aprovo; aí atualizo o DESIGN.md e a linha 19 de `docs/estrategia-revisao.md`, que diz "antes de revelar".
