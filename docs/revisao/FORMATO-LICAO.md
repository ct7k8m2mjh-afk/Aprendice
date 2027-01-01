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

**Toda página tem ao menos uma parte que se guarda** (a `regra`: fórmula, frase ou tabela), e ela é a maior letra da página depois do título (dono: "deixando as com uma fonte maior que as outras para chamar mais atencao", 30/12/2026; "nenhum maior que eles", sobre os títulos, 31/12/2026). Os tamanhos saem do `folha.css`, não do JSON: você escolhe o que vai na `regra`. Se não der para dizer em uma linha o que o aluno leva da página, ela ainda não está pronta.

| Campo | O que é | Limite |
|---|---|---|
| `titulo` | o nome do assunto | curto, até uns 32 caracteres (o título do tópico, se couber); quem parte em duas linhas e duas letras é o site ("Cursiva grande", `DESIGN.md`) |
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
- `[r:…]` a **resposta** do exemplo, com o sublinhado verde à mão. Todo exemplo tem ao menos uma; só a resposta final (ou cada resposta, se a pergunta pede várias).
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
- Poucos nomes, perto do que nomeiam, letra `'m'` nos principais. Duas cores no máximo: azul da matéria e terracota. Nada de sombra, gradiente ou 3D falso na figura parada (a cena ilustrada tem regra própria, abaixo); em sólidos, as arestas de trás são tracejadas (`f-pj`).
- Proporções verdadeiras: 30° é 30°, a reta passa onde diz, a coluna 6 é o dobro da 3. Calcule as coordenadas; não chute.
- Alturas: a maior entre 270 e 420, a menor que ainda se lê bem (180 a 300). A folha esquerda tem espaço para cerca de 645px no total (título de 90 a 180, já com as duas linhas livres embaixo; cada linha de texto 30; caixa da regra 45 a 250).

### A figura em que a matemática acontece (cena)
Pedido do dono em 29/12/2026: "conforme os movimento de cada informação vai acontecendo a explicação vai aparecendo juntamente na sequencia e tempo correto". O arquivo da figura vira uma cena quando exporta também `cena`, `roteiro`, `numeros` e `linha`; a página toca (`app/src/ui/revisao-livro/folha/FiguraCena.tsx`), e o último quadro **é** a figura pronta: sai do mesmo `desenho`. Passo a passo das peças, das fotos e dos testes: `docs/revisao/mat/cenas/GUIA.md`; onde ele disser outra coisa, vale este arquivo.
```js
import { texto, mao, some, acende } from './ferramentas.mjs';
import { monta } from './tempo.mjs';            // sólidos: também './solido.mjs'
import { TELA, letras } from './letras.mjs';
import { aoLado } from './nota.mjs';
export const cena = 'M05.3-3';                  // o nome do arquivo, sem .mjs
export const desc = '…'; export const alturas = [330, 300, 270];
export const numeros = () => ({ x: 1, quadrado: 1, soma: 2, total: 3 });   // todo número escrito, saído da conta
export const roteiro = {
  comeco: { aPonto: 0, conta: 0, sobe: 0 },
  momentos: [
    { fala: ['Troque x por 1:', { com: 'conta', t: ' dá {quadrado}.' }], luz: { aPonto: 1 }, move: { conta: { ate: 1, em: 0.6, conta: true } } },
    { fala: ['Soma fora:', { com: 'sobe', t: ' a altura sobe {soma}.' }], luz: { aPonto: 1 }, move: { sobe: { ate: 1, em: 0.8 } } },
    // … de 4 a 8 momentos; toda fala termina com ponto
  ],
};
export const linha = monta(roteiro, numeros);
export const letra = TELA.nota[0];                                   // 18: é o tamanho que o teste da frase cobra
export const desenho = (H, E = linha.fim, extra = 0, z = 1) => '…';  // E: os valores do roteiro naquele instante; extra: quanto a folha é mais larga que 668; z: quanto ela encolhe a figura
export const nota = (H, { k, pedacos, E }, { z = 1, extra = 0 } = {}) => { const { t1, t2, salta } = letras(z); return aoLado(pedacos, { x: 0, y: 0, t1, t2, salta }); };   // k: o momento
```

