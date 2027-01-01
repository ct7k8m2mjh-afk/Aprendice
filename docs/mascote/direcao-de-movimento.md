# Direção de movimento e comportamento do mascote

> **Leia antes (01/01/2027).** Cópia do ramo do mascote, escrita em 25/12/2026 para o site inteiro. Servem aqui os tempos, as molas e o porquê de cada gesto. No caderno da Revisão ele é o 3D, explica tudo, mexe mais, olha mais para o aluno e fala cada palavra (dono, 30 e 31/12/2026). Por isso não valem lá o que pede para ele sair de cena, virar imagem parada ao lado de conteúdo ou não falar durante a leitura. Comece por `VER.md`.

Estado: 25/12/2026. Documento de direção. Nada daqui está no site. Ele mostra que o pedido foi entendido e guia quem vai construir.

**Como ler.** Cada regra leva uma marca. **(evidência: fonte)** é estudo, medida no animal, teste de produto ou norma; "adaptada" avisa que o estudo foi feito com rosto humano, robô, outro bicho ou outro produto. **(convenção)** é convenção de ofício: prática de animadores, estúdios e produtos, ou proposta deste documento, sem efeito medido. Tempos em ms (1.000 ms = 1 segundo). Palavras em `código` são controles e gestos do motor (`laboratorio/`). Tempos, tamanhos e lugares são os do laboratório de hoje (13 cenas); o que não tem cena lá é direção. Nada foi testado com alunos: todo número é ponto de partida. As fontes estão no fim; a pesquisa inteira, em `pesquisa/reports/`.

## 1. O que o dono pediu

1. **"Amigável", "interaja sozinho", "camuflado e aparecer", "cores de cada matéria", "se divertir".** Na tela: ele cumprimenta, toma a iniciativa nas telas leves, some na cor da página, reaparece, veste a cor da matéria aberta e responde a brincadeira.
2. **"Autenticidade em feição, pose e expressões", "personalidade".** Na tela: só gestos do camaleão-do-iêmen (olho em torre, cauda em caracol, balanço de folha, língua), cada um com intenção.
3. **"Inteligente, simpático e alegre", "mais adulta", "extrovertida", "o camaleão do aprendiz".** Na tela: sorriso leve com o olho junto, olhar que chega antes do corpo, proporção de adulto, gesto largo ao convidar. O assunto dele é o estudo.
4. **"O animal sendo ele mesmo", sem "modificações mutantes".** Na tela: nenhum objeto e nenhuma parte nova. Tudo sai do corpo que já existe.
5. **"Expressões mais fortes", "olhar mais marcante".** Na tela: 12 expressões que se distinguem de longe; pupila maior, brilho no olho e pálpebra que sorri.
6. **"Movimentos rápidos e fluidos", "se camufle", "somente o olho se mexendo e aí ele aparece".** Na tela: na primeira chegada, primeiro só o olho, em saltos; depois o corpo, pintado com os tons da página; depois a cor, a partir do olho. Camuflado, fica imóvel. Trocas de pose em cerca de 0,2 s, sem tranco.
7. **"Mais tons, mais pintura".** Na tela: três tons por matéria, degradê e furta-cor. A cor vira gesto: clarão no acerto difícil, no terceiro seguido e no fim de bloco; onda ao trocar de matéria.
8. **"Mais divertido com mais movimentos", "rosto simpático e feliz", "disposto a ensinar e a conversar", "tamanho", "ícones e o usuário nas abas".** Na tela: 46 gestos, rosto de todo dia sorrindo, balão de fala, três enquadramentos com tamanho por lugar e 31 interações, tela por tela.
9. **"Mais rápido e mais fluido, mais divertido e animado", "elétrico, brincalhão, estudioso e interativo", "pesquisa profunda".** Na tela: o olho responde em até 0,1 s a cada ação do aluno sobre ele; nas telas leves, trejeitos curtos, mais frequentes na chegada e na brincadeira; ele brinca, lê, pensa e aponta. A pesquisa são três relatórios com fontes, conferidos por agentes separados.
10. **"Ele está muito grande no site. Você precisa diminuí-lo." (25/12/2026)** Na tela: de corpo inteiro, 110 a 190 px (antes, 180 a 320): 190 e 160 em tela leve, 140 ou menos ao lado de conteúdo; busto de 64 px (antes, 96); só o olho, 24 px. Sempre menor que a arte da tela e sem ficar por cima do título (seção 6).

**Resumo em uma frase:** ele responde rápido, para numa pose viva e sai de cena quando o aluno começa a pensar. Elétrico é reagir depressa ao aluno (evidência adaptada: Saerbeck e Bartneck; Gratch), em rajadas curtas, não o tempo todo. Se energia e atenção disputam, ganha a atenção.

## 2. Quem ele é

Os traços são convenção; as marcas aparecem onde há evidência.

**Elétrico.** Vê-se em: (1) o olho reage em até 100 ms a qualquer ação do aluno sobre ele; (2) troca de pose em estalo de 150 a 220 ms e assenta em 300, com cauda e mão chegando depois; (3) a língua sai em 52 ms; (4) `tremelique` de 0,6 s na brincadeira; (5) um clarão corre do olho à cauda em 0,6 s nos degraus altos da festa. Nunca: se mexe sem parar; passa de 5 s de movimento por conta própria (convenção, a partir do W3C); dá estalo sozinho ao lado de conteúdo; muda de brilho mais de 3 vezes por segundo (evidência: W3C); gira a cabeça em menos de 130 ms, que parece tique.

**Brincalhão.** Vê-se em: (1) esconde-esconde: camuflado e imóvel, só abre o olho com o ponteiro perto; (2) avisa antes da gracinha com o `convidar` (evidência adaptada: sinal de brincar em cães, Bekoff; direção, ainda sem cena no laboratório); (3) quem tropeça é ele: erra a cor por um instante; (4) cliques repetidos rendem respostas diferentes; (5) espia por trás do cartão e do menu. Nunca: brinca com o erro do aluno, nem enquanto ele lê, pensa ou responde; fica amuado; engole ou move ícone; tira o ponteiro do aluno.

**Estudioso.** Vê-se em: (1) depois do erro, lê junto a primeira linha da explicação, o olho em paradas e saltos (evidência adaptada: leitura humana, Pittsburgh); (2) pensa antes de falar, olho para cima por 1,4 s; (3) ergue o focinho, sempre do mesmo jeito, diante de algo importante; (4) aponta o trecho exato (evidência adaptada: Li, Wang e Mayer), olho antes do braço (convenção); (5) pergunta antes de explicar e some na hora do teste; (6) `anotar`: dois toques de cabeça quando o aluno salva um erro. Nunca: entrega a resposta; fala durante a leitura; usa óculos, livro ou lápis.

**Interativo.** Vê-se em: (1) resposta em três camadas (seção 3); (2) aceno, sorriso e olhar ao aluno só em resposta a ele ou numa fronteira (evidência adaptada: Gratch); (3) o olho segue o ponteiro só em tela leve e perto dele, em saltos, e desiste depois de 7 s; (4) na entrada, segue o e-mail e fecha o olho na senha; (5) clique nele sempre responde. Nunca: bloqueia clique; cobre conteúdo; insiste depois de recusa; repete a mesma fala ou gesto em seguida.

**Simpático.** Vê-se em: (1) sorriso leve de todo dia com o olho sorrindo junto; (2) ergue a cabeça e sorri quando o aluno clica nele (`atender`); (3) acolhe o erro: baixa o sorriso, olha, mostra a explicação; (4) pupila um pouco maior e brilho no olho (evidência adaptada: Kret e De Dreu). Nunca: sorriso largo por mais de 4 s; sorri só com a boca; ri depois de erro; faz o aluno sentir culpa.

