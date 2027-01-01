# Lente de fatos, rodada 3: M10.4, só o que mudou na "Rodada 2 do teste"

Conferido em 21/12/2026, sem alterar nenhum arquivo. Os critérios são os mesmos das rodadas 1 e 2: matemática testada com programa, precisão, figura e `mov`, tabela, exemplo, citações de paradas, formato e kit igual ao JSON.

## Como foi conferido

1. **A base.** Comparei a base do redator (`redator/M10.4.rodada2-base.json`) com a lição da rodada 1 (`lente/diff3.py`). As diferenças são só as 8 mudanças que aprovei na rodada 2, com F9 e F10 do jeito que sugeri. A base é, portanto, o texto aprovado.
2. **O que mudou.** Comparando a lição de agora com a base, saem 62 campos mudados:
   - os 3 tópicos novos de "antes";
   - 39 frases;
   - os `risca` das paradas 3 e 10;
   - o `mov` novo da parada 8.

   Todos estão no registro "Rodada 2 do teste", e nenhuma mudança ficou fora dele. Li o motivo de cada uma em `problemas-2.json`.
3. **Contas.** Testei 26 contas e afirmações em Python (`lente/contas3.py`). Todas deram certo:
   - 3π = 3 · 180° = 540°;
   - $\frac{180}{3,14}$ = 57,32 ≈ 57,3, e 1 rad = 57,296° ≈ 57,3°;
   - 210° · $\frac{π}{180°}$ = $\frac{210π}{180}$ = $\frac{7π}{6}$;
   - $\frac{120π}{180}$ = $\frac{2π}{3}$; $\frac{2π}{3}$ · 6 = $\frac{12π}{3}$ = 4π;
   - −60° termina em 300°, no 4.º quadrante;
   - o 1.º quadrante é o de cima à direita;
   - cos 90° = cos 270° = 0;
   - nos eixos, uma coordenada é 0 e a outra é 1 ou −1;
   - o reflexo de 150° no eixo vertical, o de 210° pelo centro e o de 300° no eixo horizontal caem em 30°, 30° e 60°, iguais às fórmulas de α;
   - sen 150° = sen 30°;
   - cos θ = −$\frac{\sqrt{2}}{2}$ na primeira volta dá só 135° e 225°, e $\frac{\sqrt{2}}{2}$ aparece só em 45° na linha do cosseno;
   - 135° = $\frac{3π}{4}$ e 225° = $\frac{5π}{4}$;
   - $\frac{17π}{4}$ = $\frac{16π}{4}$ + $\frac{π}{4}$ = 4π + $\frac{π}{4}$, com 4π = 2 · 2π;
   - −45° + 360° = 315°;
   - 3 · 360° = 1 080°, e 4 · 360° = 1 440°, que passa de 1 110°;
   - ($\frac{3}{5}$)² = $\frac{3²}{5²}$ = $\frac{9}{25}$;
   - 1 − $\frac{9}{25}$ = $\frac{25}{25}$ − $\frac{9}{25}$ = $\frac{16}{25}$;
   - $\frac{sen x}{cos x}$ = $\frac{3}{5}$ · (−$\frac{5}{4}$) = −$\frac{3}{4}$.
4. **Riscos.** Simulei onde cada `risca` cai (`lente/risca.py`). O programa segue a mesma regra de busca do caderno (`envolve()` em `caderno.ts`):
   - procura o trecho no pedaço `seg` da conta, cortada em " = ";
   - pula o texto escondido " sobre " e o que já foi riscado;
   - os algarismos ficam como texto na letra à mão, sem desenho.

   Resultado:

   | Parada, passo | Pedaço | Risco | Se cancela? |
   |---|---|---|---|
   | 2, passo 1 (não mudou) | $\frac{210π}{180}$ | 210 → 7 em cima; 180 → 6 embaixo | Sim, os dois divididos por 30 |
   | 3, passo 0 (novo) | pedaço 1, $\frac{120π}{180}$ | 120 → 2 em cima; 180 → 3 embaixo | Sim, os dois divididos por 60 |
   | 3, passo 1 | pedaço 2, $\frac{12π}{3}$ | 12 → 4 em cima; 3 → 1 embaixo | Sim, os dois divididos por 3 |
   | 9, passo 1 (não mudou) | pedaço 1 do passo 0 | "3 · 360° +" | O trecho existe |
   | 10, passo 3 | pedaço 2, $\frac{3}{5}$ · (−$\frac{5}{4}$) | os dois 5 | Sim: o primeiro está embaixo em $\frac{3}{5}$ e o segundo em cima em $\frac{5}{4}$ |

   No passo 3 da parada 10, a busca pula o 5 já riscado e acha o segundo. Os riscos aparecem logo depois que o pedaço é escrito e antes do resultado, na ordem certa.
