# Teste de entendimento, rodada 1: mudanças no texto (M10.4, Ciclo trigonométrico e arcos)

Arquivos mudados: `docs/revisao/mat/licoes/M10.4.json` (fonte do site) e `docs/revisao-site/atelie/revisao-livro/prototipo/kit/conteudo.js` (a mesma mudança, em HTML com F(a, b) e R(x)). Cópia do kit final: `livro6/entendimento/conteudo-novo.js`.

O texto abaixo é o da lição (JSON): fração em `$\frac{a}{b}$`, raiz em `$\sqrt{x}$`, negrito em `**…**`. O milhar usa o espaço fino sem quebra (U+202F), que aqui aparece como um espaço estreito.

Não mudou: o id da lição, os ids e a ordem das paradas, o número de parágrafos de cada parada (e de itens em "mov"), as cenas, as contas dos exemplos (só foram mostradas por inteiro), as alternativas e as certas do Confira. Toda conta nova foi conferida em Python.

## Mudanças, por id

### L1 + L6 · parada 1 (porque) · `texto[1]`

- Antes: «Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um **giro**: um ponto que anda sobre uma circunferência.»
- Depois: «Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um **giro**: um ponto que anda sobre uma circunferência. De onde ele sai e para que lado gira, a parada 4 mostra.»
- Nota: L1: "1 110" com U+202F. L6: frase nova no fim.

### L2 · parada 1 (porque) · `mov[2]`

- Antes: `null`
- Depois: `[[150, 900]]`
- Nota: Só o dado da lição. A leitura "= … rad" da cena giro é da figura (outro agente).

### L5 · parada 1 (porque) · `texto[2]`

- Antes: «Essa circunferência é o **ciclo trigonométrico**. Tudo o que você sabe do triângulo continua valendo dentro dele.»
- Depois: «Essa circunferência é o **ciclo trigonométrico**. Seno, cosseno e Pitágoras do triângulo continuam valendo dentro dele: a parada 5 mostra o triângulo lá dentro.»
- Nota: A resposta do p1c continua "Falso".

### L8 · parada 2 (radiano) · `texto[0]`

- Antes: «O **grau** divide a volta em 360 partes. O **radiano** mede o ângulo pelo caminho andado: 1 radiano é o ângulo central cujo arco tem o mesmo comprimento do raio.»
- Depois: «O **grau** divide a volta em 360 partes. O **radiano** mede o ângulo pelo caminho andado: 1 radiano é o ângulo, com vértice no centro, que abre um arco (pedaço da circunferência) do mesmo comprimento do raio.»

### L7 + L9 · parada 2 (radiano) · `texto[1]`

- Antes: «A volta inteira mede 2π raios (o comprimento da circunferência é 2πr). Por isso a volta vale 2π rad, e meia volta vale π rad.»
- Depois: «A volta inteira mede 2π raios (o comprimento da circunferência é 2π · r, com r o raio). Por isso a volta (360°) vale 2π rad, e meia volta (180°) vale π rad.»
- Nota: As duas mexem na mesma frase: uma redação só.

### L10 · parada 2 (radiano) · `texto[2]`

- Antes: «Para converter, use sempre **π rad = 180°**. De grau para radiano, multiplique por $\frac{π}{180°}$. De radiano para grau, troque π por 180°; se a medida não tiver π, multiplique por $\frac{180°}{π}$.»
- Depois: «Para converter, use sempre **π rad = 180°**. De grau para radiano, multiplique por $\frac{π}{180°}$. De radiano para grau, troque π por 180°; se a medida não tiver π, multiplique por $\frac{180°}{π}$ (por exemplo, 1 rad = $\frac{180°}{π}$ ≈ 57,3°).»
- Nota: 180° sobre π = 57,295…° ≈ 57,3° (conferido em Python). O começo do parágrafo ("Para converter, use sempre") ficou igual, como o teste do marca-texto espera.

### L11 · parada 2 (radiano) · `guarde`

- Antes: «π rad = 180°. O resto sai por regra de três.»
- Depois: «π rad = 180°: toda conversão sai daí.»
- Nota: guarde_forte continua "π rad = 180°".

### L12 · parada 2 (radiano) · `exemplo.passos[1].faz`

- Antes: «Simplifique 210 e 180 por 30.»
- Depois: «Corte ° com ° (grau com grau) e simplifique 210 e 180 por 30.»

### L15 · parada 3 (arco) · `texto[0]`

- Antes: «Se 1 radiano corresponde a um arco de 1 raio, então θ radianos correspondem a um arco de θ raios.»
- Depois: «Se 1 radiano corresponde a um arco de 1 raio, então um ângulo de θ radianos (θ, a letra grega teta, é o nome do ângulo) corresponde a um arco de θ raios.»

### L15 · parada 3 (arco) · `texto[1]`

- Antes: «Daí a fórmula **L = θ · r**, com o ângulo θ obrigatoriamente em radianos.»
- Depois: «Daí a fórmula **L = θ · r** (L é o comprimento do arco e r, o raio), com o ângulo θ obrigatoriamente em radianos.»

### L16 · parada 3 (arco) · `exemplo.enunciado`

- Antes: «Um pêndulo de 6 cm de comprimento varre um ângulo de 120°. Qual o comprimento do arco descrito pela ponta?»
- Depois: «Um pêndulo de 6 cm de comprimento gira 120°. Qual o comprimento do arco descrito pela ponta?»
- Nota: "varre um ângulo de 120°" virou "gira 120°".

### L17 · parada 3 (arco) · `exemplo.passos[0].faz`

- Antes: «Passe o ângulo para radianos.»
- Depois: «Passe o ângulo para radianos: multiplique por π sobre 180° e simplifique 120 e 180 por 60.»
- Nota: Acrescentei "e simplifique 120 e 180 por 60" (120 por 60 = 2, 180 por 60 = 3, conferido), que o Caio pediu.

### L17 · parada 3 (arco) · `exemplo.passos[0].conta`

- Antes: «120° = $\frac{2π}{3}$ rad»
- Depois: «120° · $\frac{π}{180°}$ = $\frac{2π}{3}$ rad»
- Nota: 120 · π sobre 180 = 2π sobre 3 (conferido).

### L16 · parada 3 (arco) · `exemplo.passos[1].faz`

- Antes: «Multiplique pelo raio.»
- Depois: «Multiplique pelo raio, que é o comprimento do pêndulo (6 cm), e simplifique 3 e 6 por 3.»
- Nota: "simplifique 3 e 6 por 3" no lugar de "o 3 de baixo divide o 6": mesmo jeito de falar do exemplo da parada 2 e igual ao risca (3 vira 1, 6 vira 2). 2π sobre 3 · 6 = 4π (conferido).

### L18 · parada 3 (arco) · `cuidado`

- Antes: «Colocar 120 direto na fórmula dá 720 cm: o ângulo tem de estar em radianos.»
- Depois: «Colocar 120 direto na fórmula dá 120 · 6 = 720 cm: o ângulo tem de estar em radianos.»
- Nota: 120 · 6 = 720 (conferido).

### L22 · parada 4 (ciclo) · `texto[0]`

- Antes: «O ciclo é uma circunferência de **raio 1** com centro na origem do plano cartesiano.»
- Depois: «O ciclo é uma circunferência de **raio 1** com centro na origem (0, 0) do plano cartesiano: o x é positivo à direita da origem e negativo à esquerda; o y, positivo acima e negativo abaixo.»

### L22 + L4 (só a frase) · parada 4 (ciclo) · `texto[1]`

- Antes: «Todo arco começa no ponto **A(1, 0)**. Girando no sentido **anti-horário** o arco é positivo; no sentido horário, negativo.»
- Depois: «Todo arco começa no ponto **A(1, 0)**: 1 para a direita, 0 para cima. Girando no sentido **anti-horário** (o da seta no centro da figura), o arco é positivo; no sentido horário, negativo.»
- Nota: A frase do L4 cita "a seta no centro da figura": depende da seta que o agente da figura vai desenhar.

### L20 (ALTO) · parada 4 (ciclo) · `texto[2]`

- Antes: «Os eixos dividem o ciclo em quatro **quadrantes**, contados no sentido anti-horário: 1.º de 0° a 90°, 2.º de 90° a 180°, 3.º de 180° a 270°, 4.º de 270° a 360°. Os pontos de 0°, 90°, 180° e 270° ficam em cima dos eixos.»
- Depois: «Os eixos dividem o ciclo em quatro **quadrantes**, contados no sentido anti-horário: 1.º entre 0° e 90°, 2.º entre 90° e 180°, 3.º entre 180° e 270°, 4.º entre 270° e 360°. Os pontos de 0°, 90°, 180° e 270° ficam sobre os eixos e não pertencem a nenhum quadrante.»
- Nota: "sobre os eixos" tira também o choque com "Seno: em cima é positivo" (parada 6).

