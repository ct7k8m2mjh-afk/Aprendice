# Fichário ajustado (21/12/2026): sem o que não ensina e sem perguntar se o aluno entendeu

Ponto de partida: o Fichário aprovado pelo dono (fotos em `../antes-m2/`). O que ele pediu: "informacao desnecessaria. voce precisa ter certeza que a revisao sera entendida pelo usuario. voce nao deve pergunta se ele entendeu, tem que ter certeza." Regras R8 e R9 em `docs/revisao-site/atelie/revisao-livro/fichario/PLANO.md`.

O desenho continua o mesmo: papel, pauta, argolas, fichas, clipe, cores, fontes e abas. Também continuam funcionando: "Levar para a véspera", o palpite, o exemplo em passos, "Errei uma questão", "Tocar de novo", arrastar o ponto P e "ver a seção inteira". A base comum (`../comum/`) não foi alterada.

## 1. O que saiu, tela por tela

**Em todas as telas**
- **O cabeçalho perdeu "Revisado em".** Agora ele mostra só Matemática, Capítulo e Tópico.
  - Nas telas de computador comuns, o cabeçalho continua com duas linhas da pauta. Na primeira ficam Matemática e Capítulo; na segunda, o Tópico ocupa a largura toda.
  - Na tela baixa (1366×657), o cabeçalho tem uma linha só e mostra os três lado a lado. Os nomes "Capítulo" e "Tópico" saíram daí porque não cabiam inteiros: o capítulo aparece em cinza e o tópico em preto.
- **Saiu o rodapé da página esquerda.** Isso inclui o número da página, o título que se repetia no pé, "‹ Mapa" e os pontinhos de progresso. As abas da direita já mostram onde o aluno está e levam ao mapa.
- **Na página direita, saíram o número da página e o título corrido.**
- **Saíram os avisos com data:** "Revisado em …", "Parada N entendida", "Marcada para voltar depois" e "Marcado como lido. Revisado em …".

**Tópico sem lição (Frações e decimais)**
- Saiu a caixa "Cai na prova", que mostrava 20 questões, os níveis e as provas.
- Saiu a frase "O resumo deste tópico. A lição em passos ainda está sendo escrita.". Ela falava do andamento do site, não do conteúdo.
- O link "Potências e radicais ›" continua no pé, porque leva ao próximo tópico, mas sem o número da página.

**Mapa do capítulo**
- Saíram "entendi em 19/12" e "voltar depois". A parada lida fica só com a bola cheia, e "você parou aqui" continua.
- Saiu "4 perguntas" ao lado do Confira. O nome passou de "Confira se entendeu" para "Confira", o mesmo da aba e do botão.
- Saiu a caixa "Cai na prova", que mostrava 68 questões, os níveis e as provas.

**Paradas (pergunta, passo a passo, seção inteira e folha do exemplo)**
- Saiu o roteiro "Nesta parada", com "a pergunta / 3 ideias / a frase para guardar".
- Saiu a caixa "Cai na prova", que ficava na esquerda ou na direita.
- Saíram as linhas "Parada N de 10 · passo K de 5 · Enter ou →" e "Parada N de 10 · folha 2 de 2". O teclado continua funcionando: Enter e → avançam, ← volta.
- **Saíram "Entendi" e "Ainda não" (R9).** Agora há um botão só para andar:
  - no passo a passo: "Continuar";
  - no fim da parada: a próxima pelo nome, por exemplo "Próxima: 6. O sinal em cada quadrante";
  - na parada 10: "Confira";
  - na seção inteira, na folha do texto de uma parada com exemplo: continua "Ver o exemplo".

**Progresso (R9)**
- **A parada fica "lida" quando o aluno chega ao fim dela.** Isso vale no fim do passo a passo ou na última folha da seção inteira.
- **Nada salvo foi apagado.** O que estava marcado como "Entendi" passa a contar como lido, e o registro antigo continua guardado.
- **A data da leitura continua guardada, mas não aparece na folha.**
- **Mantido sem mudança: "Marcar como lido" e "Marcar para rever" no tópico.** Esses dois botões não estavam na lista de R9. Se o dono quiser tirá-los também, a mudança é pequena.

## 2. O que entrou no lugar e de onde veio o texto

Nenhum texto foi inventado. Cada bloco entra só se couber, por ordem de prioridade, e nunca corta o que já estava na folha.

| O que entrou | Onde | De onde veio o texto |
|---|---|---|
| **Antes você precisa saber** (título do tópico e as fórmulas à mão, com a fração em pé) | Mapa, dentro da Ficha do capítulo: sen, cos e tg do triângulo, e Pitágoras. Paradas 1, 5 e 7: sen, cos e, se couber, tg. Parada 10: Pitágoras. | `docs/revisao/mat/geral.json`, campo `pontos` dos tópicos M10.1 (Razões trigonométricas no triângulo retângulo, pontos 1, 2 e 3) e M09.1 (Teorema de Pitágoras, ponto 1), palavra por palavra |
| **Da parada anterior**: o "Guarde" da parada de antes | Página esquerda das paradas 2 a 10 | O campo `guarde` da parada anterior em `../comum/conteudo.js` |
| **A ficha da parada anterior** (fórmula ou tabela), logo abaixo do "Guarde" dela, com "Levar para a véspera" | Paradas 3, 4, 6, 7, 8 e 10, quando a parada de antes tem ficha | Os campos `formula` e `tabela` da parada anterior em `../comum/conteudo.js` |
| **A ficha de fórmulas da própria parada** | Página esquerda da folha do exemplo (paradas 2, 3, 9 e 10). A direita está ocupada pelo exemplo à mão. | Os campos `formula` e `tabela` da parada em `../comum/conteudo.js` |
| **Mais vizinhos em "A seguir neste capítulo"** | Tópico, no lugar de "Cai na prova" | `../comum/dados-reais.js` (`vizinhos`) |
| **Figura maior** | Página direita | Mesma figura de antes. Ela ocupa as linhas liberadas, até o tamanho máximo. |
| **Palpite com mais linhas para escrever** (até 4 na pergunta) | Página esquerda da pergunta | — |

**Para não mostrar a resposta antes da explicação**
- A ficha de fórmulas da parada só aparece depois da explicação inteira, como antes.
- Na parada 7, que pergunta quais valores saber de cor, o pré-requisito mostra só as razões sen e cos. O ponto "Notáveis" de M10.1 não aparece, porque seria a resposta.
- Os blocos "Da parada anterior" e "Antes você precisa saber" não contêm a resposta da pergunta da parada.

**Linhas em branco que ainda sobram.** Quando não há mais conteúdo que caiba, as linhas em branco são divididas entre os grupos: antes do palpite, antes do Guarde e antes de cada bloco novo. Assim, nenhuma faixa vazia passa de 5 linhas. O título e a pergunta nunca ficam separados.

## 3. Conferência

- **`node ../comum/confere-pauta.cjs .`**: "Tudo na pauta.", nas 5 telas e nos 3 tamanhos.
- **`node confere-meu.cjs`**: "Tudo na pauta." em 150 telas: todas as paradas, passos e a folha do exemplo, claro e escuro, 3 tamanhos.
- **`node vazio.cjs 1440x900,1280x800,1366x657`** mediu 252 telas. Cobre as 10 paradas em cada passo, a seção inteira, a folha do exemplo, o tópico e o mapa.
  - O maior vazio seguido é de 5 linhas.
  - Nenhuma folha rola.
  - Não há rolagem para o lado.
  - Nenhum texto ou botão aparece cortado.
  - No escuro, em 1440×900 e 1280×800, o resultado é o mesmo.
