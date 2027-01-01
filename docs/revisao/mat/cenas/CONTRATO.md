# Matemática que acontece: contrato final (vale no lugar do PLANO.md onde os dois discordam)

> **Registro; a regra de hoje está em `docs/revisao/FORMATO-LICAO.md`.** Das três primeiras cenas: cubo, gráfico e cone.

Pedido do dono (29/12/2026, palavras dele): "Eu quero que você ensine matemática na pratica de forma visual para o usuario… Cubo que se abre / Grafico que se desenha e mostra como é formado / Figura que gira e etc... conforme os movimento de cada informação vai acontecendo a explicação vai aparecendo juntamente na sequencia e tempo correto, sem erros, sem falha."
Ele decide pela imagem em 5 segundos, odeia lentidão ("a animacao esta muito lenta"), texto comprido e informação inútil. Só computador (1280 e 1440, e janelas de notebook 1366x768, 1366x657, 1280x720, 1440x789), claro e escuro.

Onde trabalhar: ramo `revisao-mat-acontece`. Material de base: `ferramentas/revisao-cenas/` (`PLANO.md`, `resultado.json` com pesquisa e críticas, `tec/` = motor 3D e testes já prontos, `plano/` = rascunhos). Servidor do site já no ar: http://127.0.0.1:4885/ (não derrubar). Foto de uma página: `node ferramentas/revisao-cenas/fotopag.cjs PASTA 1366x657 claro|escuro 'M11.1?p=2'` (com reduzir movimento, figura pronta).

## 1. Decisões fechadas
1. **Onde:** a figura da própria página ganha vida. A frase e os botões ficam numa **linha só, no pé da figura (30 px, uma pauta)**: frase à esquerda (Familjen Grotesk 18, mesma letra do texto da folha, tinta cheia), botões à direita: `‹`  botão redondo de 30 px (pausar, continuar, tocar de novo; mesmo desenho do botão redondo das cenas do tabuleiro, `.lv-cn-de`)  `›`. Sem barra, sem "Mostrar tudo", sem a palavra "Assistir".
2. **A figura escolhe a altura já descontando os 30 px.**
3. **Toca sozinha ao abrir a página, uma vez por visita ao livro** (lida ou não; um Set na memória do módulo). Voltar à página na mesma visita mostra a figura pronta, com "tocar de novo" à vista. Espera o véu "Aprendice" sair por completo (`.abertura`), mais 0,5 s.
4. **Mexer com a mão:** arrastar na horizontal em cima do desenho leva a história para a frente e para trás, com a frase certa em cada instante (é o mesmo `t`). Clique sem arrastar, enquanto toca: pausa; parado no meio: continua. O cursor é o de arrastar (`fo-gira`). As esperas contam pouco no arrasto (o desenho responde logo): o arrasto anda pelo tempo com as esperas e paradas encolhidas a 25%.
5. **Teclado:** as setas continuam virando a página do livro. Só com o foco num botão da figura ou no desenho (role="slider" com aria-valuetext = frase) as setas andam nos momentos; espaço pausa e continua; Esc deixa pronta.
6. **Reduzir movimento:** abre pronta, não toca; `‹ ›` mostram o fim de cada momento, parado.
7. **Enquanto a cena carrega** (import dinâmico), nada de mostrar a figura pronta e pular para o começo. Se a carga falhar em 2 s, fica a figura pronta parada, sem botões.
8. **Tocar a figura encerra o "Assistir" do exemplo e o contrário.**

## 2. Tempo (tudo sai de números num lugar só, `tempo.mjs`)
- frase nova e a peça da vez acendem no segundo 0 do momento (0,25 s);
- espera antes do movimento = letras ÷ 24, no mínimo 0,6 s e no máximo 1,3 s;
- parada depois do último movimento = 0,8 s; o momento dura também no mínimo letras ÷ 13;
- peça que muda de lugar: 1,0 a 1,6 s, suave; quantidade medida (x do gráfico, ângulo do giro, nível): ritmo constante; volta inteira 3,2 a 3,6 s;
- **frase de até 38 letras**, uma linha, uma ideia, verbo do que se vê; 4 a 8 momentos; **cena de no máximo 50 s**; o desenho parado no máximo 50% do tempo.
- **A frase diz o que vai se mover; o resultado nunca aparece na frase antes de aparecer no desenho.** Frase em pedaços: `fala: ['Cada face: 3 · 3 = {face} cm².', { com: 'soma', t: ' As 6: {total} cm².' }]`: o pedaço entra quando a trilha `soma` começa; o lugar dele já fica reservado (a linha não anda).
- Número na frase vai como `{nome}`, trocado pelo valor de `numeros()`.

