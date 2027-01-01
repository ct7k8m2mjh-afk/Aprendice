# Matemática que acontece: plano (29/12/2026)

Três cenas já foram desenhadas em rascunho e olhadas quadro a quadro, para o plano não ficar só no papel.
Rascunhos: `ferramentas/revisao-cenas/plano/` (`cubo.mjs`, `parabola.mjs`, `silo.mjs`, `tempo.mjs`). Fotos em `plano/quadros/`. Conferência: `node confere.mjs`.
Motor e testes de base: `ferramentas/revisao-cenas/tec/`. Nada do projeto foi alterado.

---

## 1. O que o dono pediu

**Em uma frase:** ver a matemática acontecer dentro da página (o cubo se abre, o gráfico nasce da conta, a figura gira e vira sólido), com a frase que explica aparecendo no mesmo instante em que a peça se move.

**O que NÃO é (ele recusaria):**
- a linha do gráfico que aparece da esquerda para a direita, como enfeite, sem mostrar de onde vem cada altura;
- a animação inteira e a explicação só no fim, ou um parágrafo antes e o desenho depois;
- sólido girando sem parar ao lado do texto;
- vídeo longo, narração, texto comprido, curiosidade que não ajuda na conta;
- ter de esperar a animação para ver a regra;
- 3D brilhante, sombra, seta piscando: cara de feito por IA.

**O que não se promete:** animar, sozinho, melhora pouco (efeito médio de 0,23 a 0,37 nas revisões). O ganho vem de três coisas: frase e movimento juntos, história cortada em pedaços curtos, peça certa em destaque. É nelas que o plano gasta trabalho.

---

## 2. Onde fica

| Saída | A favor | Contra |
|---|---|---|
| **A. A figura da própria página ganha vida, com a frase logo embaixo dela** | Fica ao lado da regra que ela explica. Nenhuma página a mais. Quem só quer a regra já a tem na tela. É o que o vaso já faz, com o Aprovo do dono | O desenho tem de caber em 270 a 330 px |
| B. Uma página dupla só da animação, no começo do tópico | Muito espaço | Mais de cem páginas novas. Separa o movimento da regra. Quem revisa na véspera vira página à toa. Quebra "as mesmas partes, na mesma ordem" |
| C. Uma janela grande por cima do livro, aberta por um botão | Desenho enorme | Fica escondida atrás de um clique, e pouca gente clica. Cobre a regra e o exemplo. Precisa abrir e fechar |

**Escolhida: A.**

**A explicação** é uma linha só, presa ao pé da figura, sempre no mesmo lugar, na coluna do texto da folha esquerda. O número ou a medida fica em cima da peça e anda com ela.

**Cabe?** Sim. Reservamos **60 px**: 30 para a frase, 30 para os botões (uma pauta cada). Refiz a conta com as medidas das 294 telas do livro:

| Janela | Telas com 270 px ou mais de desenho | Com 240 ou mais |
|---|---|---|
| 1280 × 720 | 282 de 294 | 291 |
| 1366 × 768 | 282 de 294 | 291 |
| 1440 × 900 | 280 de 294 | 290 |

(A engenharia tinha reservado 90 px para a frase quebrar em duas linhas. Com frase de uma linha sobra espaço em 24 telas a mais.) Onde não couber 240, a figura fica parada.

**Exceção, quando a figura da página já conta outra história:** a página se divide. É o caso da área total do cubo: M11.1, página 2, tem a figura das diagonais. Ver 6(a).

**Não atrasa ninguém:**
- título, regra, exemplo e cuidado estão na tela desde o primeiro instante;
- a figura toca sozinha **uma vez**, e só se o tópico ainda não foi lido (o livro já guarda isso). Em tópico lido, abre pronta;
- enquanto ela toca sozinha, a seta → continua virando a página do livro;
- "Mostrar tudo" (ou Esc) leva direto à figura pronta.

*Por que tocar sozinha, se parte da pesquisa manda esperar o clique:* o dono já aprovou esse comportamento no vaso e no tabuleiro, e o que fica atrás de um clique quase ninguém vê. O preço (chamar o olho durante a leitura) é pago com o botão Pausar sempre à vista e com o "só na primeira vez". Se incomodar, trocar é mudar uma linha.

---

## 3. A gramática do movimento

### 3.1 As seis máquinas (tudo o que se mexe é uma destas)

