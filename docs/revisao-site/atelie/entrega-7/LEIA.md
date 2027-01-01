# Entrega 7: os sete defeitos da questão com as letras ao lado da imagem

Lista de origem: `docs/coordenacao/em-espera/print-responder-ao-lado/defeitos-dos-revisores.md`. Ramo `atelie-print-consertos`.
Antes = `c1bbbf06a` (a entrega com os defeitos). Depois = este ramo. Fotos lado a lado: `claro.jpg` e `escuro.jpg` (1366x657).

## Medida, com as mesmas questões nos dois sites

30 de Matemática e 10 de cada outra matéria (109 medidas; a 110ª conferida à mão). Cada número é "antes → depois".

| O que acontecia | 1366x657 | 1366x768 | 1440x900 | 1280x720, menu fechado |
|---|---|---|---|---|
| Recarregar muda a largura (mais de 3 px) | 4 → 0 | 1 → 0 | 4 → 0 | 3 → 0 |
| Voltar por "Questão anterior" muda a largura | 4 → 0 | 4 → 0 | 1 → 0 | 5 → 0 |
| Ao voltar, a imagem aparece de um tamanho e se mexe (de 90) | 71 → 0 | 75 → 0 | 75 → 0 | 76 → 0 |
| "Ampliar" e "Fonte" à vista antes e escondidos depois da resposta | 16 de 41 → 0 | 19 de 61 → 0 | 12 de 84 → 0 | 13 de 47 → 0 |
| "Ver em texto" à vista antes e escondido depois | 13 → 4 | 14 → 5 | 23 → 0 | 16 → 6 |
| Questão inteira antes e cortada depois | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |

- Clique duplo em "Próxima questão" (90, 130 e 250 ms, 1366x657 e 1440x900): agia na questão nova em 37 de 84; agora em 0 de 84. O clique normal continua valendo.
- Dica mais comprida (`mat P870bab7`, 1366x657, com o aviso "Você já respondeu"): mostrava 183 de 220 px; agora os 220, com letras e "Confirmar resposta" à vista.
- Classe `sem-respiro`: a questão seguinte não herda mais. Tecla `H`, letra e Enter: confirma (antes reabria a Teoria).

## O que custa

Para "Ampliar" e "Fonte" nunca sumirem, a imagem encolhe um pouco mais depois da resposta (`fis P4bd9fa8f`, 1366x657: 288 → 229 px). A regra
também diz "até 50% da escala de leitura", e as duas frases nem sempre cabem juntas. A escolha:

- "Ver em texto" só fica à vista enquanto a letra está em 50% ou mais; daí em diante ele fica a uma rolagem de 24 px.
- "Ampliar" e "Fonte" ficam sempre, mesmo quando a letra passa de 50% para baixo. Isso acontece em poucas: de 150 questões por janela, 9 em
  1366x657 (a pior, `qui P3d452da7`, para em 41%), 4 em 1366x768, 6 em 1280x720 e nenhuma em 1440x900. Com a letra pequena, o botão que
  amplia é justamente o que não pode sumir.
- Outras imagens já abrem abaixo de 50% antes da resposta, porque são largas demais para a coluna (`qui Paf67083b`, 39%). Isso é anterior a esta entrega.

## Testes

`app/src/testes/printLargura.test.ts`, 5 testes: o pé continua à vista, "Ver em texto" não passa do piso, recarregar mantém a largura mesmo antes de a imagem
chegar, a questão nova não herda nada da anterior, e o clique duplo não age nela. Quatro falham no código com os defeitos; o do piso falha na primeira versão do conserto.
