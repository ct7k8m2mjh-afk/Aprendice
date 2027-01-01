# slide-sem-olhar-2 (refeita depois da resposta do dono)

**O que o dono já disse sobre isto:** página de aprovação, `respostas/slide-sem-olhar`, 31/12/2026, 21h06 UTC, "Peço mudanças": "Certo! Porem esta pergunta nunca cairia em  vestibulares." O funcionamento passou; o que não passou foi a frase pedida ("Omnis cellula ex cellula: ___").

**O que mudou:** só o exemplo. A frase agora é "Parede celular da bactéria: ___" (peptidoglicano), do mesmo conteúdo, B01.3, uma das que a Fábrica trocou (58c796fa5).

**Que questão real cobra:** UECE 2024.2, questão 61, gabarito A (`P6acc7966`): "A parede da maioria das células procarióticas é constituída pela associação de um carboidrato com uma proteína. Esse composto é denominado de". A do slide com foto, "Irradiação adaptativa: ___", é a questão 34 da UFPR 2021, gabarito E (`Pddbf2d5c`), dos tentilhões de Darwin, e a 72 da UECE 2022, gabarito B (`Pf1393fd9`).

**Título:** Completar a frase sem o texto à vista
**Texto:** O texto some enquanto o aluno escreve e volta quando ele confere. A frase do exemplo cai na prova: é a questão 61 da UECE 2024.2.

Linha pronta do `const P`:

```json
{"id":"slide-sem-olhar-2","grupo":"Revisão em slides","titulo":"Completar a frase sem o texto à vista","texto":"O texto some enquanto o aluno escreve e volta quando ele confere. A frase do exemplo cai na prova: é a questão 61 da UECE 2024.2.","antes":"so2A","depois":"so2D","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Tela maior"],["foto","Slide com foto"],["note","Notebook"],["escuro","Tela maior, escuro"],["foton","Com foto, notebook"]]}
```

- **Prioridade da tela:** 1. o título do slide; 2. a frase para completar e a caixa; 3. o botão "Conferir"; 4. o texto (coberto enquanto escreve); 5. a fonte. `borrao.jpg`: saltam o título e a caixa; `BORRÃO: PASSOU` (título 32, o resto até 17).
- **Fotos** (deviceScaleFactor 2), refeitas em 01/01/2027: `so2A-*.jpg` sai do commit 8a8a3b2db, o que está no ar; `so2D-*.jpg`, deste ramo já com ele junto. As duas no mesmo instante: o aluno escrevendo. `so2D-pc-abre.jpg`: o slide ao abrir, com o texto para ler. `so2D-pc-confere.jpg`: depois de conferir, com o texto de volta.
- **Medida de hoje, com as frases novas:** 1.167 slides pedem uma frase. Em 462, quatro em cada dez, o texto acima traz a resposta (60% ou mais das palavras dela; singular e plural contam igual). Em Biologia, 45 de 110.
- **Como funciona:** o slide abre como hoje, com o texto para ler. Quando o aluno começa a escrever, o texto e a lista de baixo ficam borrados no mesmo lugar (nada pula). Voltam quando ele confere, pede "Não lembro: mostrar" ou apaga tudo. O rótulo da caixa acompanha: "O texto some quando você escreve", "O texto volta quando você conferir", "Compare com o texto". Foto, fonte e botões não mudam. Nenhuma letra, cor ou tamanho muda. Leitor de tela na mesma ordem.
- **Referências:** [Spoiler text, no 21st](https://21st.dev/@xevrion/components/xevrion-spoiler-text) (o trecho escondido continua no lugar). Estudo de McDaniel, Howard e Einstein, 2009 ([ler, recitar, reler](https://profiles.wustl.edu/en/publications/the-read-recite-review-study-strategy-effective-and-portable-rese/)): quem lê e recita lembrou mais do que quem só relê ou anota. Li o resultado no resumo da busca; a página do estudo não abriu aqui.
- **Revisor:** PASSA (01/01/2027, depois da junção do site), com teste cego antes de ler o pedido. No teste cego ele entendeu a regra pelas fotos (some na primeira letra, volta ao conferir), menos o que acontece ao apagar tudo. Três janelas, claro e escuro, Biologia, História, Inglês e Física: posições e tamanhos iguais aos do site de hoje; só mudam o rótulo e o borrado. Detalhe que fica: quem clica em "Não lembro: mostrar" sem escrever lê "Compare com o texto", com a resposta logo abaixo.
- **Código:** ramo `atelie-slide-lembrar`, com teste (`slideSemOlhar.test.ts`). Só vai ao site com o Aprovo; aí atualizo o DESIGN.md e a linha 21 de `docs/estrategia-revisao.md`, que diz "antes de revelar".