| Máquina | O que se move | Ritmo | O que fica no fim |
|---|---|---|---|
| 1. Abre e fecha | faces giram pela aresta, uma etapa por vez | suave | fechado à esquerda, aberto à direita |
| 2. Gira e varre | a figura plana gira presa ao eixo e pinta a parede atrás dela | constante | o sólido inteiro |
| 3. Gráfico que nasce | x anda no eixo, a altura cresce, o ponto fica, a curva passa pelos pontos | constante | a curva com raízes, vértice e cortes |
| 4. Enche ou cresce | nível, barra ou pilha muda junto com o número | constante | a medida final com o número |
| 5. Corta e encaixa | a peça desliza, gira e tampa um lugar vazio | suave | a figura nova, com o lugar antigo tracejado |
| 6. Passo a passo | número, bolinha ou ramo vai para o lugar dele | suave | a lista, a árvore ou a conta completa |

**Só anima quem completa a frase:** "o que muda é ___ e por isso ___". Definição, tabela e classificação ficam paradas.

### 3.2 O que cada sinal significa (sempre)

| Sinal | Significa |
|---|---|
| contorno grosso (4,4 px) e palavra em negrito na frase | é a peça da vez |
| azul e terracota | só o que tem essa cor na regra da página. Uma cor nunca quer dizer duas coisas |
| traço cheio | está à vista |
| tracejado cinza | está atrás, ou é linha de apoio |
| ponto preto | é o que está andando e riscando |
| rastro fino | por onde já passou. Não some enquanto for útil |
| ritmo constante (`reto`) | é uma quantidade medida: x, tempo, ângulo, nível |
| sai e chega suave | é uma peça mudando de lugar |

**Regras de movimento**
- Uma mudança por vez. Peças iguais andam juntas (os três lados do cubo); peças diferentes, uma depois da outra.
- Câmera e peça nunca andam ao mesmo tempo.
- O chão não sai do lugar, e o centímetro tem o mesmo tamanho do começo ao fim.
- Nenhuma face fica de perfil quando a cena para: cada uma mostra ao menos 15% da área.
- Nome antigo sai antes de o novo entrar. Nada pula, nada pisca, nada se repete em laço.
- Fração sempre empilhada, e só no desenho. Na frase se escreve "a metade", "um terço".

### 3.3 Os tempos

Todos saem de **quatro números** guardados num lugar só (`tempo.mjs`). Quem escreve a cena nunca digita a que segundo a frase entra.

| O quê | Quanto |
|---|---|
| Frase nova entra e a peça acende | no segundo 0 do momento, em 0,3 s |
| **Espera** antes do movimento, para dar tempo de ler | letras ÷ 28, no mínimo 0,7 s e no máximo 1,6 s |
| Movimento: dobrar ou deslizar | 1,0 a 1,5 s |
| Movimento: cada x do gráfico | 0,9 s (0,4 andando, 0,36 na altura, resto parado) |
| Movimento: curva inteira | 2,4 s |
| Movimento: giro | 90° por segundo (uma volta em 4,1 s) |
| **Parada** depois do movimento | 1,2 s |
| Frase | até **45 letras** e 10 palavras, em uma linha |
| Momentos por cena | 3 a 6 |
| Cena inteira | até **25 s** |

A frase troca só quando tudo está parado. A mais apertada das três cenas dá 12 letras por segundo de tela; o limite de legenda no Brasil para criança é 13.

*Honestidade:* 28 letras por segundo e 1,2 s são cálculo nosso a partir das pesquisas, não números publicados. Por isso o passo 5 da conferência (seção 5) é cronometrar gente lendo. Mudou o número, muda em todas as cenas de uma vez.

### 3.4 Começa, para, volta, repete

Uma linha de botões embaixo da frase, com o desenho e as palavras do "Assistir" do exemplo, que o dono já aprovou:

`▶ Assistir` (vira `Pausar` e, no fim, `De novo`)  `‹`  `›`  barra em pedaços, um por momento  `Mostrar tudo`

| Ação | O que faz |
|---|---|
| Barra | clicar num pedaço vai para aquele momento; arrastar abre e fecha, gira ou enche no ritmo do aluno |
| `›` ou → | vai ao próximo momento |
| `‹` ou ← | volta ao começo do momento; já no começo, vai ao anterior |
| espaço | pausa e continua |
| Esc | figura pronta |

