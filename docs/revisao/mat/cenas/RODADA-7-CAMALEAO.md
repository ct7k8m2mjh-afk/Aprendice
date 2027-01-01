# Rodada 7: o camaleão explica os carros, melhor em tudo (31/12/2026)

Quem faz: a Designer das animações (cena, falas, tempos, conta) e a sessão do mascote (o bicho). Proposta da vez: `rev-camaleao-carros-3`, uma só, com o camaleão em 3D. A caixa, a média e as outras cenas só vêm depois do Aprovo.

## O que o dono disse por último (vale por cima de tudo o que vem abaixo)

**31/12/2026, 17h29 (Brasília), em `rev-camaleao-carros-2`, Peço mudanças:** "Eu quero que o camaleao tenha mais movimentos. Quero que o movimento da boca seja como se estivesse realmente falando cada palavra. E quero que ele olhe mais para o usuario e mexa mais a cabeca. Quero ele mais animado."

**31/12/2026, na sessão do mascote:** "O camaleao no caderno precisa ser 3D igual o modelo original. Ele esta em 2D apenas para voce conseguir identificar onde ele entra no caderno e assim você o aprimora. Movimentos, traços, 2D para 3D, falas, posicoes, comportamento etc..."

- **O corpo é o 3D.** O desenho 2D (`bicho.mjs`, `conversa.mjs`) só marca o lugar e não vai ao dono. O que vale para o 3D está em dados, sem desenho: `figuras/atuacao.mjs` (motor) e `atuacao`, exportada por cada cena (falas, sons, olhar, cabeça, corpo, cor e língua, em milésimos de segundo). Conferência: `CONFERENCIA-3D.md`.
- **Vida antes da medida.** Se uma regra deste roteiro deixar a cena parada ou séria, faça o que o dono disse e escreva na entrega "mudei <regra> porque ele disse <frase>".
- **"2 horas" é a maior letra do desenho e nunca é maior que o título da página.** Meça os dois na tela, nas três janelas.

## De onde veio este roteiro

**O dono.** Na página, em `rev-camaleao-carros` (30/12, 23h38): Aprovo, sem comentário. Minutos depois, na conversa com a coordenação, à pergunta "O camaleão explica os carros desse jeito?": "Peço mudanças", "voce pode melhorar." e "tudo".

**Leitura da coordenação.** O caminho está certo (o camaleão dentro do desenho, a cor, a régua, a língua). O que ele quer melhor é tudo o resto: quem é o camaleão, como ele fala, como ele se mexe e como a página fica. Lembra o que ele disse quando pediu o mascote na cena: "Pode fazer ele de forma simples e depois nos aprimoramos." O rosto que ele amou ("Vamos continuar com esse. Eu amei os detalhes, a textura.", 17/12) ainda não estava na cena.

**Como este roteiro foi feito.** Quatro críticos de fora viram o vídeo quadro a quadro e deram nota: personagem 4,5; professor 5; aluno 4; arte 4,5. O pior, para todos: o relógio diz "2h" aos 26 s, e a conta só chega a "2 horas" aos 41 s; a cena começa com números, sem pergunta; e em 53% do tempo em que ele fica no lugar nada nele se mexe. Um diretor juntou as críticas num roteiro só, e um sexto tentou derrubá-lo e corrigiu 16 pontos. As imagens de estudo estão em `referencias/camaleao-7/`: `lugar-e-tamanho.webp` (a composição medida, ainda com o camaleão antigo) e `olho.webp` (os raios do olho em tamanho real).

**O que muda nas regras das cenas, por causa desta fala do dono.** A fala do camaleão pode ter duas linhas e até 10 palavras (era até 6), e a cena dele, até 60 s (era 50). O resto continua: número primeiro no desenho, fração empilhada, texto pequeno nunca cinza, sem pausa, "o que importa é maior", referência antes de fazer.

**Se algo aqui não der certo na tela, melhore e diga o porquê na entrega.** O roteiro manda na ideia e na ordem; as medidas são ponto de partida. Teto: 60 créditos.


## 0. Atuação: ele fala com o aluno (31/12/2026, vale por cima do que vem abaixo)

Roteiro, falas, conta, cores e rosto continuam. Ele atua assim:

- **A boca diz cada palavra.** `fala(texto)`, em `atuacao.mjs`, lê a fala som por som (os números por extenso) e dá uma forma de boca a cada um: fechada (m, b, p), aberta (a), meio aberta (e), esticada (i), redonda (o), bico (u), lábio de baixo no de cima (f, v), língua em cima (l, n, t, d), quase fechada (s, z, ch, j). Fecha entre as palavras e na vírgula. As palavras entram no balão uma a uma, na hora em que são ditas. Ele continua sem dente.
- **Quem fala olha para o aluno.** Cabeça de frente e os dois olhos nele. Só olha o desenho quando algo anda, na hora de buscar o número e enquanto a conta se escreve; depois volta. A virada dura 0,2 s, com uma piscada no meio.
- **A cabeça mexe em toda fala.** Acena na palavra com número (sem número, na mais comprida), inclina na pergunta, recua antes do bote.
- **Nunca parado.** Respira, pisca a cada 2 a 4 s, balança a cauda, troca o peso. Dá um salto e ri na resposta, reage quando os carros se encontram e salta no "Fechou!".
- **A conta manda.** Nenhum movimento dele cobre número, e quando a conta escreve ele olha para ela.
- **A cena informa só o que é dela:** para onde ele olha e quando (`GESTOS`). Boca, aceno, piscada e respiração saem do texto e do relógio, em qualquer cena.
- **Duração:** até 60 s, porque a fala agora leva o tempo de ser dita.

## 1. A ideia

Os carros andam 1 hora e param. Com a estrada parada, o camaleão pergunta, monta e resolve a conta. Só quando a conta diz "2 horas" eles andam a segunda hora e se encontram: o encontro é a prova da conta.

- **O corpo fica para a direita; a cabeça vira para o aluno** (seção 0).
- **Tudo o que ele pega está na frente da boca.**
- **Uma coisa de cada vez:** ou algo anda, ou se lê o balão, ou a conta escreve.
- **Começa sozinha ao abrir a página,** como as outras cenas; no fim, "Assistir de novo".
- **Quem pede menos movimento no aparelho** vê o quadro final parado.

## 2. O camaleão novo

As medidas, as cores e as expressões valem para o 3D. O que fala de traço e de desenho chapado descreve o 2D que marca o lugar.

**Medida:** 126 px andando, 108 px parado com a cauda enrolada, 76 px de altura.

**O que vem do rosto aprovado**, redesenhado em 2D chapado:
- **Olho:** torre de 24 px, 10 raios lima #D8DA45 sobre verde-escuro, íris dourada de 11 px, pupila de 7, um brilho. Os raios não mudam quando a pele muda.
- **Sobrancelha de osso:** faixa creme #DEC9A8 de 3 px, com 5 ou 6 contas, em peça solta. Sobe 2,5 px na alegria e desce 1 px ao pensar. Nunca inclina para o focinho, porque fica bravo.
- **Boca:** lábio lima, canto que sobe até embaixo do olho, língua rosa #EE8F93. As 4 bocas do primeiro roteiro (fechada sorrindo, meia, aberta, comemoração) viraram uma forma por som (seção 0).
- **Cabeça:** três quartos, com os dois olhos à vista. Listra lima no capacete e na bochecha, papo serrilhado.
- **Corpo:** crista creme que afina até a cauda e as três manchas creme. A textura fica em 3 grupos de 5 a 7 escamas (bochecha, ombro, base da cauda), cada escama com 3 px ou mais.
- **Pés em pinça** que abraçam a borda. O dedo da frente desce no máximo 5 px, para não tocar o número da régua.
- **Cauda e barriga** num contorno só. **Traço** marrom #3A2C24: 2 px por fora, 1 px por dentro.

| Cor | Pele | Faixas | Quando |
|---|---|---|---|
| Verde | #77A52A | #35723B | pergunta, pensa, fala dos dois |
| Azul | #4078C0 | #2A5594 | fala do carro azul |
| Laranja | #DE6E2E | #A8431F | fala do carro laranja |

A cor nasce no olho e corre até a cauda em 0,3 s, com borda nítida e sem mistura, sempre antes da primeira palavra. Só no meio a meio (momento 5) o azul entra pela cauda e para no meio do corpo.

**As 5 expressões** (uma cabeça só; mudam olho, sobrancelha, boca e inclinação):
1. **Pergunta:** os dois olhos em você, boca aberta, sobrancelha alta.
2. **Pensando:** olhos para cima, boca fechada em meio sorriso.
3. **Explicando:** os dois olhos em você (seção 0), boca que fala.
4. **Bote:** corpo 3 px mais baixo, cabeça curvada para o número, os dois olhos nele.
5. **Comemorando:** cabeça 12 graus para trás, olho em arco de riso, boca bem aberta, por 0,7 s. Os pés não soltam.