**Inteligente.** Vê-se em: (1) olho antes da cabeça, cabeça antes do corpo; (2) pausa e piscada longa (375 ms) quando "acha" a ideia; (3) uma pista por tela, a certa; (4) o mesmo gesto significa sempre a mesma coisa; (5) reage diferente a quem acertou fácil e a quem penou. Nunca: olha um cartão por acaso; aponta alternativa; elogia sem informação.

**Adulto.** Vê-se em: (1) proporções do animal adulto, sem olho aumentado; (2) poucas poses, claras; (3) trata por "você", sem diminutivo; (4) orgulho calmo: cabeça e capacete altos; (5) sério quando o assunto é erro. Nunca: chora, faz birra, fala como criança, vira filhote.

**Extrovertido.** Vê-se em: (1) toma a iniciativa nas fronteiras: cumprimenta, chama; (2) corpo à frente quando convida (convenção, a partir de Lawson); (3) comemora de corpo inteiro nos marcos; (4) braço largo, até 30 graus. Nunca: fala muito; encara quem está lendo.

**Autêntico como animal.** Vê-se em: (1) olho em torre que gira em saltos secos, com pausas curtas e longas (evidência adaptada: Ketter-Katz); (2) em repouso, corpo calmo; disparam olho e língua; a cor é o que mais demora (evidência: Anderson; Ligon e McGraw); (3) cauda em caracol que enrola e solta; (4) balanço de folha; (5) passo lento, pés sempre apoiados (evidência: Higham e Jayne). Nunca: parte inventada (lápis, dente, branco no olho, dedos de gente); gesto de mão humano (polegar, tapar os olhos); boca escancarada parada, papo inflado, corpo achatado de lado, cor escura, bocejo, que são ameaça ou doença no bicho (convenção: Chameleon Academy).

## 3. Como ele se move

**O ritmo: parado vivo, estalo, parado vivo.**
1. Parado vivo. O vídeo respira; a ponta da cauda e a mão nunca ficam duras; ele pisca de 12 a 18 vezes por minuto (evidência adaptada: Takashima); o olho repousa de frente e, a cada 2 a 8 s, dá uma olhada de lado, com piso de cerca de metade do curso dele (convenção).
2. Algo acontece: o aluno age, ou a tarefa chega a uma fronteira.
3. Estalo: a pose troca depressa.
4. Ele assenta e segura a pose por 1 a 2 s, ainda respirando (convenção: Lasseter).
5. Volta ao repouso misturando em 200 ms ou mais, nunca em corte (convenção).

**Tempos de um gesto.**

|Fase|Gesto rápido (responde ao aluno)|Gesto grande (iniciativa dele, comemoração)|Gesto calmo (depois do erro, perto de conteúdo)|
|---|---|---|---|
|Antecipação|40 a 80 ms|70 a 110 ms|nenhuma|
|Ação|150 a 220 ms (o pico da mola)|150 a 220 ms por acento|rampa de 140 a 1.100 ms|
|Passa do alvo|até 10% em cabeça, braço e corpo; de 21% a 24% em mão, cauda e caracol|o mesmo|menos; quase nada nas rampas longas|
|Assenta|cerca de 300 ms|330 a 450 ms|já chega assentado|
|Total|460 a 800 ms|1 a 2 s; fim de bloco, 3 s|0,5 a 2,6 s|

A régua é convenção: quadros de animador convertidos para ms (Lasseter; School of Motion); o teto de 10% vem da Apple e do Material. As faixas são as dos gestos do laboratório, onde 24 dos 46 levam a marca de calmo. Os relatórios divergem sobre passar do alvo fora da comemoração; o laboratório decide olhando.

**Régua do giro de cabeça** (convenção: Thomas e Johnston): abaixo de 130 a 170 ms, susto; 200 a 250, vivo e amigável; 290 a 330, interesse; 380 a 460, reflexão. No vídeo parado a cabeça já balança 6 graus sozinha. Por isso o aceno de resposta é mais rápido (200 a 250 ms) e mais largo (7 a 8 graus).

**Depois de um clique nele** (três camadas):
- até 100 ms: o olho vira (evidência: NN/g);
- de 100 a 300 ms: cabeça ou sorriso, terminando antes de 500 (evidência adaptada: Levinson e Torreira, conversa entre pessoas);
- de 300 ms a 1 s: gesto com conteúdo ou balão; nunca mais de 2 s sem sinal (evidência adaptada: Shiwa, robôs).

O clique nele sempre rende uma resposta: um gesto, se ele está livre; no meio de uma fala ou de outro movimento, ao menos o olhar e, com a pálpebra livre, uma piscada; camuflado ou de olho fechado, sem abrir o olho; dormindo, acorda. No Discreto, só o balão, onde a cena tem balão.

**Entrar e sair** (pedido do dono; tempos do laboratório). Na primeira chegada da visita: só o olho à vista, em saltos; o corpo pintado com os tons da página; a cor a partir do olho, já com o `oi`. São 4,6 s; achado antes pelo ponteiro, 2,3 s, com o `sacudir`. Nas outras entradas ele já surge pintado e a cor nasce no olho. Sai pintando-se, da cauda para o olho. Camuflado, fica imóvel: só o olho se mexe, quando o aluno chega perto ou na hora de aparecer.

**Sozinho, enquanto espera.** Por conta própria, o movimento de uma sequência dele dura no máximo 5 s; o balão, quando há, fica pelo tempo de leitura, com ele já parado. Depois, em tela leve (Início, capa da matéria, menu, página vazia), fica no parado vivo e faz um trejeito de bicho, sorteado, nunca o mesmo duas vezes seguidas: um curto, de menos de 1 s, a cada 5 a 10 s nos primeiros 30 s da tela e por 30 s depois de uma brincadeira do aluno (convenção; é o "mais movimentos" do dono); depois, um maior, de 1 a 2 s, a cada 15 a 30 s (convenção: AnimSchool). Só depois de 4 s de sossego, nunca no meio de roteiro, língua, fala ou troca de cor, nem ao lado de conteúdo de estudo (seção 9). No busto e no olho, o sorteio só tem trejeitos de cabeça e olho: saem `abanarCauda`, `apertarCaracol` e `enrolarCauda`. Gesto social só responde ao aluno ou marca uma fronteira (evidência adaptada: Gratch), e estalo de corpo inteiro também (convenção: NN/g). Com o aluno a energia sobe mais: ponteiro perto ou troca de tela pede olho e cabeça; clique, acerto ou fim de bloco pede corpo inteiro.

**Quem puxa e quem segue** (convenção: Lasseter; só olho antes da cabeça tem medida, Ketter-Katz): olho (0 ms); cabeça, 40 a 160 ms depois (pode sair junto quando o olho já está no aluno e não muda de direção); corpo, junto com a cabeça ou até 80 ms depois (em `convidar` e `aninhar` ele se abaixa 40 a 60 ms antes; no `tocaAqui` o corpo só entra no recuo do fim); braço no ombro, 20 a 150 ms depois da cabeça (260 no `espreguicar`; junto com ela só no agachar do `vibrar`), e a mão junto com o ombro ou até 130 ms depois; cauda, junto com o corpo ou até 260 ms depois dele; caracol junto com a cauda ou até 60 ms depois.

O sorriso entra em cerca de 500 ms, nunca em menos de 150 (evidência adaptada: Krumhuber e Kappas). A cor nunca passa do alvo; o empalidecer do sono leva 1,7 s. Com o balão na tela, cauda e braço ficam quietos (convenção: Framestore).

**Molas do motor.** Cada controle é uma mola `[rigidez, freio]`, como em `CONTROLES`. Os valores são convenção, calculados pela fórmula comum de mola; o laboratório afina.

|Parte (controle)|Mola|Chega ao pico em|Passa do alvo|
|---|---|---|---|
|Cabeça (`cabeca`, `avanca`, `sobe`)|[420, 26]|200 ms|8%|
|Boca (`boca`)|[900, 42]|150 ms|5%|
|Sorriso (`sorriso`)|[170, 23]|510 ms|quase nada|
|Pálpebra de cima (`palpCima`)|[620, 36]|180 ms|4%|
|Pálpebra de baixo (`palpBaixo`)|[200, 26]|560 ms|nada|
|Braço (`ombro`)|[320, 21]|220 ms|10%|
|Mão (`pulso`)|[360, 17]|185 ms|21%|
|Cauda (`cauda`)|[110, 9]|330 ms|22%|
|Caracol (`caracol`)|[70, 7]|410 ms|24%|

