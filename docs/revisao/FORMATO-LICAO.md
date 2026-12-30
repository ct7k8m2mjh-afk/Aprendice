# Formato das folhas do livro de revisão

Vale para toda página do livro de revisão (Matemática primeiro). O desenho foi aprovado pelo dono em 22/12/2026 (`rev-fichario-organizado`); o porquê de cada parte está em `docs/revisao-site/atelie/revisao-livro/fichario/ORGANIZACAO.md`.

O dono recusou as versões anteriores porque estavam **confusas**: "ESTUDE COMO ORGANIZER TODO O CONTEUDO ANTES DE FAZER O DESING". E pediu: "voce precisa ter certeza que a revisao sera entendida pelo usuario". Por isso toda página tem **as mesmas partes, na mesma ordem**, e só o que ensina.

## Onde ficam os arquivos
| O que | Arquivo |
|---|---|
| Tópico (uma a quatro páginas duplas) | `docs/revisao/mat/folhas/<ID>.json` |
| A figura de cada página | `docs/revisao/mat/folhas/figuras/<ID>.mjs` (2.ª página: `<ID>-2.mjs`; 3.ª: `<ID>-3.mjs`) |
| Lição com mapa, paradas e Confira | `docs/revisao/mat/licoes/<ID>.json` |

O `<ID>` é o do tópico em `docs/revisao/mat/geral.json` e **não muda**: é a chave do progresso do aluno (princípio 7).

**Para a busca achar a página:** o título de cada página já é achado e abre nela. Palavra que o aluno procuraria e não está no título vai no `geral.json`, no tópico: em `busca` (o tópico inteiro) ou em `busca_paginas` (só uma página: `{ "3": ["custo e receita"] }`). Ao criar uma página nova, acrescente os termos dela.

## A página dupla: `{ "id": "M01.1", "folhas": [ FOLHA, … ] }`
À esquerda o aluno **entende**; à direita ele **usa**.

| Campo | O que é | Limite |
|---|---|---|
| `titulo` | o nome do assunto | cabe em uma linha (até uns 32 caracteres; o título do tópico, se couber) |
| `ideia` | lista de 1 ou 2 frases curtas: o que é e para que serve | até 4 linhas no total |
| `regra` | a única caixa azul: `conta` (fórmula à mão), **ou** `txt` (frase para guardar), **ou** `tabela`; e `nota` opcional (o que é cada letra) | 1 fórmula, ou 1 frase, ou 1 tabela |
| `fig` | a ideia desenhada (ver "A figura") | 1 |
| `porque` | opcional: `{ "tit": "Por quê", "txt": ["…"], "conta": "…" }`: de onde vem a regra, em palavras | até 3 linhas |
| `tabela` | opcional: os casos da regra: `{ "tit", "cab": [], "lin": [[]], "sem1", "txt", "larga" }` | até 4 linhas |
| `exemplo` | `{ "p": "pergunta", "passos": [ { "faz": "…", "conta": "…" } ] }` | 2 a 5 passos |
| `mais` | opcional: `[ { "tit": "…", "txt": "…" } ]`: um caso que cai em prova | 1 ou 2, até 2 linhas cada |
| `cuidado` | o erro que mais acontece, em uma frase (o site escreve "Cuidado:" antes) | 1 a 2 linhas |

Use `porque` **ou** `tabela` na direita (os dois só se couber). `regra.alta: true` quando a fórmula tem fração com raiz ou duas alturas. `regra.lembrete` (nas paradas de uma lição e nos tópicos: aparece também no painel Véspera): a condição da regra em poucas palavras, que vai ao lado da conta na Folha de véspera. Em tabelas: a 1.ª célula de cada linha é o nome dela (com `sem1: true`, não é); `txt: true` para células em texto; `larga: true` para contas compridas; na tabela dentro da `regra`, `cab` pode faltar e a `nota` vai embaixo dela.

**Tópico grande demais para uma página:** divida em duas (no máximo quatro) páginas duplas, cada uma com um assunto e título próprio. Nunca aperte. O título da 1.ª página pode ser o do tópico; o da 2.ª diz do que ela trata.