- **`node contraste.cjs`**: todo texto tem contraste de 4,5:1 ou mais, no claro e no escuro.
- **`node testa2.cjs`** (teste novo, com movimento ligado; o `testa.cjs` antigo testa a versão aprovada): passou em três rodadas seguidas. Ele confere:
  - em 81 telas, nenhum texto que saiu aparece: Cai na prova, Revisado em, Entendi, Ainda não, contadores, "Enter ou →" e "‹ Mapa";
  - "Entendi" vira lido;
  - "Continuar" avança;
  - os botões "Próxima" e "Confira" aparecem e funcionam;
  - Enter no fim de uma parada leva à próxima;
  - "você parou aqui" anda no mapa;
  - "Levar para a véspera", o exemplo em passos, "Escrever de novo", "Tocar de novo", arrastar o P, "ver a seção inteira", "Voltar ao passo a passo" e "Errei uma questão" funcionam;
  - não há erro no console.
- **Capturas novas** em `capturas/`: 1440×900, escala 2, claro e escuro, de topico, mapa, abre, licao e exemplo, além de topico-1280 e licao-1366. Em `capturas/extras/`: a véspera, o passo a passo, o fim da parada, o exemplo em passos e a ficha de valores. As capturas do aprovado foram guardadas em `tmp/capturas-aprovado/`.

## 4. Arquivos

- **Alterados:** `app.js` e `estilo.css`.
- **Novos:** `vazio.cjs` (mede o vazio e o que fica cortado) e `testa2.cjs`.
- **Cópia do aprovado:** `tmp/orig/`.

# Rodada 2 (21/12/2026): revisão independente, teste de entendimento e tons da cor

O que esta rodada corrigiu:
- os itens M1, M2, B1, B2, B3 e B4 da revisão independente (`revisor/AJUSTE-RELATORIO-1.md`). A B5 ficou como estava, porque quem decide é o dono;
- os problemas da figura do ciclo que o teste de entendimento achou (`../entendimento/problemas-1.json`): L3, L4, L13, L14, L19, L21, L24, L28, L41, L42 e L52;
- a regra nova do dono sobre os tons da cor da matéria (`DESIGN.md`, "Tons da cor da matéria").

O texto da lição não mudou: ele está sendo reescrito em paralelo. A base comum (`../comum/`) não foi alterada.

## 1. A ordem da folha (M1)

**"Da parada anterior" e "Antes você precisa saber" vêm antes da explicação.**
- Na pergunta: a pergunta, depois os dois blocos e, por último, o palpite.
- Nos passos do texto, no fim da parada e na seção inteira: a pergunta, os dois blocos, uma pauta em branco e o texto.
- Na folha do exemplo: o título, os blocos e o exemplo.

**O "Guarde" fecha a parada.**
- Depois dele só vem o que é da própria parada: o "Cuidado" e o "Você tinha escrito".
- Na folha do exemplo, a ficha de fórmulas da parada passou para antes do "Cuidado" e do "Guarde".

**O texto não pula de um passo para o outro.** Com os blocos em cima, o texto subiria cada vez que um bloco saísse. Por isso:
- os blocos de antes são os mesmos em todos os passos de uma folha. São os que cabem no último passo da explicação;
- nos passos do exemplo, os passos que ainda vão ser explicados já guardam o lugar deles, só com o número tracejado. É o mesmo jeito do exemplo à mão, na página da direita;
- nos primeiros passos sobra folha. Essa sobra vai para o palpite, que ganha até 6 linhas para escrever, e para as pautas em branco abaixo do texto;
- no fim da parada, quando o "Guarde" entra, um bloco de antes pode sair para dar lugar a ele. Aí o texto desliza para cima em 0,4 s, em vez de saltar. Com "reduzir movimento", ele vai direto.

**Detalhe corrigido:** no fim da parada, o último parágrafo não "entra" de novo com animação. Só o parágrafo novo anima.

## 2. O leitor de tela (M2 e B1)

- **M2:** a parada lida é anunciada ao leitor de tela, sem data.
  - No mapa, a parada tem um texto escondido, ", lida".
  - Nas abas, o nome fica "1. Por que existe o ciclo, lida".
- **B1:** no cabeçalho de uma pauta (1366×657), o leitor de tela ouve "Capítulo:" e "Tópico:".
  - Antes isso estava num `aria-label` que o navegador ignorava.
  - Agora é texto escondido.
- O texto escondido fica na linha da própria pauta, então o conferidor da pauta continua passando.

## 3. Os itens baixos (B2, B3 e B4)

- **B2:** saiu o link "Potências e radicais ›" do pé do tópico. A lista "A seguir neste capítulo", logo acima, continua levando ao próximo tópico.
- **B3:** no mapa, sempre fica uma pauta inteira em branco entre a ficha do capítulo e o pé.
  - Na janela baixa, a tangente só entra se ainda sobrar essa pauta.
  - Em 1366×657, o vão entre a ficha e "Errei uma questão" passou de 20 px para 52 px.
- **B4:** quando a fórmula da ficha chega perto de "Levar para a véspera", ela se centra no espaço à esquerda do botão. Se nem assim couber, ela encosta à esquerda.
  - Nenhuma fórmula encosta no botão, em nenhuma tela das três larguras (conferido com `tmp/b4.cjs`).
  - A fórmula continua na mesma pauta.

## 4. A figura do ciclo (teste de entendimento)

| Item | Cena | O que mudou |
|---|---|---|
| L3 | giro, radiano, arco | Sem "sen", "cos" e "A". Nos quadrantes, o ponto aparece como "A(1, 0)". "sen", "cos" e "A" voltam a partir das coordenadas (parada 5). |
| L4 | as que têm o arquinho do giro | Ponta de seta no fim do arquinho. O sentido anti-horário fica à vista com a figura parada. |
| L13 | radiano, folha do exemplo | Sem o arco verde de 1 rad e sem a legenda dele. Fica só "210° = 7π/6 rad". |
| L14 | todas | O ângulo da lição que não é inteiro sai com uma casa decimal: "57,3°". No meio do movimento e ao arrastar, a leitura continua inteira. |
| L19 | arco | "arco = 2π/3 ≈ 2,09 raios", com a fração de π em pé, junto do decimal. Na folha do exemplo, também "com raio 6 cm: 4π cm". |
| L21 | quadrantes | 0°, 90°, 180° e 270° nas pontas dos eixos, nos mesmos lugares da cena dos notáveis. |
| L24 | coordenadas | "x" no cateto deitado, "y" no cateto em pé e "θ" junto do arquinho do ângulo. |
| L24 | pitagoras | "cos" e "sen" nos catetos. |
| L28 | coordenadas | O seno também no eixo vertical, de 0 até y, com o tracejado de P até o eixo, como na cena dos sinais. |
| L41 | reducao | O arco de α, entre o raio de P e o eixo horizontal, em tinta (o giro é azul), com a letra α. O ponto espelho ganhou o nome "espelho". |
| L42 | voltas, folha do exemplo | A figura fica em 1 110° até o fim, com "3 voltas inteiras + 30°". |
| L52 | pitagoras | "cos = −0,80 = −4/5" e "sen = 0,60 = 3/5", com a fração em pé. A figura para em 143,13°, o ângulo do 2.º quadrante em que o seno é exatamente 3/5. Por isso a leitura grande mostra "143,1°". |

