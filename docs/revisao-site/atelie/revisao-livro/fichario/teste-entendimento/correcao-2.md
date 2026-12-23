# Teste de entendimento, rodada 2: correção (M10.4, Ciclo trigonométrico e arcos)

**certeza: false.** Os três alunos acertaram as 34 perguntas. Mesmo assim, 14 respostas vieram com lacuna, 7 saíram inseguras, e a lição tem 8 problemas ALTOS, 34 MÉDIOS e 15 BAIXOS. A lista completa está em `problemas-2.json`. O Confira não foi cego, então não conta como prova.

| Aluno | Certas | Sem lacuna | Inseguras |
|---|---|---|---|
| Lia (sabe os pré-requisitos, nunca viu o ciclo) | 34/34 | 31 (27 de 30 sem o Confira) | p5b |
| Rafa (frações, símbolos, frases longas) | 34/34 | 25 (22 de 30) | p2b, p3b, p5b, p7b, p10b |
| Tati (esqueceu quase tudo, troca seno e cosseno) | 34/34 | 32 (28 de 30) | p5b |

## Como corrigi

- Cada resposta é **certo**, **errado** ou **não sei** (nesta rodada não houve errado nem "não sei").
- **LACUNA**: passo da resposta que nenhuma frase da lição ensina. Contei quando o aluno apontou e eu confirmei no texto.
- **Insegura**: o aluno marcou `"seguro": false`.
- **Citações**: conferi todas em `M10.4.json` e no `geral.json` (M01.1, M01.2, M04.1, M08.3, M09.1 e M10.1). Todas existem. As que não são literais apontam para as tabelas das paradas 2, 6 e 7 ou para a tela, e batem com elas e com as fotos.
- **Fotos e protótipo**: conferi as fotos de `telas2/` e o código do protótipo (`livro6/m2b/app.js`). A caixa "Antes você precisa saber" mostra só alguns pontos de cada tópico, e só onde sobra lugar. Ela não aparece na folha do exemplo. Quando um aluno usou um ponto do `geral.json` que a tela não mostra, contei como problema da tela da lição.
- **Confira**: não foi cego, porque a lição traz `certa` e `porque` e os alunos viram (o Rafa avisou). As respostas do Confira não contam. As travas dele entram na lista.
- **Gravidade**:
  - ALTA: algum aluno errou, não soube ou ficou inseguro por causa do problema;
  - MÉDIA: dois ou mais alunos acertaram com lacuna ou travaram no mesmo ponto;
  - BAIXA: só um aluno travou.
- **Pré-requisito**: quando o ponto existe no `geral.json`, a correção põe o tópico em "antes" e mostra o ponto na caixa da parada. Três contas não existem em nenhum tópico (regra de sinais, simplificar fração, inteiro escrito como fração). Para essas, proponho a frase mínima na lição.

## Por item

Os itens p1a, p1b, p1c, p2c, p3a, p4a, p4b, p4c, p5a, p6a, p6b, p6c, p7a, p7c, p8a, p8b, p8c, p9a, p9b e p10a saíram certos, sem lacuna e com segurança para os três. Os números R são os problemas de `problemas-2.json`.

| Item | Lia | Rafa | Tati |
|---|---|---|---|
| p2a | certo, LACUNA R6 (de "2π raios" para "2π rad") | certo | certo |
| p2b | certo | certo, **insegura**, LACUNA R5 (5π é 5 · π) | certo, LACUNA R5 ("parcial") |
| p3b | certo | certo, **insegura**, LACUNA R13 (o 10 vai em cima?), R14 (simplificar; "podia deixar 10π sobre 4?") | certo |
| p3c | certo | certo, LACUNA R13 e R14 (o 3 de baixo com o 3 de fora) | certo |
| p5b | certo, **insegura**, LACUNA R15 (sinal), R14 (√2 com √2) | certo, **insegura**, LACUNA R14 (número sobre ele mesmo), R15 | certo, **insegura**, LACUNA R15 |
| p5c | certo, LACUNA R25 (por que cos 90° = 0) | certo | certo |
| p7b | certo (soma com MMC tirada do `geral.json`, não da tela: R35) | certo, **insegura**, LACUNA R13 (−1 como fração), R15 (somar negativo); R35 | certo (MMC do `geral.json`: R35) |
| p9c | certo | certo, LACUNA R48 (−45° + 360°) | certo |
| p10b | certo (√144 e √169 pela terna do `geral.json`: R53) | certo, **insegura**, LACUNA R52 (isolar), R13 (1 = $\frac{169}{169}$), R14 (o 13 com o 13); terna: R53 | certo (terna: R53) |
| p10c | certo (terna: R53) | certo, LACUNA R13 (1 menos fração), R53 (17² = 289) | certo (terna: R53) |
| cf1, cf2, cf3 | certo, não conta | certo, não conta | certo, não conta |
| cf4 | certo, não conta | certo, não conta; LACUNA R56 (≤ e <), R14 (simplificar por 60) | certo, não conta |