### L23 · parada 5 (sencos) · `texto[0]`

- Antes: «Marque o ponto P onde o arco termina. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1.»
- Depois: «Marque o ponto P = (x, y) onde termina o arco de ângulo θ. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1 (o raio), com o cateto deitado medindo x e o em pé medindo y.»

### L27 + L25 · parada 5 (sencos) · `texto[2]`

- Antes: «Então **P = (cos θ, sen θ)**: o cosseno é lido no eixo horizontal e o seno no eixo vertical. Nos outros quadrantes a regra é a mesma, agora com o sinal da coordenada. Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre entre −1 e 1.»
- Depois: «Então **P = (cos θ, sen θ)**: o cosseno vem primeiro e é lido no eixo horizontal (é o x); o seno, no eixo vertical (é o y). Nos outros quadrantes vale o mesmo, com o sinal da coordenada (x negativo à esquerda, y negativo abaixo). Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre entre −1 e 1.»
- Nota: L27 entrou dentro da frase que já existia ("o cosseno vem primeiro … (é o x)"), sem repetir "cosseno".

### L26 · parada 5 (sencos) · `texto[3]`

- Antes: «A tangente é a divisão das duas: tg θ = $\frac{sen θ}{cos θ}$, e não existe quando cos θ = 0 (em 90°, em 270° e nos arcos que terminam nesses pontos).»
- Depois: «A tangente é a divisão das duas: tg θ = $\frac{sen θ}{cos θ}$, e não existe quando cos θ = 0 (em 90°, em 270° e em todo arco que termina nesses pontos, como 450° = 360° + 90°).»
- Nota: Acrescentei "= 360° + 90°" para o 450° se explicar sozinho (450 − 360 = 90, conferido).

### L31 · parada 6 (sinais) · `texto[0]`

- Antes: «O sinal é o da coordenada. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).»
- Depois: «O sinal é o da coordenada: o seno tem o sinal do y de P; o cosseno, o do x. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).»

### L29 · parada 6 (sinais) · `texto[2]`

- Antes: «A tangente é positiva quando seno e cosseno têm o mesmo sinal: 1.º e 3.º quadrantes.»
- Depois: «A tangente é positiva quando seno e cosseno têm o mesmo sinal (1.º e 3.º quadrantes) e negativa quando têm sinais diferentes (2.º e 4.º).»

### L30 · parada 6 (sinais) · `tabela.cab`

- Antes: `["", "1.º Q", "2.º Q", "3.º Q", "4.º Q"]`
- Depois: `["quadrante", "1.º", "2.º", "3.º", "4.º"]`

### L32 · parada 6 (sinais) · `mov[0]`

- Antes: `[[45, 500], [135, 900], [225, 900], [315, 900]]`
- Depois: `[[45, 500], [135, 900], [225, 900], [300, 900]]`
- Nota: Dado da lição (o kit não tem mov nem valores). 300° continua no 4.º quadrante.

### L32 · parada 6 (sinais) · `mov[1]`

- Antes: `[[45, 500], [315, 900], [135, 1100], [225, 900]]`
- Depois: `[[45, 500], [300, 900], [135, 1100], [225, 900]]`

### L32 · parada 6 (sinais) · `tabela.valores`

- Antes: `[45, 135, 225, 315]`
- Depois: `[45, 135, 225, 300]`

### L35 + L33 · parada 7 (notaveis) · `texto[0]`

- Antes: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Os valores de seno sobem de 30° para 60°; os de cosseno são os mesmos, na ordem contrária.»
- Depois: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. O seno vale $\frac{1}{2}$, $\frac{\sqrt{2}}{2}$ e $\frac{\sqrt{3}}{2}$, nessa ordem; o cosseno, os mesmos valores de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, dá $\frac{1}{\sqrt{3}}$, o mesmo que $\frac{\sqrt{3}}{3}$ (multiplique em cima e embaixo por $\sqrt{3}$).»
- Nota: L35: os valores do seno escritos, "nessa ordem"; o cosseno "de trás para a frente", a mesma expressão do guarde. L33: (1 sobre 2) dividido por (√3 sobre 2) = 1 sobre √3 = √3 sobre 3 ≈ 0,577 (conferido; tg 45° = 1 e tg 60° = √3 também).

### L34 · parada 7 (notaveis) · `texto[1]`

- Antes: «Nos eixos, leia direto as coordenadas: 0° é (1, 0), 90° é (0, 1), 180° é (−1, 0) e 270° é (0, −1).»
- Depois: «Nos eixos, leia direto as coordenadas (cos, sen): 0° é (1, 0), 90° é (0, 1), 180° é (−1, 0) e 270° é (0, −1).»

### L36 · lição · `antes`

- Antes: `[{"id": "M10.1", "titulo": "Razões trigonométricas no triângulo retângulo"}, {"id": "M09.1", "titulo": "Teorema de Pitágoras"}]`
- Depois: `[{"id": "M10.1", "titulo": "Razões trigonométricas no triângulo retângulo"}, {"id": "M09.1", "titulo": "Teorema de Pitágoras"}, {"id": "M01.1", "titulo": "Frações e decimais"}]`
- Nota: M01.1 existe em docs/revisao/mat/geral.json com esse título. Entrou no fim da lista.

### L40 + L39 · parada 8 (reducao) · `texto[0]`

- Antes: «Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante (nos livros: arco correspondente no 1.º quadrante), com as mesmas distâncias aos eixos. O valor é o do ângulo espelho; o sinal é o do quadrante onde o ponto está.»
- Depois: «Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante, com as mesmas distâncias aos eixos (nos livros: arco correspondente). O valor é o do ângulo espelho; o sinal é o da função pedida (seno, cosseno ou tangente) no quadrante do ponto: veja a tabela da parada 6.»
- Nota: L39 ficou mais curto que o sugerido: "o da função pedida (seno, cosseno ou tangente) no quadrante do ponto: veja a tabela da parada 6".

### L38 · parada 8 (reducao) · `texto[1]`

- Antes: «O ângulo espelho α é o menor ângulo entre o raio e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180°; no 4.º, α = 360° − θ.»
- Depois: «Para o ângulo θ dado, o ângulo espelho α é o menor ângulo entre a linha do centro até P e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180°; no 4.º, α = 360° − θ.»
- Nota: "a linha do centro até P" (mais curto que "a linha que vai do centro até P").

### L39 · parada 8 (reducao) · `texto[2]`

- Antes: «Receita em dois passos: **1)** ache o ângulo espelho; **2)** ponha o sinal do quadrante. Ela vale também para a tangente.»
- Depois: «Receita em dois passos: **1)** ache o ângulo espelho; **2)** ponha o sinal que a função tem nesse quadrante. Ela vale também para a tangente.»

### L37 · parada 8 (reducao) · `texto[3]`

- Antes: «O caminho de volta usa as mesmas contas: se o espelho é α, o ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (próxima parte).»
- Depois: «O caminho inverso (a prova dá o valor e pede o ângulo): o sinal do valor diz os quadrantes possíveis, e o valor sem o sinal dá α na tabela da parada 7. O ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º; por exemplo, sen θ = $\frac{\sqrt{2}}{2}$ no 2.º quadrante dá α = 45° e θ = 180° − 45° = 135°. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (próxima parte).»
- Nota: Juntei ao sugerido "o sinal do valor diz os quadrantes possíveis", que é o passo do Confira 4 (cos negativo: 2.º e 3.º). Exemplo em θ, não em x, para não usar x como ângulo antes da parada 10. sen 135° = √2 sobre 2 e 180° − 45° = 135° (conferido). "Caminho inverso" no lugar de "de volta".

### L1 · parada 9 (congruos) · `pergunta`

- Antes: «Como calcular sen 1 110°?»
- Depois: «Como calcular sen 1 110°?»
- Nota: "1 110" com U+202F.

### L45 · parada 9 (congruos) · `texto[0]`

- Antes: «Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro.»
- Depois: «Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro: k é o número de voltas inteiras somadas (se for negativo, tiradas).»
- Nota: Com dois-pontos, para não abrir um segundo parêntese na mesma frase.

### L46 + L44 · parada 9 (congruos) · `texto[1]`

- Antes: «Para achar o arco equivalente de 0° até antes de 360° (a 1.ª determinação positiva), tire as voltas inteiras: fique com o **resto da divisão por 360°**. Em radianos, tire múltiplos de 2π.»
- Depois: «O arco equivalente de 0° até antes de 360° se chama **1.ª determinação positiva**. Para achá-lo, tire as voltas inteiras: fique com o **resto da divisão por 360°**. Em radianos, tire múltiplos de 2π (por exemplo, $\frac{17π}{4}$ = 4π + $\frac{π}{4}$; tirando 4π, que são 2 voltas, fica $\frac{π}{4}$).»
- Nota: L46: o nome em negrito (no kit, <b>). L44: 17π sobre 4 − 4π = π sobre 4, e 4π = 2 · 2π, duas voltas (conferido).