## Como escrever
Para um aluno que está vendo o assunto **pela primeira vez** ou que esqueceu tudo:
1. **Português simples, frase curta, fala direta** ("Some tudo e divida pela quantidade"). Nada de "note que", "basta", "é fácil ver", "analogamente".
2. **Toda palavra nova é explicada na primeira vez que aparece**, na mesma frase, e vai em `**negrito**`. Toda letra da fórmula é explicada na `nota`.
3. **A regra vem antes do exemplo, e o exemplo usa a regra da página**, com números pequenos que dão conta redonda.
4. **O exemplo não salta nenhuma passagem.** O `faz` diz o que fazer e por quê; a `conta` mostra. Se tira raiz, a raiz aparece; se passa para o outro lado, a linha antes e a depois aparecem.
5. **O que é passo não fica no "Cuidado"**: quem lê com pressa pula o aviso.
6. **A figura, o exemplo e a regra conversam**: mesmos números ou mesmas letras quando der.
7. **Só o que ensina.** Nada de "cai na prova", ano, contagem, dica de estudo, pergunta ao aluno ("entendeu?"), convite para treinar, link.
8. **Não perca conteúdo**: todos os `pontos` e a `pegadinha` do tópico em `geral.json` têm de estar na página (reescritos). Se um ponto está errado ou incompleto, corrija e avise no relatório. Pode acrescentar o que a prova cobra e falta, se couber.
9. **Zero erro.** Toda conta é conferida por programa. Condições não se omitem (a ≠ 0, x > 0, "só no triângulo retângulo", ângulo em radianos…).
10. Sem emoji, sem travessão no meio da frase, sem fração na linha ("3/5"), sem "÷" onde cabe fração.

## Marcas do texto
Valem em todo campo:
- `$…$` conta em LaTeX: fração `$\frac{a}{b}$` (o site empilha), raiz `$\sqrt{x}$`, expoente `$x^{n}$`, índice `$a_{n}$`. Ponha entre `$…$` **frações, raízes, expoentes e índices com letra**; o resto da conta é texto normal: `x = $\frac{3}{9}$ = $\frac{1}{3}$`. Espaço dos dois lados de `=`, `+`, `−`, `·`. "²" e "³" podem ir direto: `x² − 5x`. Dentro de `$…$`, escreva "−" e "·" como sinais mesmo.
- `[r:…]` a **resposta** do exemplo, marcada num tom suave. Todo exemplo tem ao menos uma; só a resposta final (ou cada resposta, se a pergunta pede várias).
- `[n:…]` trecho que não pode quebrar no fim da linha: use em toda conta curta no meio de uma frase: `[n:x = 3]`, `[n:Δ > 0]`.
- `**…**` negrito (palavra nova; no máximo 3 por página). `\n` quebra de linha (só em `faz`, `conta` e `regra.txt`).
- `[cos:…]` terracota e `[sen:…]` azul: a **cor do desenho** (dono, 28/12/2026; ver abaixo).
- `[m:1|2;3|4]` matriz, `[d:1|2;3|4]` determinante, `[b:5;2]` número binomial (5 sobre 2).
- Menos é "−" (U+2212), grau é "°", vezes é "·", decimal com vírgula, milhar com espaço (`1 110`), reais `R$` se escreve `R\u0024`: **use "reais"** (o cifrão abre conta).
- Aspas do português “ ”. Conjuntos: `$\mathbb{R}$` só em conta à mão; em frase, escreva "números reais".

## A cor do desenho na regra e no exemplo
O dono escolheu "Maior e com a cor do desenho" (28/12/2026, `rev-ideia-regra`): o aluno olha a fórmula e acha sozinho, na figura, o que cada pedaço é. Modelos: M06.3 p.2 e M14.1 p.1.
1. Pinte um termo **só quando ele é uma coisa que está no desenho com aquela cor** (a mesma letra, nome, número ou parte). Se a ligação precisa de explicação, não pinte.
2. Onde: na regra e nas contas do exemplo; na ideia, no `faz` ou na `nota`, só a palavra que dá nome à cor, uma vez. Nunca no título, no `cuidado`, no `mais`, na pergunta nem dentro de `[r:…]`.
3. A mesma coisa tem a mesma cor na página inteira, e uma cor nunca significa duas coisas. Pintou na regra, pinte o número correspondente no exemplo.
4. No máximo dois termos com cor por linha; sinais, parênteses e vírgulas ficam na cor normal. Nunca a conta inteira.
5. A marca vai por fora de `$…$`: `[sen:$a_{1}$]`. Se só um pedaço da fração tem cor, deixe a fração sem cor.
6. Na figura, a linha que repete a conta pinta os mesmos termos: `<tspan style="fill:var(--lv-sen)">…</tspan>`.
7. Figura em que a cor só enfeita ou marca a resposta não pede cor na regra.
8. Se o desenho usa a mesma cor para duas coisas, não pinte a regra e não mude o desenho: cor de desenho é mudança visual, que o dono aprova antes.

