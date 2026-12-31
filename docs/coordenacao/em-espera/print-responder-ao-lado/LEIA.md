# print-responder-ao-lado (tela da questão, computador)

**Título:** A imagem da questão fica maior
**Texto:** As letras e o "Confirmar" passam para o painel da direita, como na questão em texto e no simulado. A imagem usa esse espaço: no notebook, 81 de 187 questões aparecem inteiras; hoje são 46.

Linha pronta do `const P`:

```json
{"id":"print-responder-ao-lado","grupo":"Questão com imagem","titulo":"A imagem da questão fica maior","texto":"As letras e o \"Confirmar\" passam para o painel da direita, como na questão em texto e no simulado. A imagem usa esse espaço: no notebook, 81 de 187 questões aparecem inteiras; hoje são 46.","antes":"prlA","depois":"prlD","rotA":"No ar hoje","rotD":"Proposta","telas":[["note","Notebook"],["pc","Tela maior"],["escuro","Tela maior, escuro"],["larga","Imagem larga"],["largan","Imagem larga, notebook"],["resp","Depois de responder"]]}
```

- Imagens: `prlA-*.jpg` (antes) e `prlD-*.jpg` (depois). Notebook = 1366 x 657; tela maior = 1440 x 900. `borrao.jpg` é a prova do borrão.
- "Hoje" é o site com os seis consertos de 30/12 (ramo atelie-questao-seis-consertos). Se a página for aberta antes de eles irem ao ar, o "antes" tem a imagem um pouco maior que a do ar em algumas questões.
- Prioridade da tela: 1. a questão (a imagem); 2. as letras e o "Confirmar"; 3. a dica.
- Medido em 187 questões com imagem, inteiras ao abrir: 1366 x 657, de 46 para 81; 1366 x 768, de 78 para 118; 1440 x 900, de 121 para 146. Em cerca de uma em cada dez a imagem fica menor que hoje, porque passa a caber inteira em vez de rolar (nunca abaixo de 60% do tamanho de leitura).
- Imagem larga não cresce (já usa a largura toda); só as letras mudam de lugar.
- Referências: a "forma 2" do simulado, aprovada em 27/11/2026, e a prova digital do SAT, com a questão de um lado e a resposta do outro. No 21st não havia nada de prova com imagem que servisse.
- Código: ramo `atelie-print-responder-ao-lado`. Com o Aprovo, eu atualizo o DESIGN.md e mando a entrega.