**Regras de atuação**
- O olho chega primeiro, a cabeça depois, o corpo por último.
- **Rosto (31/12, revisão da coordenação):** enquanto o balão está na tela ele tem cara de alegre: fala com a boca de cada som (seção 0) e, dita a fala, fica sorrindo de boca aberta, com a língua à vista. Fechada por mais tempo, só quando ele pensa ou olha o desenho andar. O quadro final termina na boca aberta. Prova: três pessoas que não viram nada dizem "que cara ele faz?" no tamanho real, em 1440 e 1366 x 657.
- **Resposta grande:** bloco #CFF002 com a letra escura nos dois temas. Com o risco fino do caderno, 3 de 3 viram a barra antes da resposta na tela desfocada.
- A boca só diz palavra enquanto a fala é dita; o resto do corpo nunca para (seção 0).
- O balão fecha antes de a língua sair.
- **Passo:** 40 px. A pinça abre, passa à frente, fecha na borda, e só então o corpo avança.
- **Bote:** mira 0,17 s, arma 0,08, dispara 0,08, gruda 0,07, volta 0,2. O número fica parado ao lado da boca por 0,4 s, em letra de 22. A entrega leva 0,1. O original continua no desenho.

## 3. A cena, momento por momento

Os segundos da tabela são os do primeiro roteiro (54 s) e mostram a ordem; os de hoje (59,9 s, com as falas ditas palavra por palavra) saem do programa, em `atuacao`. "Parado" quer dizer que ele não sai do lugar: respira, pisca e balança a cauda o tempo todo. A barra separa as duas linhas do balão.

| Segundos | O que se vê | O que ele faz | Fala exata | Entra na conta |
|---|---|---|---|---|
| **1.** 0 a 3,5 | Carros nas pontas. Régua vazia, "300 km" embaixo. Relógio com "? h" | Verde, parado, focinho no km 0. Pergunta para você | Em quanto tempo / eles se encontram? | nada |
| **2.** 3,5 a 9,2 | De 3,7 a 5,9 os carros andam 1 h, o ponteiro dá uma volta, a régua pinta. Param. Nascem "1 h" e "60 km" | Parado: um olho segue o azul, o outro o laranja. Fica azul e fala (6,3) | Em 1 hora, o azul / andou 60 km. | nada |
| **3.** 9,2 a 14,6 | Tudo parado | Verde. Olha para cima, pensa, volta para você e fala (10,0) | Da saída ao encontro, / chamo o tempo de t. | Aos 13,8, depois da leitura: t = ? |
| **4a.** 14,6 a 20,4 | O "60" da régua acende quando a língua sai | Azul, fala (15,0). Aos 18,5 a língua leva a cópia do 60 | Em t horas, o azul / anda 60 vezes t. | 60; depois uma cópia do t sai de "t = ?" e encosta: **60t** |
| **4b.** 20,4 a 26,9 | Aos 21,5 nasce "90 km" no trecho laranja | Ainda azul, anda 2 passos sobre o trecho azul até o km 60 (1,1 s). Para, fica laranja e fala (22,0). Aos 25,0 a língua busca o 90 | E o laranja anda / 90 vezes t. | + 90, e a cópia do t encosta: **60t + 90t** |
| **5.** 26,9 a 33,1 | A linha dos "300 km" acende das pontas para o meio | Meio a meio: cabeça laranja, cauda azul. Fala (27,6). Aos 30,8 a língua leva o 300 | Os dois juntos andam / os 300 km. | **= 300**. Equação completa, 1,2 s parada |
| **6.** 33,1 a 38,9 | Acende o trecho azul, depois o laranja | Verde. Olha um trecho, depois o outro, e fala (33,8). No balão, o 60 é azul e o 90 é laranja | 60 mais 90 são / 150 km a cada hora. | Aos 37,2 descem cópias de 60t, 90t e = 300 e viram **150t = 300**, 1 s parada |
| **7.** 38,9 a 48,8 | O 150 e o 300 da conta acendem. **Pausa de 1,5 s, desenho e conta parados** (41,7 a 43,2) | Pergunta (39,2), depois pensa. Aos 44,0 fala. Aos 46,8 os dois olhos vão para a resposta. Aos 47,5 comemora | Quantos 150 / cabem em 300? — depois — 300 dividido por 150 / dá 2. | Aos 43,4 o "?" vira 300 sobre 150, empilhado. Aos 46,8: = **2 horas**, e então o risco lima |
| **8.** 48,8 a 54,3 | Os carros andam a 2.ª hora e se encontram (51,0). Nascem "2 h", "60 · 2 = 120 km" e "90 · 2 = 180 km" | Verde, anda com o carro azul até o km 120. Sorri e fala (51,5) | 120 mais 180 são 300. / Fechou! (fica na tela) | nada muda |