As três respostas inseguras do p5b vêm do mesmo ponto: o sinal da tangente (R22).

## Os 8 ALTOS

- **R5 · parada 2, texto.** Nenhum exemplo passa de radiano para grau com número na frente do π. A lição também não diz que 5π é 5 · π. Rafa ficou inseguro no p2b. Correção: "troque π por 180° (3π vira 3 · 180°)".
- **R13 · paradas 2, 3, 7 e 10, pré-requisito.** Conta com número inteiro e fração. Nenhum tópico diz que o inteiro vai em cima (que ele é ele sobre 1). Rafa ficou inseguro no p3b, no p7b e no p10b. Frase mínima na parada 2 e a conta do meio na parada 10: 1 − $\frac{9}{25}$ = $\frac{25}{25}$ − $\frac{9}{25}$.
- **R14 · paradas 2, 3, 5 e 10, pré-requisito.** Simplificar fração não é ensinado em lugar nenhum: a lição só manda simplificar. Rafa ficou inseguro no p3b. Ele e a Lia marcaram lacunas, e os três travaram. Frase mínima nos exemplos das paradas 2, 3 e 10.
- **R15 · paradas 5, 7 e 10, pré-requisito.** A regra de sinais não existe no `geral.json`. Os três marcaram lacuna no p5b, e Rafa ficou inseguro no p7b. Frase mínima nas paradas 7 e 10.
- **R22 · p5b, teste.** O item pede tg θ de um ponto do 2.º quadrante. O sinal da tangente só é ensinado na parada 6, e foi nele que os três ficaram inseguros. Pela ordem da lição, o ajuste é justo: o p5b pergunta só cos θ e sen θ, que é o que a parada 5 ensina. As lacunas de conta que o item revelou continuam em R14 e R15.
- **R35 · parada 7, pré-requisito.** O p7b precisa da soma com MMC (M01.1). Esse tópico está em "antes", mas a caixa da parada 7 só mostra seno e cosseno. Rafa ficou inseguro; Lia e Tati tiraram a soma do `geral.json`, não da tela.
- **R52 · parada 10, pré-requisito.** "Isole cos² x" não é ensinado. Rafa ficou inseguro no p10b. O ponto existe em M04.1 ("Passe termos trocando o sinal"), que não está em "antes". Ele tem de aparecer também na folha do exemplo.
- **R53 · parada 10, pré-requisito.** Os três só acharam √144, √169 e √289 pelas ternas de M09.1. A caixa da parada 10 mostra só a² = b² + c², e Rafa avisou que as ternas não aparecem na tela.

## Os MÉDIOS, por canal

- **Texto (19):**
  - R1: o giro não diz o que o ângulo mede nem de onde sai.
  - R3: "1 110" lido como dois números.
  - R6: falta "cada raio de arco vale 1 rad".
  - R8: π ≈ 3,14 e o sinal ≈ usados antes de aparecer.
  - R11: "θ é o nome do ângulo".
  - R16: o 360° é o mesmo ponto do 0°.
  - R23: outros quadrantes, sem o porquê.
  - R24: o 450°.
  - R25: por que a tangente não existe.
  - R37: o Guarde sem os ângulos.
  - R39: a função continua a mesma e a linha da tabela em que se procura α.
  - R40: o α também vira radiano.
  - R41: o parágrafo de 508 letras, com o exemplo só de seno.
  - R42: o espelho é refletido em quê.
  - R45: de onde vem 17π sobre 4.
  - R46: o que é "k inteiro".
  - R47: o resto da divisão contra a subtração do exemplo.
  - R51: qual cateto mede a distância a qual eixo.
  - R56: os símbolos ≤ e < no Confira 4.
- **Pré-requisito (2):**
  - R7: C = 2πr, que está em M08.3.
  - R36: √3 · √3 = 3 e a divisão de frações na tangente de 30°, que estão em M01.2 e M01.1.
- **Tela (3):**
  - R30: rótulos colados ("A cos", "90° sen", "CUIDADO" encostado na ficha).
  - R31: a quebra de linha parte a conta ("α = θ" | "− 180°"; "ou −" | "4/5").
  - R32: o protótipo não desenha o risco dos exemplos.