- As setas do teclado só passam a ser da figura **depois que o aluno toca nela**. Antes disso, viram a página.
- Só uma coisa toca por vez: tocar a figura encerra o "Assistir" do exemplo, e o contrário.
- **No fim** fica a figura completa, parada, com medidas, rastro útil e a última frase, que é a regra da página dita com os números do desenho.
- **Com "reduzir movimento":** abre pronta, e `‹ ›` mostram o fim de cada momento, parado.
- Sem som, sem controle de velocidade, sem pergunta obrigatória.

---

## 4. Contrato de dados e peças de código

### 4.1 O que o autor da cena escreve
```js
// docs/revisao/mat/folhas/figuras/<ID>[-N].mjs
export const viva = 'M11.1-2';            // o nome da página
export const roteiro = {
  comeco: { sai: 0, tampa: 0, lados: 0, tras: 0, cima: 0, conta: 0, aTampa: 0 },
  momentos: [
    { fala: '**A tampa** levanta.',
      luz:  { aTampa: 1 },                          // acende com a frase, no segundo 0
      move: { tampa: { ate: 90, em: 1.1 } } },      // { ate, em, apos?, reto? }: valor final, duração, atraso, ritmo constante
  ],
};
export const numeros = () => ({ aresta: 3, faces: 6, face: 9, total: 54 });  // tudo que aparece escrito, saído da conta
export const linha = monta(roteiro);
export const desenho = (H, E = linha.fim) => '…svg…';   // sem E: a figura pronta
```
**O que não se escreve, porque sai da conta:** começo e fim de cada momento, espera, parada, duração total e valor de partida (é onde o momento anterior parou). Assim não há buraco, sobra nem pulo.

Nas frases, número vai como `{face}`, trocado pelo valor de `numeros()`. Isso fecha a brecha que a engenharia achou: um "3" digitado no lugar errado passava no teste.

### 4.2 Um relógio só
`estado(linha, t)` devolve `{ k, fala, E }`. A cada quadro, uma função só escreve o desenho, a frase e a barra. A frase não tem relógio próprio, então não adianta nem atrasa. Proibido `setTimeout` para frase ou cor.

### 4.3 As peças

| Peça | Situação |
|---|---|
| `figuras/ferramentas.mjs` (texto, segmento, plano, arco) e as peças de sólido de `M11.1.mjs` | aproveita como está |
| `folha/FiguraViva.tsx` | vira o tocador geral. O arrasto do ponto do vaso continua |
| Botões e teclas do "Assistir" (`fo-toc`) | aproveita o desenho e as palavras |
| `figuras_folha.mjs` | passa a gravar `fig.falas` no JSON, para a lente de fatos, a busca e o leitor de tela |
| `Caderno.tsx`, `Figura` | desconta 60 px na hora de escolher a altura |
| `tempo.mjs` | novo, pronto em rascunho |
| `solido.mjs` (dobradiça, linha escondida exata, ordem de pintar) | novo, pronto e testado em `tec/` |
| `varre.mjs` (cilindro, cone e tronco que nascem girando) | novo. O do cone está pronto em `tec/`; falta o do cilindro e o do tronco |
| Cena em `folha/vivas/`, carregada só quando a página abre | mesma regra de cópia conferida por teste que já existe |

Tudo em SVG, sem biblioteca nova. Motor e tocador pesam cerca de 3,3 KB; cada cena, 1,7 KB.

**Mudanças visuais que dependem do Aprovo do dono:** a linha da frase e dos botões embaixo da figura; o contorno grosso da peça da vez; um tom de azul mais claro para o terceiro par de faces (5%, classe `f-q2`); a ponta do silo em terracota; a página nova da M11.1.

---

## 5. Garantias de "sem erros, sem falha"

### 5.1 Testes automáticos (rodam em toda publicação)
1. A frase k só existe no momento k, conferido 240 vezes por segundo.
2. Um momento começa onde o outro termina, no tempo e nos valores.
3. Frase com até 45 letras, em uma linha, e no máximo 13 letras por segundo de tela. Cena com até 6 momentos e 25 s.
4. Todo momento tem movimento ou luz: frase sem desenho reprova, desenho sem frase também.
5. Nada se mexe na parada de 1,2 s.
6. **Último quadro igual à figura pronta**, em todas as alturas.
7. Todo número das frases e do desenho sai de `numeros()`, e toda igualdade é refeita pelo programa.
8. Nenhum nome em cima de outro, de traço cheio ou de ponto, nem fora do palco, a 30 quadros por segundo, em todas as alturas.
9. Nada pula: nome anda até 12 px por quadro; peça, até 9 px.
10. Sólidos: a área total não muda durante a abertura; as dobradiças não se soltam; nenhuma face atravessa outra; linha escondida conferida por uma segunda conta, feita de outro jeito.
11. Gráficos: a ponta do lápis fica a menos de 0,6 px da função; x em ritmo constante.
12. Giro: o raio não muda; em cada parada nenhuma peça fica de perfil.
13. Tocador no navegador: pausar segura, voltar, arrastar, teclado, "reduzir movimento", computador travado por 1,5 s não pula a história, → vira a página antes do primeiro toque.
14. **Sabotagem:** cada cena nova é estragada de propósito em 5 pontos (número, ângulo, frase atrasada, curva fora, dobradiça). O teste tem de acusar os 5.