**Como os rótulos novos ficam no lugar**
- Todos sentam numa linha da pauta, como os que já existiam.
- Cada um só aparece onde não encosta em traço, ponto, arco ou outro rótulo. Se não houver lugar, ele não aparece.
  - Isso acontece só nas figuras pequenas: na parada 10 com a figura pequena, o "sen" do cateto fica de fora e o "cos" fica.
  - O "1" do raio já era assim.
- Quando o "P" cobre o nome de uma ponta de eixo, esse nome esmaece, como já acontecia com os quadrantes (B15).
- A leitura embaixo da figura reserva as linhas da leitura mais comprida da cena. Entram os ângulos da cena, os do exemplo e os notáveis. Assim, a folha não muda de altura quando o ponto anda.

**Fica para o dono:** a figura mudou, então ela precisa do Aprovo do dono antes de ir ao site, como diz `../entendimento/correcao-1.md`.

## 5. Tons da cor da matéria (regra do dono de 21/12/2026)

- Conferi todas as telas, no claro e no escuro, procurando áreas grandes na cor principal forte. O script está em `tmp/tons.cjs`.
- **Só a capa do fichário estava fora da regra, no tema claro.**
  - Antes: 84% da cor principal com preto, uma faixa azul-marinho forte em volta das folhas.
  - Agora: um tom suave da matéria (22% da principal sobre a folha), com a borda num tom médio (44%).
  - No escuro, a capa já era um tom apagado e ficou como estava.
- Continuam na cor principal só os detalhes, como a regra manda:
  - os botões ("Continuar", "Próxima", "Marcar como lido", "Na véspera" e a aba da vez);
  - as bolas do mapa e o ponto P;
  - as barras (da pergunta e da figura do tópico);
  - o contador da véspera.

## 6. Conferência

- **Pauta**
  - `node ../comum/confere-pauta.cjs .` deu "Tudo na pauta.".
  - A mesma regra, aplicada às 486 telas da revisão (`revisor/a1/pauta-todas.cjs`), deu 0 textos fora da pauta e desvio máximo de 0,00 px.
- **Vazio** (`node vazio.cjs`, nas 10 paradas, em cada passo, na seção inteira, na folha do exemplo, no tópico e no mapa):
  - no máximo 5 pautas vazias seguidas, nas três larguras, no claro e no escuro;
  - nenhuma folha rola, nada fica cortado e não há rolagem para o lado.
  - Mudança no `vazio.cjs`: o círculo com o número de cada passo do exemplo (`.exn`) passou a contar como conteúdo da linha, como já contavam as bolas do mapa. Antes, o script só via o número quando havia texto na mesma linha, e o passo que ainda vai ser explicado mostra só o número.
- **`node testa2.cjs`** (o teste da rodada anterior e 22 testes novos) deu "Tudo certo.". Os testes novos cobrem:
  - M1: a ordem da folha nas três larguras, e o começo da explicação na mesma linha de um passo para o outro;
  - M2, B1, B2, B3 e B4;
  - cada item da figura, de L3 a L52;
  - a capa num tom suave;
  - nenhum erro no console.
- **Figura arrastada** (`tmp/estresse.cjs`): 11.160 posições, que somam todas as cenas, os tamanhos de 2 a 6, figura grande e pequena, e ângulos de 3 em 3 graus. Nenhum rótulo novo ficou fora da pauta, em cima de outro rótulo ou debaixo do ponto P.
- **Contraste** (`node contraste.cjs`): todo texto com 4,5:1 ou mais, no claro e no escuro.
- **Capturas**
  - Refeitas em `capturas/`: 1440×900, escala 2, claro e escuro, de topico, mapa, abre, licao e exemplo.
  - Também topico-1280, licao-1366 e os extras em `capturas/extras/`.
  - As capturas da rodada anterior estão em `tmp/capturas-r1/`.

## 7. Arquivos

- **Alterados:** `app.js`, `ciclo.js`, `estilo.css`, `testa2.cjs` (testes novos no fim) e `vazio.cjs` (o `.exn`).
- **Cópia de antes desta rodada:** `tmp/antes-r2/`.
- **Scripts de apoio novos em `tmp/`:**
  - `estresse.cjs`: a figura em todos os ângulos;
  - `b4.cjs`: a fórmula e o botão;
  - `b3.cjs`: o vão do mapa;
  - `pre.cjs`: os blocos de antes em cada passo;
  - `tons.cjs`: as áreas na cor forte;
  - `zfig.cjs`: o recorte da figura;
  - `desliza.cjs`: o texto deslizando no fim da parada.

# Rodada 3 (21/12/2026): o texto novo da lição

O que esta rodada fez:
- pôs no Fichário o texto novo da lição, reescrito para o aluno entender sem ajuda. Ele ficou cerca de 37% maior;
- encaixou esse texto nas folhas sem tirar nenhuma palavra;
- acompanhou o que a lição nova trouxe: Frações e decimais em "Antes você precisa saber" e os movimentos novos da figura;
- escreveu "1 110°" com o espaço estreito, na leitura da figura e no texto;
- gravou as fotos do que o aluno vê, para o novo teste de entendimento.

**O texto não mudou em nada.** `../comum/conteudo.js` é uma cópia exata de `../entendimento/conteudo-novo.js` (conferido byte a byte). A versão de antes está em `tmp/antes-r3/conteudo-antigo.js`. Esse é o único arquivo de `../comum/` que mudou.

## 1. Como o texto maior cabe

**O texto da lição vem primeiro.**
- Os blocos de apoio ("Da parada anterior" e "Antes você precisa saber") só entram na folha A se sobrar lugar depois do texto inteiro.
- Por isso, na seção inteira, vários blocos saíram. Eles continuam no passo a passo e na pergunta quando cabem.
- Na folha do exemplo (B), um bloco que não coube na folha A entra se couber lá.

| Parada | 1440×900, folha A | 1280×800, folha A |
|---|---|---|
| 1, 4 e 5 | só o texto | só o texto (na 5, "Antes" volta, porque o texto continua na folha C) |
| 2 e 3 | "Da parada anterior" e "Antes" | na 2, só o texto; na 3, os dois blocos |
| 6 | "Da parada anterior" | só o texto |
| 7 | "Antes" | só o texto |
| 8 | só o texto ("Da parada anterior" foi para a folha B) | "Da parada anterior" (o texto continua na folha C) |
| 9 | "Da parada anterior" | só o texto ("Da parada anterior" na folha B) |
| 10 | "Antes" | "Da parada anterior" |

**Folha C, a continuação do texto.** Quando nem sem os blocos o texto inteiro cabe na folha A, ele continua numa segunda folha de texto, a C, antes do exemplo.
- A seção inteira vai de A para C e depois para B (o exemplo). O botão da folha A diz "Continuar"; o da C, "Ver o exemplo". As setas do teclado seguem a mesma ordem, para a frente e para trás.
- No passo a passo, os parágrafos que não cabem na folha A aparecem na folha C, um por vez, como antes.
- A divisão é medida na hora, para cada parada e cada tamanho de janela, numa folha escondida. Entre as divisões em que as duas folhas cabem inteiras, fica a que:
  - não aperta o texto;
  - não deixa mais de 4 pautas vazias no fim;
  - não deixa uma faixa em branco no alto da folha C;
  - e põe mais texto na folha A.
- Onde a folha C aparece:
  - 1440×900: em nenhuma parada;
  - 1280×800: paradas 5 e 8 (2 dos 4 parágrafos na folha A);
  - 1366×657: parada 5 (3 dos 4 parágrafos na A) e parada 8 (2 dos 4).