### L1 · parada 9 (congruos) · `exemplo.enunciado`

- Antes: «Calcule sen 1 110°.»
- Depois: «Calcule sen 1 110°.»

### L43 · parada 9 (congruos) · `exemplo.passos[0].faz`

- Antes: «Divida por 360°: cabem 3 voltas.»
- Depois: «Veja quantas voltas cabem: 3 · 360° = 1 080° (4 voltas passam de 1 110°).»
- Nota: 3 · 360 = 1 080 e 4 · 360 = 1 440, que passa de 1 110 (conferido). Milhar com U+202F.

### L1 · parada 9 (congruos) · `exemplo.passos[0].conta`

- Antes: «1 110° = 3 · 360° + 30°»
- Depois: «1 110° = 3 · 360° + 30°»
- Nota: O risca de passos[1] ("3 · 360° +") continua achando o trecho.

### L43 · parada 9 (congruos) · `exemplo.passos[1].faz`

- Antes: «Fique com o resto.»
- Depois: «Fique com o resto: 1 110° − 1 080° = 30°.»
- Nota: 1 110 − 1 080 = 30 (conferido).

### L1 · parada 9 (congruos) · `exemplo.passos[1].conta`

- Antes: «sen 1 110° = sen 30° = $\frac{1}{2}$»
- Depois: «sen 1 110° = sen 30° = $\frac{1}{2}$»

### L1 · parada 9 (congruos) · `exemplo.resposta`

- Antes: «sen 1 110° = $\frac{1}{2}$»
- Depois: «sen 1 110° = $\frac{1}{2}$»

### L51 · parada 10 (fundamental) · `texto[0]`

- Antes: «No triângulo de hipotenusa 1 dentro do ciclo, os catetos medem as distâncias de P aos eixos. Ao elevar ao quadrado o sinal some; então, pelo teorema de Pitágoras:»
- Depois: «No triângulo de hipotenusa 1 dentro do ciclo, os catetos são o cosseno e o seno sem o sinal (as distâncias de P aos eixos). Ao elevar ao quadrado, o sinal some; então Pitágoras (cateto² + cateto² = 1²) dá:»

### L49 · parada 10 (fundamental) · `texto[1]`

- Antes: «**sen² θ + cos² θ = 1**, para qualquer ângulo.»
- Depois: «**sen² θ + cos² θ = 1**, para qualquer ângulo; sen² θ quer dizer (sen θ)², o seno ao quadrado.»
- Nota: "sen² θ quer dizer (sen θ)²", que é o que o Caio pediu.

### L50 · parada 10 (fundamental) · `exemplo.enunciado`

- Antes: «Sabendo que sen x = $\frac{3}{5}$ e que x está no 2.º quadrante, calcule cos x e tg x.»
- Depois: «Sabendo que sen x = $\frac{3}{5}$ e que o ângulo x está no 2.º quadrante, calcule cos x e tg x.»

### L47 · parada 10 (fundamental) · `exemplo.passos[0].faz`

- Antes: «Substitua o seno na relação fundamental.»
- Depois: «Substitua o seno na relação fundamental: ($\frac{3}{5}$)² = $\frac{9}{25}$ (3² = 9 em cima e 5² = 25 embaixo).»
- Nota: No lugar de "eleve em cima e embaixo", a conta de cada parte: 3² = 9 e 5² = 25 (conferido).

### L48 · parada 10 (fundamental) · `exemplo.passos[2].faz`

- Antes: «cos x pode ser $\frac{4}{5}$ ou −$\frac{4}{5}$. No 2.º quadrante o cosseno é negativo.»
- Depois: «Tire a raiz de cima e de baixo ($\sqrt{16}$ = 4 e $\sqrt{25}$ = 5): cos x pode ser $\frac{4}{5}$ ou −$\frac{4}{5}$. No 2.º quadrante o cosseno é negativo.»
- Nota: Sem "(a terna 3-4-5)": a raiz de cada parte (√16 = 4, √25 = 5) mostra a conta e não depende de lembrar a terna. 1 − 9 sobre 25 = 16 sobre 25 (conferido).

### L53 · Confira 4 · `p`

- Antes: «Se cos x = −$\frac{1}{2}$ e 0 ≤ x < 2π, quais são os valores de x?»
- Depois: «Se cos x = −$\frac{1}{2}$ e o ângulo x está na primeira volta (0 ≤ x < 2π), quais são os valores de x?»

### L1 · Confira 3 · `p`

- Antes: «Qual é a 1.ª determinação positiva de 1 000°?»
- Depois: «Qual é a 1.ª determinação positiva de 1 000°?»
- Nota: "1 000" com U+202F.

### L1 · Confira 3 · `porque`

- Antes: «1 000° = 2 · 360° + 280°.»
- Depois: «1 000° = 2 · 360° + 280°.»
- Nota: 1 000 − 2 · 360 = 280 (conferido).

## Não aplicados (e por quê)

- **Problemas de figura**, que ficam com o outro agente: L3, L4 (a seta no arquinho; a frase do L4 entrou na parada 4, texto[1]), L13, L14, L19, L21, L24, L28, L41, L42 e L52.
- **Parte de figura dentro de problemas que apliquei** (o código da figura não é meu, e não mexi em nenhum outro arquivo):
  - L1: "na figura, o ângulo sai com o mesmo separador (hoje 1110°)" fica com o agente da figura. O texto está todo com U+202F.
  - L2: "na cena giro, a leitura mostra só os graus, sem = … rad" fica com o agente da figura. O dado da lição (mov[2] = [[150, 900]]) está feito.
- Nenhum problema de texto ficou de fora.

## Diferenças em relação à mudança sugerida

- L17: além da conta, "simplifique 120 e 180 por 60" (o Caio não sabia de onde vinha o 2π sobre 3).
- L16: "simplifique 3 e 6 por 3" no lugar de "o 3 de baixo divide o 6" (mesmo jeito de falar da parada 2 e do risca).
- L26: "como 450° = 360° + 90°" no lugar de "como 450°".
- L35: "nessa ordem" e "de trás para a frente" (a expressão do guarde) no lugar de "(sobe de 30° para 60°)" e "na ordem contrária".
- L37: acrescentei "o sinal do valor diz os quadrantes possíveis" e escrevi o exemplo com θ, não com x.
- L39 (texto[0]): "o da função pedida (seno, cosseno ou tangente) no quadrante do ponto: veja a tabela da parada 6".
- L47: "3² = 9 em cima e 5² = 25 embaixo" no lugar de "eleve em cima e embaixo".
- L48: "(√16 = 4 e √25 = 5)" no lugar de "(a terna 3-4-5)".
- L5 e L45: a mesma ideia com menos parênteses ("a parada 5 mostra o triângulo lá dentro"; "com k inteiro: k é o número de voltas inteiras somadas (se for negativo, tiradas)").
- L4 (a frase) e L22 (A(1, 0)) entraram numa redação só, com dois-pontos: "**A(1, 0)**: 1 para a direita, 0 para cima".

## Para quem vem depois

- **Teste**: `cd app && npx vitest run src/testes/revisaoLivro.test.ts` passou (41 de 41) sem mudar o teste; `materiaInteira` e `fracaoPassada6`, que também leem a lição, passaram. O teste não precisou de ajuste (ele compara "antes" da lição com o do kit, e os dois ganharam M01.1). Não mexi em teste, então não rodei o tsc.
- **Tamanho**: o texto das paradas cresceu de 4 197 para 5 686 letras (+35%). Os parágrafos mais longos agora: parada 8 texto[3] (436 letras); parada 9 texto[0] (303 letras); parada 5 texto[2] (300 letras); parada 7 texto[0] (298 letras). Conferir na folha do Fichário se cabe.
- **Referências por número**: o texto novo cita "a parada 4", "a parada 5", "a tabela da parada 6" e "a tabela da parada 7". Se a ordem das paradas mudar, essas citações mudam junto.
- **Seta da figura**: a parada 4 diz "(o da seta no centro da figura)". Se a seta do L4 não for aprovada, esse parêntese sai.
- **Cópia do site**: `app/public/conteudo/mat/revisao/licoes/M10.4.json` (fora do git) não foi refeita; refazer com `cd app && python3 scripts/revisao.py mat` (ou o converte.py) antes de ver no site.
- **Lente de fatos (R10, passo 4)**: falta conferir cada frase que mudou e rodar o teste de entendimento de novo nas paradas mudadas (todas as 10 e o Confira).

## Rodada da lente (lente-fatos-1.md)

Corrigido na lição e no kit do mesmo jeito; `conteudo-novo.js` atualizado. Os `mov` só existem na lição. Antes = texto da rodada 1 (já com as mudanças acima).

### F1 (MÉDIA) · parada 4 (ciclo) · `texto[1]`

