# Fichário ajustado: revisão independente, rodada 5

Revisor que não fez o trabalho. Data: 22/12/2026. Só computador: 1440×900, 1280×800 e 1366×657, claro e escuro.
Nenhum arquivo do protótipo foi alterado. As provas estão em `revisor/a5/`.

**Versão revisada.** O texto mudou duas vezes durante a revisão (01:46 e 01:53). As medidas valem para a versão de 01:53, com `../comum/conteudo.js` de hash `ab183c43…` (`a5/hash-revisado.txt`). No fim, o protótipo ainda era essa versão. Se o texto mudar de novo, refaça as medidas das paradas mudadas.

## Resultado

**0 altos, 2 médios, 6 baixos. Ainda não está pronto para a página de aprovação: faltam M1 e M2.** Os dois nasceram nesta rodada. Testei a correção dos dois numa cópia, fora do protótipo, e ela funciona.

M1 a M4, B2, B4, B5, B7 e B8 da revisão anterior estão corrigidos. O B3 está corrigido no que coube.

## 1. Itens médios

### M1. Na leitura ao lado da figura, o valor do seno encosta no "cos"
- **O que se lê:** "sen = −√3/2 cos = 1/2", com "√3/2 cos" junto, como se fosse um produto. Na parada 6, "sen (−)cos (+)".
- **Telas:** 45 telas, claro e escuro.
  - 1440: folha do exemplo das paradas 8 (é a tela `?t=exemplo`) e 10.
  - 1280: parada 7 (passos 2 e 3, folhas A e C) e folha do exemplo das paradas 8, 9 e 10.
  - 1366: parada 6 (passos 3 e 4 e seção inteira), parada 7 (igual a 1280), parada 8 (passos 6 a 9) e folha do exemplo da parada 9.
- **Medida:** 5,4 px entre a fração e "cos" (3,1 px na parada 6). Na rodada 4 eram 17,4 px (15,1 px na parada 6). Com a leitura embaixo da figura, são 20 px.
- **Prova:** `M1-leitura-colada-rodada4-em-cima-x-agora.jpg` e `tela-texemplo-1440-claro.jpg`.
- **Causa:** `estilo.css`, linha 518: `.c-leg .c-cs>.c-cos{margin-right:12px}`. A folga ficou no "cos", que agora vem por último.
- **Correção testada:** trocar `.c-cos` por `.c-sen` nessa linha. A distância volta a 17,4 px e nada mais muda (`correcao-testada-M1-e-M2.jpg`, em cima).

### M2. Parada 7 em 1440: lê-se "sen P" no alto da figura
- **O que se lê:** o nome do ponto foi para a linha de cima, logo depois do nome do eixo: "90° | sen P". É o mesmo tipo de defeito do "A cos", que os três alunos leram como uma coisa só.
- **Telas:** 1440×900, claro e escuro: seção inteira, passo 3 aberto direto e fim do "Tocar de novo". As fotos para os alunos são da seção inteira em 1440.
- **Medida:** 13 px entre "sen" e "P", na mesma linha (o "A cos" também tinha 13 px). Ao arrastar para 65°, são 7 px. O "P" fica uma linha acima do ponto.
- **Prova:** `M2-sen-P-1440-claro-e-escuro.jpg` e `tela-p7tudo1-1440-claro.jpg`.
- **Causa:** `ciclo.js`, na escolha do lugar do "P" (comentário "rodada 5: na linha de cima, o 'P' também pode ficar do lado do ponto"). Ela só evita encostar no "sen"; não pede distância.
- **Correção testada:** exigir 24 px do "sen" nessa linha. Se não houver, pôr o "P" dentro do círculo, à direita do tracejado, uma linha abaixo do ponto. Os nomes 60°, 45° e 30° e os três fios continuam (`correcao-testada-M1-e-M2.jpg`, embaixo). Só exigir os 24 px não basta: o "P" cai sobre o fio de 45° e apaga esse nome.
- **Ao refazer:** no arrasto da cópia, em 85° o "P" encostou de leve num traço. Confira as faixas de grau em grau.

## 2. Itens baixos