**Detalhes de movimento**
- "60 km" e "90 km" somem quando a 2.ª hora começa. Um tracinho branco fica marcando o fim da 1.ª hora em cada trecho.
- Na passagem para a fração, o 300 sai para a direita e só então sobe. O 150 passa por baixo da linha. Nenhum cruza outro número.
- O "+" nasce junto com o 90. O "=" nasce junto com o 300.

**Contas conferidas:**
- 60 · 1 = 60 e 90 · 1 = 90; 60 + 90 = 150.
- 300 dividido por 150 = 2 (km por km/h dá horas).
- 60 · 2 = 120 e 90 · 2 = 180; 120 + 180 = 300.
- Cada hora de estrada dura 2,2 s, porque a velocidade é a mesma.

## 4. Composição (figura de 668 de largura; estrada de x 30 a 615, a largura do quadro da fórmula)

- **Céu, y 0 a 86.** Um morro só. Relógio num poste, centro em x 394, mostrador de 40 px, "1 h" ao lado em 18.
- **Estrada, y 86 a 114.** A velocidade anda em cima do carro, em plaquinha de 66 x 18, letra de 14. A do azul em y 56; a do laranja em y 46, passando 2 px abaixo do relógio.
- **Barranco de terra clara #F0E4C8, y 114 a 236.** Sem contorno fechado e sem canto redondo, para não parecer cartão. A borda de baixo é irregular. A pauta não passa por trás do camaleão.
- **Mureta, x 30 a 615, y 194 a 218.** É o chão dele, em tom de terra #D9C7A0.
- **Régua = trecho da mureta de x 140 a 540.** São 400 px para 300 km. Marcas a cada 40 px (30 km): o azul pinta 2 vãos por hora, o laranja 3. Número branco no centro de cada trecho, letra de 15.
- **"300 km":** linha de medida embaixo da régua, y 228, do começo ao fim.
- **Focinho:** x 140 (km 0) até o momento 4a; x 220 (km 60) do 4b ao 7; x 300 (km 120) no fim. O capacete fica 4 px abaixo da estrada.
- **Balão:** 20 px à direita do focinho, y 122 a 184, letra de 24, margem de 14.
  - O mais largo tem 218 px e o último termina em x 538: todos cabem no barranco.
  - Traço único, rabinho aberto apontando para a boca. Já nasce no tamanho final e nunca aparece vazio.
- **Conta:** algarismos de 18 px (hoje 15), apoiados nas linhas do caderno, y 266 e 296.
  - Primeira coluna de x 140 a 329, com os iguais alinhados.
  - Segunda coluna a partir de x 360: "t =", fração com centro em x 424, "=" em x 453.
  - "2 horas" em letra de no máximo 40 px na tela (era 52 no desenho; preso por teste no ramo `revisao-cenas`), de x 475 a 617, com o 2 medindo 29 px: a maior letra do desenho, nunca maior que o título da página.
- **Língua, sempre reta e para a frente:**

| Número | Pegar | Entregar |
|---|---|---|
| 60 | 37 px | 74 px |
| 90 | 243 px, uma vez só | 72 px |
| 300 | 111 px | 112 px |

A ponta gruda na beirada esquerda do número, sem cobrir.

- **Cores de dia:** azul #1F3FA6, laranja #B4501E, e a tinta #1C2F74 para o que é dos dois (300, 150, 2 horas).
- **Cores de noite:** azul #6B93F6, laranja #F0A06A, tinta #EFE8CF. Na régua, número escuro #121417 sobre o trecho claro. Morro #2F5A45, terra #3B342B, "300 km" em #EDEEF1. As peças não têm filete claro em volta. A conta é o ponto mais claro.
- **Janela baixa (1366 x 657 e parecidas):** a figura tem 300 de altura, e não 360.
  - Céu 72, estrada 26, barranco 122, conta 80.
  - Como sobra largura, a régua e a conta se alargam.
  - Mínimos medidos na tela: conta 17 px, balão 19 px, régua e plaquinhas 14 px.