A mola encolhe vai e vem rápido. Ciclo mínimo: boca 200 ms; mão 220; cabeça 210 a 250 nos acenos curtos (`rir`, `anotar`, `sim`, `acertou`, `vibrar`) e 300 nos demais; braço e corpo 300; cauda 450; caracol 600. Por isso os tremores rápidos (`tremelique`, `sacudir`) não passam pela mola: o motor mexe a peça direto.

A piscada é à parte: fecha em 80, fica 40, abre em 140, total de 260 ms (evidência adaptada: Trutoiu, personagens humanos, 233 a 300 ms). No gesto em rampa o alvo desliza e a mola passa menos (cauda e caracol: rampas de 200 a 1.100 ms).

## 4. O rosto

**Rosto de todo dia: `simpatico`.** Boca entreaberta, sorriso a cerca de 45% do máximo, olho sorrindo junto, pupila maior, brilho. Sorriso leve soma simpatia sem tirar competência (evidência adaptada: Wang 2017). O rosto alegre (a boca aberta do vídeo, parada) só aparece na sequência de acertos e na festa de fim de bloco, por até 4 segundos; fora disso a boca só abre no riso, no susto e enquanto ele fala.

Valores de cada controle, como em `EXPRESSOES`; o que não aparece fica no neutro.

1. **`simpatico`** (todo dia): `boca` 0,34; `sorriso` 0,6; `palpBaixo` 0,28; `pupila` 1,24; `iris` 1,07; `brilho` 0,62; `sobrancelha` 1,2.
2. **`alegre`** (sequência de acertos e festa de fim de bloco; até 4 s): `boca` 1; `sorriso` 0,85; `palpBaixo` 0,4; `pupila` 1,26; `iris` 1,07; `brilho` 0,7; `sobrancelha` 1,8; `cabeca` −1,5.
3. **`rindo`** (brincadeira; até 1 s): `boca` 1,34; `sorriso` 1,15; `palpBaixo` 0,72; `palpCima` 0,18; `pupila` 1,18; `iris` 1,06; `brilho` 0,5; `sobrancelha` 2,2; `cabeca` −2.
4. **`atento`** (o aluno age num campo): `boca` 0,3; `sorriso` 0,4; `palpBaixo` 0,12; `pupila` 1,32; `iris` 1,08; `brilho` 0,7; `sobrancelha` 3,2; `cabeca` −1,5; `avanca` 5.
5. **`explicando`** (enquanto aponta e fala; cenas 12 e 13): `boca` 0,5; `sorriso` 0,6; `palpBaixo` 0,2; `pupila` 1,22; `iris` 1,07; `brilho` 0,62; `sobrancelha` 2,4; `cabeca` −1.
6. **`pensando`**: `boca` 0,14; `sorriso` 0,2; `palpCima` 0,16; `palpBaixo` 0,1; `pupila` 1,1; `iris` 1,05; `brilho` 0,55; `sobrancelha` −1,5; `cabeca` −3; olho para cima.
7. **`surpreso`** (surpresa boa; até 0,8 s): `boca` 1,2; `sorriso` 0,1; `pupila` 0,86; `iris` 1,16; `brilho` 0,75; `sobrancelha` 5,5; `cabeca` −2,5; `avanca` −6.
8. **`acolhendo`** (enquanto a correção do erro está na tela): `boca` 0,2; `sorriso` 0,35; `palpBaixo` 0,15; `palpCima` 0,1; `pupila` 1,2; `iris` 1,06; `brilho` 0,55; `sobrancelha` 1; `cabeca` 0; `avanca` 4.
9. **`calmo`** (imagem parada ao lado de conteúdo de estudo, sem erro; cenas 4, 11 e 13): `boca` 0,2; `sorriso` 0,5; `palpBaixo` 0,3; `palpCima` 0,14; `pupila` 1,2; `iris` 1,06; `brilho` 0,5; `sobrancelha` 0,6; `cabeca` 1.
10. **`orgulhoso`**: `boca` 0,22; `sorriso` 0,95; `palpBaixo` 0,42; `palpCima` 0,1; `pupila` 1,2; `iris` 1,07; `brilho` 0,66; `sobrancelha` 2; `cabeca` −4; `sobe` 3.
11. **`sono`** (só na pausa): `boca` 0,14; `sorriso` 0,25; `palpCima` 0,62; `palpBaixo` 0,3; `pupila` 1,1; `iris` 1,04; `brilho` 0,25; `sobrancelha` −1; `cabeca` 3,5.
12. **`naoOlho`** (senha): `boca` 0,25; `sorriso` 0,45; `palpCima` 0,5; `palpBaixo` 0,3; `pupila` 1,1; `iris` 1,04; `brilho` 0,3; `cabeca` −2; `avanca` −6; olho para trás.

`sono` e `naoOlho` duram enquanto a situação dura; `atento`, `pensando` e `orgulhoso` entram por até 4 s e voltam ao de todo dia.

O olho é um cone com a pupila na ponta: ao virar, a ponta desliza e a base fica. A pálpebra tem borda macia.

Regras do rosto:
- Nunca sorrir só com a boca: `palpBaixo` sobe junto com `sorriso` (evidência adaptada: Gunnery e Ruben).
- Depois do erro, o sorriso baixa antes de qualquer gesto. Sorriso aberto logo após o erro pode parecer satisfação com o erro (evidência adaptada: de Melo).
- Olhando o aluno, focinho nivelado ou erguido (`cabeca` de 0 a −4). Focinho baixo parece carranca (evidência adaptada: Witkower).
- Olha o aluno por até 4 s de cada vez, ao responder ou começar a falar, e nunca enquanto ele lê ou responde (evidência adaptada: Binetti; Andrist); ao lado de conteúdo, o olho termina no conteúdo de que fala. Isto afina a regra antiga, "nunca encara".
- `boca` acima de 1 nunca fica parada por mais de 1 s (convenção: sinal de ameaça do bicho).
- `sobrancelha` não é sobrancelha: move a fileira de contas que o animal já tem por cima do olho. Nos rostos que ficam, até 3,2; acima disso, só em estalo curto.
- A cor clareia na alegria e nunca escurece como comentário (convenção; no bicho, clarear é disposição: Ligon e McGraw).

## 5. Vocabulário de gestos

São os 46 gestos de `gestos.js`, mais a língua, a pele e o andar, funções do motor. Todos saem dos controles que existem. Tamanho, lido a olho: pequena, média ou grande. Os tempos são os do laboratório; convenção, salvo marca.