- O "Guarde" fecha a última folha de texto quando a parada não tem exemplo. Com exemplo, ele fecha a folha B, como antes.
- O endereço da página guarda a folha (`f=C` ou `f=B`). Se a folha pedida não existe naquele tamanho, a página abre a folha A e corrige o endereço.

**Letra menor:** em nenhuma folha de 1440×900 e 1280×800. Só na folha do exemplo da parada 10, em 1366×657, como já acontecia.

## 2. Frações e decimais em "Antes você precisa saber"

- A lição nova pede o tópico M01.1, Frações e decimais. Os 5 pontos dele vêm palavra por palavra de `docs/revisao/mat/geral.json`.
- Cada parada mostra só o ponto que ela usa, para não lotar a folha:
  - parada 2 (grau e radiano) e parada 3 (comprimento do arco): "Multiplicar: numerador com numerador, denominador com denominador". É o que se faz em 210° vezes π sobre 180° e em 2π sobre 3 vezes 6.
  - parada 10 (relação fundamental): "Dividir: repita a primeira e multiplique pelo inverso da segunda", porque a tangente é seno dividido por cosseno. Se sobrar lugar, entra também a soma com denominador comum, porque o exemplo faz 1 menos 9 sobre 25.
- Ficha do capítulo, no mapa: Frações e decimais entra com os pontos de multiplicar e de dividir quando sobram 2 pautas; se não sobram, entra só o título.
  - Em 1440×900, os pontos entram.
  - Em 1280×800, entra só o título.
  - A tangente das razões continua entrando só se ainda sobrar uma pauta inteira antes do pé (B3).

## 3. A figura acompanha os movimentos novos

- Cada parágrafo tem agora o seu movimento. Os movimentos vêm de `docs/revisao/mat/licoes/M10.4.json`.
  - Quando o parágrafo entra, a figura faz o movimento dele.
  - "Tocar de novo" repete o movimento do parágrafo da vez.
- Os três que mudaram:
  - parada 1, 3.º parágrafo: de 0° até 150°;
  - parada 6: o ponto do 4.º quadrante fica em 300° (era 315°);
  - parada 9, 2.º parágrafo: de 300° até 765°, com a leitura "2 voltas inteiras + 45°".
- A figura da seção inteira acompanha:
  - na parada 1, ela termina em 150°, como o texto;
  - na parada 6, ela passa por 300°.
- A leitura reserva lugar para o ângulo mais comprido de todos os movimentos da parada. Assim a folha não muda de altura no meio do movimento.

## 4. "1 110°" com o espaço estreito

- As fontes do site não têm o espaço fino sem quebra (U+202F). Conferi nos arquivos das fontes: Inter Tight, Familjen Grotesk e Caveat.
- Elas têm o espaço fino comum (U+2009), menos a Caveat.
- **Na leitura da figura:** "1 110°" sai com o espaço fino, dentro de uma caixa que não quebra a linha.
  - No número grande e grosso, esse espaço quase sumia. Por isso ele ganhou um pouco de folga (0,09 da letra).
  - O leitor de tela ouve "1 110 graus".
- **No texto da lição:** o texto novo já traz "1 110°" e "1 080°" com o U+202F. Como as fontes não têm esse caractere, o navegador pegava um espaço quase invisível de outra fonte, e a tela mostrava "1110°".
  - Agora, na tela, ele vira o mesmo espaço fino, com o número numa caixa que não quebra.
  - Nos títulos em Inter Tight (a pergunta grande e o enunciado do exemplo), o espaço ganha a mesma folga pequena.
  - As palavras não mudam; muda só o desenho do espaço.

## 5. Conferência

- **`node testa2.cjs`**: "Tudo certo." Os testes novos desta rodada:
  - o texto inteiro de cada parada aparece na tela, palavra por palavra. Vale para a pergunta, cada parágrafo, o "Guarde", o "Cuidado", a fórmula, o enunciado, os passos, as contas e a resposta do exemplo. Foi conferido na seção inteira, folha por folha, nas três larguras. A conferência só conta o que está visível dentro da folha;
  - no passo a passo, cada parágrafo aparece inteiro no passo dele, e nenhuma folha rola (1440 e 1280);
  - os três movimentos novos (150°, 300° e 765°);
  - "1 110°" com o espaço estreito visível e sem quebra, na figura e no texto;
  - Frações e decimais nas paradas 2 e 10 e na ficha do mapa;
  - a parada 8 em 1280×800 vai de A para C e para B, e volta.
- **Arrastar o P:** o teste de arrastar continua passando. A figura arrastada (`tmp/estresse.cjs`, agora também com 765°, 390°, −60° e 36,87°) somou 11.520 posições. Nenhum rótulo ficou fora da pauta, em cima de outro ou debaixo do P.
- **Pauta:**
  - `node ../comum/confere-pauta.cjs .` deu "Tudo na pauta.";
  - a mesma regra nas 546 telas da revisão, agora com a folha C (`tmp/pauta-todas-r3.cjs`), deu 0 textos fora da pauta.
- **Vazio** (`node vazio.cjs`, que agora também abre a folha C): em 282 telas por tema, no claro e no escuro, nas três larguras, o maior vazio é de 5 pautas. Nenhuma folha rola e nada fica cortado.
- **Contraste:** todo texto com 4,5:1 ou mais. **B4:** nenhuma fórmula encosta no botão.
- **Capturas**
  - Refeitas em `capturas/`: 1440×900, escala 2, claro e escuro, de topico, mapa, abre, licao e exemplo, mais topico-1280 e licao-1366. Olhei cada uma.
  - `capturas/extras/` refeitos, com um novo, `continuacao-1280.png`: a folha C da parada 8 em 1280×800.
  - As da rodada 2 estão em `tmp/capturas-r2/`.
- **Fotos para o teste de entendimento**, em `../entendimento/telas2/`.
  - Tiradas por `tira-telas2.cjs`, o `tira-telas.cjs` adaptado: 1440×900, tema claro, escala 1, seção inteira.
  - `mapa.png`, depois `p1.png` a `p10.png` (folha A) e `p2b`, `p3b`, `p8b`, `p9b`, `p10b.png` (folha do exemplo).
  - Em 1440×900 nenhuma parada tem folha C. Se tivesse, a foto sairia como `pNc.png`.

## 6. Fica para o dono

- Tudo desta rodada muda o que o aluno vê: a folha C, os blocos que saem, os movimentos e o espaço do milhar. Por isso precisa do Aprovo do dono antes de ir ao site.
- Algumas linhas quebram logo depois de um "=" (por exemplo, "quando cos θ =" e, na linha de baixo, "0"). É a quebra normal do navegador. O texto não foi mexido para evitar isso.

## 7. Arquivos

- **Alterados:**
  - `app.js`;
  - `ciclo.js`;
  - `estilo.css`;
  - `testa2.cjs`: os testes novos;
  - `vazio.cjs`: a folha C;
  - `extras.cjs`: `continuacao-1280`.
- **Novo:** `tira-telas2.cjs`.
- **Fora de `m2b/`:**
  - `../comum/conteudo.js`: a cópia do texto novo;
  - `../entendimento/telas2/`: as fotos.
- **Cópias de antes:**
  - `tmp/antes-r3/`: antes desta rodada, com o `conteudo-antigo.js`;
  - `tmp/antes-r3b/`: antes do ajuste do espaço do milhar.
- **Scripts de apoio em `tmp/`:**
  - `corte.cjs`: as divisões A/C;
  - `folhas.cjs`;
  - `linhas.cjs`;
  - `blocos.cjs`: os blocos em cada folha;
  - `aperta.cjs`: a letra menor;
  - `espaco*.cjs`: o espaço do milhar;
  - `pauta-todas-r3.cjs`.