Já rodado nas três cenas do plano: 3, 6 e 8 (na altura em que cada página abre); a igualdade das frases (parte do 7); área e dobradiças do cubo (parte do 10). O 8 pegou a metade da parábola passando por cima do nome "eixo de simetria": agora o nome só entra depois da dobra. Os outros foram rodados pela engenharia nas três cenas de `tec/` (47 de 47, e 15 de 15 estragos pegos) e têm de ser levados para estas.

### 5.2 Pessoas diferentes, nesta ordem
1. **Pedagogo** escreve as frases e os momentos, sem desenhar.
2. **Construtor** faz a cena.
3. **Lente de fatos** refaz as contas por programa próprio e lê cada frase contra a regra da página.
4. **Lente de quem nunca viu:** assiste uma vez, sem ler a página, e escreve o que entendeu. Se não chegar à regra, a cena volta.
5. **Cronometrista:** lê as frases em voz alta com a cena tocando. Se a leitura não termina antes de o movimento ganhar velocidade, a espera sobe para todas.
6. **Olho de design** compara com o DESIGN.md e olha começo, meio e fim de cada momento em 1280 × 720, 1366 × 657 e 1440 × 900, claro e escuro.
7. A lente de fatos volta em tudo que mudou.

Teste e olho são os dois obrigatórios. Nos rascunhos deste plano o olho pegou cinco coisas que nenhum teste acusaria: contas que passavam rápido demais para ler, a terracota usada para duas coisas, a figura parando de perfil no giro, o cilindro passando por cima do cone e a troca de cor do silo no último quadro. Já estão corrigidas nos roteiros abaixo.

---

## 6. Três exemplos prontos para construir

Tempos em segundos desde o começo da cena. Coordenadas para a altura 330, na caixa de 668 × 330.

### (a) O cubo que se abre: M11.1, página 2, "A caixa e o cubo"

**Por que essa página:** é nela que está S = 6a². **O que muda:** hoje a figura dela mostra as diagonais. A página se divide em duas, e o tópico passa de 3 para 4 páginas (o formato permite 4):
- **página 2, "A caixa e o cubo":** volume e área total, com o cubo que se abre;
- **página 3, "Diagonais da caixa e do cubo":** a figura de hoje, sem mudança;
- **página 4:** a planificação e projeção de hoje.

O progresso do aluno é guardado por tópico e não se perde. Os termos da busca por página andam uma casa (`busca_paginas` e `pags` de `geral.json`). Textos das duas páginas no fim desta seção.

**Palco:** perspectiva cavaleira do livro (fundo a 40°, metade do tamanho). a = 77 px, 1 cm = 25,7 px, igual do primeiro ao último quadro. Linha do chão da frente em y = 242, fixa. Cubo fechado com o canto em x = 52, parado a cena toda. Cópia que se abre com o canto em x = 275,5. Pares de faces opostas da mesma cor: tampa e base em terracota claro, frente e trás em azul claro, esquerda e direita em azul mais claro. Alturas: 330 e 300.