|Gesto|Quando|O que mais se move|Fases (ms)|Tamanho|Depois do erro?|
|---|---|---|---|---|---|
|`oi`|primeira chegada da visita|`ombro`, `pulso`, `cabeca`|prepara 70 · 2 acenos de mão de 260 · volta aos 820 = 1.050|grande|não|
|`tchau`|fim da sessão|`ombro`, `pulso`, `cabeca`|prepara 120 · 2 acenos de mão de 440 · volta aos 1.150 = 1.500|média|sim|
|`chamar`|convite: revisão, treino|`ombro`, `pulso`, `avanca`|4 puxadas de 150 · assenta 350 = 950|média|não|
|`tocaAqui`|segunda resposta ao clique nele; depois de uma sequência de acertos|`ombro`, `pulso`, altura|sobe aos 80 · espera até 880 · bate 120 · assenta 300 = 1.300|grande|não|
|`atender`|clique nele|olho, `cabeca`, `sorriso`|olho 0 · cabeça 90 · sorriso 110 · cauda 170 = 460|pequena|sim|
|`acertou`|acerto comum|`cabeca`, `sorriso`, `cauda`|prepara 70 · um aceno firme · toque de cauda aos 110 = 520|grande|não|
|`sim`|o aluno escolheu, confirmou, entendeu|`cabeca`, `sorriso`|2 descidas = 650 (evidência adaptada: Kato; Oertel)|grande|sim|
|`assentirLongo`|acerto que pediu esforço|`cabeca`, inclinação|3 descidas lentas = 1.400 (evidência adaptada: Kato)|média|não|
|`entendi`|acerta o que errava, no lugar da festa|`cabeca`, pálpebras, `brilho`|sobe em 250, a partir dos 60 · desce 400 · piscada 375 = 1.750 (evidência adaptada: Kato)|média|não|
|`escutar`|o aluno pede ajuda ou escreve para ele; nunca durante a questão|`cabeca`, `avanca`, `pupila`|entra em 380 · um aceno aos 640 · sai em 300 = 1.500|pequena|sim|
|`duvida`|campo vazio, nada escolhido|`cabeca`, `sobrancelha`, inclinação|inclina · segura até 800 · volta 250 = 1.050|pequena|sim|
|`piscadela`|cumplicidade; achado camuflado|pálpebras, `sorriso`|fecha e segura 170 · abre · sorriso sai aos 520 = 650|pequena|não|
|`mirar`|aba ou cartão escolhido; antes de apontar|olho, `cabeca`, `avanca`|olho 0 · cabeça aos 160, em 250 · segura 1.000 · volta 420 = 1.830 (evidência adaptada: Ketter-Katz)|média|sim|
|`apontar`|mostrar bloco, cartão ou botão, sem tocar|olho, `cabeca`, `ombro`, `pulso`|olho 0 · cabeça 80 · braço 130 a 190 · olha o aluno aos 620 · volta aos 1.000 = 1.250 (evidência adaptada: Li, Wang e Mayer; Khokhar)|média|sim|
|`lingua()`|o mais raro: a pegadinha, o tema recomendado|`boca`, língua desenhada|mira 170 · ida 52 · encosta 70 · fica até 600 · volta 270 (convenção; no bicho, 26 a 39: Anderson; Wainwright)|até a borda do anel ou do cartão; nunca toca ícone|só se o aluno clicar nele|
|`encorajar`|erro confirmado, com o rosto `acolhendo`|`cabeca`, `palpBaixo`|aceno lento: desce 320, volta 320 · piscada aos 420 · sai em 300 = 1.500|pequena|sim|
|`respirar`|antes do simulado; vários erros seguidos|`sobe`, altura, `palpCima`|inspira 900 · solta 1.000 = 2.400|pequena|sim|
|`curioso`|conteúdo novo na tela|olho, `cabeca`, `avanca`|prepara 50 · vai aos 120 · segura até 950 · volta 300 = 1.250|média|sim|
|`ler`|só a pedido do aluno: lê junto um trecho curto|olho, `cabeca`|3 linhas de 4 paradas de 180 · olha o aluno aos 2.200 = 2.550|pequena|sim|
|`pensar`|a correção carrega; antes de uma dica|olho para cima, `cabeca`, `ombro`, `pulso`|cabeça aos 70, em 240 · braço aos 140 · mão aos 220 · segura até 1.400 · volta 300 = 1.700|média|sim|
|`anotar`|o aluno salva um erro, marca um cartão, escolhe a prova-alvo|`cabeca`, `sorriso`|2 toques de cabeça dos 60 aos 410 · sorriso 370 = 850|pequena|sim|
|`conferir`|algo muda na tela (olha duas vezes)|olho, `cabeca`|olha · desvia 260 · volta em 160 · segura 580 · solta 200 = 1.200|média|não|
|`eureca`|terceiro acerto seguido ou acerto difícil|`cabeca`, `ombro`, `cauda`, pulo, clarão|prepara 110 · estalo e pulo · volta aos 620 = 950|grande|não|
|`saltitar`|do segundo acerto seguido em diante|altura, pulo, `cauda`|prepara 70 · pulo · pousa aos 300 = 600|pequena|não|
|`vibrar`|o mesmo, no lugar do pulinho|`ombro`, `pulso`, pulo|2 subidas do braço em 310 · volta aos 600 = 800|média|não|
|`comemorar`|fim de bloco; tema concluído|`ombro`, `pulso`, `cauda`, pulo, clarão|2 pulos em 430 · 3 acenos de mão de 260 · volta aos 960 = 1.250|grande|não|
|`orgulhoso`|mostra o progresso; nível fechado|`sobe`, `cabeca`, `sorriso`|prepara 90 · sobe · segura até 900 = 1.250|pequena|não|
|`dancar`|meta do dia cumprida; bloco fechado|balanço do corpo, `cauda`, `pulso`|4 balanços de 380 · assenta 230 = 1.750 (o balanço de folha, em ritmo)|média|não|
|`rir`|o aluno brinca com ele|`boca`, `cabeca`, altura|3 risadas de 200 · volta aos 660 = 1.000|pequena|não|
|`esquiva`|clique rápido nele|balanço do corpo, altura, `boca`|recua · volta 330 · ri 310 · assenta 140 = 780|média|não|
|`espiar`|sai de trás do cartão ou do menu|corpo atrás de `corte()`; `avanca`, `sobe`|prepara 110 · estica · olha até 640 · recolhe 240 = 880|pequena|não|
|`susto`|achado camuflado (susto bom)|`avanca`, `sobrancelha`, `cauda`, altura|estalo · volta aos 420 = 800|média|não|
|`tremelique`|na brincadeira: volta pelas cores e depois da língua num tema|corpo inteiro, `cauda`|tremor de 470, em vai e vens de 84, sem mola = 640 (convenção, a partir de Denny)|2 px na tela, no mínimo|não|
|`sacudir`|ao sair da camuflagem, achado de surpresa|corpo inteiro, `cabeca`, `cauda`|tremor de 600, em vai e vens de 110, sem mola = 800|pequena|não|
|`convidar`|antes de uma gracinha|inclinação, `cauda`, olho para cima|baixa a frente · 1 abano de 450 · olha o aluno aos 420 = 900|média|não|
|`abanarCauda`|contente sem motivo; sorteado na espera|`cauda`, `caracol`|2 abanos de 450 = 950|pequena|não|
|`olhadinha`|o ponteiro chega perto dele|olho, `cabeca`, `sorriso`|olha o aluno e sorri = 600|pequena|sim|
|`apertarCaracol`, `olhadaDeLado`|sorteados, curtos|`caracol`; olho e `cabeca`|800; 800|pequena|sim|
|`espichar`|sorteado, curto: espicha o pescoço para focar|olho, `avanca`|avança aos 80 · volta aos 560 = 900|pequena|sim|
|`olhadaParaBaixo`|sorteado, curto: confere o galho onde pisa|olho, `cabeca`|baixa aos 80 · volta aos 540 = 850|pequena|sim|
|`olharEmVolta`, `folha`, `enrolarCauda`|sorteados, maiores|olho e `cabeca`; balanço do corpo; `caracol`|1.400; 2.000; 1.250|pequena a média|sim|
|`espreguicar`|sorteado; ao acordar|`avanca`, `cauda`, altura|encolhe 260 · estica em rampas de 250 a 500 · volta aos 1.100 = 1.550|grande e lenta|sim|
|`aninhar` e rosto `sono`|pausa|`cabeca`, pálpebras, `caracol`|ajeita 300 · baixa 900 e fica (1.900) · fecha o olho 520 · empalidece 1.700|pequena|sim|
|`desviar`|algo que não é para ele ver, no rosto de todo dia (na senha vale o rosto `naoOlho`)|olho para trás, `cabeca`, `avanca`|vira em 280 · volta aos 1.000, em 600 = 1.700 (convenção: Rive)|média|sim|
|`visual()`|troca de matéria; aparecer e sumir|a pele|aparece do olho para a cauda em 300 a 800 · matéria, 900 a 1.000 · some da cauda para o olho em 190 a 700 · sono, 1.700|a pele inteira|sim|
|`anda()`|fronteira: nível novo, fim de bloco|corpo inteiro (vídeo de andar)|um ciclo, cerca de 1.900; só para a frente|dois passos|não|