# Rodada 4 (21/12/2026): revisão 3, texto novo e teste de entendimento 2

O que esta rodada fez, nesta ordem:
1. corrigiu o que a revisão independente da rodada 3 achou (`revisor/AJUSTE-RELATORIO-3.md`): A1, M1 a M5 e os baixos B1 a B4;
2. pôs o texto novo da lição, que já passou pela lente de fatos;
3. corrigiu o que o teste de entendimento achou na tela e na figura (`../entendimento/problemas-2.json`): R2, R4, R10, R12, R20, R21, R29, R30, R31, R32, R33, R38, R44, R49 e R55. Também acertou as caixas "Antes você precisa saber" (R35 e R53).

**O texto não mudou em nada.** `../comum/conteudo.js` é uma cópia exata de `../entendimento/conteudo-novo.js`. A versão da rodada 3 está em `tmp/antes-r4/conteudo-r3.js`.

## 1. O que a lição nova trouxe

- **Parada 8 com 5 parágrafos.** O caminho inverso virou uma regra e um exemplo. O 5.º parágrafo tem o movimento dele: de 135° a 225°.
- **6 tópicos em "antes":** M10.1, M09.1, M01.1, M08.3, M01.2 e M04.1. Os pontos vêm palavra por palavra de `docs/revisao/mat/geral.json`. Conferi um por um, com um programa.
- **As contas do exemplo por extenso.** A conta à mão é escrita em pedaços, um por igualdade, como no site.
- **O risco das contas.** Vem de `docs/revisao/mat/licoes/M10.4.json`, campo `risca` de cada passo (o kit do protótipo não tem esse campo). Ver o item R32, na seção 3.

## 2. A revisão independente da rodada 3

| Item | O que mudou |
|---|---|
| A1 | Na folha do exemplo, a ficha de fórmulas traz junto uma pauta em branco antes do "Cuidado" (ou do "Guarde"). Ela nunca termina colada no que vem depois. |
| M1 | Os blocos de apoio são escolhidos pela parada, não pela folha. "Da parada anterior" aparece numa folha só. Na seção inteira, a folha do exemplo só mostra o que a folha A não mostrou. No passo a passo, o bloco que fica em todos os passos do exemplo sai da pergunta. |
| B1 | No passo a passo, os blocos de antes da explicação são os do passo mais cheio de cada folha, que é o fim da parada quando ele cai nessa folha. A ficha da parada, que fica embaixo do exemplo, entra em cada passo se couber, porque ela não move nada que está acima. Na folha do texto, a explicação não anda mais. Na folha do exemplo, o fim da parada traz o "Cuidado" e o "Guarde", e os passos de antes ficariam com até 7 pautas vazias no fim. Por isso, nesses passos, as pautas acima do exemplo crescem só o que a regra do vazio pede. No fim, o exemplo sobe de 1 a 3 pautas em 6 casos: 3 pautas em 1440 nas paradas 8 e 9, em 1280 na parada 8 e em 1366 na parada 8; 2 pautas em 1280 na parada 2; 1 pauta em 1366 na parada 2. Antes, subia de 3 a 9 pautas. Nos outros casos, não anda. Fica com o dono decidir se prefere o exemplo parado, com mais pautas vazias embaixo nos passos de antes do fim. |
| M2 | Na ficha do capítulo, as duas pautas em branco (antes de "Antes você precisa saber" e antes de "Depois vem") entram juntas, ou nenhuma entra. Os pontos de cada tópico só entram se essas duas pautas e a de antes do pé ainda couberem. |
| M3 | Em 1366×657, quando a figura não deixa a pauta em branco entre a ficha do exemplo e os botões (parada 8), a figura sai da folha do exemplo, como já acontecia na parada 10. A figura continua na folha do texto. |
| M4 | O "1" do raio é posto depois do tracejado de P até o eixo e da seta do giro. Ele só fica onde não encosta em nada: troca de linha ou de distância e, sem lugar, some. |
| M5, B2 | Ver R31, na seção 3. |
| B3 | O θ fica junto do arquinho: dentro do ângulo, no máximo a 22px do arco, ou logo depois da ponta da seta. Sem lugar perto do arco, ele não aparece. |
| B4 | "A(1, 0)" esmaece sob o ponto P, como os outros nomes. O "A" também. |

O endereço também acompanha a janela. Ao passar de 1280 para 1440 com a folha C aberta, a página mostra a folha A e o endereço passa a dizer a mesma coisa. O revisor tinha notado isso sem contar como item.

## 3. O teste de entendimento (tela e figura)

| Item | O que mudou |
|---|---|
| R2 | Cena giro (parada 1): a leitura mostra só os graus ("150°"), sem "rad". |
| R4 | Nas paradas 1 a 4, a dica diz "Arraste o ponto P e veja o giro.". |
| R10 | Cena radiano: "1 raio" na linha do centro até P, na cor do arco de 1 rad, escurecida para dar leitura. |
| R12 | Cena arco: "L" junto do arco e "r" no raio. Na folha do exemplo, "r = 6 cm". Na figura pequena, não há lugar para "r = 6 cm", e o raio do exemplo fica só na leitura ("com raio 6 cm: 4π cm"). |
| R20 | Cena quadrantes: x e y nas pontas dos eixos e + e − de cada lado. Um sinal que fica sob o raio esmaece. |
| R21 | O quadrante pintado ficou bem mais claro: 6% da cor da matéria, antes 13%. |
| R29 | Cena coordenadas: "y" também na barra grossa do eixo vertical. |
| R30 | "A" desce para a linha de baixo do eixo, junto do ponto, e não se lê mais "A cos". Nos notáveis, a linha de baixo tem o 0°: o "A" fica no eixo, e o "cos" vai mais para a ponta. "sen" ficou mais longe de "90°". A pauta em branco entre a ficha e o "Cuidado" é a A1. |
| R31 | Nenhuma conta parte no fim da linha. Cada expressão inteira fica numa caixa que não quebra: "cos θ = 0", "α = θ − 180°", "−4/5" (o sinal colado na fração) e "cateto² + cateto² = 1²". O "e" ou o "ou" que vem logo antes da conta vai junto, para a linha não terminar num "e" que parece parte da conta. Uma conta mais larga que a linha inteira quebraria só antes de um "=", mas nenhuma é. |
| R32 | O exemplo à mão desenha o risco como o site (`caderno.ts`), em detalhe logo abaixo da tabela. |
| R33 | Cena sinais (parada 6): a leitura mostra os graus e só os sinais: "300° cos (+) sen (−) tg: −". |
| R38 | Cena notáveis: só os pontos de 30°, 45°, 60° e dos eixos. Os nomes do 1.º quadrante ficam com o lado direito livre. Na figura média (3 pautas), eles continuam numa coluna com fio de chamada. |
| R44 | Cena redução: o arco do giro sai quando o arco de α aparece. O ponto se chama "ponto espelho", e a leitura diz "α (ângulo espelho): 60°". A linha entre P e o espelho saiu. |
| R49 | A partir de uma volta, o giro é uma espiral: cada volta fica um pouco maior, e dá para contar as voltas. A seta fica no fim. |
| R55 | Folha do exemplo da parada 10: a leitura não mostra os graus. Os catetos mostram o tamanho sem sinal ("0,80" e "0,60"), quando a figura tem lugar para eles. Na figura pequena da folha do exemplo não há esse lugar, e os valores ficam na leitura: cos = −0,80 = −4/5 e sen = 0,60 = 3/5. |

