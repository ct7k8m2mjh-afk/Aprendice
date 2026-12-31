# slide-sem-olhar-2 (refeita depois da resposta do dono)

**O que o dono respondeu** (página de aprovação, `respostas/slide-sem-olhar`, 31/12/2026, 21h06 UTC, "Peço mudanças"): "Certo! Porem esta pergunta nunca cairia em  vestibulares."

A frase era "Omnis cellula ex cellula: ___". A Fábrica trocou 63 frases de Biologia por fatos que as questões cobram (58c796fa5). O exemplo agora é outro slide do mesmo conteúdo, "Parede celular da bactéria: ___" (peptidoglicano), que passou na leitura dos professores independentes e é pergunta de prova: UECE 2024.2, questão 61, "A parede da maioria das células procarióticas é constituída pela associação de um carboidrato com uma proteína. Esse composto é denominado de" (gabarito A, peptidoglicano). O funcionamento é o mesmo.

**Título:** Completar a frase sem o texto à vista
**Texto:** O texto some enquanto o aluno escreve e volta quando ele confere. As frases de Biologia foram revistas para pedir só o que cai em prova, e as das outras matérias estão sendo revistas.

Linha pronta do `const P`:

```json
{"id":"slide-sem-olhar-2","grupo":"Revisão em slides","titulo":"Completar a frase sem o texto à vista","texto":"O texto some enquanto o aluno escreve e volta quando ele confere. As frases de Biologia foram revistas para pedir só o que cai em prova, e as das outras matérias estão sendo revistas.","antes":"soA","depois":"soD","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Tela maior"],["foto","Slide com foto"],["note","Notebook"],["escuro","Tela maior, escuro"],["foton","Com foto, notebook"]]}
```

- Imagens (deviceScaleFactor 2): `soA-*.jpg` (o site com as frases novas) e `soD-*.jpg` (proposta), no mesmo instante: o aluno escrevendo. `soD-pc-abre.jpg`: o slide ao abrir, com o texto para ler. `soD-pc-confere.jpg`: depois de conferir, com o texto de volta. `borrao.jpg`: saltam o título e a caixa da frase.
- Slides: B01.3, slide 5 ("Parede celular da bactéria: ___", peptidoglicano) e B11.5, slide 3, com foto ("Irradiação adaptativa: ___", muitas espécies de um ancestral comum).
- **Medida de hoje:** 1.167 slides pedem uma frase. Em 291, um em cada quatro, o texto acima traz a resposta (60% ou mais das palavras dela, a parte que o site exige para sugerir "Lembrei"; singular e plural contam igual). Em Biologia, 47 de 110.
- **Como funciona:** o slide abre como hoje, com o texto para ler. Quando o aluno começa a escrever, o texto e a lista de baixo ficam borrados no mesmo lugar (nada pula). Voltam quando ele confere, pede "Não lembro: mostrar" ou apaga tudo. O rótulo da caixa acompanha: "O texto some quando você escreve", "O texto volta quando você conferir", "Compare com o texto". Foto, fonte e botões não mudam. Nenhuma letra, cor ou tamanho muda. Leitor de tela na mesma ordem.
- **A nota sugerida** (singular e plural, e quem escreve o contrário) saiu deste ramo: é correção de erro e foi entregue à parte, no `atelie-nota-sugerida`. Aqui fica só o texto que some. As fotos valem com ou sem ela no ar.
- **Referências:** [Spoiler text, no 21st](https://21st.dev/@xevrion/components/xevrion-spoiler-text) (o trecho escondido continua no lugar). Estudo de McDaniel, Howard e Einstein, 2009 ([ler, recitar, reler](https://profiles.wustl.edu/en/publications/the-read-recite-review-study-strategy-effective-and-portable-rese/)): quem lê e recita lembrou mais do que quem só relê ou anota. Li o resultado no resumo da busca; a página do estudo não abriu aqui.
- **Revisor independente** (na primeira versão, mesmo funcionamento): sem defeito novo aberto na segunda passada; 104 slides em três larguras, nada pula, o rótulo fica em uma linha, axe sem problema.
- **Código:** ramo `atelie-slide-lembrar`, com teste (`slideSemOlhar.test.ts`). Só vai ao site com o Aprovo; aí atualizo o DESIGN.md e a linha 19 de `docs/estrategia-revisao.md`, que diz "antes de revelar".
