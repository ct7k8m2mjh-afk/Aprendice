# Montagem do Fichário no site (22/12/2026)

O livro de revisão de Matemática (`/m/mat/geral/<tópico>`) passa a ter o desenho e o comportamento do protótipo do Fichário (`prototipo/m2b/`, descrito em `AJUSTE.md`). O código continua em React, com os dados e o progresso de hoje. Só computador: 1440×900, 1280×800 e 1366×657, claro e escuro.

## Como fica o código

- **A estrutura é React; a distribuição das linhas é medida na tela.** Cada folha é um componente. Depois de desenhar, um passo de medida (`fichario/folga.ts`, levado do protótipo) decide o que cabe: o tamanho da figura, os blocos de apoio, as pautas em branco e a letra menor. Ele só mexe em `display`, classes e alturas.
- **As medidas escondidas** (onde o texto se divide entre a folha A e a C, e quais blocos de apoio cabem no passo mais cheio) montam a página esquerda fora da tela, com `renderToStaticMarkup`, e medem.
- **O texto da lição** vira HTML uma vez (`fichario/texto.ts`): fração empilhada, conta que não parte no fim da linha, milhar com espaço fino e "≈" desenhado. As posições do marca-texto continuam as de `textoPuro`.

## O que muda em cada arquivo

| Arquivo | O que muda |
|---|---|
| `logica/revisaoLivro.ts` | Parada "lida": `'ok'` e `'dep'` são lidos como lida (`vistaDaLicao().lida`), `marcaLida` grava `'ok'` só se a parada ainda não tem estado. Sai o passo "abertura do exemplo" e o rótulo dos botões (sempre "Continuar"). Entram o roteiro com folhas (A, C, B), as fichas da véspera (`vesp`, campo novo e opcional) e o marca-texto que procura o trecho nos outros parágrafos da parada. |
| `logica/materiaInteira.ts` | Lição completa = todas as paradas lidas (`'ok'` ou `'dep'`). |
| `testes/revisaoLivro.test.ts`, `testes/materiaInteira.test.ts` | Os testes de "Entendi / Ainda não" passam a descrever a parada lida. Testes novos: marca-texto entre parágrafos, parada 8 com 5 parágrafos, fichas da véspera, roteiro. |
| `estilo/livro.css` | Ficam o topo, a busca, os botões, o sumário, "Errei uma questão", os avisos e o tabuleiro. Sai o desenho antigo das páginas. |
| `estilo/fichario.css` (novo) | Papel pautado, argolas, cabeçalho, abas, fichas, clipe, figura e as telas, com as medidas do protótipo e as classes `lv-`. |
| `ui/revisao-livro/fichario/` (novo) | `pecas.tsx` (linha, cabeçalho, ficha, clipe, argolas, folha, abas), `Fichario.tsx` (a mesa, as medidas e o passo de medida), `folga.ts`, `texto.ts`, `apoio.ts` (os pontos de "Antes você precisa saber" de cada parada: só os números dos pontos; o texto vem de `geral.json`). |
| `ui/revisao-livro/Parada.tsx` | Pergunta, passo a passo, seção inteira, folha do exemplo, folha de continuação, caixas de apoio, palpite, marca-texto, "Tocar de novo". |
| `ui/revisao-livro/Mapa.tsx`, `Resumo.tsx`, `Confira.tsx`, `Vespera.tsx` | As quatro telas no desenho do Fichário, sem "Na prova", sem contadores e sem datas. |
| `ui/revisao-livro/figuras/ciclo.ts` | A figura na pauta, com os rótulos novos do protótipo (`ciclo.js`). |
| `telas/RevisaoLivro.tsx` | A mesa do Fichário no lugar do livro antigo, o contador "Véspera" no topo e as teclas. O sumário, a busca e "Errei uma questão" continuam. |
| `DESIGN.md`, `LEIA.md` | O trecho do livro passa a descrever o Fichário. |

## Etapas (um commit por etapa)

a. Lógica e testes: parada lida, marca-texto, fichas da véspera, roteiro, lição nova.
b. Estrutura e estilo: papel, argolas, cabeçalho, abas, fichas.
c. Parada: passo a passo, seção inteira, exemplo, continuação, caixas de apoio.
d. Mapa, tópico sem lição, Confira e Véspera.
e. Figura do ciclo.
f. Comparação final com o protótipo, tela por tela.

## Regras que valem em todas as etapas

- Nada salvo é apagado nem reescrito. Os ids não mudam.
- R8: a folha não mostra "Na prova", datas, contadores, número de página, título corrido, pontinhos nem roteiro.
- R9: não existem "Entendi" nem "Ainda não".
- A aba Revisão é só conteúdo: nenhum botão abre questão ou treino.