**O risco das contas (R32), em detalhe**
- O número riscado leva um traço em diagonal na caneta de correção.
- O valor novo fica em cima ou embaixo dele, numa pauta a mais: 210 → 7 e 180 → 6; 120 → 2 e 180 → 3; 12 → 4 e 3 → 1.
- Na parada 9, o risco de "3 · 360° +" aparece quando o 2.º passo é escrito.
- Na parada 10, os dois 5 se cancelam.
- No passo que acaba de ser escrito, o risco vem depois da conta. "Escrever de novo" refaz o risco.
- No fim do exemplo e na seção inteira, todo risco fica à vista.
- O número riscado fica um pouco mais claro (72% da tinta), como no site.

## 4. "Antes você precisa saber" (R35 e R53)

Cada parada mostra os pontos que ela usa, na folha onde a conta está. Os pontos vêm palavra por palavra de `docs/revisao/mat/geral.json`.

| Parada | Folha do texto | Folha do exemplo |
|---|---|---|
| 1 e 5 | M10.1, como antes. Os pontos extras só se couberem | — |
| 2. Grau e radiano | C = 2πr (M08.3) | Multiplicar frações (M01.1) |
| 3. Comprimento do arco | — | Multiplicar frações (M01.1) |
| 7. Notáveis | Soma com denominador comum (M01.1) e √a · √b (M01.2). M10.1 só se couber | — |
| 10. Relação fundamental | As ternas (M09.1) | "Passe termos trocando o sinal" (M04.1). M01.1 só se couber |

**O que ficou de fora para o texto da lição caber.** O texto tem prioridade. "Tudo" quer dizer os pontos pedidos, sem os que entram "só se couber".

| Parada | 1440×900 | 1280×800 | 1366×657 |
|---|---|---|---|
| 1 | Seção inteira: sem os pontos extras. Passo a passo: tudo | Seção inteira: nada. Passo a passo: tudo | Seção inteira: nada. Passo a passo: sem os pontos extras |
| 2 | Tudo | Tudo | Seção inteira: só a folha do exemplo, sem C = 2πr. Passo a passo: tudo |
| 3 | Tudo | Nada | Nada |
| 5 | Seção inteira: nada. Passo a passo: tudo | Sem os pontos extras | Seção inteira: nada. Passo a passo: tudo |
| 7 | M01.1 e M01.2 nos dois modos. O M10.1 nunca entra | Seção inteira: nada. Passo a passo: M01.1 e M01.2 | Nada |
| 10 | Tudo, nos dois modos | Só as ternas. "Passe termos trocando o sinal" fica de fora | Só as ternas, como em 1280 |

- **A ficha do capítulo (mapa)** lista os 6 tópicos em "Antes você precisa saber".
- Em 1440, também cabem os pontos de M10.1 e M09.1. Em 1280 e 1366, só os títulos.
- Na folha do exemplo, os pré-requisitos têm prioridade sobre a ficha da parada repetida.

## 5. Conferência

- **Pauta**
  - `../comum/confere-pauta.cjs`: "Tudo na pauta".
  - `tmp/pauta-todas-r3.cjs`: 552 telas e desvio máximo de 0,00 px.
- **Vazio** (`vazio.cjs`): 285 telas por tema, no claro e no escuro, nas três larguras. O maior vazio é de 5 pautas. Nenhuma folha rola e nada fica cortado.
- **Arrasto do P** (`tmp/estresse.cjs`): 11 520 posições e 0 problemas.
- **Contraste:** todo texto com 4,5:1 ou mais. **B4:** nenhuma fórmula encosta no botão.
- **Testes** (`testa2.cjs`): 78 OK, "Tudo certo.", sem erro no console. Os testes novos:
  - A1 e M1 (seção inteira e passo a passo);
  - B1, M2, M3 e M4 (o "1" medido de 0° a 359°, com n = 4, 5 e 6);
  - M5/R31: nenhuma conta parte no fim da linha, nas três larguras;
  - R32: todos os riscos no fim do exemplo e na seção inteira, e o risco de "3 · 360° +" só no 2.º passo;
  - R35/R53;
  - R2, R33, R55 e R44.
- **Scripts do revisor**, com os caminhos acertados e as cópias em `tmp/r4rev/`:
  - `quebras`: 0 quebras depois de um sinal, nas três larguras.
  - `ficha-pe`: nenhuma ficha a menos de 20 px do pé.
  - `faixas`: nenhum nome encostando em outro desenho.
  - `varre3`, 6 rodadas:
    - nenhum texto proibido;
    - nada rola nem fica cortado;
    - nenhuma fração deitada;
    - pauta 0,00 px e vazio máximo de 5.
    - O contraste mínimo e o "5" sobre o botão do tópico em 1366 são os mesmos da rodada 3 e do aprovado.
  - `respiro`:
    - nenhuma ficha encosta em nada.
    - Continuam sem pauta em branco acima, como no aprovado e na rodada 3: "Exemplo resolvido", "Cuidado", "Seu palpite" logo depois da ficha da parada anterior e, na parada 10, "Antes você precisa saber".
  - `theta.cjs` (B3): o θ fica a até 32 px do arquinho e, sem lugar, some. Faixas em que ele some:
    - n = 4: de 14° a 26°, de 38° a 53° e de 72° a 73°;
    - n = 5: de 11° a 20° e de 43° a 49°;
    - n = 6: de 9° a 16°.
- **Capturas**
  - Refeitas em `capturas/` (12) e em `capturas/extras/` (7). Uma é nova: `exemplo-riscos.png`, a parada 3 no fim do exemplo, com os riscos. Olhei cada uma.
  - As da rodada 3 estão em `tmp/capturas-r3/`.
- **Fotos para a 3.ª rodada do teste**, em `../entendimento/telas3/`:
  - tiradas por `tira-telas3.cjs`, em 1440×900, no tema claro, na seção inteira;
  - `mapa.png`, `p1.png` a `p10.png` (folha A) e `p2b`, `p3b`, `p8b`, `p9b` e `p10b.png` (folha do exemplo);
  - `pN-fim-exemplo.png`: o último passo de cada exemplo, com os riscos à vista;
  - em 1440 nenhuma parada tem folha C.

## 6. Fica para o dono

- Tudo desta rodada muda o que o aluno vê e precisa do Aprovo do dono antes de ir ao site: os riscos, as legendas novas da figura, a espiral, os pré-requisitos e o espaço entre os blocos.
- **B1.** No passo a passo, o exemplo ainda sobe de 1 a 3 pautas no fim de 6 paradas, para nenhum passo ficar com mais de 5 pautas vazias. A outra opção é o exemplo parado, com mais pautas vazias embaixo.
- **Na figura pequena** (folha do exemplo), não cabem "r = 6 cm" (parada 3) nem "0,80" e "0,60" (parada 10). Esses valores ficam na leitura ao lado.
- **R38.** Na figura de 3 pautas, os nomes dos notáveis continuam numa coluna com fio de chamada.
- **Pré-requisitos de fora:** os que não couberam estão na seção 4.
- **Folha do exemplo.** Quando não há lugar para os dois, entram os pré-requisitos da conta, e a ficha da parada, que já está na folha A, sai.

## 7. Arquivos

- **Alterados:**
  - `app.js`;
  - `ciclo.js`;
  - `estilo.css`;
  - `testa2.cjs`: os testes da rodada 4 e os ajustes ao texto novo;
  - `vazio.cjs`: os passos da parada 8;
  - `extras.cjs`: `exemplo-riscos` e o passo do exemplo da parada 8.