- Antes: «Todo arco começa no ponto **A(1, 0)**: 1 para a direita, 0 para cima. Girando no sentido **anti-horário** (o da seta no centro da figura), o arco é positivo; no sentido horário, negativo.»
- Depois: «Todo arco começa no ponto **A(1, 0)**: 1 para a direita, 0 para cima. Girando no sentido **anti-horário** (o contrário do giro dos ponteiros do relógio), o arco é positivo; no sentido horário, negativo.»
- Nota: O texto não depende mais da seta, que ainda vai à aprovação do dono.

### F2 (MÉDIA) · parada 8 (reducao) · `texto[2]`

- Antes: «Receita em dois passos: **1)** ache o ângulo espelho; **2)** ponha o sinal que a função tem nesse quadrante. Ela vale também para a tangente.»
- Depois: «Receita em dois passos: **1)** ache o ângulo espelho; **2)** ponha o sinal da função no quadrante do ponto P (o de θ). Ela vale também para a tangente.»
- Nota: "nesse quadrante" virou "no quadrante do ponto P (o de θ)". Encurtei "o sinal que a função tem" para "o sinal da função".

### F3 + F4 (MÉDIAS) + F5 + F6 (BAIXAS) · parada 8 (reducao) · `texto[3]`

- Antes: «O caminho inverso (a prova dá o valor e pede o ângulo): o sinal do valor diz os quadrantes possíveis, e o valor sem o sinal dá α na tabela da parada 7. O ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º; por exemplo, sen θ = $\frac{\sqrt{2}}{2}$ no 2.º quadrante dá α = 45° e θ = 180° − 45° = 135°. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (próxima parte).»
- Depois: «O caminho inverso (a prova dá o valor e pede o ângulo): o sinal diz os quadrantes possíveis, e o valor sem o sinal dá α na tabela da parada 7 (0, 1 e −1 ficam sobre os eixos). O ângulo é o próprio α no 1.º quadrante, 180° − α no 2.º, 180° + α no 3.º e 360° − α no 4.º. Por exemplo, sen θ = $\frac{1}{2}$ dá α = 30°; o seno é positivo no 1.º e no 2.º, então θ = 30° ou θ = 180° − 30° = 150°. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (parada 9).»
- Nota: F3: entrou o 1.º quadrante ("o próprio α"). F4: o exemplo agora é sen θ = 1 sobre 2, que dá α = 30° e θ = 30° ou 150° (sen 30° = sen 150° = 0,5 e só esses dois entre 0° e 360°, conferido em Python); combina com a figura (150°, 210° e 330°) e o mov[3] não mudou. F5: "(0, 1 e −1 ficam sobre os eixos)". F6: "(parada 9)". Para caber, "o sinal do valor diz" virou "o sinal diz".

### F7 (BAIXA) · parada 1 (porque) · `mov[2]`

- Antes: `[[150, 900]]`
- Depois: `[[0, 0], [150, 900]]`
- Nota: A figura volta na hora para A e gira no sentido anti-horário até 150°.

### F8 (BAIXA) · parada 9 (congruos) · `mov[1]`

- Antes: `[[0, 300], [1110, 3000]]`
- Depois: `[[0, 300], [765, 3000]]`
- Nota: 765° = 2 · 360° + 45° = 17π sobre 4 (conferido): a figura mostra 2 voltas e mais 45°, junto do exemplo em radianos.

### Encurtado · parada 7 (notaveis) · `texto[0]`

- Antes: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. O seno vale $\frac{1}{2}$, $\frac{\sqrt{2}}{2}$ e $\frac{\sqrt{3}}{2}$, nessa ordem; o cosseno, os mesmos valores de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, dá $\frac{1}{\sqrt{3}}$, o mesmo que $\frac{\sqrt{3}}{3}$ (multiplique em cima e embaixo por $\sqrt{3}$).»
- Depois: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Na tabela, o seno sobe de 30° para 60°; o cosseno tem os mesmos valores, de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, dá $\frac{1}{\sqrt{3}}$, o mesmo que $\frac{\sqrt{3}}{3}$ (multiplique em cima e embaixo por $\sqrt{3}$).»
- Nota: Saem os três valores do seno escritos no texto, que a tabela mostra no mesmo passo (tabela.em = 0). Ficam as duas ideias que o L35 pedia, cada uma dita: o seno sobe, e o cosseno tem os mesmos valores de trás para a frente. Economiza três frações empilhadas (altura de linha).

### Encurtado · parada 9 (congruos) · `texto[1]`

- Antes: «O arco equivalente de 0° até antes de 360° se chama **1.ª determinação positiva**. Para achá-lo, tire as voltas inteiras: fique com o **resto da divisão por 360°**. Em radianos, tire múltiplos de 2π (por exemplo, $\frac{17π}{4}$ = 4π + $\frac{π}{4}$; tirando 4π, que são 2 voltas, fica $\frac{π}{4}$).»
- Depois: «O arco equivalente de 0° até antes de 360° se chama **1.ª determinação positiva**. Para achá-lo, tire as voltas inteiras: fique com o **resto da divisão por 360°**. Em radianos, tire múltiplos de 2π: $\frac{17π}{4}$ = 4π + $\frac{π}{4}$, ou seja, 2 voltas e mais $\frac{π}{4}$.»
- Nota: Mesmo exemplo, com menos palavras: "ou seja, 2 voltas e mais π sobre 4".

### Tamanho depois da rodada da lente

- Texto das paradas: 5 686 → 5 748 letras (+37% sobre o original de 4 197). Os dois encurtamentos compensaram quase tudo o que F3 a F6 acrescentaram.
- O parágrafo mais longo agora é o da parada 8, texto[3], com 508 letras (era 436). Ele traz o caminho inverso inteiro: os quadrantes pelo sinal, α pela tabela, os quatro quadrantes, o exemplo, os radianos e as voltas. Os outros mais longos são parada 9 texto[0] (303), parada 5 texto[2] (300) e parada 7 texto[0] (287).

### Testes

- `cd app && npx vitest run src/testes/revisaoLivro.test.ts src/testes/materiaInteira.test.ts src/testes/fracaoPassada6.test.ts`: 85 de 85, sem mudar teste.
- Formato conferido de novo: menos U+2212, milhar U+202F, nenhuma fração em linha, nenhum HTML, `$` e `**` em pares.

### Teste de entendimento (monta_teste.py, teste.json, teste-aluno.json)

- Só as citações (`onde_ensina`) mudaram. Os itens, os enunciados escritos no script, os passos esperados e as respostas ficaram iguais. O `monta_teste.py` aceita tudo: "OK: 34 itens, 154 citações literais conferidas, todas as contas certas" (antes eram 143 citações).
- 49 citações apontavam para frases antigas (ou para o cabeçalho "2.º Q" da tabela) e foram trocadas pela frase nova que ensina o mesmo passo.
- 11 citações novas apontam para as frases que fecharam as lacunas da rodada 1:
  - p3b: "e simplifique 3 e 6 por 3." (parada 3).
  - p5b: "o cosseno vem primeiro"; e M01.1 "Dividir: repita a primeira e multiplique pelo inverso da segunda" (dividir as frações da tangente).
  - p7b: "leia direto as coordenadas (cos, sen)"; e M01.1 "some com denominador comum (MMC)" (meio mais −1).
  - p9a e p9b: a conta das voltas e do resto no exemplo da parada 9.
  - p10b: M01.1 "some com denominador comum (MMC)" (1 menos 25 sobre 169) e "Dividir: … inverso da segunda".
  - cf4: "o sinal diz os quadrantes possíveis" e "o valor sem o sinal dá α na tabela da parada 7".
- Nenhum item ficou sem frase que o ensine: o script exige uma citação literal em cada passo esperado, e todos têm.
- **Enunciados que mudaram sozinhos:** o cf3 e o cf4 leem a pergunta direto do Confira da lição (`LICAO["confira"][i]["p"]`). Por isso seguiram as mudanças da própria lição: o "1 000" do cf3 ganhou o U+202F (L1) e o cf4 ganhou "o ângulo x está na primeira volta" (L53). Isso aparece também no `teste-aluno.json`. Não mexi no script para isso.
- **Textos do teste que citam a lição antiga fora das citações** (não mexi, porque são itens e respostas):
  - p4c, `resposta_errada_tipica`: «2.º quadrante (porque o texto diz "2.º de 90° a 180°").» A lição agora diz "2.º entre 90° e 180°".
  - p2a, resposta e passo 1: "ângulo central cujo arco…", a definição antiga, que continua certa.
  - cf4, passo 3: "Caminho de volta", que na lição agora se chama "caminho inverso".