| # | Tempo | Frase | Aceso | O que se move | O que se lê no desenho |
|---|---|---|---|---|---|
| 1 | 0,0 a 4,0 | Um cubo de aresta 3 cm. Abra uma cópia dele. | aresta de baixo do cubo | 1,6 a 2,8: a cópia desliza de x = 52 a x = 275,5 | "3 cm" embaixo do cubo fechado |
| 2 | 4,0 a 7,0 | **A tampa** levanta. | contorno da tampa | 4,7 a 5,8: a tampa gira 0° → 90° na aresta de trás e fica de pé (topo em y = 63) | |
| 3 | 7,0 a 10,2 | **Três lados** deitam. | contorno da frente, da esquerda e da direita | 7,7 a 9,0: os três giram 0° → 90° na aresta do chão, juntos | |
| 4 | 10,2 a 14,0 | **O de trás** deita e leva a tampa. | contorno do de trás e da tampa | 11,3 a 12,8: os dois giram 0° → 90° como uma folha só | |
| 5 | 14,0 a 17,8 | Visto de cima: 6 quadrados iguais. | os seis contornos | 15,2 a 16,6: a vista sobe; as faces inclinadas na tela viram quadrados. A largura não muda e a linha do chão não sai de y = 242 | |
| 6 | 17,8 a 22,9 | Cada um tem **3 · 3 = 9 cm²** (azul). Juntos, 54 cm². | cada face, na vez dela | 19,3 a 21,1: "9 cm²" entra em frente, base, esquerda, direita, trás e tampa, 0,3 s cada. 21,2 a 21,7: a soma | "9 cm²" em cada face. Em x = 455: S = 6 · 9 e, embaixo, S = 54 cm² |

**Total: 22,9 s.** A cruz pronta vai de x = 198,5 a 429,5 e de y = 11 a 319.

**Contas para o código.** Vista: u = (1, KX(1 − p), 0) e v = (0, KY + (1 − KY)p, 1 − p), com KX = 0,383 e KY = 0,321; p = 0 é a vista do livro, p = 1 é de cima. A tampa gira primeiro na aresta (y = a, z = a) e depois junto com a face de trás na aresta (y = a, z = 0).

**Matemática conferida contra a regra:** S = 6a² com a = 3 dá 6 · 9 = 54. Por programa, em todos os quadros: seis quadrados de lado 3, soma 54, cinco dobradiças presas. Fechado tem 12 arestas; aberto, 19. As seis faces abertas ocupam casas diferentes e formam a cruz. Em toda parada, cada face mostra ao menos 32% da área.

**Falta no rascunho:** acender a aresta de 3 cm no momento 1 e os seis contornos no 5. O contorno grosso dos momentos 2 a 4 já está feito.

**Por que a dobra da tampa fica atrás:** ela aparece de frente, como quadrado de verdade, e o último movimento grande nunca passa de perfil. Só a frente e a direita ficam de perfil, por um instante, no meio da queda.

**Página 2, textos**
- *Ideia:* a de hoje.
- *Regra:* a tabela de hoje sem a linha da diagonal, com S = 6[a² em azul].
- *De onde vem a área total:* "Abra o sólido: a área total é a soma das 6 faces. Na caixa, elas vêm em 3 pares iguais. No cubo, as 6 são iguais."
- *Exemplo:* "Ache V e S do cubo da figura e de uma caixa de 6 cm por 3 cm por 2 cm."
  1. Cubo: aresta três vezes. V = 3 · 3 · 3 = **27 cm³**
  2. São 6 faces de 3 · 3. S = 6 · 9 = **54 cm²**
  3. Caixa: multiplique as três medidas. V = 6 · 3 · 2 = **36 cm³**
  4. Faces 6 · 3, 6 · 2 e 3 · 2, duas vezes cada. S = 2(18 + 12 + 6) = **72 cm²**
- *Mais:* a relação de Euler, como hoje.
- *Cuidado:* "Área vai em cm² e volume em cm³. Se a caixa não tem tampa, tire uma face da área total."

**Página 3, textos**
- *Ideia:* "A **diagonal da caixa** liga dois cantos opostos e passa por dentro do sólido."
- *Regra:* D² = a² + b² + c² na caixa; D = a√3 no cubo.
- *Pitágoras duas vezes:* o texto de hoje.
- *Exemplo:* "Ache D na caixa da figura, em cm."
  1. Diagonal do chão: d² = 6² + 3² = 45
  2. Com a altura 2: D² = 45 + 4 = 49
  3. Tire a raiz: D = **7 cm**
- *Cuidado:* o de hoje.

---

### (b) O gráfico que nasce da conta: M05.2, página 1, "Função quadrática"

**Por que essa página:** Funções é o capítulo que mais pesa na média das 48 provas contadas, e Função quadrática é o conteúdo com mais questões (131 desde 2020). O exemplo da página é o gráfico de f(x) = x² − 6x + 5. **O último quadro é, letra por letra, a figura que já está lá** (conferido).

**Palco:** o da figura de hoje. Origem em (134, 175), 62 px por unidade em x, 27,05 px por unidade em y. Os números do eixo x (1 a 6) aparecem em cinza durante a construção, do lado em que a altura não passa.