- **Novo:** `tira-telas3.cjs`.
- **Fora de `m2b/`:**
  - `../comum/conteudo.js`: a cópia de `../entendimento/conteudo-novo.js`;
  - `../entendimento/telas3/`: as fotos.
- **Cópias de antes:** `tmp/antes-r4/`.
- **Scripts de apoio em `tmp/`:**
  - `r4rev/`: os scripts do revisor;
  - `prereq.cjs`: os pré-requisitos por parada;
  - `blocos4.cjs`: os blocos de apoio por folha;
  - `passosB.cjs`: onde começa o exemplo em cada passo;
  - `longa.cjs`: as contas mais largas que a linha;
  - `testes-r4.js`;
  - `ed4*.py`.

# Rodada 5 (22/12/2026): revisão 4, texto final e 3.ª rodada do teste

O que esta rodada fez, nesta ordem:
1. pôs o texto final da lição;
2. corrigiu o que a revisão independente da rodada 4 achou (`revisor/AJUSTE-RELATORIO-4.md`): M1 a M4, B2, B4, B5, B7, B8 e o B3 onde coube;
3. corrigiu o que os três alunos da 3.ª rodada do teste apontaram nas fotos de 1440.

Antes de começar, apaguei as pastas antigas de capturas e fotos de conferência que estavam em `tmp/`. Nenhuma cópia nova de captura foi guardada.

## 1. O texto final

- `../comum/conteudo.js` é uma cópia exata de `../entendimento/conteudo-novo.js`, conferida com `cmp`. A versão da rodada 4 está em `tmp/antes-r5/conteudo-r4.js`.
- Mudaram parágrafos das paradas 2, 4, 5, 7, 8 e 9.
- Nenhuma parada mudou o número de parágrafos ou de passos do exemplo. Os movimentos (`mov`) e os riscos (`risca`) continuam iguais aos do site (`M10.4.json`).
- **Folha C** (a continuação do texto):
  - em 1280, nas paradas 7 e 8;
  - em 1366, nas paradas 5, 7 e 8;
  - em 1440, em nenhuma.
  - A parada 7 passou a ter folha C por causa da caixa obrigatória (M4).

## 2. A revisão independente da rodada 4

| Item | O que mudou |
|---|---|
| M1 | Com a leitura ao lado da figura, o ponto se chama "espelho" (antes, "ponto espelho") e termina a 24 px da leitura, no mínimo. Medido: de 26 a 30 px. Em 1440, o nome agora aparece em todos os passos do exemplo. Em 1280 e 1366, ele ainda some nos dois primeiros passos (150° e 210°), por falta de lugar na figura pequena; a leitura diz o ângulo espelho. |
| M2 | O θ volta à figura da parada 5 em 1366, em todas as telas. Ele tenta primeiro a 22 px do arquinho, depois logo após a ponta da seta e, por último, a até 30 px do arquinho. |
| M3 | Na figura pequena com quadrantes (parada 6 em 1366), o "cos" vai mais para a ponta, como nos notáveis. "A" e "cos" ficam a 26 px. |
| M4 | A parada 7 traz sempre, na folha do texto, "Dividir: repita a primeira e multiplique pelo inverso da segunda" (M01.1) e √a · √b (M01.2), nas três larguras e nos dois modos. Em 1280 e 1366, para caber junto do texto que usa a conta, a explicação se divide: o 1.º parágrafo fica na folha A, com a caixa; o 2.º vai para a folha C. A soma de frações saiu da caixa. |
| B2 | "1 raio" e "L" saem na cor deles (a regra agora vai com as duas classes, `.c-n.c-r1` e `.c-n.c-L`). O peso de x e y nos eixos também voltou. |
| B3 | O "L" fica colado no arco, do lado de fora, a 12 px. O "r" aparece no raio também na figura pequena da folha do exemplo, onde não cabe "r = 6 cm"; a leitura diz "com raio 6 cm". Onde não coube: ver a seção 4. |
| B4 | Ver os alunos, parada 10 (seção 3). |
| B5 | A letra à mão dos pré-requisitos tem folga para o texto ao lado: "a ≥ 0 e b ≥ 0" e "(a hipotenusa)". Medido: 4 px. |
| B7 | A função fica junto do ângulo também fora de uma conta: "cos 210°", "sen x". Nenhuma linha termina em "sen", "cos" ou "tg". |
| B8 | "Escrever de novo" no passo da vez refaz o risco e o valor novo depois da conta, como nos outros passos. |

Também mudou: no passo a passo, a folha do texto não ganha pauta em branco acima da explicação. Esse crescimento, pela regra do vazio, agora vale só na folha do exemplo. Na folha C da parada 7, no fim, uma pauta em branco abaixo do texto pode chegar a 5. Assim, o texto não anda e o fim da folha não passa de 5 pautas vazias.

Não foram mexidos, porque não estavam no pedido: o B1 (o revisor considerou aceitável) e o B6 (a parada 8 cheia em 1440). O B1 está na seção 5.

## 3. O que os alunos apontaram (fotos de 1440)

| Item | O que mudou |
|---|---|
| Paradas 6 e 7: legenda na ordem cos, sen | Em todas as cenas, a leitura da figura vem na ordem da tabela: sen, cos, tg. Exemplos: "300° sen (−) cos (+) tg: −" e "sen = √3/2 cos = 1/2". O leitor de tela também ouve o seno primeiro. |
| Parada 7: o ponto sem a letra P | O ponto tem o "P" também na cena dos notáveis. Na figura média (3 pautas), onde os nomes 60°, 45° e 30° ficam numa coluna com fio de chamada, o "P" pode ir para a linha de cima, ao lado do ponto. Se não houver lugar livre, o fio que fica sob ele some e o nome do fio esmaece. |
| Parada 3, folha do exemplo: "L" solto e "r" sumido | O "L" fica colado no arco e o "r" fica no raio (B3). |
| Parada 10: "143,1°" sem explicação | A cena da relação fundamental não mostra mais o ângulo em nenhuma folha. Ficam os valores: "sen = 0,60 = 3/5 cos = −0,80 = −4/5 sen² + cos² = 0,36 + 0,64 = 1". Das duas saídas propostas, esta não pede texto novo. |
| Parada 7: o ponto que a conta usa | Ver o M4: "Dividir" e √a · √b. |

## 4. "Antes você precisa saber": o que ficou de fora

O texto da lição tem prioridade. Na parada 7, os pontos são obrigatórios: entram nas três larguras, nos dois modos. "Tudo" quer dizer os pontos pedidos, sem os que entram "só se couber".

| Parada | 1440×900 | 1280×800 | 1366×657 |
|---|---|---|---|
| 1 | Seção inteira: sem os pontos extras. Passo a passo: tudo | Seção inteira: nada. Passo a passo: tudo | Seção inteira: nada. Passo a passo: sem os pontos extras |
| 2 | Tudo | Seção inteira: só a folha do exemplo, sem C = 2πr. Passo a passo: tudo | Igual a 1280 |
| 3 | Tudo | Nada | Nada |
| 5 | Seção inteira: nada. Passo a passo: tudo | Seção inteira: nada. Passo a passo: sem os pontos extras | Seção inteira: nada. Passo a passo: tudo |
| 7 | Tudo | Tudo, com folha C | Tudo, com folha C |
| 10 | Tudo | Só as ternas. "Passe termos trocando o sinal" fica de fora | Igual a 1280 |