**O que a cena ensina**
- **A frase diz o que se faz na conta**, e não o que se faz com o desenho (dono, 30/12/2026: "Eu quero que ensine a equeacao e a resolucao porque voce esta indicando papel VEGETAL”?????"). "Soma fora: a altura sobe 2", nunca "copie", "risque" ou "papel". A resolução aparece inteira, linha por linha, e é a conta resolvida que fica na tela no fim.
- **Objeto só entra quando o problema fala dele** (água e torneira, muro e pedreiros, caixa e bolas). Função, equação, polinômio e logaritmo não ganham objeto inventado: o desenho é o gráfico e a conta.
- **Todo número de uma conta sai, à vista, do desenho, e aparece nele primeiro** (dono, 30/12/2026: "Você precisa tirar o numero do grafico, mesmo com a linha nao consigo compreender muito bem de onde os numeros da equacao vieram" e "Tem que aparecer primeiro no grafico e depois na equacao ou ao mesmo tempo"). O número acende no desenho, sai dele (`viaja`) e só então entra na conta; o lugar vazio da conta só aparece quando ele já saiu. Um resultado que também está no desenho (o y de um ponto) se escreve nos dois na mesma hora. Nunca da conta para o desenho, e `cenasLivro.test.ts` acusa; só o resultado pode voltar a um número que já estava escrito no desenho, como o do eixo em `M05.3-3`. Resultado de passagem (3 · 2 = 6) nasce na conta.
- **A seta e a frase contam a mesma coisa no mesmo instante:** a seta só entra quando a coisa já chegou ao lugar, e o resultado da frase entra junto com o da conta.

**O movimento segue o mundo real** (dono, 30/12/2026: "seguir os movimentos/sequencia de cada dessnhos de acordo com o mundo real"). O traço é 2D; o que é real é o que acontece.
1. Nada se mexe sozinho: cada coisa que anda tem quem a leve.
2. A ordem é a da vida: antes de animar, veja um vídeo ou fotos da ação e escreva a sequência, de 6 a 10 passos, em `docs/revisao/mat/cenas/OBJETOS-2.md`.
3. Peso: começa devagar, acelera e freia; anda em arco; o pesado demora mais; o que cai bate e assenta.
4. Contato: pé plantado não desliza; o objeto na mão acompanha a mão.
5. Nada aparece nem some do nada: quem chega entra andando, quem sai vai embora.
6. Quem espera também vive; um movimento principal por vez, o resto é discreto.

**Ritmo e tamanho do roteiro**
- Ninguém escreve o segundo em que algo acontece: só durações, atrasos dentro do momento e valores finais. Os tempos saem de `figuras/tempo.mjs` (o cabeçalho explica `luz`, `sai`, `move`, `apos`, `depois`, `reto`).
- O que só se move, sem frase nova nem conta, é rápido (dono, 29/12/2026): até 0,8 s; uma volta inteira, até 1,8 s. A conta é devagar: passagem por passagem, e cada linha pronta fica parada pelo menos 1,6 s antes de qualquer outra coisa andar (2,2 s antes de sair). No roteiro, a trilha que escreve conta leva `conta: true`.
- De 4 a 8 momentos, até 50 s, uma ideia por frase, até 6 palavras e 38 letras, com ponto no fim (o teste geral cobra tudo, menos as 6 palavras). Com o camaleão os limites são outros: ver abaixo.
- Um botão só, "Assistir de novo", sem pausa (dono, 29/12/2026). Com "reduzir movimento" no aparelho, a figura abre pronta.