Regras da tabela (convenção): um gesto por vez; "sim" na última coluna é a marca de calmo do motor: o gesto pode tocar depois do erro e em tela de estudo; a reação ao aluno interrompe qualquer gesto sem tranco; depois de apontar ele volta ao repouso, nunca fica congelado apontando (evidência adaptada: Khokhar); o pulo é pequeno e nunca vem no acerto comum nem depois do erro, porque o bicho não salta (evidência: Higham e Jayne); braço e língua só vão para a frente dele.

**Escada da festa** (convenção: Duolingo): acerto comum, `acertou`, 0,5 s; do segundo seguido em diante, `saltitar` ou `vibrar`; terceiro seguido ou acerto difícil, `eureca` com clarão, 1 s; fim de bloco, `comemorar` e `dancar`, 3 s, nunca no meio de um simulado. A terceira festa seguida é menor ou diferente. O clarão é o do próprio gesto. No fim de bloco o balão vem depois da festa, calado: texto inteiro, boca parada.

**Pede vídeo novo** (fora deste trabalho): os dois olhos no mesmo ponto ou fechados (só o de cá gira e fecha); virar o corpo ou ficar de frente (hoje é giro de espelho em 220 ms); baixar a mão ao chão, erguer ou dobrar outra pata (o braço só desce 3 graus); sentar, dormir enrolado, deitar, pendurar-se pela cauda; busto maior que 200 px (a janela do busto tem 384 px do vídeo).

## 6. Onde e de que tamanho

**Decisão do dono (25/12/2026): "Ele está muito grande no site. Você precisa diminuí-lo."** Todo tamanho caiu para cerca de 60% do que era. A regra que fica: **ele é sempre menor que a arte da tela (no máximo dois terços da altura dela) e nunca fica por cima do título; maior, só quando ele próprio é a ilustração da tela** (página vazia, erro, boas-vindas, fim de bloco). Contra o título, medido na capa da matéria: de corpo inteiro ele tem de 53 a 91 px de altura, mais que uma linha de título (44 a 54 px), e nas matérias de nome curto (Física, Inglês) é mais largo que o nome; nas outras tem a largura do nome ou menos. Se o dono quiser ele menor que o título, o número a mudar é o de tela leve. Os tamanhos moram numa tabela só, `NO_SITE`, em `laboratorio/cenas.js`. A cena 11 mostra cada um sobre a foto da tela; a cena 9 tem o botão "No site, 190 px", para ver cada gesto nesse tamanho.

**Três enquadramentos do mesmo vídeo** (convenção: GitHub, Duolingo e Atlassian):
- **Só o olho:** 24 px no site (a régua do laboratório vai de 16 a 48). Mostra presença e direção do olhar; abaixo de 24 px vira um ponto. Quando o olho que aparece sozinho é o do corpo sumido (primeira chegada), a torre do olho teria 13 px no tamanho de tela leve: uma lente no motor (`olhoDePerto`) mostra-a com 26 px e sai em cerca de um terço de segundo, enquanto o corpo surge em volta.
- **Busto:** 64 px no site (a régua vai de 48 a 128; o vídeo aguenta até 200). Mostra sorriso, piscada e fala, sem braço nem cauda. No busto de 64 px o rosto tem o tamanho que teria num corpo inteiro de 187 px.
- **Corpo inteiro:** quadro de 110 a 190 px de largura (190 e 160 em tela leve; 140 ou menos ao lado de conteúdo); 250 px, e até 340, quando ele é a ilustração da tela. O corpo visível ocupa 82% da largura do quadro e tem de altura 47% dela: a 190 px, cerca de 156 × 88 px.

Troca (convenção): onde o rosto precisa ser lido em pouco espaço, busto; com menos de 64 px de altura, só o olho. Vale a largura do lugar (menu, cartão, coluna), não a da tela. O motor não troca sozinho: a cena escolhe. Cada lugar tem um tamanho só, igual em 1280 e 1440 px.

**Por lugar** (convenção: medidas de Duolingo, GitHub e TunnelBear; valores do laboratório):
1. Item de menu ou cabeçalho estreito: só o olho, 24 px.
2. Poleiro no pé do menu lateral: busto de 64 px; de corpo inteiro ali, só dormindo (120 px) ou escondido.
3. Correção, duas saídas para o dono escolher: busto de 64 px no espaço livre do painel, com balão, ou corpo de 140 px no pé do painel, sem balão.
4. Sobre os cartões da Revisão, espiando por trás da borda e andando em cima: corpo de 130 px. Atrás do cartão, as fitas adesivas ficam na frente dele; de pé em cima, é ele que fica à frente delas, com os quatro pés à vista.
5. Início, no canto do cartão "Sua prova", e capa da matéria: corpo inteiro de 190 px. No cartão de tema ele não entra: aponta da capa.
6. Entrada: corpo de 160 px sobre a borda de cima do cartão de entrada.
7. Escondido (esconde-esconde): 110 a 130 px, conforme o esconderijo.
8. Página vazia, erro, busca sem resultado: corpo de 250 px. Ali ele é a ilustração.
9. Boas-vindas, fim de bloco, depois do simulado: corpo de até 340 px (direção, ainda sem cena no laboratório).
10. Página de questão durante a leitura: nenhum.

**O que se lê em cada tamanho** (em px do aparelho: tela comum conta 1 por px da página; tela de alta definição, 2):
- Corpo inteiro abaixo de 90 px: só a silhueta. De 90 a 160: pose e cor, sem rosto. De 160 a 240: rosto no limite. De 240 para cima: rosto e textura.
- No tamanho do site (110 a 190 px), em tela comum, quem leva a expressão é a pose, o braço, a cauda, a cabeça e a cor. Sorriso, piscada e boca que fala ficam no limite; olho que sorri (`palpBaixo`) e pupila não se leem. Por isso, onde ele fala ou acolhe, entra o busto com o balão.
- Sorriso: busto de 64 px, recomendado 76. O rosto feliz resiste bem à redução (evidência adaptada: Du e Martinez, rosto humano de frente).
- Piscada e boca que fala: busto de 76 px; no busto de 64 px do site ficam no limite em tela comum e leem-se em tela de alta definição (convenção).
- Acolhimento, dúvida, surpresa: busto de 128 px; abaixo disso, precisam do corpo ou do balão (evidência adaptada: Du e Martinez).
- Área de clique: 44 × 44 px no laboratório, mesmo quando o desenho é menor; o mínimo da norma é 24 × 24 (evidência: W3C).

No vídeo ele olha para a direita; o laboratório o espelha conforme o lugar (na capa da matéria, virado para o título). Espelhar troca as manchas de lado; é decisão do dono.

## 7. Com os ícones e nas abas

Vale para tudo: **o ícone nunca se mexe, não muda de cor e não ganha brilho.** Toda a ação fica no camaleão, num anel em volta do ícone ou no balão. Ele, a língua e o balão nunca cobrem texto, figura, ícone ou botão; a língua para na borda do anel ou do cartão (seção 10). Sem vão livre, busto no poleiro. Uma pista por tela. Olhar um cartão quer dizer "este é o recomendado", nunca outra coisa (convenção).