- **Figura (9):**
  - R2: "rad" já na parada 1.
  - R10: o arco de 1 rad sem comparação com o raio.
  - R12: L e r sem nome; o pêndulo.
  - R29: duas barras azuis para o seno.
  - R33: valores na parada 6 antes de serem ensinados.
  - R38: bolinhas sem nome na parada 7.
  - R44: α e o giro se misturam.
  - R49: as 3 voltas não dão para contar.
  - R55: 143,1° e o lado "cos" com valor negativo.
- **Teste (1):**
  - R57: o Confira não foi cego, e o caminho inverso só é testado ali.

## Os BAIXOS

- R4: "Arraste o ponto P para testar" (Lia).
- R9: definição longa e "vértice" (Rafa).
- R17: 180° aparece nos dois intervalos (Rafa).
- R18: onde fica cada quadrante (Lia).
- R19: arco negativo na parada 4 (Lia).
- R20: eixos sem x, y, + e − (Lia).
- R21: região pintada da parada 4 (Rafa).
- R26: θ no centro (Lia).
- R27: dois nomes para o mesmo eixo (Lia).
- R28: palavras subentendidas (Rafa).
- R34: o sinal nos pontos dos eixos (Tati).
- R43: θ e α, e o 3.º quadrante ao contrário (Rafa).
- R48: a conta −45° + 360° (Rafa; é a única BAIXA com lacuna).
- R50: as voltas que passam, no Confira 3 (Rafa).
- R54: x como ângulo (Rafa).

## Comparação com a rodada 1

**Os números não se comparam direto.**

| | Rodada 1 | Rodada 2 |
|---|---|---|
| Respostas com lacuna | 22 | 14 |
| Respostas inseguras ou no palpite | 7 | 7 |
| ALTOS | 1 | 8 |
| MÉDIOS | 35 | 34 |
| BAIXOS | 17 | 15 |

- Nesta rodada, todo problema que deixou um aluno inseguro conta como ALTO.
- Na rodada 1, as respostas "sem certeza" do Caio no p5b, p7b, p10b e Confira 4 ficaram em problemas MÉDIOS (L36, L37, L47 e L48).
- Pela regra de agora, a rodada 1 teria uns 6 ALTOS.
- As inseguras mudaram de lugar:
  - p4c: resolvido para os três;
  - p5b: passou de 1 aluno para 3, sempre na tangente;
  - p7b e p10b: continuam no perfil com dificuldade em frações;
  - p2b e p3b: são novos.

**Melhorou (resolvido):**
- L20, o único ALTO: o p4c saiu certo e com segurança para os três.
- L7, L34, L43 e L47 sem lacuna: meia volta = 180°, cos 180° pela coordenada, a conta das voltas e do resto, fração ao quadrado.
- L22, L23, L24 e L27: P = (x, y), os nomes x, y e θ na figura e o sinal das coordenadas. O p5a e as paradas 4 e 6 saíram sem lacuna.
- L21: os graus nas pontas dos eixos ("combina bem").
- L53: "na primeira volta" fez os três entenderem o Confira 4.
- L41, L42 e L52: α desenhado, a figura fica em 1 110° até o fim, frações na leitura da parada 10.
- Em parte:
  - L36: Frações e decimais entrou em "antes" e aparece nas paradas 2, 3 e 10, e os três usaram;
  - L37: o caminho inverso tem regra e exemplo;
  - L33: a conta da tangente de 30° apareceu.

**Continua:**
- L1 → R3: "1 110" ainda é lido como dois números, mesmo com o espaço fino.
- L2 → R2: "rad" na parada 1. A parte da figura não foi aplicada no protótipo.
- L9 → R7: 2πr ainda sem pré-requisito.
- L12, L16 e L17 → R14 e R32: simplificar ainda não é ensinado, e o protótipo não risca.
- L33 → R36: falta √3 · √3 = 3.
- L36 → R35, R36, R52 e R53: o pré-requisito existe, mas não aparece na parada que usa a conta.
- L37 → R39, R40 e R41.
- L45 → R46.
- L48 → R53.

**Novo, criado por correção da rodada 1:**
- L5 → R23: a promessa "a parada 5 mostra o triângulo lá dentro".
- L8 → R9: a frase ficou mais longa e ganhou "vértice".
- L10 → R8: o 57,3° usa π ≈ 3,14 e o sinal ≈.
- L15 → R11: "θ é o nome do ângulo".
- L26 → R24: o 450°.
- L28 → R29: duas barras azuis.
- L41 → R44: α e o giro se misturam.
- L51 → R51: "as distâncias de P aos eixos".
- L52 → R55: 143,1°.
- Lente F3 a F6, F9 e F10 → R41: o parágrafo de 508 letras.