**O tamanho da cena: só aqui**
| O quê | Medida |
|---|---|
| Largura do desenho (`W`) | 668. Na folha baixa a figura fica mais larga que isso: a diferença chega em `extra` |
| Altura (`alturas`) | a maior de 300 a 390, mais as menores que a folha baixa pede, até 240; sempre múltiplos de 30. Comece por 330, que é a do muro, da caixa e da média |
| Pé, para o botão | 30, fora do desenho: o site reserva sozinho (`PE_CENA`) |
| Na tela, com 330 de altura | cerca de 650 × 320 px em 1440×900, 585 × 275 em 1280×720 e 625 × 255 em 1366×657 |

| Letra, em px na tela | Medida | Exceção aprovada antes |
|---|---|---|
| Resultado | **35**, 1,5 vez a conta, como no muro. Nunca acima de 40, para ficar sempre abaixo do título novo da página | a média (`M14.1`): de 40 a 51 |
| Conta | 23 | o vaso (`M05.3-2`): de 20 a 27; a média: de 22 a 27; a caixa (`G20-2`): de 25 a 27 |
| Frase ao lado do que muda | **18 na linha de cima e 21 na de baixo** | o vaso: 26 e 30 (24 e 28 em 1280×720) |
| Número do desenho | 18 | o vaso: de 14 a 18; a média: de 11 a 14, parada |
| Nome do desenho | 14 | o vaso: 13; a média: de 11 a 14 |

Medido na tela em 01/01/2027, nas três janelas do princípio 9. Vale para toda cena nova, em qualquer janela: os tamanhos saem de `TELA`, em `figuras/letras.mjs`; peça-os a `letras(z)`, nunca escreva o número na cena. O resultado não tem papel próprio em `TELA`: é `letras(z).conta * 1.5`. **Nenhum texto é maior que o título da página** (dono, 31/12/2026). Com o título "Cursiva grande" (dono, 01/01/2027; medidas no `DESIGN.md`), a maior letra dele tem quase sempre 38 px ou mais na tela. Quem confere é `ferramentas/visual/titulo_maior.cjs`. O dono, em 30/12/2026: "continua com o ERRO de TAMANHOS DE TEXTOS MUITO GRANDES E IGUAIS". Não couber: encurte a frase ou dê mais espaço; não mude a letra.

**Modelos.** Ilustração e frase ao lado: o vaso (`M05.3-2`) e o muro (`M02.2`). Equação sem objeto: mover o gráfico (`M05.3-3`). O cubo (`M11.1-2`), o cone (`M11.3-2`) e o gráfico (`M05.2`) são de antes destas regras, com a frase no pé e sem o camaleão: servem para a conta e para o giro do sólido, não para a frase.

`node app/scripts/figuras_folha.mjs <ID>`, da raiz, grava o desenho e as frases no JSON e copia a cena para `app/src/ui/revisao-livro/folha/vivas/`. Os testes de todas as cenas: `cd app && CENA=<nome> npx vitest run src/testes/cenasLivro.test.ts`; os de uma só vão em `app/src/testes/cena-<nome>.test.ts`.