**Menu lateral**
1. **Qualquer tela leve.** Ele mora num poleiro no pé do menu, em busto, e não reentra a cada troca de aba. Regra: lugar de espera fixo (convenção: Microsoft Agent).
2. **Ponteiro parado sobre um item do menu.** Só o olho gira para o item. Espera 350 ms; salto de 70 a 130. Regra: um movimento só (convenção).
3. **Aba escolhida.** `mirar` a aba nova. Cerca de 1,8 s, uma vez por troca. Regra: mesmo gesto, mesmo sentido (convenção).
4. **Aba de matéria escolhida.** A pele toma a cor da matéria, em onda a partir do olho. 0,9 a 1 s. Regra: só cor, sem deslocamento (evidência: W3C, cor não é movimento).
5. **Clique nele no poleiro.** `atender` e balão com a dica da tela. Olho em 100 ms; balão em até 1 s. Pelo teclado, o laboratório tem o botão "Clicar nele" e o foco no balão; foco nele com Enter: direção, ainda sem cena no laboratório. Regra: o clique sempre responde (convenção; 100 ms: NN/g).
6. **Clique nele fora do poleiro.** Respostas em rodízio: `piscadela`, `tocaAqui`, `esquiva`, `rir`, volta pelas cores, língua no ar. 0,65 a 1,3 s cada. Regra: surpresa que o aluno começa (convenção: Mailchimp).
7. **Chave no menu.** Completo, Discreto ou Desligado: no laboratório, três botões. Tecla Esc e escolha lembrada: direção, ainda sem cena no laboratório. Regra: todo movimento automático pode ser parado (evidência: W3C).

**Início**
8. **Primeira chegada da visita.** A entrada da seção 3; depois ele olha o convite da tela. Balão: fala 1. Regra: uma vez por visita (convenção; 5 s: W3C).
9. **Volta depois de dias.** `oi` e balão com o ponto em que o aluno parou. 2 s. Regra: sem contar dias fora (evidência adaptada: Balaskas).
10. **Botão de continuar.** Olha o aluno (0,6 s), depois `apontar` o botão (1,25 s), com balão curto, e volta ao repouso. Regra: apontar é o gesto que ensina (evidência adaptada: Li, Wang e Mayer).
11. **Tela parada por 3 minutos, ou treino pausado.** Rosto `sono`, `aninhar`, fecha o olho e empalidece (1,7 s). O ponteiro perto ou um clique o acorda: olho em 150 ms, depois `espreguicar`. Regra: dormir pálido é do bicho; nunca é cobrança (convenção).

**Matéria e ícones de tema**
12. **Entrar na matéria.** Cor da matéria a partir do olho (0,9 a 1 s); do clique ao fim, menos de 3 s. Uma vez em cada oito trocas ele tropeça: cor vizinha (300 ms), `conferir`, cor certa (1 s) e a fala 5, com `piscadela`. Regra: quem erra é ele (convenção).
13. **Tema recomendado pelas provas-alvo.** Uma vez ao abrir a matéria, sem sair do lugar: olha o aluno (0,5 s), `mirar` o tema com o rosto `explicando`, um anel surge em volta do ícone, a língua para na borda do anel por 260 ms (ou ele aponta com a mão) e vem um balão curto. Menos de 5 s de movimento. Regra: um cartão por tela (evidência adaptada: Davis); nunca toca o ícone.
14. **Tema em que o aluno parou.** Ele para na capa, com os pés na borda de cima desse cartão, olhando para a frente, no parado vivo. Regra: por cima da borda, nunca dentro do cartão (convenção).
15. **Tela parada.** `espiar` por cima da borda de um cartão, só olho e capacete. 880 ms; some ao rolar. Direção, ainda sem cena no laboratório: na cena 3 ele sobe de trás do cartão sem esse gesto. Regra: brinca com a borda, nunca com o ícone (convenção).
16. **Esconde-esconde.** Pintado com os tons da tela num canto, imóvel, de olho fechado; o olho abre com o ponteiro a 90 px e o segue por 4 s; no clique, a cor volta, com `susto` ou `piscadela` e clarão, e ele vai para outro de três esconderijos. Direção, ainda sem cena no laboratório: a fala 2; mostrar-se devagar, sem aceno, se ninguém achar em 20 s com o aluno parado; uma vez por visita. Regra: nunca bloqueia função nem fica amuado (convenção).
17. **Botão "Treine sua evolução" em foco.** `tremelique` e a mão paira na direção do botão. Depois do clique, `sim` e ele sai. 640 ms e 650 ms. Direção, ainda sem cena no laboratório: lá, antes do treino (cena 13), `apontar` com o rosto `explicando` e balão. Regra: só em botão que abre uma etapa (convenção: Mailchimp).
18. **Nível ou conteúdo fechado.** `anda()` um ciclo e `orgulhoso`. Cerca de 3 s. Regra: só na fronteira (evidência adaptada: Bailey e Konstan).

**Questão**
19. **A questão entra.** Ele some com a troca de tela e fica ausente durante leitura, raciocínio e resposta. Regra: interromper no meio da tarefa dobra os erros (seção 9).

**Correção**
20. **Acerto comum.** Olha o aluno enquanto a cor chega, `acertou` com o olho sorrindo (0,5 s) e fica de olho no bloco "Resposta correta". Menos de 2 s; depois, imagem parada com o rosto `calmo`. Balão só de vez em quando: direção, ainda sem cena no laboratório (na cena 13 ele sempre fala). Regra: reação só depois do resultado (convenção: Duolingo).
21. **Terceiro acerto seguido, acerto difícil, ou do que ele vinha errando.** `eureca` com clarão, ou `entendi`, e balão sobre o que o aluno fez. 1 a 2 s; na sequência, rosto `alegre` até 4 s. Regra: elogia o que foi feito (seção 8).
22. **Erro.** Rosto `acolhendo` (o sorriso baixa primeiro), olha o aluno com o `encorajar` (1,5 s), depois `mirar` o título "Por que eu errei", lê junto a primeira linha da explicação e vira imagem parada. Menos de 5 s. Regra: quem ensina é a explicação (evidência: Hattie e Timperley); sem pulo, riso, clarão nem cor escura; língua, só se o aluno clicar nele.
23. **A resolução animada começa.** Ele some e volta só no fim. Regra: duas animações disputam o olhar (seção 9).

**Revisão**
24. **Abrir a revisão do dia.** `chamar` e balão com quantos itens e quanto tempo. 1 s. Regra: sem culpa (evidência adaptada: Balaskas).
25. **Erro antigo vira acerto.** A alegria maior dele: `entendi`, `orgulhoso` e clarão. 2 a 3 s. Regra: rara por desenho (convenção).
26. **Fim da revisão.** `comemorar` e `dancar`, a festa de 3 s, e balão com o que volta amanhã. Regra: mede esforço, não taxa de acerto (convenção).

**Flashcards**
27. **Frente do cartão.** Ausente, ou camuflado e imóvel. Regra: o aluno está lembrando (seção 9).
28. **Verso revelado.** Parado enquanto o aluno lê; reage depois da correção (acerto, `acertou`; erro, `encorajar`). Regra: nunca olha o "Sim/Não" de "Curtiu este cartão?", que é escolha do aluno (evidência adaptada: Li, Wang e Mayer). Se o aluno marcar "Não", `anotar`, sem cara triste.

**Simulado**
29. **Antes de começar.** `respirar` e balão de despedida. 2,4 s. Durante a prova, ausente e mudo. Regra: prova com relógio não tolera enfeite (seção 9).
30. **Entrega.** Volta por troca de cor, olha o resumo, `orgulhoso` pela prova feita, `apontar` o que revisar. Regra: sem festa pela nota (convenção).

**Entrada**
31. **Campos.** No e-mail, o olho segue o fim do texto. Na senha, rosto `naoOlho`: o olho vira para trás e fecha, e ele se pinta com os tons da página. Em "mostrar senha", abre meio olho. Entrou: a cor clareia e ele faz o `sim`. Não entrou: `duvida` e balão com o que fazer. Regra: o gesto significa privacidade (convenção: Rive).

## 8. Como ele conversa

