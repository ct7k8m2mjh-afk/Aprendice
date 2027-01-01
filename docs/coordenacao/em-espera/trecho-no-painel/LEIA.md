# trecho-no-painel

**Título:** A pergunta e o trecho citado ao lado das alternativas
**Texto:** Em questão de texto longo, a pergunta que fala de um trecho citado ficava escondida no pé do texto. Agora o trecho e a pergunta aparecem juntos, em cima das alternativas.

Linha pronta do `const P`:

```json
{"id":"trecho-no-painel","grupo":"Tela da questão","titulo":"A pergunta e o trecho citado ao lado das alternativas","texto":"Em questão de texto longo, a pergunta que fala de um trecho citado ficava escondida no pé do texto. Agora o trecho e a pergunta aparecem juntos, em cima das alternativas.","antes":"tnpA","depois":"tnpD","rotA":"No ar hoje","rotD":"Proposta","telas":[["pc","Na tela"],["dois","Dois trechos"],["note","Notebook"],["escuro","Escuro"]]}
```

- **O que muda:** só o lugar na tela. As palavras, o negrito e o sublinhado são os da prova. Depois de responder, tudo volta para o texto, como hoje.
- **A regra:** o texto não cabe no cartão e a pergunta fala do trecho citado logo acima dela ("a oração sublinhada nesse trecho", "os termos sublinhados"). O trecho, e a frase que o apresenta, quando há, vão juntos. Na dúvida (fala de dois trechos e só há um em cima) tudo fica no texto, como hoje.
- **Alcance:** poucas questões, todas de texto longo. São 23 em que a pergunta fala do trecho de cima e aparecem em texto; a mudança aparece em 6 delas em 1440 × 900, em 9 em 1366 × 768 e em 14 nas janelas mais baixas (1366 × 657 e 1280 × 720). Vale também para as que forem escritas daqui para a frente. Outras 10 falam de um sublinhado que o texto perdeu: abrem na imagem da prova, como hoje, e nada vai para o painel.
- **As alternativas:** cabem todas em 1440 × 900. Em 1366 × 768, em 8 das 9 (na outra falta uma letra). Nas janelas baixas a lista rola, com a sombra de hoje avisando, em 8 das 14 (1366 × 657) e em 3 das 14 (1280 × 720): ao abrir há sempre pelo menos 3 letras à vista e, com a Dica aberta, pelo menos metade delas. Quando o espaço aperta, elas ficam mais juntas, em dois passos.
- **Muda também, para melhor, sem o trecho:** em questão em texto, ir à Teoria e voltar com a Dica aberta mantém o tamanho das alternativas; e a questão que abre na imagem não repete mais a pergunta no painel quando o aluno vem de outra.
- **Revisor independente (teste cego e duas conferências):** na 1ª, não passou (o trecho aparecia sem o sublinhado ao lado da imagem, e as letras saíam da vista em 1366 × 657); corrigido. Na 2ª e na confirmação final, PASSA.
- **Prioridade:** 1. a pergunta (19 px); 2. o trecho citado (16 px, num tom suave da matéria); 3. as alternativas; 4. Dica e "Confirmar". `borrao.jpg`: `BORRÃO: PASSOU`.
- Fotos em tamanho dobrado: `tnpA-*` do site no ar (141423ce2) e `tnpD-*` deste ramo, em 01/01/2027. `pc`, `note` e `escuro`: Fatec 2015 nº 52. `dois`: Unesp 2024 nº 5.
- **Referência:** como provas digitais (SAT, ENEM digital) e leitores mostram o trecho de que a pergunta fala? · PARCC, NAEP, SAT, Hypothes.is e 21st · o trecho repetido junto da pergunta, pequeno, no lado das alternativas: https://nap.edu.au/docs/default-source/default-document-library/naplan-online-readability-and-layout-study.pdf. Uma a uma:
  - PARCC (prova digital dos EUA, texto longo que rola): a pergunta traz a frase repetida numa caixa, com o termo em negrito, no lado das alternativas. Foi o que mais ajudou: https://nap.edu.au/docs/default-source/default-document-library/naplan-online-readability-and-layout-study.pdf (fig. 44, p. 85)
  - NAEP (avaliação nacional dos EUA): a citação vem repetida e sublinhada junto da pergunta, "to avoid unnecessary searching, scrolling, and page turning": https://www.nagb.gov/content/dam/nagb/en/documents/what-we-do/quarterly-board-meeting-materials/2021-05/4_NAEP-Reading-Framework.pdf (p. 124)
  - SAT digital: só sublinha no texto, e encurtou os textos para não precisar rolar. Os vestibulares daqui têm texto longo, então isso não basta: https://bluebook.collegeboard.org/students/accommodations-assistive-technology/jaws
  - Hypothes.is (leitor com anotações): o cartão ao lado traz o trecho no topo: https://web.hypothes.is/help/annotation-basics/
  - 21st, "Quote Reply": citação pequena em cima e a pergunta embaixo, maior: https://21st.dev/@aadixc0de/components/quote-reply
  - ENEM digital: as páginas do Inep sobre a tela pedem login; não deu para ver.
- Nenhum estudo aberto compara "repetir o trecho" com "só marcar no texto": a escolha vem da prática das provas.
- **Com o Aprovo:** atualizo "Questão em texto no computador" no DESIGN.md, que hoje diz que essa pergunta continua no texto.