## Rodada da lente 2 (F9, F10, aplicadas pela sessão principal com a redação sugerida pela lente)
- F9 · parada 8, texto[3]: "(0, 1 e −1 ficam sobre os eixos)" → "(se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo)". Vale para a tangente também: tg θ = ±1 fica dentro dos quadrantes.
- F10 · parada 8, texto[3]: "então θ = 30° ou θ = 180° − 30° = 150°" → "então, na primeira volta, θ = 30° ou θ = 180° − 30° = 150°".
Lição e kit iguais; vitest revisaoLivro 41/41.

## Rodada 2 do teste (correcao-2.md, problemas-2.json)

Base: a lição como estava depois da lente 2 (com F9 e F10 já aplicados pela coordenação), guardada em `redator/M10.4.rodada2-base.json`. Lição e kit mudados do mesmo jeito; `conteudo-novo.js` atualizado. Regra nova (PLANO.md, R10, "A base que o livro supõe"): nada de frase de aritmética; os exemplos mostram cada conta por extenso.

### R1 · parada 1 (porque) · `texto[1]`

- Antes: «Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um **giro**: um ponto que anda sobre uma circunferência. De onde ele sai e para que lado gira, a parada 4 mostra.»
- Depois: «Mas as provas pedem sen 150°, cos 210°, sen 1 110°. Para isso, o ângulo deixa de ser o canto de um triângulo e passa a ser um **giro**: o quanto um ponto P anda sobre uma circunferência, saindo do ponto mais à direita (o sentido, na parada 4).»
- Nota: O giro passa a dizer o que o ângulo mede e de onde sai. A frase da rodada 1 sobre a parada 4 ficou só no parêntese, para caber.

### encurtado · parada 1 (porque) · `texto[2]`

- Antes: «Essa circunferência é o **ciclo trigonométrico**. Seno, cosseno e Pitágoras do triângulo continuam valendo dentro dele: a parada 5 mostra o triângulo lá dentro.»
- Depois: «Essa circunferência é o **ciclo trigonométrico**. Seno, cosseno e Pitágoras continuam valendo dentro dele, como mostra a parada 5.»
- Nota: Mesma ideia (L5 da rodada 1), com menos palavras.

### R9 · parada 2 (radiano) · `texto[0]`

- Antes: «O **grau** divide a volta em 360 partes. O **radiano** mede o ângulo pelo caminho andado: 1 radiano é o ângulo, com vértice no centro, que abre um arco (pedaço da circunferência) do mesmo comprimento do raio.»
- Depois: «O **grau** divide a volta em 360 partes. O **radiano** mede o ângulo pelo caminho andado: 1 radiano é o ângulo, no centro, que abre um arco (pedaço da circunferência) do mesmo comprimento do raio.»
- Nota: "com vértice no centro" virou "no centro".

### R6 · parada 2 (radiano) · `texto[1]`

- Antes: «A volta inteira mede 2π raios (o comprimento da circunferência é 2π · r, com r o raio). Por isso a volta (360°) vale 2π rad, e meia volta (180°) vale π rad.»
- Depois: «A volta inteira mede 2π · r (r é o raio), isto é, 2π raios; cada raio de arco vale 1 rad, então a volta (360°) vale 2π rad, e meia volta (180°), π rad.»
- Nota: Entra "cada raio de arco vale 1 rad", que liga 2π raios a 2π rad.

### R5 + R8 + R9 · parada 2 (radiano) · `texto[2]`

- Antes: «Para converter, use sempre **π rad = 180°**. De grau para radiano, multiplique por $\frac{π}{180°}$. De radiano para grau, troque π por 180°; se a medida não tiver π, multiplique por $\frac{180°}{π}$ (por exemplo, 1 rad = $\frac{180°}{π}$ ≈ 57,3°).»
- Depois: «Para converter, use sempre **π rad = 180°**. De grau para radiano, multiplique por $\frac{π}{180°}$ (o π vai em cima). De radiano para grau, troque π por 180° (3π vira 3 · 180°); sem π, multiplique por $\frac{180°}{π}$, com π ≈ 3,14 (≈ é aproximadamente): 1 rad ≈ $\frac{180°}{3,14}$ ≈ 57,3°.»
- Nota: R5: "(3π vira 3 · 180°)". R8: π ≈ 3,14 e o sinal ≈ ditos antes do 57,3° (180 sobre 3,14 = 57,32, conferido). R9: "(o π vai em cima)". O começo "Para converter, use sempre" ficou, como o teste do marca-texto espera.

### R13 (por extenso) · parada 2 (radiano) · `exemplo.passos[0].faz`

- Antes: «Multiplique por π sobre 180°.»
- Depois: «Multiplique por π sobre 180° e corte ° com °.»
- Nota: O corte do ° passou para este passo, onde a conta agora o mostra.

### R13 (por extenso) · parada 2 (radiano) · `exemplo.passos[0].conta`

- Antes: «210° · $\frac{π}{180°}$»
- Depois: «210° · $\frac{π}{180°}$ = $\frac{210π}{180}$»
- Nota: A conta mostra o 210 indo para cima e o ° saindo.

### R14 (por extenso) · parada 2 (radiano) · `exemplo.passos[1].faz`

- Antes: «Corte ° com ° (grau com grau) e simplifique 210 e 180 por 30.»
- Depois: «Simplifique 210 e 180 por 30.»
- Nota: Volta a ser só a simplificação (o risca 210 → 7 e 180 → 6 continua igual).

### R11 · parada 3 (arco) · `texto[0]`

- Antes: «Se 1 radiano corresponde a um arco de 1 raio, então um ângulo de θ radianos (θ, a letra grega teta, é o nome do ângulo) corresponde a um arco de θ raios.»
- Depois: «Se 1 radiano corresponde a um arco de 1 raio, então um ângulo de θ radianos (θ, lê-se teta, é a medida do ângulo) corresponde a um arco de θ raios, isto é, θ vezes o raio.»
- Nota: "o nome" virou "a medida", e "θ raios" ganhou "isto é, θ vezes o raio".

### encurtado · parada 3 (arco) · `texto[1]`

- Antes: «Daí a fórmula **L = θ · r** (L é o comprimento do arco e r, o raio), com o ângulo θ obrigatoriamente em radianos.»
- Depois: «Daí a fórmula **L = θ · r** (L é o comprimento do arco e r, o raio), com θ sempre em radianos.»
- Nota: "com o ângulo θ obrigatoriamente em radianos" virou "com θ sempre em radianos". O Guarde e o Cuidado repetem.

### R13 + R14 (por extenso) · parada 3 (arco) · `exemplo.passos[0].conta`

- Antes: «120° · $\frac{π}{180°}$ = $\frac{2π}{3}$ rad»
- Depois: «120° · $\frac{π}{180°}$ = $\frac{120π}{180}$ = $\frac{2π}{3}$ rad»
- Nota: Entra a passagem do meio, 120π sobre 180 (120 e 180 por 60, conferido).

### R13 + R14 (por extenso) · parada 3 (arco) · `exemplo.passos[0].risca (novo)`

- Antes: (não existia)
- Depois: `{"seg": 1, "itens": [["120", "2", "cima"], ["180", "3", "baixo"]]}`
- Nota: Risco novo no pedaço 1 (120π sobre 180): 120 → 2 em cima, 180 → 3 embaixo, como no exemplo da parada 2.

### R13 + R14 (por extenso) · parada 3 (arco) · `exemplo.passos[1].conta`

- Antes: «L = $\frac{2π}{3}$ · 6 = 4π cm»
- Depois: «L = $\frac{2π}{3}$ · 6 = $\frac{12π}{3}$ = 4π cm»
- Nota: A conta do exemplo do dono: 2π sobre 3 · 6 = 12π sobre 3 = 4π (conferido).

### R13 + R14 (por extenso) · parada 3 (arco) · `exemplo.passos[1].faz`

- Antes: «Multiplique pelo raio, que é o comprimento do pêndulo (6 cm), e simplifique 3 e 6 por 3.»
- Depois: «Multiplique pelo raio, que é o comprimento do pêndulo (6 cm), e simplifique 12 e 3 por 3.»
- Nota: A simplificação agora é a de 12π sobre 3.

### R13 + R14 (por extenso) · parada 3 (arco) · `exemplo.passos[1].risca`

- Antes: `{"seg": 1, "itens": [["3", "1", "baixo"], ["6", "2", "cima"]]}`
- Depois: `{"seg": 2, "itens": [["12", "4", "cima"], ["3", "1", "baixo"]]}`
- Nota: O risco passou do pedaço 1 (3 com 6) para o pedaço 2 (12 → 4, 3 → 1), coerente com a conta nova.

### R28 · parada 4 (ciclo) · `texto[0]`

- Antes: «O ciclo é uma circunferência de **raio 1** com centro na origem (0, 0) do plano cartesiano: o x é positivo à direita da origem e negativo à esquerda; o y, positivo acima e negativo abaixo.»
- Depois: «O ciclo é uma circunferência de **raio 1** com centro na origem (0, 0) do plano cartesiano: o x é positivo à direita da origem e negativo à esquerda; o y é positivo acima e negativo abaixo.»

