# slide-sem-olhar (item 3.3 da varredura, que a coordenação mandou virar proposta)

**Título:** Completar a frase sem o texto à vista
**Texto:** Hoje a revisão pede para completar de memória com a resposta escrita logo acima. Na proposta, o texto some enquanto você escreve e volta quando você confere.

Linha pronta do `const P`:

```json
{"id":"slide-sem-olhar","grupo":"Revisão em slides","titulo":"Completar a frase sem o texto à vista","texto":"Hoje a revisão pede para completar de memória com a resposta escrita logo acima. Na proposta, o texto some enquanto você escreve e volta quando você confere.","antes":"soA","depois":"soD","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Tela maior"],["note","Notebook"],["escuro","Tela maior, escuro"],["foto","Slide com foto"],["his","História"]]}
```

- Imagens: `soA-*.jpg` (no ar) e `soD-*.jpg` (proposta), no mesmo instante: o aluno escrevendo. `soD-pc-abre.jpg`: o slide ao abrir, com o texto para ler. `soD-pc-confere.jpg`: depois de conferir, com o texto de volta. `borrao.jpg`: saltam o título e a caixa da frase.
- **Medida:** 1.167 slides pedem uma frase. Em 241 deles, um em cada cinco, o texto acima traz pelo menos 60% das palavras da resposta, pela mesma conta que o site usa para dizer "Lembrei".
- **Como funciona:** o slide abre como hoje, com o texto para ler. Quando o aluno começa a escrever, o texto e a lista de baixo ficam borrados no mesmo lugar (nada pula). Voltam quando ele confere, pede "Não lembro: mostrar" ou apaga tudo. O rótulo da caixa acompanha: "O texto some quando você escreve", "O texto volta quando você conferir", "Compare com o texto". Foto, fonte e botões não mudam. Nenhuma letra, cor ou tamanho muda.
- **Leitor de tela:** a mesma ordem. O texto coberto e a descrição da foto se calam enquanto ele escreve, e o rótulo é anunciado.
- **Por que o texto não fica escondido desde a abertura** (a coordenação pediu "tentar lembrar antes de ver"): eu montei assim e descartei. Muitas frases viram adivinhação ("Especiarias, metais e fé: ___"), e o conteúdo volta amanhã quando mais de um quarto das frases termina em "Não lembrei" (`sessaoBoa`): a agenda do aluno ficaria errada. Lembrar antes de ver continua no passo 1, com as questões. Se o dono preferir esconder desde o começo, a troca é pequena.
- **Referências:** [Spoiler text, no 21st](https://21st.dev/@xevrion/components/xevrion-spoiler-text) (o trecho escondido continua no lugar). Estudo de McDaniel, Howard e Einstein, 2009 ([ler, recitar, reler](https://profiles.wustl.edu/en/publications/the-read-recite-review-study-strategy-effective-and-portable-rese/)): quem lê e recita lembrou mais do que quem só relê ou anota. Li o resultado no resumo da busca; a página do estudo não abriu aqui.
- **Revisor independente:** pode ir ao dono. 104 slides em três larguras (312 de 312): nada pula, o rótulo fica em uma linha, o texto só se cobre com algo escrito e sempre volta; borrado ilegível em tamanho real, claro e escuro; axe sem problema.
- **Código:** ramo `atelie-slide-lembrar`, feito em cima de `atelie-entrega-3` (precisa dela no ar antes), com teste (`slideSemOlhar.test.ts`). Só vai ao site com o Aprovo; aí atualizo o DESIGN.md e a linha 19 de `docs/estrategia-revisao.md`, que diz "antes de revelar".

## Para as sessões de conteúdo (não depende do Aprovo)

O título destes slides já diz a resposta da frase. Trocar o título ou a frase:
F06.1/2, F07.5/5, F09.6/3, F10.7/4, F11.3/4, F11.4/2, F11.8/2, F12.1/3, F12.4/2 · L01.2/2, L01.4/2, L03.2/4, L06.2/4, L08.2/3, L08.2/4, L08.5/4, S06.3/4 · H01.2/4, H03.3/5 · I01.11/4, I02.5/2, I03.3/5, I04.4/4, I04.5/5.

Frases que cobram número difícil de guardar ou que só fazem sentido com o texto do lado: F07.4/6 ("a balança marca 15 N"), F09.7/2 (1,513 e 1,532), S04.4/4 (30,4% e 14,7%), H02.3/3 (114 suratas e 6 236 versos), B02.2/2 ("Das três, só a maltose").