**Novo, que a rodada 1 não viu:**
- Texto: R5 (5π), R16 (360°).
- Contas e pré-requisitos: R13 (inteiro como fração), R15 (regra de sinais, que na rodada 1 estava dentro da L36), R52 (isolar), R53 (as ternas fora da tela).
- Teste: R22 (o p5b com os três inseguros), R57 (o Confira não foi cego).
- Tela: R30 (rótulos colados), R31 (quebras de linha na conta), R32 (o risco).
  - O risco ficou fora da rodada 1 porque o site o desenha. Agora conta, porque o livro do site passa a ser o Fichário.
- Figura: R10, R12, R33, R38 e R49.

## O que não contei

- **Rafa, Cuidado da parada 2.** Ele leu "π/6 é 30°, não 60°" e guardou "não 60°". O texto é claro, ele leu às pressas, e acertou o p2c conferindo.
- **Rafa, figura da parada 1.** Procurou o triângulo ("eu li rápido"). O texto avisa que ele vem na parada 5.
- **Rafa, parada 6.** Entendeu "mesmo sinal" como "os dois positivos". O parêntese e a tabela dizem o 3.º quadrante, e ele mesmo resolveu.
- **Rafa, parada 3.** Achou que "obrigatoriamente em radianos" fica escondido no fim da frase. O Guarde e o Cuidado repetem, e ele não travou.
- **Lia, figura da parada 1.** Pediu que a figura mostrasse o valor de sen 150°. Não contei:
  - o valor só é ensinado nas paradas 5 a 8;
  - mostrar antes iria contra a L3 da rodada 1;
  - a pergunta da parada é respondida pelo texto: o ângulo vira giro.
- **Fotos tiradas com movimento reduzido.** Os alunos disseram:
  - "só aparece 300° na parada 8" (os três);
  - "não há arco negativo nas paradas 4 e 9" (Rafa);
  - "o ponto fica só no 1.º quadrante na parada 5" (Lia).

  Os movimentos da lição passam por 150°, 210° e 300° na parada 8, por −60° na parada 4, por −45° na parada 9 e por 130°, 230° e 320° na parada 5.
- **Rafa, figura da parada 5.** Os decimais 0,64 e 0,77 e o ângulo de 50°. O motivo é o mesmo da rodada 1: o texto fala de um P qualquer.
- **Sugestões em "faltou" sem trava.** Não entram:
  - Lia, parada 3: a fórmula vale para qualquer circunferência;
  - Lia, parada 9: repetir a redução;
  - Rafa, parada 6: um exemplo com 110°;
  - Rafa, parada 7: de onde vêm tg 45° e tg 60°.

## Para quem corrige

- **Texto.**
  - Mudar `M10.4.json` e o kit (`prototipo/kit/conteudo.js`) do mesmo jeito.
  - A lente de fatos confere cada frase que mudou.
  - Refazer as citações do `teste.json` que apontam para frases mudadas (`monta_teste.py`).
- **Pré-requisito.**
  - "antes" ganha três tópicos, no fim da lista: M08.3 "Circunferência e círculo", M01.2 "Potências e radicais" e M04.1 "Equação do 1.º grau".
  - No protótipo, `ANTES` e `ANTES_DE` passam a mostrar o ponto exato na caixa da parada que usa a conta. O ponto fica fixo, não só "se couber".
  - Nas paradas 7 e 10, a caixa também aparece na folha do exemplo.
  - R13, R14 e R15 não existem no `geral.json`. A frase mínima vai na lição. A outra saída seria um ponto novo em M01.1, e quem decide é a coordenação.
- **Tela e figura.**
  - São correções no protótipo do Fichário: R2, R4, R10, R12, R20, R21, R29, R30, R31, R32, R33, R38, R44, R49 e R55.
  - Todas mudam o visual. Precisam do Aprovo do dono na página de aprovação antes de ir ao site.
- **Teste.**
  - R22: o p5b passa a perguntar só cos θ e sen θ.
  - R57: na próxima rodada, os alunos recebem a lição sem `confira[].certa` e sem `confira[].porque`, e entra um item cego do caminho inverso na parada 8.
  - Dois textos internos do `teste.json` estão desatualizados, mas os alunos não os veem:
    - o `resposta_errada_tipica` do p4c cita "2.º de 90° a 180°";
    - o passo 3 do cf4 diz "Caminho de volta".
- **R10, passo 5.** A lição só vai ao ar quando os três alunos acertam tudo sem nenhuma lacuna. Por isso a R48, que é BAIXA mas é lacuna, também tem de sair.
- **Próxima rodada.** Roda nas paradas que mudarem, com alunos novos e com o Confira cego.