**O balão.**
- Até 84 caracteres, uma ideia por balão (convenção, a partir da norma de legendas em português da Netflix: duas linhas de 42).
- Tempo na tela: 1 s mais 0,08 s por caractere, no mínimo 3 s; o relógio para com o ponteiro em cima (convenção). Já está no motor.
- Balão que ensina (pista, convite) não some sozinho. A última fala volta com um clique nele (evidência: W3C). No laboratório, por enquanto, todo balão some no tempo acima.
- Entra em 300 ms, sai em 220. Entre uma fala e outra, 1 a 1,5 s (convenção: NN/g).
- Fica perto da cabeça, do lado livre, com a ponta virada para ele. Nunca cobre o rosto dele nem conteúdo. Sem lugar livre, a fala espera o clique (convenção).
- A boca mexe só enquanto o texto entra. O texto entra em blocos de sentido; um clique mostra tudo (convenção, a partir de Fried e Agrawala; hoje entra palavra por palavra).

**O tom.**
- Trata por "você", como conversa (evidência: Ginns).
- Convida em vez de mandar (evidência: Wang 2005).
- Fala da questão, não do aluno (evidência: Hattie e Timperley; Shute).
- Todo balão depois de uma resposta traz informação ou próximo passo. Elogio sozinho não entra (evidência: Hattie e Timperley).
- Elogia o que o aluno fez, nunca o que ele "é" (evidência adaptada: Mueller e Dweck, com crianças).
- Sem culpa, sem contar ausência, sem comparar com outros (evidência adaptada: Balaskas; Shute).
- Humor só sobre ele mesmo.

**A frequência.**
- Ele fala por conta própria só em fronteira: ao abrir uma tela leve, depois da resposta confirmada, no fim de um bloco, na volta ao início (evidência adaptada: Bailey e Konstan).
- Nunca dois balões seguidos sem uma ação do aluno. Balão não lido não volta sozinho (convenção).
- Cada dica de uso aparece uma vez por aluno (evidência adaptada: Xiao).
- A mesma frase não se repete em menos de duas semanas; cada momento tem três variações ou mais (convenção; repetir desgasta: Yancey e Settles).
- Pista em dois degraus: mostrar onde olhar e perguntar. Nunca antes de uma tentativa. Nunca a resposta (evidência adaptada: VanLehn; Razzaq e Heffernan). Durante a questão ele não oferece pista; ali, só botão comum, a pedido do aluno.
- Nenhuma fonte dá o máximo de falas por sessão; sai de teste.

**Exemplos de fala.** Propostas (convenção). Passam pela revisão em lentes antes de ir ao ar. Nomes e números são do aluno.

1. Chegada: "Oi! Eu fico por aqui. Quer uma dica? É só clicar em mim."
2. Achado na camuflagem: "Achou! Eu jurava que estava invisível."
3. Volta ao site: "Bom te ver. Você parou na questão 7 de Genética. Continuamos?"
4. Matéria: "Pelas suas provas-alvo, eu começaria por Genética."
5. Troca de matéria com tropeço: "Opa, cor errada. Agora sim: Química."
6. Acerto: "Isso. Você pegou a armadilha do enunciado."
7. Acerto do que errava: "Essa você tinha errado. Hoje montou a proporção antes da conta."
8. Sequência: "Três seguidas em Funções. Quer tentar o nível intermediário?"
9. Erro: "Você marcou a B. Aqui embaixo está o que faltou nesse raciocínio."
10. Convite de pista, com os botões "Quero" e "Agora não": "Quer uma pista?"
11. Pista, primeiro degrau: "Repare na unidade que o enunciado pede."
12. Pista, segundo degrau: "Em diluição, a quantidade de soluto não muda. Que relação sai daí?"
13. Quando pedem a resposta: "A resolução completa aparece depois que você responder."
14. Revisão: "Hoje tem 6 erros antigos prontos para rever. Leva uns 8 minutos."
15. Fim de bloco: "Bloco fechado. As 3 que você errou voltam na sua revisão."
16. Antes do simulado: "Prova inteira, sem interrupção. Eu volto quando você entregar."
17. Erro do sistema: "Falha nossa, não sua. Minha língua também erra o alvo. Tente de novo."
18. Ao acordar: "Cochilei. Onde a gente estava?"

Nunca: "Você é um gênio!", "Parabéns!" sozinho, "Fácil, né?", "Errou de novo?", "Você sumiu", "Senti sua falta", "Sua sequência acabou".

## 9. O que fica calmo

1. **O aluno lê, pensa ou responde: ausente.** Movimento ao lado de texto deixa a leitura mais lenta, e interromper dobra os erros (evidência adaptada: Lan; Bailey e Konstan).
2. **Simulado: ausente e mudo, do início à entrega.** O relógio corre (evidência adaptada: Bailey e Konstan).
3. **Resolução animada: ausente.** Só uma animação por vez (evidência adaptada: Mayer).
4. **Depois do erro: calmo.** Sorriso baixa primeiro, rampas de 250 a 420 ms, quase nada passa do alvo; só gestos com a marca de calmo. Ficam proibidos pulo, riso, língua por conta própria, clarão, cor escura e trejeito sorteado (convenção).
5. **Vários erros seguidos: mais calmo ainda.** Só `respirar` e a explicação.
6. **Balão na tela:** cauda e braço quietos (seção 3).
7. **Conteúdo de estudo ao lado** (questão, correção, teoria, cartão): reage uma vez, com até 5 s de movimento, e vira imagem parada, sem vídeo, piscada nem trejeito, até o aluno clicar nele ou avançar (convenção). Camuflado, também fica imóvel (seção 3).
8. **Sequência de dias quebrada:** ele não comenta; mostra como retomar (evidência: Silverman e Barasch).
9. **"Reduzir movimento" ligado no aparelho:** ele começa em discreto, imagem parada na pose final, sem língua nem clarão; mudam só a cor, por esmaecimento, e o balão, que entra inteiro (evidência: W3C).
10. **Discreto:** sem vídeo, sem gesto, sem seguir o ponteiro. **Desligado:** não aparece, e só volta se o aluno chamar pelo menu.
11. **Sessão longa e uso de muitas semanas:** ele não aparece em toda questão; menos fala espontânea, repertório em rodízio. A novidade cai por volta da quarta semana (evidência adaptada: Rodrigues, 756 estudantes brasileiros).

## 10. Como será feito e o que pode dar errado

**A técnica, em palavras simples.** O mascote é um vídeo dele parado e outro dele andando. Um programa desenha esse vídeo na página e muda a cor da pele, camufla, gira o olho e solta a língua. Por cima, ele vira um boneco de recorte: cabeça, boca, braço, mão e cauda são peças que giram em torno de pontos fixos, medidos no próprio vídeo por `ferramentas/boneco.py`. Não se gera vídeo. Cada peça anda por mola: se o aluno clica no meio de um gesto, ela muda de rumo sem tranco (convenção: Apple).

**Ordem do trabalho:**
1. Medir o tempo de reação: olho em até 100 ms.
2. Fechar o rosto de todo dia e testá-lo em todos os tamanhos.
3. Afinar as molas e os gestos mais usados: `oi`, `atender`, `acertou`, `sim`, `mirar`, `apontar`, `encorajar`, `eureca`.
4. Completar o vocabulário e os balões.
5. Levar para o site tela por tela, só com a permissão do dono.
6. Um agente que não fez o trabalho confere cada gesto, em 1280 e 1440 px, nos dois temas.

**Limites do boneco de recorte.**
- Girar peça rígida preserva as escamas; esticar deforma. Por isso a cabeça só gira 9 graus para cada lado.
- Os pés só pisam no vídeo de andar; inclinar além de 2 graus os tira do chão.
- O pulo é pequeno: no tamanho do site, cerca de 1,5 px (medido: 1,5 no `pulinho` e 1,6 no `comemorar`). Abaixo de 320 px de largura ele sobe na tela o mesmo que subiria a 320, para não sumir. A língua tem um piso parecido: abaixo de 220 px de largura ela tem a grossura que teria a 220 (cerca de 5 px), para não virar um fio.
- `anda()` só vai para a frente; para voltar, ele some e reaparece.
- A língua só sai com caminho livre e de até uma largura dele; senão, ele aponta com a mão ou só mira.
- De boca aberta o braço sobe até 20 graus (`oi`, `vibrar` e `comemorar` usam 18): acima, a mão vai para trás do queixo. O caracol aperta até uns 30 (`enrolarCauda`, 26; `apertarCaracol` e `aninhar`, 24): acima, a ponta da cauda dobra num bico.
- Um mascote só por tela: dois ao mesmo tempo não foram testados.