Em relação à rodada 4, o texto final das paradas 2 e 5 ficou maior em 1280. Por isso, ali, C = 2πr (seção inteira da parada 2) e a caixa da seção inteira da parada 5 saíram.

**Na figura, ainda falta lugar para:**
- "1 raio": na seção inteira da parada 2, em 1280 e 1366. A figura é de 3 pautas e não há 37 px livres junto do raio. A leitura diz "arco destacado = 1 raio".
- "espelho": nos dois primeiros passos do exemplo da parada 8, em 1280 e 1366.
- "r = 6 cm": na figura pequena, fica só "r".
- "0,80" e "0,60" nos catetos: na figura pequena do exemplo da parada 10. A leitura traz esses valores.
- A figura inteira:
  - na folha do exemplo da parada 3, em 1366, por causa das pautas do risco;
  - na folha do exemplo da parada 8, em 1366 (M3 da rodada 4).
- O θ, ao arrastar:
  - ele some nas faixas n = 4: de 14° a 26° e de 38° a 48°; n = 5: de 11° a 20° e em 43°; n = 6: de 9° a 16°;
  - em poucos graus, ele fica a até 38 px do arquinho: em n = 4, de 49° a 53°, em 57° e de 72° a 74°; em n = 5, de 44° a 49°.

## 5. Conferência

- **Pauta**
  - `../comum/confere-pauta.cjs`: "Tudo na pauta".
  - `tmp/pauta-todas-r3.cjs`: 552 telas e desvio máximo de 0,00 px.
- **Vazio** (`vazio.cjs`): 285 telas por tema, no claro e no escuro, nas três larguras. O maior vazio é de 5 pautas. Nenhuma folha rola e nada fica cortado.
- **Arrasto do P** (`tmp/estresse.cjs`): 11 520 posições e 0 problemas.
- **Contraste:** todo texto com 4,5:1 ou mais, nas 10 telas. **B4:** nenhuma fórmula encosta no botão.
- **Testes** (`testa2.cjs`): 89 OK, "Tudo certo.", sem erro no console. Os testes novos:
  - M1, M2, M3 e M4 (este nas três larguras, na seção inteira e em todos os passos);
  - a ordem sen, cos, tg em todas as cenas com valores;
  - o "P" na parada 7;
  - a parada 10 sem graus;
  - o "L" junto do arco e o "r" no raio;
  - B2, B5, B7 e B8.
- **B1:** no passo a passo, o exemplo sobe no fim:
  - 3 pautas: em 1440 na parada 8, em 1280 na parada 8 e em 1366 na parada 8;
  - 2 pautas: em 1440 na parada 9 e em 1280 na parada 2;
  - 1 pauta: em 1366 na parada 2.
- **Scripts do revisor** (`revisor/a4/`), copiados para `tmp/r5rev/` para não gravar por cima das provas dele:
  - `rotulo-leitura`: "espelho" a 26–30 px da leitura;
  - `medidas4`:
    - θ na parada 5 em todas as telas;
    - "A" e "cos" a 26 px;
    - "1 raio" e "L" na cor deles;
  - `L-arco`: o "L" a 12 px do arco e o "r" à vista em todas as telas com figura;
  - `faixas`: nenhum rótulo encosta em nada, de grau em grau, também o "P" dos notáveis;
  - `theta`: ver a seção 4;
  - `quebras4`: nenhuma conta partida em 1440 e 1280. Em 1366, só a leitura da parada 2, que quebra antes do "=" ("arco destacado = 1 raio" e, embaixo, "= 1 rad ≈ 57,3°"). Já era assim na rodada 4, e a quebra antes do "=" é permitida;
  - `respiro` e `ficha-pe`: iguais à rodada 4;
  - `varre3` (6 rodadas):
    - nenhum texto proibido;
    - nada rola nem fica cortado;
    - nenhuma fração deitada;
    - pauta 0,00 px e vazio máximo de 5;
    - o contraste mínimo e o "5" sobre o botão do tópico em 1366 são os mesmos da rodada 4;
  - `axe-foco`: 0 violações nas 36 telas. Todas têm foco com contorno, menos a caixa do palpite, que usa uma linha de foco própria. Igual à rodada 4.
- **Capturas**
  - Refeitas em `capturas/` (12) e `capturas/extras/` (7). Olhei cada uma.
- **Fotos para o teste**, em `../entendimento/telas4/`:
  - tiradas por `tira-telas4.cjs`, em 1440×900, no tema claro, na seção inteira;
  - `mapa.png` e `p1.png` a `p10.png` (folha A);
  - `p2b`, `p3b`, `p8b`, `p9b` e `p10b.png` (folha do exemplo);
  - `pN-fim-exemplo.png`, com os riscos à vista;
  - em 1440 nenhuma parada tem folha C.

## 6. Fica para o dono

- Tudo desta rodada muda o que o aluno vê e precisa do Aprovo do dono antes de ir ao site.
- **A ordem sen, cos.** A leitura da figura agora vem na ordem da tabela, sen e depois cos. O texto da parada 5 continua dizendo P = (cos θ, sen θ), com o cosseno primeiro, porque é a ordem das coordenadas.
- **Parada 10.** O ângulo saiu da leitura, em vez de virar "x ≈ 143,1°".
- **B1 e B6** ficaram como estavam (seção 2).
- **O que não coube** está na seção 4.

## 7. Arquivos

- **Alterados:**
  - `app.js`;
  - `ciclo.js`;
  - `estilo.css`;
  - `testa2.cjs`: os testes da rodada 5 e o R35 com "Dividir";
  - `tmp/prereq.cjs`: conta também a caixa obrigatória.
- **Novo:** `tira-telas4.cjs`.
- **Fora de `m2b/`:**
  - `../comum/conteudo.js`: a cópia do texto final;
  - `../entendimento/telas4/`: as fotos.
- **Cópias de antes:** `tmp/antes-r5/`, com o código e o texto da rodada 4.
- **Scripts de apoio:**
  - `tmp/r5rev/`: os scripts do revisor e os resultados;
  - `tmp/cadeia-a5.sh` e `tmp/cadeia-b5.sh`: a conferência inteira;
  - `tmp/rot5.cjs`, `tmp/recorte.cjs`, `tmp/dbg5.cjs` e `tmp/b8.cjs`;
  - `tmp/ed5*.py`;
  - `tmp/testes-r5.js`.

# Rodada 6 (22/12/2026): revisão 5 e texto da 5.ª rodada do teste

- **M1 da revisão 5:** na leitura ao lado da figura, a folga de 12px passou do "cos" para o "sen", que agora vem primeiro ("√3/2" encostava em "cos").
- **M2 da revisão 5:** nos notáveis (parada 7), o "P" pede 24px do "sen" na linha de cima. Sem lugar do lado de fora, ele fica dentro do círculo, abaixo do ponto e à direita do tracejado (lia-se "sen P").
- **B2 da revisão 5:** o número do passo no meio do parágrafo ("1)", "2)", "3)") vai junto da primeira palavra.
- **Texto:** paradas 2, 4, 5, 7, 8 e 9, conforme o teste de entendimento (4.ª e 5.ª rodadas). Na parada 9 nada é riscado no exemplo.
- **Ficaram:** B1, B3, B4, B5 e B6 da revisão 5 (`revisor/AJUSTE-RELATORIO-5.md`).
- **Conferência:** vazio e corte nas três janelas, claro e escuro: máximo de 5 pautas, nenhuma folha rola. Pauta 0,00 px. Arrasto do P: 11 520 posições, 0 problemas.