5. **"antes".** Os três tópicos novos existem em `docs/revisao/mat/geral.json` com esses títulos exatos:
   - M08.3 "Circunferência e círculo": pontos[0] é «Comprimento: C = 2πr»;
   - M01.2 "Potências e radicais": pontos[3] é √a · √b = √ab, e pontos[4] é «Racionalizar…»;
   - M04.1 "Equação do 1.º grau": pontos[1] é «Passe termos trocando o sinal; o que multiplica passa dividindo».

   Cada um traz o que a lição diz que ele traz.
6. **Formato.** Rodei `lente/diff.py` e outras verificações:
   - menos U+2212;
   - milhar com U+202F (1 000, 1 080, 1 110 e 1 440);
   - nenhuma fração em linha e nenhum ÷;
   - nenhum HTML;
   - `$` e `**` em pares;
   - um `mov` por parágrafo em todas as paradas (a parada 8 tem 5 e 5).

   Os números de 4 algarismos sem separador são milissegundos do `mov` e os anos de "na_prova", o que está certo.
7. **Kit.** O `diff` entre `redator/conteudo.rodada2-base.js` e o kit traz as mesmas mudanças, com `F()` e `R()`, inclusive $\frac{180°}{3,14}$, $\frac{3²}{5²}$ e o parágrafo novo da parada 8. A cópia `conteudo-novo.js` é idêntica ao kit.
8. **Teste.** `cd app && npx vitest run src/testes/revisaoLivro.test.ts` deu **41 de 41**. Ele compara kit e JSON palavra por palavra (parágrafos, exemplo, guarde, Confira, "antes" e negrito) e valida a lição: `mov`, frações e citações de tópicos.

## Problemas

### F11 · MÉDIA · parada 1 (porque) · `texto[2]`
- **Trecho:** «Seno, cosseno e Pitágoras continuam valendo dentro dele, como mostra a parada 5.»
- **Erro:** a citação aponta a parada 5 para as três coisas, mas a parada 5 mostra só o seno e o cosseno.
  - Pitágoras no ciclo (sen² θ + cos² θ = 1) é a parada 10.
  - A frase antiga não tinha esse erro: ela dizia só que «a parada 5 mostra o triângulo lá dentro».
  - Quem for à parada 5 procurar Pitágoras não acha.
- **Prova:**
  - Nenhum parágrafo, guarde ou exemplo da parada 5 fala em Pitágoras.
  - A cena da parada 5 (`coordenadas`) não tem a marca `pit`. Essa marca só está na cena `pitagoras`, que é a da parada 10.
- **Correção:** «…continuam valendo dentro dele, como mostram as paradas 5 e 10.» Outra opção: «(seno e cosseno na parada 5; Pitágoras na 10)».

### F12 · BAIXA · parada 9 (congruos) · `texto[1]`
- **Trecho:** «$\frac{17π}{4}$ = $\frac{16π}{4}$ + $\frac{π}{4}$ = 4π + $\frac{π}{4}$, e 4π = 2 · 2π são 2 voltas.»
- **Problema:** as contas estão certas, mas faltam duas coisas:
  - o resultado, que é a 1.ª determinação positiva $\frac{π}{4}$, não é dito; o aluno tem de tirar da frase anterior («o que sobra»);
  - a construção «4π = 2 · 2π são 2 voltas» junta uma igualdade e um verbo sem ligação.

  A figura mostra "2 volta(s) inteira(s) + 45°", o que ajuda.
- **Correção (opcional):** «…e 4π = 2 · 2π, que são 2 voltas: sobra $\frac{π}{4}$.»

## Frases, contas e campos que mudaram e estão certos

- **Parada 1**
  - `texto[1]`: «o quanto um ponto P anda…, saindo do ponto mais à direita (o sentido, na parada 4)» está certo. A(1, 0) é o ponto mais à direita, e a figura marca "A" e "P". A citação da parada 4 está certa.
- **Parada 2**
  - `texto[0]`: «o ângulo, no centro» é o ângulo central. Certo.
  - `texto[1]`: «2π · r…, isto é, 2π raios; cada raio de arco vale 1 rad». Certo, e o `mov` (360° e 180°) bate.
  - `texto[2]`:
    - «(o π vai em cima)» e «(3π vira 3 · 180°)» estão certos;
    - «1 rad ≈ $\frac{180°}{3,14}$ ≈ 57,3°» bate com a figura ("≈ 57,3°") e com o `mov` (57,3).
  - Exemplo:
    - passo 0: «corte ° com °», com a conta = $\frac{210π}{180}$ sem o °. Certo;
    - passo 1: só a simplificação, com o risco de antes. Certo.
- **Parada 3**
  - `texto[0]`: «θ… é a medida do ângulo… θ vezes o raio». Certo.
  - `texto[1]`: «com θ sempre em radianos». Certo, e bate com o guarde e o cuidado.
  - Exemplo, passos 0 e 1: contas por extenso e riscos certos (veja a tabela dos riscos). «simplifique 12 e 3 por 3» bate com o risco.