| # | Tempo | Frase | Aceso | O que se move | O que se lê no desenho |
|---|---|---|---|---|---|
| 1 | 0,0 a 4,2 | Cada x entra na conta e dá uma altura y. | o ponto em x = 0 | 1,4 a 3,0: a conta entra; a barra azul cresce de y = 0 até 5 | x = 0: 0² − 6 · 0 + 5 = 5 (fica até o fim do momento) e "c = 5" |
| 2 | 4,2 a 9,4 | De 1 até 3, a altura cai: 0, −3, −4. | a barra da vez | 5,5 a 8,2: x anda 1, 2, 3 (0,9 s cada): 0,4 s no eixo, depois a barra desce até f(x). Ficam o ponto e um risco tracejado | 0, −3 e −4 ao lado de cada ponto |
| 3 | 9,4 a 14,8 | No 3 ela vira, no **vértice** (terracota), e volta a subir. | (3, −4) em terracota, com o nome | 10,9 a 13,6: x anda 4, 5, 6 e as barras fazem −3, 0 e 5 | vértice (3, −4); −3, 0 e 5 |
| 4 | 14,8 a 19,7 | Todos os x juntos formam a parábola. | os valores saem | 16,1 a 18,5: o lápis percorre x de −0,16 a 6,16, em ritmo constante, e passa pelos sete pontos | |
| 5 | 19,7 a 24,2 | Dobre no meio: a **raiz** 5 cai na **raiz** 1 (azul). | 1 e 5 em azul, "raízes", a linha do eixo. Saem os riscos de apoio | 21,1 a 22,6: a metade direita, em traço grosso, do vértice até (6, 5), dobra no eixo: (5, 0) cai em (1, 0) e (6, 5) cai em (0, 5). 22,7 a 23,0: o traço grosso se apaga e entra o nome "eixo de simetria" | a figura de hoje |

**Total: 24,2 s.**

**Pontos na tela:** (134; 39,7), (196; 175), (258; 256,2), (320; 283,2), (382; 256,2), (444; 175), (506; 39,7).
**A dobra:** cada ponto vai de x para 3 + (x − 3) · cos(180° · p), com p de 0 a 1.

**Matemática conferida contra a regra:** f(0) a f(6) = 5, 0, −3, −4, −3, 0, 5. Δ = 36 − 20 = 16; raízes 1 e 5; vértice em x = 3, y = −4. A dobra vale porque f(3 + d) = f(3 − d). a = 1 > 0: abre para cima. c = 5 é o corte no eixo y.

**Por que só a primeira conta aparece inteira:** no rascunho, seis contas de 0,9 s passavam sem dar para ler. As outras mostram só o resultado ao lado do ponto, que é o que a frase diz.

---

### (c) A figura que gira e vira sólido: M11.5, página 3, "Sólidos compostos e densidade"

**Por que essa página:** é a única do livro que ensina sólido de revolução, e o exemplo dela é o silo: cilindro de raio 2 e altura 6 com cone de altura 3 em cima.

**Palco:** o da figura de hoje, com 1 m = 28,1 px. Raio 56,3 px, cilindro 168,8 px, cone 84,4 px. Eixo em x = 330, base em y = 279,8. Círculos deitados com abertura 0,27, como em todo o livro.

| # | Tempo | Frase | Aceso | O que se move | O que se lê no desenho |
|---|---|---|---|---|---|
| 1 | 0,0 a 3,6 | Um **retângulo** (azul) e um **triângulo** (terracota), presos no eixo. | as duas figuras, de frente | 1,6 a 2,4: o eixo aparece | 6 e 2 em azul, 3 em terracota |
| 2 | 3,6 a 7,5 | Gire: cada ponto risca um círculo. | dois pontos pretos nos cantos de fora | 4,8 a 6,3: giro de 0° a 135°, constante, primeiro para trás. A parede e os dois círculos ficam pintados no rastro. As medidas somem até 30° | |
| 3 | 7,5 a 12,6 | Sai um **cilindro** (azul) com um **cone** (terracota) em cima. | as duas bordas que giram | 8,8 a 11,4: de 135° até fechar a volta, mesmo ritmo. A parede da frente fecha por cima e o que está dentro vira tracejado | |
| 4 | 12,6 a 17,9 | Separe e some: **24π** (azul) + **4π** (terracota) = 28π m³. | o silo; a figura plana e o eixo saem | 13,8 a 14,8: o silo vai de x = 330 a 104,3. 14,8 a 15,8: o cilindro sai para x = 503,8. 15,3 a 16,3: o cone sai para x = 330, base em y = 237,6. 16,3 a 16,7: nomes, "=" e "+" | a figura de hoje: silo = cone + cilindro, com 2, 6 e 3 |