## 3. Sinais
- Peça da vez: preenchimento mais forte (mesmo tom, ~28%), traço normal de 2,4 px. Nada de contorno grosso, piscar, brilho, sombra.
- Azul (`--lv-sen`/`--lv-p`) e terracota (`--lv-cos`) só com o sentido que têm na regra da página. Uma cor, um sentido. Peças iguais, mesma cor.
- Contas escritas dentro do desenho: à mão, Caveat (classe `f-mao`, 28 px; resultado 700 na cor da matéria), como no livro. Medidas e nomes: `f-t` como hoje. Fração sempre empilhada; na frase, por extenso.
- Traço cheio = à vista; tracejado cinza = atrás ou apoio. Ponto preto = o que anda, ou ponto marcado.
- Nada pula, nada pisca, nome antigo sai antes de o novo entrar. Câmera e peça não andam juntas, a não ser na subida da câmera.
- O último quadro é a figura pronta da página (o mesmo arquivo gera os dois).

## 4. As três cenas
### (a) M11.1, página 2, "A caixa e o cubo": o cubo que se abre
O tópico passa de 3 para 4 páginas: 2 = "A caixa e o cubo" (cubo que se abre; texto de `viva29/dono/M11.1b.json`, folhas[1], já testado: cabe nas seis janelas); 3 = "Diagonais da caixa e do cubo" (figura de hoje, redesenhada também para alturas 390, 360 e 330, sem mudar o que mostra; textos do PLANO.md 6(a) página 3); 4 = "Planificação e projeção", sem mudança. Acertar `pags` e `busca_paginas` em `docs/revisao/mat/geral.json` e o que mais depender da ordem das páginas (procure).
Partir de `tec/cubo.mjs`: **um cubo só, grande, no meio**, câmera de verdade (az/el), que se abre e termina visto de cima numa cruz deitada (4 por 3) que enche o palco; alturas 390, 360, 330, 300, 270, 240. Seis faces no MESMO azul. Escala fixa durante as dobras; muda só junto com a câmera que sobe.
1. "Este cubo tem aresta de {aresta} cm." o cubo entra girando devagar uns 40° (é aqui que "a figura gira"), e três arestas do mesmo canto acendem com "3" cada uma ("3 cm" na primeira).
2. "A tampa levanta." a tampa gira 90° na dobradiça e o nome "tampa" vai nela.
3. "Três lados deitam." juntos.
4. "O último deita e leva a tampa."
5. "De cima: 4 lados, tampa e base." a câmera sobe; os nomes lado, tampa, base entram nas faces; no canto vazio, à mão: 4 + 1 + 1 = 6 faces.
6. ["Cada face: 3 · 3 = 9 cm².", com a soma: " As 6: 54 cm²."] os "3" nos dois lados de uma face, "9 cm²" face por face, e no canto, à mão: S = 6 · a² , S = 6 · 9 = 54 cm².
(Os nomes saem antes de "9 cm²" entrar, ou os dois cabem sem encostar.)
### (b) M05.2, página 1, "Função quadrática": o gráfico que nasce da conta
Partir de `plano/parabola.mjs`. O último quadro é a figura de hoje, com a função escrita. Eixo com tracinho em cada inteiro e o número no lugar certo, todos embaixo do eixo, sem a barra passar por cima. Barras, pontos e valores da construção em tinta; azul só nas raízes (e na curva, como hoje); terracota só no vértice.
f(x) = x² − 6x + 5 à mão, no vão de dentro do U (centro em x = 3, alto), do primeiro ao último quadro (ou até o eixo de simetria entrar, se faltar lugar).
1. "Troque o x por 0 e faça a conta." o 0 sai do eixo e entra no lugar dos dois x: 0² − 6 · 0 + 5 = 5; a barra cresce até 5 e deixa o ponto; por último "c = 5".
2. "Até o 3, a altura só cai." x = 1, 2, 3: a mesma linha troca o x e o resultado junto com cada barra (0, −3, −4).
3. "Depois do 3, ela volta a subir." x = 4, 5, 6; a barra gêmea da esquerda acende junto com cada uma.
4. "Os outros x completam a parábola." nascem os pontos do meio (0,5 em 0,5, depois 0,25 em 0,25) e o lápis passa por todos, x em ritmo constante.
5. "Raízes: onde a altura é 0." (1; 0) e (5; 0) acendem em azul com o nome.
6. "No meio delas fica o x do vértice." o eixo de simetria entra em x = 3 e o vértice (3, −4) acende em terracota.
### (c) M11.3, página 2, "Cone: geratriz e área": a figura que gira e o cone que se abre
(No lugar do silo do PLANO: é a mesma ideia de "figura que gira", maior na tela, e o último quadro já é a figura aprovada da página: cone 3-4-5 à esquerda e a lateral aberta à direita.) Partir de `tec/cone.mjs`.
1. "Um triângulo de 90° preso no eixo." o triângulo 3-4-5 de frente, com h = 4, r = 3; o eixo.
2. "Ele gira e forma o cone." uma volta inteira sem parar; o rastro pinta a parede; a base risca o círculo em terracota.
3. "O lado inclinado é a geratriz: g = 5." acende g; à mão, no espaço à direita: 3² + 4² = 25, g = 5.
4. "Corte na geratriz e abra a lateral." a lateral (uma cópia: o cone fica) desenrola para a direita até virar o pedaço de círculo de 216°. A abertura é **isométrica de verdade**: todo ponto fica à mesma distância do vértice e a borda mantém o comprimento 6π (superfície de cone com abertura crescente: sen α vai de r/g a 1 e o ângulo varrido é 2πr/(g·sen α)).
5. "A borda aberta é a volta da base: 2πr." a borda terracota do pedaço de círculo e a volta da base acendem juntas; entram os nomes g, g, 216°, "lateral aberta", "borda 2πr".
Os roteiros podem ser melhorados por quem constrói, desde que cumpram as seções 1 a 3 e a matemática fique certa.