### R19 · parada 4 (ciclo) · `texto[1]`

- Antes: «Todo arco começa no ponto **A(1, 0)**: 1 para a direita, 0 para cima. Girando no sentido **anti-horário** (o contrário do giro dos ponteiros do relógio), o arco é positivo; no sentido horário, negativo.»
- Depois: «Todo arco começa no ponto **A(1, 0)**: 1 para a direita, 0 para cima. Girando no sentido **anti-horário** (o contrário do giro dos ponteiros do relógio), o arco é positivo; no sentido horário, negativo (−60° para no 4.º quadrante).»
- Nota: −60° + 360° = 300°, no 4.º quadrante (conferido). O parêntese do F1 ficou como a lente aprovou.

### R16 + R17 + R18 · parada 4 (ciclo) · `texto[2]`

- Antes: «Os eixos dividem o ciclo em quatro **quadrantes**, contados no sentido anti-horário: 1.º entre 0° e 90°, 2.º entre 90° e 180°, 3.º entre 180° e 270°, 4.º entre 270° e 360°. Os pontos de 0°, 90°, 180° e 270° ficam sobre os eixos e não pertencem a nenhum quadrante.»
- Depois: «Os eixos dividem o ciclo em quatro **quadrantes**; os pontos de 0° (o mesmo de 360°), 90°, 180° e 270° ficam sobre os eixos, fora dos quadrantes. No sentido anti-horário, a partir do de cima à direita: 1.º entre 0° e 90°, 2.º entre 90° e 180°, 3.º entre 180° e 270°, 4.º entre 270° e 360°.»
- Nota: R17: a regra das pontas veio para antes das faixas, sem repetir. R16: "0° (o mesmo de 360°)". R18, resumido: "a partir do de cima à direita" dá o lugar do 1.º, e os outros seguem no sentido anti-horário. "não pertencem a nenhum quadrante" virou "fora dos quadrantes".

### R28 · parada 5 (sencos) · `texto[0]`

- Antes: «Marque o ponto P = (x, y) onde termina o arco de ângulo θ. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1 (o raio), com o cateto deitado medindo x e o em pé medindo y.»
- Depois: «Marque o ponto P = (x, y) onde termina o arco de ângulo θ. No 1.º quadrante, desça uma linha de P até o eixo horizontal: forma-se um triângulo retângulo de hipotenusa 1 (o raio), com o cateto deitado medindo x e o cateto em pé medindo y.»

### R26 · parada 5 (sencos) · `texto[1]`

- Antes: «Nesse triângulo, cos θ = $\frac{cateto adjacente}{hipotenusa}$ = $\frac{x}{1}$ = x, e sen θ = $\frac{cateto oposto}{hipotenusa}$ = $\frac{y}{1}$ = y.»
- Depois: «Nesse triângulo, com θ no centro, cos θ = $\frac{cateto adjacente}{hipotenusa}$ = $\frac{x}{1}$ = x, e sen θ = $\frac{cateto oposto}{hipotenusa}$ = $\frac{y}{1}$ = y.»

### R27 + R23 · parada 5 (sencos) · `texto[2]`

- Antes: «Então **P = (cos θ, sen θ)**: o cosseno vem primeiro e é lido no eixo horizontal (é o x); o seno, no eixo vertical (é o y). Nos outros quadrantes vale o mesmo, com o sinal da coordenada (x negativo à esquerda, y negativo abaixo). Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre entre −1 e 1.»
- Depois: «Então **P = (cos θ, sen θ)**: o cosseno vem primeiro e é lido no eixo horizontal, o deitado (é o x); o seno, no vertical, o em pé (é o y). Nos outros quadrantes, o triângulo dá o tamanho, e a coordenada de P dá o sinal. Como o ponto nunca sai do ciclo, seno e cosseno ficam sempre entre −1 e 1.»
- Nota: R27: horizontal = deitado, vertical = em pé (os nomes do Guarde). R23: "o triângulo dá o tamanho, e a coordenada de P dá o sinal". Para caber, saiu o parêntese "(x negativo à esquerda, y negativo abaixo)": a parada 4, texto[0], ensina isso, e a parada 6 repete.

### R24 + R25 · parada 5 (sencos) · `texto[3]`

- Antes: «A tangente é a divisão das duas: tg θ = $\frac{sen θ}{cos θ}$, e não existe quando cos θ = 0 (em 90°, em 270° e em todo arco que termina nesses pontos, como 450° = 360° + 90°).»
- Depois: «A tangente é a divisão das duas: tg θ = $\frac{sen θ}{cos θ}$. Ela não existe quando cos θ = 0 (não se divide por zero): em 90° e em 270°, P está no eixo vertical, onde x = 0.»
- Nota: Sai o 450°. Entram o porquê (não se divide por zero) e o porquê de cos 90° = 0 (P no eixo vertical, x = 0; conferido).

### R28 · parada 6 (sinais) · `texto[0]`

- Antes: «O sinal é o da coordenada: o seno tem o sinal do y de P; o cosseno, o do x. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).»
- Depois: «O sinal é o da coordenada: o seno tem o sinal do y de P; o cosseno tem o sinal do x. Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes); abaixo, negativo (3.º e 4.º).»

### R34 · parada 6 (sinais) · `texto[1]`

- Antes: «À direita do eixo vertical o cosseno é positivo (1.º e 4.º quadrantes); à esquerda, negativo (2.º e 3.º).»
- Depois: «À direita do eixo vertical o cosseno é positivo (1.º e 4.º quadrantes); à esquerda, negativo (2.º e 3.º). Nos eixos, uma coordenada é 0 e a outra, 1 ou −1.»
- Nota: Sem a citação "(parada 7)": a parada 7 vem logo depois e mostra os pontos.

### R37 · parada 7 (notaveis) · `texto[0]`

- Antes: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Na tabela, o seno sobe de 30° para 60°; o cosseno tem os mesmos valores, de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, dá $\frac{1}{\sqrt{3}}$, o mesmo que $\frac{\sqrt{3}}{3}$ (multiplique em cima e embaixo por $\sqrt{3}$).»
- Depois: «Três ângulos do 1.º quadrante resolvem quase tudo: 30°, 45° e 60°. Na tabela, o valor do seno sobe de 30° para 60°; o cosseno tem os mesmos valores, de trás para a frente. A tangente é o seno dividido pelo cosseno: em 30°, dá $\frac{1}{\sqrt{3}}$, o mesmo que $\frac{\sqrt{3}}{3}$ (multiplique em cima e embaixo por $\sqrt{3}$).»

### R37 · parada 7 (notaveis) · `guarde`

- Antes: «Seno: $\frac{1}{2}$, $\frac{\sqrt{2}}{2}$, $\frac{\sqrt{3}}{2}$. Cosseno: a mesma lista de trás para a frente.»
- Depois: «Seno de 30°, 45° e 60°: $\frac{1}{2}$, $\frac{\sqrt{2}}{2}$, $\frac{\sqrt{3}}{2}$. Cosseno: a mesma lista de trás para a frente.»
- Nota: guarde_forte ("de trás para a frente") continua dentro.

### R42 + R39 · parada 8 (reducao) · `texto[0]`

- Antes: «Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante, com as mesmas distâncias aos eixos (nos livros: arco correspondente). O valor é o do ângulo espelho; o sinal é o da função pedida (seno, cosseno ou tangente) no quadrante do ponto: veja a tabela da parada 6.»
- Depois: «Todo ponto fora dos eixos tem um "espelho" no 1.º quadrante: o ponto refletido no eixo vertical (P no 2.º), no horizontal (no 4.º) ou pelo centro (no 3.º). O valor é o da mesma função no ângulo espelho (sen 150° = sen 30°), e o sinal é o dessa função no quadrante de P (tabela da parada 6).»
- Nota: R42: em que o espelho é refletido; sai "(nos livros: arco correspondente)"; "com as mesmas distâncias aos eixos" saiu porque a reflexão já diz isso. R39: "a mesma função" e o exemplo sen 150° = sen 30°. "veja a tabela da parada 6" virou "(tabela da parada 6)".

### R43 · parada 8 (reducao) · `texto[1]`

- Antes: «Para o ângulo θ dado, o ângulo espelho α é o menor ângulo entre a linha do centro até P e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180°; no 4.º, α = 360° − θ.»
- Depois: «Para o ângulo θ dado, o ângulo espelho α (alfa) é o menor ângulo entre a linha do centro até P e o eixo horizontal: no 2.º quadrante, α = 180° − θ; no 3.º, α = θ − 180° (aqui θ vem primeiro); no 4.º, α = 360° − θ.»

### R41 + R39 + R40 · parada 8 (reducao) · `texto[3] (a regra)`