**Total: 17,9 s.**

**Contas para o código.** O contorno do cone fica em ψ = 10,4° (sen ψ = 0,27 · 2 ÷ 3 = 0,18); o do cilindro, em 0° e 180°. A parede começa a ser pintada em ψ e o giro termina em 360° + ψ, para não sobrar uma lasca. Pintar de trás para a frente: chão, parede de trás, figura que gira, parede da frente. A cena para em 135°, e não em 90°, porque em 90° a figura fica de perfil e vira um risco. O cilindro sai antes do cone para um não passar por cima do outro.

**Matemática conferida contra a regra e o exemplo:** cilindro π · 2² · 6 = 24π. Cone $\frac{π · 2² · 3}{3}$ = 4π. Soma 28π; com π = 3, 84 m³. Retângulo dá cilindro e triângulo retângulo dá cone, como diz a ideia da página.

**Uma mudança na figura pronta:** a ponta do silo passa de azul para terracota, a cor que o cone já tem na regra e ao lado. Sem isso ela trocaria de cor no último instante.

**Falta no rascunho:** o arco tracejado de trás tem de ser um caminho só (hoje são pedacinhos e os traços se juntam). A função `pedacos` de `tec/cone.mjs` já faz isso.

---

## 7. As próximas 20 cenas

> **Registro; a regra de hoje está em `docs/revisao/FORMATO-LICAO.md`.** Daqui ainda valem a ordem e a página de cada cena; como elas vão ao dono está em `TAREFAS.md`.

**Como foi feita a ordem.** O campo `caiu` de `geral.json` existe, mas conta por **capítulo**, e capítulo sem questão classificada aparece com 0 (Triângulos, Cônicas), o que não quer dizer que não caia. Por isso contei por **conteúdo**, no mesmo banco e com o mesmo corte (provas de 2020 em diante): 3.723 questões, 267 do Enem. **Peso** = metade a parte do conteúdo em todas as provas, metade a parte dele no Enem. Só entraram páginas com ganho 3 (o vaso entra primeiro porque já está pronto e falta pouco). Todas têm ao menos 279 px livres nas duas janelas medidas.

| # | Página | A cena | Máquina | Questões (Enem) | Peso |
|---|---|---|---|---|---|
| 1 | M05.3 p.2, Uma história em gráfico | o vaso que já existe ganha frases e paradas nos minutos 4, 6 e 8 | 4 | 41 (12) | 2,8% |
| 2 | M04.5 p.3, Velocidade e mistura | dois carros andam um para o outro; em cada hora somam 150 km; em 2 h se encontram | 4 | 91 (16) | 4,2% |
| 3 | G20 p.2, Produto de probabilidades | a caixa perde uma bola e o 5 vira 4 na segunda fração | 6 | 127 (11) | 3,8% |
| 4 | M14.1 p.1, Média, mediana e moda | os quadradinhos das colunas altas passam para as baixas até igualar em 4 | 5 | 97 (13) | 3,7% |
| 5 | M02.2 p.1, Regra de três simples | 6 pedreiros por 10 dias: o trabalho de 2 passa para os 4 que ficam, 15 dias | 5 | 60 (11) | 2,9% |
| 6 | M05.3 p.3, Mover e virar o gráfico | x² sobe, anda para o lado e vira, com a fórmula mudando junto | 3 | 41 (12) | 2,8% |
| 7 | M05.2 p.2, Máximo e mínimo | a bola sobe e desce reta; ao lado, a altura dela desenha a parábola | 3 | 131 (5) | 2,7% |
| 8 | M05.2 p.3, Montar a função | os mesmos 40 m de cerca mudam de forma e a área chega a 100 em 10 por 10 | 4 | 131 (5) | 2,7% |
| 9 | M11.1 p.1, Prismas e cubos | camadas de 6 cm³ se empilham; depois o prisma se abre em 12 por 6 | 1 | 75 (8) | 2,5% |
| 10 | M11.1 p.4 (hoje p.3), Planificação | a cruz se dobra e fecha o cubo; letras iguais ficam frente a frente | 1 | 75 (8) | 2,5% |
| 11 | M11.5 p.2, Sólidos semelhantes | dobra a largura, a profundidade e a altura: 2, 4, 8 cubinhos | 6 | 56 (9) | 2,4% |
| 12 | M02.3 p.2, Área e volume na escala | lado 3 vezes maior: área 9, volume 27 (a mesma máquina da 11) | 6 | 27 (9) | 2,0% |
| 13 | M11.6 p.2, Objeto dentro da água | a pedra desce e a camada de água que sobe tem o volume dela | 4 | 13 (9) | 1,9% |
| 14 | M14.4 p.1, Média ponderada | os pesos caem na barra, ela tomba, e o apoio anda até o 9 | 5 | 31 (7) | 1,7% |
| 15 | M08.3 p.1, Circunferência e círculo | o círculo rola uma volta e deixa a linha C; depois as fatias viram quase um retângulo | 2 e 5 | 56 (5) | 1,7% |
| 16 | M10.5 p.1, Gráficos do seno e do cosseno | o ponto gira no ciclo e a altura dele desenha a onda | 3 | 69 (4) | 1,7% |
| 17 | M02.4 p.1, Grandezas proporcionais | na inversa, o retângulo alarga e abaixa com a mesma área 6 | 3 | 25 (7) | 1,7% |
| 18 | M10.1 p.1, Razões trigonométricas | o triângulo dobra de tamanho e a razão continua 3 sobre 5 | 5 | 92 (2) | 1,6% |
| 19 | M11.2, Cilindros | a lata se desenrola e a volta da base vira o lado 2πr | 1 | 51 (4) | 1,4% |
| 20 | M05.1 p.1, Função afim | x anda 1, y sobe 2: os degraus formam a reta | 3 | 41 (4) | 1,3% |