## A figura
Desenho próprio, em `figuras/<ID>.mjs`, com as peças de `figuras/ferramentas.mjs` (leia as notas dele). O arquivo exporta:
```js
import { W, texto, seg, area, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Frase que descreve a figura para quem não vê.';
export const alturas = [390, 300];   // múltiplos de 30, da maior para a menor; entra a maior que couber
export const desenho = (H) => { /* devolve o SVG para a altura H */ return ''; };
```
Depois: `node app/scripts/figuras_folha.mjs <ID>` (põe o desenho no JSON).
- A figura **mostra a ideia**, não enfeita: o aluno tem de entender a regra só de olhar para ela.
- Largura 668; o miolo vai de x = 44 a x = 596 e o meio é x = 320. Eixos, bases e topos caem na pauta (`pauta(y)`); os nomes sentam nela (`texto` já faz isso).
- Poucos nomes, perto do que nomeiam, letra `'m'` nos principais. Duas cores no máximo: azul da matéria e terracota. Nada de sombra, gradiente ou 3D falso; em sólidos, as arestas de trás são tracejadas (`f-pj`).
- Proporções verdadeiras: 30° é 30°, a reta passa onde diz, a coluna 6 é o dobro da 3. Calcule as coordenadas; não chute.
- Alturas: a maior entre 270 e 420, a menor que ainda se lê bem (180 a 300). A folha esquerda tem espaço para cerca de 645px no total (título 60, cada linha de texto 30, caixa da regra 45 a 250).

### A figura em que a matemática acontece (cena)
Pedido do dono em 29/12/2026: "conforme os movimento de cada informação vai acontecendo a explicação vai aparecendo juntamente na sequencia e tempo correto". O arquivo da figura vira uma cena quando exporta também `cena`, `roteiro`, `numeros` e `linha`; a página toca, com o botão numa pauta no pé e a frase dentro do desenho (nas cenas antigas, também no pé; `app/src/ui/revisao-livro/folha/FiguraCena.tsx`). O último quadro **é** a figura pronta: sai do mesmo `desenho`.
```js
import { texto, mao, some, acende } from './ferramentas.mjs';
import { monta } from './tempo.mjs';            // sólidos: também './solido.mjs'
export const cena = 'M11.1-2';                  // o nome do arquivo, sem .mjs
export const desc = '…'; export const alturas = [390, 330, 270];
export const numeros = () => ({ aresta: 3, face: 9, total: 54 });   // todo número escrito, saído da conta
export const roteiro = {
  comeco: { tampa: 0, aTampa: 0, aFaces: 0, soma: 0 },
  momentos: [
    { fala: 'A tampa levanta.', luz: { aTampa: 1 }, move: { tampa: { ate: 90, em: 1.1 } } },
    { fala: ['As 6 faces', { com: 'soma', t: ' somam {total} cm².' }], luz: { aFaces: 1 }, move: { soma: { ate: 1, em: 0.4 } } },
  ],
};
export const linha = monta(roteiro, numeros);
export const desenho = (H, E = linha.fim) => '…';                    // E: os valores do roteiro naquele instante
```
- Ninguém escreve o segundo em que algo acontece: só durações, atrasos dentro do momento e valores finais. Os tempos saem de `figuras/tempo.mjs` (o cabeçalho explica `luz`, `sai`, `move`, `apos`, `depois`, `reto`).
- **Ritmo (dono, 29/12/2026):** o que só se move, sem frase nova nem conta, é rápido (até 0,8 s; uma volta inteira, até 1,8 s). A conta é devagar: aparece passagem por passagem, e cada linha pronta fica parada na tela pelo menos 1,6 s antes de qualquer outra coisa andar (2,2 s antes de sair). No roteiro, a trilha que escreve conta leva `conta: true`.
- **O número primeiro no desenho, depois na conta (dono, 30/12/2026):** "Você precisa tirar o numero do grafico" e "Tem que aparecer primeiro no grafico e depois na equacao ou ao mesmo tempo". O número acende no desenho, sai dele (`viaja`) e só então entra na conta; o lugar vazio da conta só aparece quando ele já saiu. Um resultado que também está no desenho (o y de um ponto) se escreve nos dois na mesma hora. Nunca da conta para o desenho: `cenasLivro.test.ts` acusa. Resultado de passagem (3 · 2 = 6) nasce na conta.
- De 4 a 8 momentos, até 50 s, frase de uma linha com até 38 letras e uma ideia só. A frase diz o que vai se mover; o resultado entra na frase junto com o desenho (pedaço com `com`).
- Conta dentro do desenho à mão (`mao`); medidas e nomes com `texto`. A peça da vez fica mais forte (`acende`), sem contorno grosso, brilho nem sombra.
- Um botão só, "Assistir de novo", sem pausa (dono, 29/12/2026). Aprovadas em 30/12/2026 e modelo para as próximas: `M11.1-2` (o cubo que se abre) e `M11.3-2` (o cone).
- **Todo número de uma conta sai, à vista, do desenho** (dono, 30/12/2026, sobre o gráfico: "Você precisa tirar o numero do grafico, mesmo com a linha nao consigo compreender muito bem de onde os numeros da equacao vieram"). Vale para as cenas novas.
- `node app/scripts/figuras_folha.mjs <ID>` grava o desenho e as frases no JSON e copia a cena para `app/src/ui/revisao-livro/folha/vivas/`. Os testes de todas as cenas: `CENA=<nome> npx vitest run src/testes/cenasLivro.test.ts`; os de uma só vão em `app/src/testes/cena-<nome>.test.ts`.