- Antes: «O caminho inverso (a prova dá o valor e pede o ângulo): o sinal diz os quadrantes possíveis, e o valor sem o sinal dá α na tabela da parada 7 (se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo). O ângulo é o próprio α no 1.º quadrante, 180° − α no 2.º, 180° + α no 3.º e 360° − α no 4.º. Por exemplo, sen θ = $\frac{1}{2}$ dá α = 30°; o seno é positivo no 1.º e no 2.º, então, na primeira volta, θ = 30° ou θ = 180° − 30° = 150°. Em radianos, troque 180° por π e 360° por 2π. Se o arco passar de 360° ou for negativo, primeiro tire as voltas (parada 9).»
- Depois: «Caminho inverso (do valor para o ângulo): o sinal diz os quadrantes possíveis, e o valor sem o sinal dá α na linha da mesma função, na tabela da parada 7 (seno ou cosseno 0, 1 ou −1: ponto num eixo, no fim da parada 7). O ângulo é o próprio α no 1.º quadrante, 180° − α no 2.º, 180° + α no 3.º e 360° − α no 4.º.»
- Nota: O parágrafo de 508 letras virou dois. Este tem a regra: R39 "na linha da mesma função"; o parêntese dos eixos (F9) ganhou "no fim da parada 7" (R41). "(a prova dá o valor e pede o ângulo)" virou "(do valor para o ângulo)".

### R41 + R40 · parada 8 (reducao) · `texto[4] (o exemplo, parágrafo novo)`

- Antes: (não existia)
- Depois: «Exemplo: cos θ = −$\frac{\sqrt{2}}{2}$; na linha do cosseno, α = 45°; o cosseno é negativo no 2.º e no 3.º, então, na primeira volta, θ = 180° − 45° = 135° ou 180° + 45° = 225°. Em radianos, faça a conta em graus e converta no fim (parada 2): $\frac{3π}{4}$ e $\frac{5π}{4}$. Arco acima de 360° ou negativo: antes, tire as voltas (parada 9).»
- Nota: Exemplo de cosseno negativo, diferente do Confira 4, com a resposta também em radianos: cos θ = −√2 sobre 2 na primeira volta dá só 135° e 225°, que são 3π sobre 4 e 5π sobre 4 (conferido). R40: "faça a conta em graus e converta no fim (parada 2)". F10 ("na primeira volta") continua.

### R41 · parada 8 (reducao) · `mov`

- Antes: `[[[30, 400], [150, 1200]], [[150, 500], [210, 900], [300, 1100]], [[150, 700]], [[150, 500], [210, 800], [330, 1000]]]`
- Depois: `[[[30, 400], [150, 1200]], [[150, 500], [210, 900], [300, 1100]], [[150, 700]], [[150, 500], [210, 800], [330, 1000]], [[135, 900], [225, 900]]]`
- Nota: Um movimento por parágrafo: o da regra ficou como estava (150°, 210° e 330°, um α = 30° em três quadrantes), e o do exemplo novo é [[135, 900], [225, 900]]. Não usei null: null toca a cena do começo, que não mostra 135° nem 225°, e a lente já reprovou exemplo que a figura não mostra (F4).

### R46 · parada 9 (congruos) · `texto[0]`

- Antes: «Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro: k é o número de voltas inteiras somadas (se for negativo, tiradas).»
- Depois: «Dar uma volta inteira devolve o ponto ao mesmo lugar. Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente (quando ela existe). Todos eles se escrevem θ + k · 360° (em radianos, θ + 2kπ), com k inteiro (0, 1, 2, … ou −1, −2, …): k conta as voltas somadas (se negativo, as tiradas).»
- Nota: "(0, 1, 2, … ou −1, −2, …)". Para caber, "k é o número de voltas inteiras somadas (se for negativo, tiradas)" virou "k conta as voltas somadas (se negativo, as tiradas)".

### R47 + R45 · parada 9 (congruos) · `texto[1]`

- Antes: «O arco equivalente de 0° até antes de 360° se chama **1.ª determinação positiva**. Para achá-lo, tire as voltas inteiras: fique com o **resto da divisão por 360°**. Em radianos, tire múltiplos de 2π: $\frac{17π}{4}$ = 4π + $\frac{π}{4}$, ou seja, 2 voltas e mais $\frac{π}{4}$.»
- Depois: «O arco equivalente de 0° até antes de 360° se chama **1.ª determinação positiva**: é o **resto da divisão por 360°**, o que sobra ao tirar as voltas inteiras que cabem. Em radianos, tire múltiplos de 2π: $\frac{17π}{4}$ = $\frac{16π}{4}$ + $\frac{π}{4}$ = 4π + $\frac{π}{4}$, e 4π = 2 · 2π são 2 voltas.»
- Nota: R47: o resto "é o que sobra ao tirar as voltas inteiras que cabem", o mesmo jeito do exemplo. R45: 17π sobre 4 = 16π sobre 4 + π sobre 4 = 4π + π sobre 4, e 4π = 2 · 2π (conferido).

### R48 · parada 9 (congruos) · `texto[2]`

- Antes: «Arco negativo: some 360° até ficar positivo. Por exemplo, −45° termina no mesmo ponto que 315°.»
- Depois: «Arco negativo: some 360° até ficar positivo. Por exemplo, −45° + 360° = 315°: os dois terminam no mesmo ponto.»
- Nota: −45° + 360° = 315° (conferido).

### R50 · parada 9 (congruos) · `exemplo.passos[0].faz`

- Antes: «Veja quantas voltas cabem: 3 · 360° = 1 080° (4 voltas passam de 1 110°).»
- Depois: «Veja quantas voltas inteiras cabem em 1 110°: 3 · 360° = 1 080° (4 · 360° = 1 440° já passa).»
- Nota: "cabem em 1 110°" e a conta de 4 voltas por extenso: 4 · 360° = 1 440°, que passa de 1 110° (conferido).

### R51 · parada 10 (fundamental) · `texto[0]`

- Antes: «No triângulo de hipotenusa 1 dentro do ciclo, os catetos são o cosseno e o seno sem o sinal (as distâncias de P aos eixos). Ao elevar ao quadrado, o sinal some; então Pitágoras (cateto² + cateto² = 1²) dá:»
- Depois: «No triângulo de hipotenusa 1 dentro do ciclo, os catetos são o cosseno (o deitado) e o seno (o em pé), sem o sinal. Ao elevar ao quadrado, o sinal some; então Pitágoras (cateto² + cateto² = 1²) dá:»
- Nota: O cosseno é o cateto deitado e o seno o em pé, como na parada 5.

### encurtado · parada 10 (fundamental) · `texto[1]`

- Antes: «**sen² θ + cos² θ = 1**, para qualquer ângulo; sen² θ quer dizer (sen θ)², o seno ao quadrado.»
- Depois: «**sen² θ + cos² θ = 1**, para qualquer ângulo; sen² θ é (sen θ)², o seno ao quadrado.»
- Nota: "quer dizer" virou "é".

### R54 · parada 10 (fundamental) · `exemplo.enunciado`

- Antes: «Sabendo que sen x = $\frac{3}{5}$ e que o ângulo x está no 2.º quadrante, calcule cos x e tg x.»
- Depois: «Sabendo que sen x = $\frac{3}{5}$ e que x está no 2.º quadrante (aqui, x é o ângulo), calcule cos x e tg x.»
- Nota: "o ângulo x" virou "x … (aqui, x é o ângulo)".

### R13 + R14 (por extenso) · parada 10 (fundamental) · `exemplo.passos[0].faz`

- Antes: «Substitua o seno na relação fundamental: ($\frac{3}{5}$)² = $\frac{9}{25}$ (3² = 9 em cima e 5² = 25 embaixo).»
- Depois: «Substitua o seno na relação fundamental: ($\frac{3}{5}$)² = $\frac{3²}{5²}$ = $\frac{9}{25}$.»
- Nota: A conta por extenso, sem frase de aritmética: (3 sobre 5)² = 3² sobre 5² = 9 sobre 25.

### R13 (por extenso) · parada 10 (fundamental) · `exemplo.passos[1].conta`

- Antes: «cos² x = 1 − $\frac{9}{25}$ = $\frac{16}{25}$»
- Depois: «cos² x = 1 − $\frac{9}{25}$ = $\frac{25}{25}$ − $\frac{9}{25}$ = $\frac{16}{25}$»
- Nota: A passagem 1 = 25 sobre 25 (o exemplo do dono). 25 − 9 = 16 (conferido).

### R14 (por extenso) · parada 10 (fundamental) · `exemplo.passos[3].conta`

- Antes: «tg x = $\frac{3}{5}$ · (−$\frac{5}{4}$) = −$\frac{3}{4}$»
- Depois: «tg x = $\frac{sen x}{cos x}$ = $\frac{3}{5}$ · (−$\frac{5}{4}$) = −$\frac{3}{4}$»
- Nota: Entra tg x = sen x sobre cos x antes de multiplicar pelo inverso. (3 sobre 5) · (−5 sobre 4) = −3 sobre 4 (conferido).