### Quem explica é o camaleão (dono, 30 e 31/12/2026)
"O camaleao precisa explicar tudo anpartir de agora." Vale para toda cena nova. **Hoje nenhuma cena nova sai, com ele ou sem ele:** o jeito dele, nos carros, ainda espera o Aprovo do dono. Até lá, só conserto nas que estão no ar.
- **Ele está dentro do desenho e explica a conta do jeito dele:** muda de cor conforme aquilo de que fala, anda pelo desenho e leva o número com a língua. É pequeno, e nenhum movimento dele cobre número, nome ou conta.
- **Ele é vivo:** "Quero que o movimento da boca seja como se estivesse realmente falando cada palavra. E quero que ele olhe mais para o usuario e mexa mais a cabeca. Quero ele mais animado." Fala olhando para o aluno, mexe a cabeça em toda fala, pisca e respira; olha para a conta quando ela se escreve. Rosto de quem gosta de ensinar, nunca sério nem parado.
- **É o 3D do modelo original** ("O camaleao no caderno precisa ser 3D igual o modelo original"). O desenho 2D só marca o lugar dele. Quem cuida do corpo e quem cuida da cena: `docs/coordenacao/QUADRO.md`.
- **A fala dele** vai no balão, desenhado pela mesma função exportada `nota` (sem ela, a página volta a mostrar a frase no pé). O molde de código acima é o da cena sem o camaleão; a fala dele é outra: duas linhas de até 24 letras, até 10 palavras, sem dois-pontos, na tela com 19 px ou mais. A cena tem até 10 momentos e 60 s, e exporta `camaleao = true`. O teste com esses limites está no ramo `revisao-cenas`; o deste ramo ainda cobra os de cima.
- **Roteiro da vez, os carros (`M04.5-3`, no ramo `revisao-cenas`):** `docs/revisao/mat/cenas/LEIA.md`, item 3. Só nessa cena os tamanhos são os do roteiro, e não os da tabela, até a resposta do dono; mesmo nela, "2 horas" nunca passa do título novo da página (41 a 47 px). Ficha: `docs/mascote/README.md`.

### O desenho e a frase da cena (dono, 30/12/2026)
"NAO desenhe apenas riscos e cores eu quero DESENHO REAL" · "Nao é realista. É 2D" · "voce ira precisa desenhar uma agua, pesquisa referencia desenho agua 2D, e assim adiante para tudo o que voce precisa". Modelo aprovado: `M05.3-2` (o vaso).
- **Referência antes de desenhar**, uma linha por objeto em `docs/revisao/mat/cenas/OBJETOS-2.md`: o que pesquisou, link, o que tirou dali, como se mexe.
- **Ilustração 2D, como nos flashcards:** contorno fino marrom-escuro, cor chapada, uma sombra e um brilho por peça, luz de cima à esquerda, fio claro por fora no tema escuro. Objeto como ele é, com a medida certa: se a conta fala em dobro, o desenho tem o dobro. Só o camaleão é 3D.
- **Como se faz a peça** (molde na medida exata, pedido ao gerador de imagem, recorte): `docs/revisao/mat/cenas/GUIA.md`, "Passo a passo das peças". Gaste pouco: reaproveite a que já serve.
- **O que se mexe sozinho é peça separada** (`figuras/ilustra.mjs`; lista em `export const pecas`). O que muda de forma a cada quadro (jato, onda) é desenhado pela cena, nas cores das peças. Eixos, linhas, números e contas continuam por cima, feitos pelo programa: conta à mão (`mao`), medidas e nomes com `texto`. A peça da vez fica mais forte (`acende`), sem contorno grosso, brilho nem sombra.
- **Nas cenas sem o camaleão (as de hoje), a frase fica ao lado do que muda** (`figuras/nota.mjs`; a cena exporta `nota(H, e, { z, extra })`): à mão, com seta, até 6 palavras, em dois pedaços, no tamanho da tabela acima. Não encosta em nome, linha, peça nem número que viaja. Se tiver de ficar longe da parte de que fala, ela diz o nome da parte e fica sem seta.
- **Espaço dentro da nota e entre coisas** (dono, 30/12/2026: "quando os textos ficam muito separados isso da um aspecto puluido visualizando em um todo"): as linhas da mesma frase são um bloco só, com entrelinha de 0,82 da letra de baixo (`letras(z).salta`; prancha em `docs/revisao/mat/cenas/referencias/prancha-espacos.jpg`); número e unidade têm o espaço de uma palavra; entre coisas diferentes, pelo menos o dobro do espaço de dentro.