**Riscos em aberto.**
1. **Fechar por programa a boca que está aberta no vídeo pode deixar marca.** Nenhuma fonte documenta essa operação. É o primeiro teste. Se marcar, o caminho é pedir um vídeo novo de boca fechada, com custo e aprovação do dono.
2. **Costuras** no pescoço, no ombro e na base da cauda. Nenhuma fonte diz em quantos graus aparecem. Medir e usar até 80% do curso limpo.
3. **A fileira de contas por cima do olho** (`sobrancelha`) pode parecer sobrancelha humana se subir demais. A crista do capacete, na ficha da nova cara, é osso e não se move: movê-la é decisão do dono.
4. **Gestos de braço** (`tocaAqui`, `vibrar`, `chamar`) podem parecer mão de gente. Mão humana quebrou animal realista no cinema (convenção: equipe de O Rei Leão). Testar com o dono; cada um tem troca sem braço.
5. **O pulo** não é do bicho. Fica pequeno e raro; o dono pode tirar.
6. **Nada foi medido com alunos.** Medir no site: quantos mudam para discreto ou desligado, e em que tela; cliques nele; acerto na revisão dias depois, com e sem ele apontando.
7. **Peso e navegador.** Os vídeos pesam de 1,4 a 2,2 MB. Safari e celular ainda não foram vistos.
8. **Parecer com personagem existente.** Camuflado com uma parte à vista lembra um personagem de jogo. Decidir é do dono.
9. **O quanto ele ensina** (apontar e perguntar, sem explicar a matéria) fica com o dono.

## Fontes citadas

Animação e tempo: [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf); [Thomas e Johnston](https://principlesofanimationuwe2010.blogspot.com/2010/11/timing-initial-research.html); [School of Motion](https://www.schoolofmotion.com/blog/how-to-animate-character-takes); [AnimSchool](https://blog.animschool.edu/tag/idle-loop); [Framestore](https://beforesandafters.com/2020/06/23/we-used-the-ears-like-shoulders-framestores-tips-for-animating-character-tics); [Apple](https://developer.apple.com/videos/play/wwdc2023/10158/); [Material](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md); [NN/g, tempos de resposta](https://www.nngroup.com/articles/response-times-3-important-limits/); [NN/g, duração](https://www.nngroup.com/articles/animation-duration/); [Saerbeck e Bartneck](https://www.bartneck.de/publications/2010/perceptionAffectElicitedRobotMotion/); [Levinson e Torreira](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2015.00731/full); [Shiwa](https://www.jstage.jst.go.jp/article/jrsj/27/1/27_1_87/_article/-char/en); [Gratch](https://people.ict.usc.edu/gratch/public_html/GratchIVA07-rapport.pdf); [Kato](https://arxiv.org/pdf/2507.23298); [Oertel](https://www.speech.kth.se/~jocke/publications/2016/OertelLopesYuFunesGustafsonBlackOdobez-ICMI-2016.pdf); [Trutoiu](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf); [Takashima](https://graphicsinterface.org/?p=4916); [Fried e Agrawala](https://arxiv.org/abs/1902.04285); [Khokhar](https://par.nsf.gov/servlets/purl/10465171).

O animal: [Ketter-Katz](https://journals.biologists.com/jeb/article/218/13/2097/13789/Eye-movements-in-chameleons-are-not-truly); [Anderson](https://pmc.ncbi.nlm.nih.gov/articles/PMC4698635); [Wainwright](https://doi.org/10.1242/jeb.159.1.109); [Ligon e McGraw](https://pmc.ncbi.nlm.nih.gov/articles/PMC3871380); [Higham e Jayne](https://biomechanics.ucr.edu/Higham_Jayne_2004a.pdf); [Denny](https://academic.oup.com/icb/article/63/2/498/7208015); [Chameleon Academy](https://chameleonacademy.com/chameleon-behavior-); [Bekoff, na Scientific American](https://www.scientificamerican.com/blog/thoughtful-animal/monday-pets-are-those-dogs-playing-or-fighting/); [equipe de O Rei Leão](https://www.yahoo.com/entertainment/photo-realism-redefined-idea-character-210048300.html).

Rosto e olhar: [Wang 2017](https://business.ucf.edu/wp-content/uploads/2017/09/Wang-et-al.-2017-Smile-Big-or-Not-Effects-of-Smile-Intensity-on-Perceptions-of-Warmth-and-Competence.pdf); [Krumhuber e Kappas](https://www.ffri.hr/~ibrdar/komunikacija/seminari/Krumhuber,%202005%20-%20Genuineness%20of%20smiles.pdf); [Gunnery e Ruben](https://doi.org/10.1080/02699931.2015.1018817); [Kret e De Dreu](https://doi.org/10.1037/xge0000508); [Witkower](https://www.nature.com/articles/s41598-021-04370-w); [Binetti](https://pmc.ncbi.nlm.nih.gov/articles/PMC4968459); [Andrist](https://pages.cs.wisc.edu/~bilge/pubs/2012/CHI12-Andrist.pdf); [de Melo](https://doi.org/10.1037/a0034251); [Lawson](https://www.cs.purdue.edu/cgvlab/www/resources/papers/Alyssa-International_Journal_of_Artificial_Intelligence_in_Education-2021-Do_Learners_Recognize_and_Relate_to_the_Emotions_Displayed_By_Vi.pdf); [Du e Martinez](https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732); [leitura, Pittsburgh](https://sites.pitt.edu/~perfetti/Eye%20Movements%20During%20Reading.htm).

Aprendizado e conversa: [Li, Wang e Mayer](https://doi.org/10.1016/j.learninstruc.2022.101729); [Davis](https://doi.org/10.1016/j.edurev.2018.05.002); [Mayer](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf); [Bailey e Konstan](https://interruptions.net/literature/Bailey-CHB06_1.pdf); [Lan](https://doi.org/10.1002/acp.70016); [Hattie e Timperley](https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf); [Mueller e Dweck](https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf); [Shute](https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf); [Ginns](https://doi.org/10.1007/s10648-013-9228-0); [Wang 2005](https://people.ict.usc.edu/~nwang/PDF/AIED-2005.pdf); [Balaskas](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474730); [Silverman e Barasch](https://doi.org/10.1093/jcr/ucac029); [Rodrigues](https://doi.org/10.1186/s41239-021-00314-6); [Yancey e Settles](https://research.duolingo.com/papers/yancey.kdd20.pdf); [Xiao](https://faculty.cc.gatech.edu/~stasko/papers/interact03.pdf); [VanLehn](https://www.cs.uky.edu/~sgware/reading/papers/vanlehn2006behavior.pdf); [Razzaq e Heffernan](https://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2010/ITS/Razzaq%20Hints%20Is%20It%20Better%20to%20Give%20or%20Wait.pdf).

Produtos e normas: [Duolingo](https://blog.duolingo.com/streak-milestone-design-animation); [Rive](https://rive.app/blog/animated-login-screen-design); [Mailchimp](https://mailchimp.com/resources/designing-the-freddie-high-five-animation-for-facebook-ads/); [Microsoft Agent](https://learn.microsoft.com/en-us/windows/win32/lwef/provide-appropriate-feedback); [Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215600497-Brazilian-Portuguese-Timed-Text-Style-Guide); [W3C, pausar, parar, esconder](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html); [W3C, tempo ajustável](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html); [W3C, tamanho do alvo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); [W3C, movimento](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); [W3C, três lampejos](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html).
