# alt-apagada-opcoes: quanto apagar as alternativas não marcadas

**O que o dono já decidiu** (página de aprovação, `respostas/alt-texto-rotulos`, 22/12/2026, Recuso): "Ela deixa mais apagada para dar foco as alternativas escolhidas e certas". Isso vale: 45%, no ramo `atelie-alt-apagada`. Esta proposta só pergunta se ele quer outra intensidade.

**Título:** Quanto apagar as outras alternativas
**Texto:** Você já escolheu 45%, para a certa e a marcada se destacarem. Trago mais duas porque o aluno volta às outras para entender o erro; eu ficaria com 55%, que continua apagada e é mais fácil de ler.

Linha pronta do `const P`:

```json
{"id":"alt-apagada-opcoes","grupo":"Tela da questão: depois de responder","titulo":"Quanto apagar as outras alternativas","texto":"Você já escolheu 45%, para a certa e a marcada se destacarem. Trago mais duas porque o aluno volta às outras para entender o erro; eu ficaria com 55%, que continua apagada e é mais fácil de ler.","opcoes":[["ap45","45%, a que você escolheu"],["ap55","55%"],["ap65","65%"]],"telas":[["perto","De perto"],["texto","Questão em texto"],["img","Questão com imagem"],["pertoesc","De perto, escuro"],["textoesc","Em texto, escuro"],["imgesc","Com imagem, escuro"]]}
```

- Imagens: `ap45-*.jpg`, `ap55-*.jpg` e `ap65-*.jpg`, seis de cada, 1440×900, deviceScaleFactor 2. Em texto: Filosofia, PUCPR 2024. Com imagem: Biologia, FMABC 2022. Nas duas, o aluno marcou a letra A, errada.
- **Contraste medido** (letra das não marcadas sobre a caixa; a regra de leitura pede 4,5 para este tamanho, mas dispensa botão desativado):

| | Claro | Escuro |
|---|---|---|
| 45% | 2,9 | 4,0 |
| 55% | 3,9 | 5,3 |
| 65% | 5,4 | 6,9 |

- **Por que 55%:** na questão em texto, "Por que as outras estão erradas" manda o aluno reler a alternativa B, C ou D. Na questão com imagem quase não há diferença: são só letras, e o texto está na imagem.
- **Referências:** procurei no 21st revisão de questionário com a certa e a errada marcadas; nenhuma serviu, porque os exemplos param antes de responder.
- **Código:** nada a juntar. Se ele escolher outra, muda um número em `sistema.css` e a linha do `DESIGN.md`.