A contagem é do conteúdo inteiro, não de cada página. Em G20, ela vem de Probabilidade simples.

**Logo depois:** M08.5 p.2, M12.2 p.1, M12.4 p.1, M07.3 p.1, M09.1 p.1. **M11.3 p.1 e p.2** (a areia do cone e o cone que se abre) pesam menos, mas aproveitam o que a 19 constrói e já têm rascunho em `tec/`: entram junto com ela.

---

## 8. O que pode dar errado e como evitar

| Risco | Como evitar |
|---|---|
| O dono achar comprido | 25 s é o teto e a página não espera. Se ele achar demais, mexer nos números de `tempo.mjs` encurta todas as cenas de uma vez |
| O movimento atrapalhar a leitura do título e da regra | toca só na primeira vez, Pausar à vista, tópico lido abre pronto |
| Seta → pular um momento quando o aluno queria virar a página | a seta só é da figura depois que o aluno toca nela (teste 13) |
| Frase certa na hora errada | um relógio só; não há como a frase andar sozinha (testes 1 e 2) |
| Número errado que "parece certo" | `{nome}` no lugar do algarismo e lente de fatos |
| Desenho bonito com matemática falsa (reta que acelera, face que estica) | ritmo constante para quantidade medida; área e raio conferidos em todo quadro |
| Passar no teste e ficar feio | olho em começo, meio e fim de cada momento, claro e escuro |
| Não caber no notebook | 60 px reservados; conferir 1280 × 720 e 1366 × 657; menos de 240 px, figura parada |
| Computador lento | com o processador 6 vezes mais lento, a engenharia mediu de 2,0 a 3,8 ms por quadro (95% abaixo de 6,4); o limite é 16,7 |
| Animar por animar | só entra página que completa "o que muda é ___ e por isso ___" |
| Cenas diferentes entre si, feitas por gente diferente | seis máquinas, os sinais da 3.2 e os tempos vindos do programa |
| Dividir a M11.1 e perder a busca ou o "voltar de onde parou" | mudar `pags` e `busca_paginas` junto; quem tinha parado na p.3 cai na página das diagonais, uma antes |
| Safari e Firefox | só o Chromium foi testado: incluir os dois antes de publicar |

---

## 9. Ordem de trabalho
1. Motor, tocador e reserva de 60 px, com os testes da seção 5.
2. As três cenas da seção 6 e as duas páginas da M11.1, pelas sete pessoas da 5.2.
3. Página de aprovação: uma proposta por cena, com "hoje" (figura parada) e "proposta" (a cena tocando de verdade, com frase e botões), claro e escuro, só computador, título e no máximo duas frases.
4. Só com Aprovo: integrar, publicar e registrar em `DESIGN.md` ("Figura que se mexe") e `FORMATO-LICAO.md` (contrato da 4.1, gramática da 3 e limites da 3.3).
5. As 20 da seção 7, em lotes por máquina, começando pelo vaso.