- **"Assistir de novo":** só depois do último quadro, alinhado à direita com a estrada.

## 5. O que não muda

- O camaleão dentro do desenho, sem lápis nem objeto, mudando de cor, andando na régua e levando número com a língua.
- Os dois carros. A régua na escala da estrada, com o focinho parando onde o trecho acaba.
- A fração empilhada, a resposta como a maior letra do desenho, as letras do caderno.
- Sem botão de pausa e sem som.
- Os textos da página.

## 6. O molde para as outras cenas

1. **O camaleão mora numa beirada do desenho**, com chão embaixo dos pés, e mede algo com o corpo.
2. **Fala olhando para o aluno, com a cabeça viva, e só pega o que está na frente da boca.** Se o número ficaria atrás, ele pega antes de andar.
3. **Ordem fixa:** pergunta, um pedaço do desenho, nome do que falta, conta, uma pergunta com 1,5 s de pausa, resposta, e o desenho termina para provar.
4. **Cor = de quem ele fala.** Meio a meio = os dois juntos.
5. **A língua leva cópia do desenho para a conta.** Dentro da conta os termos andam sozinhos.
6. **Rótulo só em cima do que ele mede.**
7. **Fala inteira, com verbo e sem dois-pontos.**
8. O camaleão, as 5 expressões, o balão, o bote e o passo são peças únicas do motor. Cada cena só informa lugar, cor, fala e número.

| Cena | Beirada | O que a língua leva | Pergunta com pausa | O desenho prova |
|---|---|---|---|---|
| Caixa de bolas | Borda da bandeja | A própria bola; o que sobrou vira número | "Tirei uma azul. / Quantas azuis sobraram?" (2 em 4) | Meio a meio no "ou": 6 sobre 20 mais 2 sobre 20 = 8 sobre 20 = 2 sobre 5 |
| Média | O balcão | O número de cada pilha de livros | "Se todos tiverem igual, / quantos cada um tem?" | 7 + 2 + 6 + 2 + 3 = 20; os livros passam de mão e ficam 5 pilhas de 4 |
| Muro | O topo do muro, que ele percorre | O número de pedreiros e o de blocos | "Com 4, demora / mais ou menos?" | 6 · 10 = 60 blocos; 60 sobre 4 = 15 dias; o mesmo muro fica pronto |

## 7. Provas de sim ou não

1. Pausando em qualquer segundo antes dos 44, a cena ainda **não** mostra a resposta?
2. Tapando a conta e o balão, dá para saber só pelo camaleão quando a resposta apareceu?
3. Ao lado do retrato aprovado, dá para apontar nos dois os raios do olho, a sobrancelha creme, a listra da bochecha e a língua rosa?
4. Em todo quadro parado ele está verde, azul, laranja ou meio a meio, e nunca cinza, marrom ou espremido?
5. Em todo quadro com língua, ela é reta, sai para a frente, não cobre número nem perna, e não há balão aberto?
6. Quem só lê as 10 falas sabe dizer o que é t, por que se soma e por que se divide?
7. Com a imagem final borrada, "2 horas" é uma das duas primeiras coisas que se vê?
8. Em todo quadro parado, toda igualdade é verdadeira ou está visivelmente incompleta?
9. Em qualquer segundo, só uma coisa pede o olho: ou anda, ou se lê, ou a conta escreve?
10. Os pés estão sempre apoiados na mureta, sem tocar número?
11. Em 1440 x 900 e em 1366 x 657, de dia e de noite, nada é cortado e a conta tem 17 px ou mais?

## 8. O que cortar se não couber, nesta ordem

1. Janelas acesas à noite, capim e pedras do barranco.
2. Qualquer detalhe novo de paisagem. Ficam as casas e os prédios de hoje, com um morro só.
3. O corpo meio azul, meio laranja do momento 5 (fica verde).
4. As escamas em 3 grupos.
5. A pausa da pergunta, de 1,5 para 1 s.

**Nunca cortar:** o olho novo, os carros parados em 1 h durante a conta, "chamo o tempo de t", a equação parada 1,2 s, a pergunta com pausa, a alegria no "2 horas" e a segunda hora como prova.