# print-responder-ao-lado (tela da questão, computador)

**Título:** As letras ficam ao lado da imagem
**Texto:** As letras e o "Confirmar" passam para o painel da direita, e a imagem da questão usa esse espaço: no notebook, 81 de 187 questões aparecem inteiras; hoje são 46. Em cerca de uma em cada oito a imagem fica menor que hoje, porque passa a caber inteira em vez de rolar.

Linha pronta do `const P`:

```json
{"id":"print-responder-ao-lado","grupo":"Questão com imagem","titulo":"As letras ficam ao lado da imagem","texto":"As letras e o \"Confirmar\" passam para o painel da direita, e a imagem da questão usa esse espaço: no notebook, 81 de 187 questões aparecem inteiras; hoje são 46. Em cerca de uma em cada oito a imagem fica menor que hoje, porque passa a caber inteira em vez de rolar.","antes":"prlA","depois":"prlD","rotA":"No ar hoje","rotD":"Proposta","telas":[["note","Notebook"],["pc","Tela maior"],["escuro","Tela maior, escuro"],["menor","Notebook, quando ela diminui"],["larga","Imagem larga"],["largan","Imagem larga, notebook"],["resp","Depois de responder"]]}
```

**Pôr na página só depois que os seis consertos estiverem no ar** (ramo atelie-questao-seis-consertos): o "antes" e o "hoje são 46" são do site com eles. Sem eles, a conta de hoje é 56, com letra de 7 a 8 px em parte das imagens.

- Imagens: `prlA-*.jpg` (antes) e `prlD-*.jpg` (depois). Notebook = 1366 x 657; tela maior = 1440 x 900. `borrao.jpg` é a prova do borrão: o que salta é a questão.
- Prioridade da tela: 1. a questão (a imagem); 2. as letras e o "Confirmar"; 3. a dica.
- Medido em 187 questões com imagem:

| Janela | Inteiras ao abrir | Maior | Igual | Menor |
|---|---|---|---|---|
| 1366 x 657 | 46 → 81 | 32 | 132 | 23 |
| 1366 x 768 | 78 → 118 | 46 | 107 | 34 |
| 1440 x 900 | 121 → 146 | 71 | 95 | 21 |

- Nenhuma que aparecia inteira ao abrir deixa de aparecer. Ao responder, a imagem cede a altura da linha de "Próxima questão" (cerca de 45 px de largura); a última alternativa deixa de caber em duas questões.
- Menor tamanho: perto de 60% do tamanho de leitura ao abrir e 50% depois de responder.
- Referências: a "forma 2" do simulado, aprovada em 27/11/2026, e a prova digital do SAT, com a questão de um lado e a resposta do outro. No 21st não havia nada de prova com imagem que servisse.
- Revisor à parte: duas passadas, sem defeito aberto no desenho.
- Código: ramo `atelie-print-responder-ao-lado`. Com o Aprovo, eu atualizo o DESIGN.md e mando a entrega.