### Conferir a cena (antes de mandar)
Os programas abrem o site em `127.0.0.1:4885`. Em pasta nova, prepare antes, da raiz (cerca de um minuto): `(cd app && npm ci) && python3 app/scripts/revisao.py mat`. Sem isso o caderno não abre e os programas param com "Timeout". Depois ligue, em segundo plano: `cd app && npx vite --port 4885 --host 127.0.0.1`. Mudou um arquivo de `docs/revisao/mat/`? Rode o `revisao.py mat` de novo. O `quadros.cjs` só funciona nesse site local, não em aprendice.vercel.app: para o "antes" de uma proposta, ligue o ramo `app-prototipo-completo`.
1. **Começo, meio e fim de cada momento**, e não só a figura pronta, nas janelas do princípio 9 do `CLAUDE.md` (1440×900, 1366×657 e 1280×720), no claro e no escuro: `node ferramentas/revisao-cenas/quadros.cjs '<ID>?p=<n>' 1366x657 escuro`. Em cada quadro: nada encosta nem corta, e a seta aponta para o que a frase diz.
2. **A cena rodando do início ao fim**, no ritmo de verdade: `node ferramentas/revisao-cenas/toca.cjs '<ID>?p=<n>' 1366x768 claro`.
3. **Um agente que não fez e não leu o pedido** vê um quadro sem texto e diz o que está acontecendo; vê a cena e escreve a sequência, que tem de bater com a sua lista, sem "de repente". Ao lado de `docs/revisao/mat/cenas/referencias/estilo-2d-aprovado.jpg`, o desenho parece da mesma mão.
4. **Com o camaleão, as três perguntas de vida:** vivo ou parado? Que cara ele faz? O que você olhou primeiro?
5. Cena de tipo novo vai sozinha ao dono; as do mesmo tipo, só depois do Aprovo dela, em grupos de até três. A proposta segue como pacote à coordenação geral, que a põe na página (`docs/coordenacao/LEIA.md`, seção 3, item 9).

## Conferir a página (obrigatório antes de entregar)
```
cd app
node scripts/figuras_folha.mjs M01.2
SITE=http://127.0.0.1:4885 node scripts/confere_folhas.cjs --fotos <pasta> M01.2
```
O programa mede em sete janelas, entre elas as três do princípio 9: o que passa da folha, o que sai da caixa ou da pauta, nomes da figura cobertos. Tem de dizer `TUDO CERTO`. Rode de novo com `--tema escuro`. Depois **abra as fotos e olhe**, no claro e no escuro: alinhado, nada coberto, sem vazio grande, figura clara. Se sobrarem mais de 150px à esquerda, aumente a figura (mais uma altura em `alturas`).

## A lição com paradas (`licoes/<ID>.json`)
```
{ "id", "materia", "capitulo", "titulo", "resumo": "Aqui você aprende a …", "antes": [{id, titulo}], "depois": [{id, titulo}],
  "grupos": [ { "titulo": "Medir o ângulo", "paradas": ["porque", "radiano"] } ],
  "blocos": [ { "id": "radiano", "pergunta": "O que é 1 radiano, e por que π rad vale 180°?", …FOLHA } ],
  "confira": [ { "p", "alts": [2 a 4], "certa": 1, "porque", "bloco": "radiano", "lugar": 4 } ] }
```
O `id` de cada parada **não muda** (progresso do aluno). No Confira, `lugar` é o número onde a resposta fica guardada: não muda quando a pergunta troca de posição, e pergunta nova ou com outro enunciado ganha um número que nenhuma teve. `pergunta` aparece em "Errei uma questão: o que rever?". Os grupos trazem todas as paradas, na ordem. Primeira lição: `M10.4.json` (Ciclo trigonométrico, 11 paradas); nela as figuras são desenhadas pelo próprio site (`app/src/ui/revisao-livro/folha/figura.ts`), para o aluno arrastar o ponto P.

`python3 app/scripts/revisao.py mat` leva tudo para `app/public/conteudo/`. O teste `app/src/testes/folha.test.ts` confere todos os arquivos.