| Item | Tela, janela | O que acontece | Causa e sugestão |
|---|---|---|---|
| **B1. O exemplo desce 4 pautas no fim** | Parada 2, passo 5 para 6, 1366 | Pior do que o AJUSTE diz (1 pauta). Entra "Da parada anterior" em cima, o exemplo desce 128 px e a ficha de fórmulas some. Além disso, "Multiplicar: numerador com numerador…" não aparece mais em nenhuma tela do exemplo em 1366. A tabela da seção 4 do AJUSTE ficou desatualizada. Prova: `b1-p2-1366-passos-4-5-6-e-secao.jpg`. | O passo 1 novo ocupa duas linhas. Não pôr "Da parada anterior" no último passo se ela não estava nos passos anteriores. |
| **B2. "1)" e "3)" sozinhos no fim da linha** | Parada 8, folha C: "1)" em 1280 e "3)" em 1366. Em 1440, "3)" só no passo 4 | O número do passo fica numa linha e a frase começa na outra. Prova: `quebras.txt`, `tela-p8tudo1fC-1280-claro.jpg` e `tela-p8tudo1fC-1366-claro.jpg`. | Prender o número à primeira palavra (espaço que não quebra). |
| **B3. Parada 8 mais cheia em 1440** | Folha do texto, 1440 | É o B6 anterior, um pouco pior: 18 linhas seguidas sem respiro (eram 17). No passo 5 a letra cai de 17 para 16,5 px. Nada é cortado. Prova: `tela-p8tudo1-1440-claro.jpg`. | Dividir em folha A e folha C também em 1440, como nas outras janelas. |
| **B4. A figura não mostra um nome que o texto usa** | Parada 8, exemplo: sem "α" em 1440 (150° e 210°) e em todos os passos em 1280 e 1366. Parada 10: sem "sen" no cateto em pé em 1280 e 1366 (passo 3 e seção inteira) | A leitura diz "α (ângulo espelho): 30°" e o arquinho está sem nome. Já era assim na rodada 4, mas não está na lista do que não coube. Prova: `rotulos-e-leituras.txt` e `tela-p8tudo1fB-1280-claro.jpg`. | Falta de espaço. Aceitável; registrar na seção 4. |
| **B5. "P" longe do ponto ao arrastar** | Parada 6 em 1366 de 25° a 85°. Em 1280, a partir de 65° | O nome vai para o outro lado do eixo, no alto ("P \| sen"), e o ponto fica sem nome por perto. Só acontece ao arrastar ou no meio da animação. Já era assim na rodada 4. Prova: `b5-arrasta-P-agora-em-cima-x-rodada4.jpg`. | A linha do nome do quadrante é proibida para o "P". Dá para usar o lado de dentro do círculo, como no M2. |
| **B6. Dois "y" na mesma barra** | Parada 5, passo 4 e fim do passo a passo (270°), três janelas | As duas barras do seno coincidem no eixo, e cada uma leva o seu "y", um em cima do outro. Prova: `b6-fim-passo-a-passo-p4-p5-p6.jpg`. | Com o ponto sobre o eixo vertical, mostrar um "y" só. |

## 3. O que a rodada 5 disse ter corrigido

| Item | Situação | Medida e prova |
|---|---|---|
| M1 anterior, "ponto espelho" colado | Corrigido | "espelho" a mais de 24 px da leitura em todas as telas. `tela-texemplo-1440-claro.jpg` |
| M2 anterior, θ sumido | Corrigido | θ à vista em todos os passos e folhas da parada 5, nas três janelas. `tela-tlicao-1366-claro.jpg` |
| M3 anterior, "A cos" | Corrigido | Nenhum par "A" e "cos" a menos de 24 px. `tela-p6tudo1-1366-claro.jpg` |
| M4 anterior, radicais na parada 7 | Corrigido | "Dividir" e √a · √b ao lado do parágrafo que usa a conta, nas três janelas e nos dois modos. `tela-p7tudo1-*` |
| B2, cor de "1 raio" e "L" | Corrigido | "L" na cor exata do arco; "1 raio" no verde do arco, escurecido para ler. |
| B3, "L" e "r" | Corrigido no que coube | "L" junto do arco e "r" no raio em todas as telas com figura. `tela-p3tudo1fB-1440-claro.jpg` |
| B4, "143,1°" | Corrigido | A parada 10 não mostra ângulo em nenhuma tela. |
| B5, palavras coladas | Corrigido | De 3,4 a 8,1 px entre a letra à mão e a palavra ao lado. |
| B7, "cos" longe de "210°" | Corrigido | Nenhuma linha termina em sen, cos, tg ou sinal. `quebras.txt` |
| B8, "Escrever de novo" | Corrigido | O risco vem depois da conta, e o valor novo, depois do risco. `ok-B8-escrever-de-novo.jpg` |

## 4. O que conferi e está certo

- **Texto novo das paradas 5, 8 e 9:** cabe em todas as folhas (A, B e C), no passo a passo e na seção inteira, nas três janelas. O movimento da figura combina com os parágrafos 4 e 5 da parada 8 (225° e 180°). O risco da parada 9 saiu. Nenhuma sobra dele aparece.
- **261 telas por tema** (85, 88 e 88):
  - nada cortado, fora da folha ou com texto sobre texto;
  - nenhuma rolagem e nenhum botão coberto;
  - no máximo 5 pautas vazias;
  - nenhum erro no console.
- **Sobras proibidas:** nenhum "Na prova", data, contador, "Entendi" ou "Ainda não", em texto ou rótulo escondido. "Errei uma questão", no mapa, é o nome do botão.
- **Rótulo sobre traço**, medido pela tinta das letras, em todas as telas e arrastando o P por 36 ângulos em cada figura: só o pé de "A", "A(1, 0)" e "P" toca a linha do eixo quando eles ficam apoiados nela, como o texto na pauta.
- **Pauta:** desvio de 0,00 px.
- **Animações:** andei pelas 10 paradas com o "Continuar", nas três janelas.
  - Todas param. Todos os passos chegam ao mesmo desenho da tela aberta com "reduzir movimento".
  - Exceção normal: no fim das paradas 4 a 7, a figura fica no ângulo do último parágrafo.
- **Acessibilidade:** axe-core com 0 violações em 84 telas, claro e escuro. O foco muda a imagem em todos os elementos que conferi.
- **Abas Confira e Véspera:** o Confira está parado neste exemplo, e o quadro da véspera abre certo.

## 5. Limites desta revisão

- A varredura no escuro foi feita antes da mudança de 01:53. Depois dela, refiz no escuro as fotos das paradas 2, 4, 8 e 9 e a acessibilidade. No claro, refiz tudo.
- As animações foram acompanhadas só no claro.
- Lighthouse e desempenho não se aplicam a um protótipo aberto por `file://`. Ficam para a montagem no site.

## Para fechar

Corrigir M1 (uma linha no estilo) e M2 (o lugar do "P" na parada 7). O B2 é rápido e vale ir junto. Depois, basta conferir a leitura ao lado da figura nas paradas 6 a 10 e a figura da parada 7 em 1440, parada e ao arrastar.
