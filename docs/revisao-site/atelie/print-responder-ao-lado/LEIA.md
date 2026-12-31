# print-responder-ao-lado: aprovado pelo dono em 31/12/2026, 21h04 UTC, sem comentário

**Título:** As letras ficam ao lado da imagem
**Texto:** As letras e o "Confirmar" passam para o painel da direita, e a imagem da questão usa esse espaço: no notebook, 81 de 187 questões aparecem inteiras; hoje são 46. Em cerca de uma em cada oito a imagem fica menor que hoje, porque passa a caber inteira em vez de rolar.

Imagens em `telas/`: `prlA-note` (antes) e `prlD-*` (depois), do pacote da proposta. As outras estão no histórico do ramo `atelie-print-responder-ao-lado`.

- Prioridade da tela: 1. a questão (a imagem); 2. as letras e o "Confirmar"; 3. a dica.
- Recontado com o conteúdo de 31/12, 21h, em 186 questões com imagem (eram 187 na proposta; uma saiu da amostra):

| Janela | Inteiras ao abrir | Maior | Igual | Menor |
|---|---|---|---|---|
| 1366 x 657 | 46 → 81 | 32 | 131 | 23 |
| 1366 x 768 | 78 → 117 | 46 | 106 | 34 |
| 1440 x 900 | 120 → 145 | 68 | 97 | 21 |

- Nenhuma que aparecia inteira ao abrir deixa de aparecer. Ao responder, a imagem cede a altura da linha de "Próxima questão" (cerca de 45 px de largura); a última alternativa deixava de caber em duas questões na medida da proposta e em nenhuma na recontagem.
- Menor tamanho: perto de 60% do tamanho de leitura ao abrir e 50% depois de responder.
- Referências: a "forma 2" do simulado, aprovada em 27/11/2026, e a prova digital do SAT, com a questão de um lado e a resposta do outro. No 21st não havia nada de prova com imagem que servisse.
- Revisor à parte, última passada: "pode ir ao ar". Acertado depois dele: recarregar ou voltar a uma questão já respondida reabria 13 de 80 imagens maiores e cortadas; agora as 81 continuam inteiras ao responder e ao recarregar. Fica: na questão com a dica mais comprida (P870bab7) já respondida antes, em 1366 × 657, a dica rola 37 px por dentro.
- Regra no `DESIGN.md`, "Questão com imagem no computador: as letras ficam ao lado".