### O desenho e a frase da cena (dono, 30/12/2026)
"NAO desenhe apenas riscos e cores eu quero DESENHO REAL" · "Nao é realista. É 2D" · "voce ira precisa desenhar uma agua, pesquisa referencia desenho agua 2D, e assim adiante para tudo o que voce precisa". Modelo aprovado: `M05.3-2` (o vaso).
- **Referência antes de desenhar**, uma linha por objeto em `docs/revisao/mat/cenas/OBJETOS-2.md`: o que pesquisou, link, o que tirou dali, como se mexe.
- **Ilustração 2D, como nos flashcards:** contorno fino marrom-escuro, cor chapada, uma sombra e um brilho por peça, luz de cima à esquerda, fio claro por fora no tema escuro. Objeto como ele é, com a medida certa: se a conta fala em dobro, o desenho tem o dobro.
- **O que se mexe sozinho é peça separada** (`figuras/ilustra.mjs`; lista em `export const pecas`). O que muda de forma a cada quadro (jato, onda) é desenhado pela cena, nas cores das peças. Eixos, linhas, números e contas continuam por cima, feitos pelo programa.
- **A frase fica ao lado do que muda** (`figuras/nota.mjs`; a cena exporta `nota(H, e, { z, extra })`): à mão, com seta, 26 px ou mais na tela, até 6 palavras, em dois pedaços. Não encosta em nome, linha, peça nem número que viaja. Se tiver de ficar longe da parte de que fala, ela diz o nome da parte e fica sem seta.
- **Espaço dentro da nota e entre coisas** (dono, 30/12/2026: "quando os textos ficam muito separados isso da um aspecto puluido visualizando em um todo"): as linhas da mesma frase são um bloco só, com 26 px na tela na de cima, 1,15 vez isso na de baixo e entrelinha de 0,82 da letra de baixo (`tamanhos`, em `nota.mjs`; prancha em `docs/revisao/mat/cenas/referencias/prancha-espacos.jpg`); número e unidade têm o espaço de uma palavra; entre coisas diferentes, pelo menos o dobro do espaço de dentro.
- **Prova antes de mostrar:** um agente que não conhece a cena vê um quadro sem texto e diz o que está acontecendo; o desenho ao lado de `cenas/referencias/estilo-2d-aprovado.jpg` parece da mesma mão.

## Conferir (obrigatório antes de entregar)
```
cd app
node scripts/figuras_folha.mjs M01.2
SITE=http://localhost:5198 node scripts/confere_folhas.cjs --fotos <pasta> M01.2
```
O programa mede em 1440×900, 1280×800 e 1366×657: o que passa da folha, o que sai da caixa ou da pauta, nomes da figura cobertos. Tem de dizer `TUDO CERTO`. Depois **abra as fotos e olhe**: alinhado, nada coberto, sem vazio grande, figura clara. Se sobrarem mais de 150px à esquerda, aumente a figura (mais uma altura em `alturas`).

## A lição com paradas (`licoes/<ID>.json`)
```
{ "id", "materia", "capitulo", "titulo", "resumo": "Aqui você aprende a …", "antes": [{id, titulo}], "depois": [{id, titulo}],
  "grupos": [ { "titulo": "Medir o ângulo", "paradas": ["porque", "radiano"] } ],
  "blocos": [ { "id": "radiano", "pergunta": "O que é 1 radiano, e por que π rad vale 180°?", …FOLHA } ],
  "confira": [ { "p", "alts": [2 a 4], "certa": 1, "porque", "bloco": "radiano", "lugar": 4 } ] }
```
O `id` de cada parada **não muda** (progresso do aluno). No Confira, `lugar` é o número onde a resposta fica guardada: não muda quando a pergunta troca de posição, e pergunta nova ou com outro enunciado ganha um número que nenhuma teve. `pergunta` aparece em "Errei uma questão: o que rever?". Os grupos trazem todas as paradas, na ordem. Primeira lição: `M10.4.json` (Ciclo trigonométrico, 11 paradas); nela as figuras são desenhadas pelo próprio site (`app/src/ui/revisao-livro/folha/figura.ts`), para o aluno arrastar o ponto P.

`python3 app/scripts/revisao.py mat` leva tudo para `app/public/conteudo/`. O teste `app/src/testes/folha.test.ts` confere todos os arquivos.