- **Parada 4**
  - `texto[0]`: certo.
  - `texto[1]`: «(−60° para no 4.º quadrante)» bate com o `mov`, que termina em −60°, e com a figura, que acende o 4.º quadrante (300°).
  - `texto[2]`:
    - «0° (o mesmo de 360°)…, fora dos quadrantes» está certo;
    - «a partir do de cima à direita» bate com os rótulos da figura (1.º no canto de cima à direita);
    - o `mov` (45°, 135°, 225° e 315°) passa só por pontos fora dos eixos.
- **Parada 5**
  - `texto[0]`: certo.
  - `texto[1]`: «com θ no centro» está certo. O cateto adjacente ao ângulo do centro é o deitado, que é o x.
  - `texto[2]`:
    - «o triângulo dá o tamanho, e a coordenada de P dá o sinal» está certo;
    - a figura desenha o triângulo também em 130°, 230° e 320°, que são os pontos do `mov`;
    - o sinal de x e de y continua ensinado na parada 4 (`texto[0]`) e na parada 6.
  - `texto[3]`: «não existe quando cos θ = 0 (não se divide por zero): em 90° e em 270°, P está no eixo vertical, onde x = 0» está certo. A regra geral «quando cos θ = 0» continua valendo para os arcos de mais de uma volta.
- **Parada 6**
  - `texto[0]`: certo.
  - `texto[1]`: «Nos eixos, uma coordenada é 0 e a outra, 1 ou −1» está certo para os 4 pontos.
- **Parada 7**
  - `texto[0]`: «o valor do seno sobe» está certo.
  - Guarde: «Seno de 30°, 45° e 60°: …» bate com a tabela. O trecho de `guarde_forte` continua dentro do guarde.
- **Parada 8**
  - `texto[0]`:
    - as três reflexões, conferidas em Python, caem no ângulo α das fórmulas do `texto[1]`;
    - a linha que a figura liga do espelho até P é horizontal no 2.º quadrante, vertical no 4.º e passa pelo centro no 3.º;
    - «sen 150° = sen 30°» bate com o `mov` (30° e 150°);
    - a «tabela da parada 6» é a tabela certa.
  - `texto[1]`: «α (alfa)» e «(aqui θ vem primeiro)» estão certos.
  - `texto[3]`, a regra:
    - «na linha da mesma função» está certo;
    - o parêntese dos eixos, com F9 aplicado, aponta «no fim da parada 7», que é o `texto[1]` da parada 7, «Nos eixos…»;
    - as quatro fórmulas estão certas;
    - o `mov` (150°, 210° e 330°) mostra α = 30° no 2.º, no 3.º e no 4.º quadrantes.
  - `texto[4]`, o exemplo novo:
    - todas as contas estão certas, e «na primeira volta» (F10) continua;
    - a conversão para radianos está certa, e as citações (parada 2 e parada 9) apontam as paradas certas;
    - o `mov` `[[135, 900], [225, 900]]` mostra os dois ângulos da resposta; a legenda da figura mostra "135° = $\frac{3π}{4}$ rad" e "225° = $\frac{5π}{4}$ rad", "ângulo espelho: 45°" e cos = −$\frac{\sqrt{2}}{2}$;
    - o exemplo é diferente do Confira 4.
- **Parada 9**
  - `texto[0]`: «(0, 1, 2, … ou −1, −2, …)» são todos os inteiros, e «k conta as voltas somadas (se negativo, as tiradas)» está certo.
  - `texto[1]`: as contas estão certas (o resto está em F12). A frase do resto bate com o exemplo, que faz a subtração.
  - `texto[2]`: certo, e bate com o `mov` (−45°) e com a legenda, «termina no mesmo ponto que 315°».
  - Exemplo, passo 0: certo, com U+202F no 1 440.
- **Parada 10**
  - `texto[0]`: certo, e o «(o deitado)» e o «(o em pé)» batem com a parada 5.
  - `texto[1]`: certo.
  - Exemplo:
    - o enunciado está certo;
    - o passo 0 está certo;
    - na conta do passo 1, a passagem $\frac{25}{25}$ está certa;
    - na conta do passo 3, «tg x = $\frac{sen x}{cos x}$» e o risco no pedaço 2 estão certos.
- **Confira 4:** a pergunta («de 0 até antes de 2π») está certa.
- **"antes":** os três tópicos novos estão certos (veja o item 5).

## Para quem vem depois (não são problemas do texto)
- A parada 8 passou de 4 para 5 parágrafos. Quem parou no passo do antigo `texto[3]`, ou marcou trecho nele, volta a um parágrafo de texto diferente (o registro diz que a marca não se perde). Vale conferir no site antes de publicar (princípio 7).
- Das 107 citações do `monta_teste.py`, 35 não são mais literais, como o registro já diz. Precisam ser refeitas antes da próxima rodada do teste de entendimento.

REPROVADO: F11