### R14 (por extenso) · parada 10 (fundamental) · `exemplo.passos[3].risca`

- Antes: `{"seg": 1, "itens": [["5", "", ""], ["5", "", ""]]}`
- Depois: `{"seg": 2, "itens": [["5", "", ""], ["5", "", ""]]}`
- Nota: O risco do 5 com o 5 passou do pedaço 1 para o 2, o mesmo trecho da conta.

### R56 · Confira 4 · `p`

- Antes: «Se cos x = −$\frac{1}{2}$ e o ângulo x está na primeira volta (0 ≤ x < 2π), quais são os valores de x?»
- Depois: «Se cos x = −$\frac{1}{2}$ e o ângulo x está na primeira volta (0 ≤ x < 2π, isto é, de 0 até antes de 2π), quais são os valores de x?»

### R7 + R36 + R52 · lição · `antes`

- Antes: `[{"id": "M10.1", "titulo": "Razões trigonométricas no triângulo retângulo"}, {"id": "M09.1", "titulo": "Teorema de Pitágoras"}, {"id": "M01.1", "titulo": "Frações e decimais"}]`
- Depois: `[{"id": "M10.1", "titulo": "Razões trigonométricas no triângulo retângulo"}, {"id": "M09.1", "titulo": "Teorema de Pitágoras"}, {"id": "M01.1", "titulo": "Frações e decimais"}, {"id": "M08.3", "titulo": "Circunferência e círculo"}, {"id": "M01.2", "titulo": "Potências e radicais"}, {"id": "M04.1", "titulo": "Equação do 1.º grau"}]`
- Nota: Entram, no fim e na ordem em que a lição os usa: M08.3 "Circunferência e círculo" (C = 2πr, parada 2), M01.2 "Potências e radicais" (√3 · √3 e racionalizar, parada 7) e M04.1 "Equação do 1.º grau" (isolar, parada 10). Ids e títulos conferidos em geral.json.

### Não aplicados (e por quê)

- **R13, R14 e R15 como frase.** Pela regra nova, a aritmética do fundamental não vira frase. O que entrou foi a conta por extenso nos exemplos das paradas 2, 3 e 10 (acima). Por isso ficaram de fora:
  - "todo inteiro é ele sobre 1";
  - "o valor da fração não muda";
  - "somar −1 é tirar 1";
  - "menos vezes menos dá mais";
  - "(as duas, ao quadrado, dão 16 sobre 25)".
- **R3** ("1 110" sem separador): é de canal texto, mas não estava na minha lista. Ele pede uma exceção na regra do FORMATO-LICAO, que é decisão da coordenação. O U+202F continua.
- **R35 e R53**: mostrar o ponto do pré-requisito, fixo, na caixa da parada (inclusive na folha do exemplo). São do protótipo (ANTES e ANTES_DE), não da lição. M01.1 e M09.1 já estão em "antes".
- **Canal tela** (R4, R30, R31, R32), **canal figura** (R2, R10, R12, R20, R21, R29, R33, R38, R44, R49, R55) e **canal teste** (R22, R57): ficam com outros agentes.

### Tamanho

O total cresceu menos de 5% sobre a base. Medi com `redator/mede.py`: letras do texto puro, com a fração lida como (a)/(b).

| | Antes | Depois | |
|---|---|---|---|
| Parágrafos das paradas | 5 803 | 6 089 | +4,9% |
| Todo o texto (parágrafos, títulos, perguntas, exemplos, guarde, cuidado, fórmulas, tabelas, Confira, resumo) | 10 229 | 10 640 | +4,0% |

Para caber, além das trocas, encurtei frases sem tirar passo que ensina:
- parada 1 texto[2];
- parada 2 texto[1] e o passo 1 do exemplo;
- parada 3 texto[1];
- parada 4 texto[2];
- parada 5 texto[2];
- parada 8 texto[0] e texto[3];
- parada 9 texto[0] e texto[1];
- parada 10 texto[1].

Os parágrafos mais longos agora são:
- parada 8 texto[4]: 317 letras;
- parada 9 texto[0]: 314;
- parada 8 texto[3]: 312;
- parada 7 texto[0]: 296;
- parada 8 texto[0]: 290.

O caminho inverso tinha 508 letras num parágrafo só. Agora tem 312 + 317, em dois.

### Contas e testes

- Todas as contas novas foram conferidas em Python:
  - 180 sobre 3,14 ≈ 57,3; 3π = 3 · 180°;
  - 210 e 180 por 30; 120π sobre 180 = 2π sobre 3; 2π sobre 3 · 6 = 12π sobre 3 = 4π;
  - −60° fica no 4.º quadrante; cos 90° = cos 270° = 0; nos eixos, uma coordenada é 0 e a outra é ±1;
  - cos θ = −√2 sobre 2 só dá 135° e 225° na primeira volta, que são 3π sobre 4 e 5π sobre 4;
  - 17π sobre 4 = 16π sobre 4 + π sobre 4 = 4π + π sobre 4; −45° + 360° = 315°;
  - 3 · 360° = 1 080° e 4 · 360° = 1 440°;
  - (3 sobre 5)² = 9 sobre 25; 1 − 9 sobre 25 = 25 sobre 25 − 9 sobre 25 = 16 sobre 25; (3 sobre 5) · (−5 sobre 4) = −3 sobre 4.
- `cd app && npx vitest run src/testes/revisaoLivro.test.ts src/testes/materiaInteira.test.ts src/testes/fracaoPassada6.test.ts` deu 85 de 85, sem mudar teste.
- Formato conferido: menos U+2212, milhar U+202F, nenhuma fração em linha, nenhum HTML, nenhum ÷, `$` e `**` em pares.

### Para quem vem depois

- **"Antes" com 6 tópicos.** Na ficha do mapa do Fichário, "Antes você precisa saber" lista todos os tópicos (`LI.antes.map(itemAntes)` em `m2b/app.js`).
  - Serão 6 títulos, e "Razões trigonométricas no triângulo retângulo" pode ocupar duas linhas.
  - Pode não caber junto com os pontos de cada tópico.
  - Não vi renderizado: conferir na tela.
- **Parada 8 com 5 parágrafos.** Para quem parou nessa parada, o passo salvo (`parei.p`) pode apontar outro parágrafo. O mesmo vale para uma marca de marca-texto no antigo texto[3]. A marca não se perde: a vista só não a mostra quando o texto do parágrafo muda.
- **Teste de entendimento.** Não mexi em `monta_teste.py` nem em `teste.json`, como pedido. Rodando o `monta_teste.py` contra a lição nova, 35 citações não são mais literais. Ele para antes de gravar, e o `teste.json` fica como estava. As 35 estão em 21 itens: p1a, p1b, p1c, p2a, p3a, p3b, p4a, p4c, p5a, p5b, p5c, p6a, p7a, p8a, p9a, p9b, p10a, p10b, cf1, cf3 e cf4. Precisam ser refeitas antes da próxima rodada. Alguns exemplos:
  - p2a (parada 2, texto[1]);
  - p3b (exemplos das paradas 2 e 3);
  - p4c (parada 4, texto[2]);
  - p5a e p5b (parada 5, texto[2]);
  - p8a, p8b e cf4 (parada 8, texto[0] e texto[3]);
  - cf3 (parada 9, texto[1]);
  - p10a e p10b (parada 10, texto[0], texto[1] e os passos 0 e 3).
- **Lente de fatos.** Falta conferir cada frase acima.

## Lente 3 (F11, F12, aplicadas pela sessão principal com a redação da lente)
- F11 · parada 1, texto[2]: "como mostra a parada 5." → "como mostram as paradas 5 e 10." (Pitágoras no ciclo está na parada 10).
- F12 · parada 9, texto[1]: "e 4π = 2 · 2π são 2 voltas." → "e 4π = 2 · 2π, que são 2 voltas: sobra $\frac{π}{4}$."
Lição e kit iguais; vitest revisaoLivro 41/41.

## Passada final (depois da rodada 3, feita pela sessão principal)
Motivo: Nina, Igor e Sol acertaram 105/105, mas tropeçaram nos mesmos trechos. Mudaram: parada 2 texto[2]; parada 4 texto[1]; parada 5 texto[2]; parada 7 texto[0]; parada 8 texto[0], [2], [3], [4]; parada 9 texto[1], [2]. Tamanho igual. O antes está no git (HEAD) e em enxuga.py.

## Lente 4 (F13, F14 e a ressalva do texto[1], parada 8)
Voltou o aviso dos valores 0, 1 e −1, por extenso; "o que cada um tem no quadrante de P"; "Para um ângulo θ entre 0° e 360°".
Correção do registro anterior: o texto da rodada 3 não está no git; está em lente/base4.py.
