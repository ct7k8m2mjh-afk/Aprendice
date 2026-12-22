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

**Parada em 22/12/2026, a pedido:** o dono pediu mudanças no Fichário, e a distribuição das folhas (tamanho do texto, espaço, o que fica grande e o que fica pequeno) vai mudar. O que é estrutura continua valendo; o que é medida será refeito com o desenho novo.

| Etapa | Estado | O que falta ou o que muda |
|---|---|---|
| a. Lógica e testes: parada lida, marca-texto, fichas da véspera, roteiro | **Feita** | Continua valendo. O trecho marcado só muda de lugar se for comprido o bastante para ser reconhecido (9 letras no mesmo parágrafo, 20 em outro) e nunca é achado dentro de outra palavra. Sem lugar certo, a marca fica guardada e não aparece. |
| b. Estrutura e estilo: papel, argolas, cabeçalho, abas, fichas | **Feita** | A estrutura vale. As medidas em `fichario.css` mudam com o desenho novo. |
| c. Parada: passo a passo, seção inteira, exemplo, continuação, caixas de apoio | **Feita** | Igual ao protótipo das rodadas 5 e 6. A distribuição (`folga.ts`, `plano.tsx`) muda com o desenho novo. |
| d. Mapa, tópico sem lição, Confira e Véspera | **Feita, com telas ainda não aprovadas** | O protótipo não tem o Confira nem os tópicos sem lição além de Frações e decimais. O que foi composto para eles está abaixo e precisa do Aprovo do dono. |
| e. Figura do ciclo | **Feita** | Igual ao `ciclo.js` da rodada 6. Continua valendo. |
| f. Comparação final com o protótipo | **Pela metade** | Feita no claro, nas três janelas, antes dos últimos ajustes do cabeçalho comprido e do respiro do "−". Não feita: a comparação no escuro e a conferência final das 266 telas, nos dois temas. Só vale refazer com o desenho novo. |

### Composto na montagem, sem desenho no protótipo

- **Confira, folha da direita.** Antes da resposta, a figura fica livre, sem mostrar nenhum valor. Depois dela, a figura faz o movimento da pergunta (`apoio.ts`, `confira`), embaixo da resposta e do porquê. No resultado, cada pergunta traz o porquê, e a folha da esquerda traz o "Guarde" das paradas de onde elas vieram.
- **Tópicos sem lição (112).** O espaço que sobra se divide por igual entre os pontos. No fim do capítulo, se a folha ainda ficar vazia, entram os tópicos do capítulo seguinte.
- **Contas dos pontos, à mão.** Foram corrigidos o índice da raiz, que aparecia como "√[n]a", o traço de cima (dízima, complementar, média) e a altura de "√", "θ", "≥" e "≤".

## Regras que valem em todas as etapas

- Nada salvo é apagado nem reescrito. Os ids não mudam.
- R8: a folha não mostra "Na prova", datas, contadores, número de página, título corrido, pontinhos nem roteiro.
- R9: não existem "Entendi" nem "Ainda não".
- A aba Revisão é só conteúdo: nenhum botão abre questão ou treino.
