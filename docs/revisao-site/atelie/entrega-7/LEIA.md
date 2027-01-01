# Entrega 7: os defeitos da questão com as letras ao lado da imagem

Lista de origem: `docs/coordenacao/em-espera/print-responder-ao-lado/defeitos-dos-revisores.md`, com a regra do item 4 mudada pela coordenação em 01/01/2027
("legível primeiro") e o caso das larguras diferentes a cada carga. Ramo `atelie-print-consertos`. Antes = `c1bbbf06a` (a entrega com os
defeitos). Depois = `3411bec21`. Fotos lado a lado: `claro.jpg` e `escuro.jpg` (1366x657).

## Medida

109 questões (30 de Matemática, 9 ou 10 de cada outra matéria), as mesmas nos dois sites. O "antes" foi medido com a barra de rolagem escondida; o "depois", com ela
à vista, como nos computadores comuns (é o caso mais difícil: com a barra à vista apareceu um tremor que os testes de sempre não mostravam).

| O que acontecia | 1366x657 | 1366x768 | 1440x900 | 1280x720, menu fechado |
|---|---|---|---|---|
| Recarregar muda a largura (mais de 3 px) | 4 → 0 | 1 → 0 | 4 → 0 | 3 → 0 |
| Voltar por "Questão anterior" muda a largura | 4 → 0 | 4 → 0 | 1 → 0 | 5 → 0 |
| Ao voltar, a imagem aparece de um tamanho e se mexe (de 90) | 71 → 2 | 75 → 2 | 75 → 1 | 76 → 1 |
| A imagem treme depois de recarregar | 0 | 0 | 0 | 0 |

As que ainda se mexem ao voltar são as da largura da coluna inteira: 10 px, uma vez só, quando a barra do cartão aparece (580 → 570).

## Depois da resposta: legível primeiro

| Escala depois da resposta | 1366x657 | 1366x768 | 1440x900 | 1280x720 |
|---|---|---|---|---|
| Abaixo de 55% | 15 | 15 | 8 | 8 |
| ... e que não estava assim antes de responder | 0 | 0 | 0 | 0 |
| "Ampliar" e "Fonte" à vista antes | 41 | 61 | 86 | 47 |
| ... e a uma rolagem curta depois | 11 | 12 | 6 | 7 |
| Questão inteira antes, e rolando no mesmo tamanho depois (nem a 55% caberia) | 7 | 9 | 3 | 8 |

Prova de que nada some à toa: nas 71 medidas em que "Ver em texto", o pé ou parte da questão ficou para rolar, a imagem foi posta a 55% na página aberta. Em nenhuma caberia.

As 15 e as 8 abaixo de 55% já abriam assim: são imagens largas demais para a coluna (`qui Paf67083b`, 39%). Não é desta entrega.

## O resto

- Clique duplo em "Próxima questão" (90, 130 e 250 ms, duas janelas): agia na questão nova em 37 de 84; agora em 0 de 84.
- Dica mais comprida com o aviso "Você já respondeu" (`mat P870bab7`, 1366x657): mostrava 183 de 220 px; agora inteira, com letras e "Confirmar resposta" à vista.
- A mesma largura em toda carga: `his P4274fd73`, 1280x720 com o menu fechado, 475 px em todas (a 60% ela precisaria de 356 px, e cabem 352: rola, como no ar).
- `sem-respiro` não passa para a questão seguinte. Tecla `H`, letra e Enter: confirma.
- Percurso de aluno em 13 questões, três janelas: Enter preso, recarregar, Teoria e voltar, trocar o tema, seta, sair e voltar, tela cheia. Sobra uma diferença:
  `fis P5a8e1671`, responder e só depois abrir a tela cheia dá outro tamanho (408 em vez de 492 px em 1440x900), as duas legíveis.

## Testes

`app/src/testes/printLargura.test.ts`, 9 testes: os três casos de "legível primeiro", o pé à vista quando cabe, a barra de rolagem, recarregar antes de a imagem chegar,
a mesma largura em toda carga, nada herdado da questão anterior e o clique duplo.

## Borrão e auditoria

`borrao.jpg` (`fis P4d26913b`, 1366x657, depois de responder). Prioridade para o aluno: 1. a resposta correta; 2. por que errei; 3. a questão; 4. "Ampliar" e "Fonte".
No borrão aparecem primeiro o botão laranja "Ver a resposta" e o bloco "Por que eu errei"; esta entrega não mexe neles. Lighthouse: 100 em acessibilidade, antes e depois de responder.