## 5. Código
- `docs/revisao/mat/folhas/figuras/tempo.mjs` e `solido.mjs` (motor), as cenas em `figuras/<ID>-<n>.mjs` (`export const cena = '<ID>-<n>'`, `desc`, `alturas`, `roteiro`, `numeros`, `linha`, `desenho(H, E = linha.fim)`, funções puras), cópia igual em `app/src/ui/revisao-livro/folha/vivas/` (o teste confere). `app/scripts/figuras_folha.mjs` grava no JSON `fig.cena` e `fig.falas` (texto pronto, com os números trocados).
- Tocador: `app/src/ui/revisao-livro/folha/FiguraCena.tsx`. O vaso (`FiguraViva.tsx`, `viva: 'vaso'`) fica como está nesta rodada.
- Um relógio só: `estado(linha, t)` → `{ k, fala, pedacos, E }`. O passo do relógio por quadro é no máximo 0,05 s (computador travado não pula a história). Frase, cor e desenho saem na mesma passada. Proibido setTimeout para frase ou cor.
- CSS em `app/src/estilo/folha.css`, com prefixo `fo-` (casca) e `f-` (peças), tokens existentes, claro e escuro.
- Todo o resto do livro fica igual: nenhuma outra figura pode mudar (nem a altura escolhida).

## 6. Testes (vitest em `app/src/testes/`, rápidos, sem navegador)
Trazer os de `tec/cenas.test.mjs` e acrescentar: frase só no momento dela (240 por segundo); momentos encostados; frase até 38 letras e no máximo 13 letras por segundo de tela; espera e parada; cena até 20 s; desenho parado no máximo 50%; primeiro movimento ou luz até 0,3 s; nada se mexe na parada; último quadro igual à figura pronta em todas as alturas; todo número das frases e do desenho sai de `numeros()` ou de conta refeita; **nenhum resultado na frase antes de estar no desenho com 50% de opacidade, e todo número da frase aparece no desenho**; nome não encosta em nome, em traço cheio nem em ponto, e não sai do palco, em todas as alturas; nada pula (nome até 12 px por quadro a 30 por segundo, peça até 9); cubo: área 54 em todo quadro e dobradiças presas; cone: raio 3, geratriz 5, borda 6π em todo quadro da abertura; parábola: ponta do lápis na função, x em ritmo constante, número do eixo a 1 px do lugar.
Sabotagem: cada cena é estragada de propósito em 5 pontos e o teste acusa os 5 (script à parte, fora do vitest).
