# Lente de fatos, rodada 4 (a última): M10.4, os 10 parágrafos da passada final

Conferido em 21/12/2026, sem alterar nenhum arquivo. Os critérios são os de sempre: matemática por programa, precisão, figura e `mov`, tabela, exemplo, paradas citadas, formato e kit igual ao JSON.

## A base usada
- **O registro aponta uma base que não existe.** Ele diz que «O antes está no git (HEAD) e em enxuga.py», mas:
  - o HEAD ainda é a lição original, de antes da rodada 1;
  - o `enxuga.py` guarda só os textos novos.
- **Como reconstruí a base** (`lente/base4.py`): partindo de `redator/M10.4.rodada2-base.json`, apliquei os 44 "Depois" do registro "Rodada 2 do teste" e depois F11 e F12, que é a versão da rodada 3 que conferi.
- **Resultado** (`lente/diff3.py`): a lição de agora difere dessa base em **exatamente 10 campos**, os 10 parágrafos que a coordenação listou. Nada mais mudou: nenhum `mov`, `risca`, exemplo, guarde, tabela ou Confira. Os textos "antes" desses 10 parágrafos são os que aprovei na rodada 3.
- **Uma diferença com o `enxuga.py`:** na parada 9, `texto[2]`, a lição tem «Se o arco que sobrou estiver no 2.º, no 3.º ou no 4.º quadrante…», e não «não estiver no 1.º quadrante», como está no `enxuga.py`. Conferi a versão da lição.

## Verificações
- **Contas e afirmações** testadas em Python (`lente/contas4.py`):
  - 1 rad · $\frac{180°}{π}$ = 57,296°, e com π ≈ 3,14 dá 57,325°: os dois arredondam para 57,3°;
  - 3π = 3 · 180°;
  - −60° termina em 300°;
  - $\frac{1}{2}$ dividido por $\frac{\sqrt{3}}{2}$ = $\frac{1}{2}$ · $\frac{2}{\sqrt{3}}$ = $\frac{1}{\sqrt{3}}$ = $\frac{\sqrt{3}}{3}$;
  - tirando o sinal, o seno, o cosseno e a tangente de θ são iguais aos do ângulo espelho em todos os 3 596 ângulos testados fora dos eixos (de 0,1° em 0,1°), sem nenhuma falha;
  - cos θ = −$\frac{\sqrt{2}}{2}$ na primeira volta dá 135° e 225°, ou seja $\frac{3π}{4}$ e $\frac{5π}{4}$;
  - 2π = $\frac{8π}{4}$; 2 voltas = $\frac{16π}{4}$, que cabe em $\frac{17π}{4}$, e 3 voltas = $\frac{24π}{4}$, que não cabe; sobra $\frac{π}{4}$;
  - −45° + 360° = 315°, no 4.º quadrante, e sen(−45°) = −sen 45°;
  - a regra do caminho inverso aplicada aos valores 0, 1 e −1 (resultado em F13).
- **Formato** (`lente/diff.py`):
  - menos U+2212 e milhar U+202F;
  - nenhuma fração em linha e nenhum ÷;
  - nenhum HTML;
  - `$` e `**` em pares;
  - a parada 8 continua com 5 parágrafos e 5 itens no `mov`.
- **Kit.** Os 10 parágrafos estão iguais no kit: `F(1, 2)`, `F(2, R(3))`, `F('8π', 4)` e assim por diante. A cópia `conteudo-novo.js` é idêntica ao kit.
- **Teste.** `cd app && npx vitest run src/testes/revisaoLivro.test.ts` deu **41 de 41**. Ele compara o kit com o JSON palavra por palavra.

## Problemas

### F13 · MÉDIA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «o sinal diz os quadrantes possíveis. Tire o sinal e ache α na tabela da parada 7, na linha do que a prova deu: seno, cosseno ou tangente. O ângulo é o próprio α no 1.º quadrante, 180° − α no 2.º, 180° + α no 3.º e 360° − α no 4.º.»
- **Erro:** saiu o aviso sobre os valores 0, 1 e −1. Sem ele, a regra parece valer para todo valor, e não vale.
  - A tabela da parada 7 só tem 30°, 45° e 60°. Para seno ou cosseno iguais a 0, 1 ou −1 não há α nela, e o ponto fica sobre um eixo, fora dos quadrantes (parada 4).
  - **Respondendo à pergunta da coordenação: sim, a falta leva a erro.** Seguindo a regra, conferido em Python:

    | Valor dado | O que a regra dá | Certo na primeira volta |
    |---|---|---|
    | sen θ = 0 ou cos θ = 0 | Nada: 0 não tem sinal, e a regra não diz quadrante nenhum. O aluno fica sem caminho. | sen: 0° e 180°; cos: 90° e 270° |
    | cos θ = 1, com α = 0° | 0° (1.º quadrante) e **360°** (4.º, por 360° − α) | Só 0°. O 360° está fora de "0 ≤ x < 360°" |
    | sen θ = ±1 ou cos θ = −1 | Acerta por coincidência | 90°, 270° e 180° |

    No caso de cos θ = 1, o aluno marca uma resposta a mais, e é uma questão comum ("cos x = 1, 0 ≤ x < 2π").
  - Os alunos da rodada 3 não pediram para tirar o aviso. Pediram uma frase mais clara: o r3-aluno1 disse «Frase cortada demais… se o valor for 0, 1 ou −1, α não está na tabela e eu procuro nas coordenadas dos eixos», e o r3-aluno2 disse que não entendeu «de primeira».
- **Correção:** voltar com o aviso, como uma frase inteira. Por exemplo: «Se o seno ou o cosseno for 0, 1 ou −1, o valor não está na tabela: o ponto fica sobre um eixo, e o ângulo sai das coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°).»

### F14 · BAIXA · parada 8 (reducao) · `texto[0]`
- **Trecho:** «O sinal é o do quadrante de P (tabela da parada 6).»
- **Problema:** um quadrante não tem um sinal só. No 2.º, por exemplo, o seno é positivo e o cosseno é negativo. A frase anterior dizia «o sinal é o dessa função no quadrante de P». O `texto[2]` diz isso com todas as letras («o sinal que o seno, o cosseno ou a tangente tem no quadrante de P»), e a tabela citada também. Por isso não chega a levar a erro.
- **Correção (opcional):** «O sinal é o dessa função no quadrante de P (tabela da parada 6).»

## As perguntas da coordenação

- **Parada 8, `texto[0]`, «Sem contar o sinal, os dois têm o mesmo seno, o mesmo cosseno e a mesma tangente»: certo e preciso.**
  - Vale para todo ponto fora dos eixos, inclusive a tangente, que sempre existe ali porque o cosseno não é zero.
  - Conferido em 3 596 ângulos.
  - «para sen 150°, use sen 30°» está certo e bate com o `mov` (30° e 150°).
  - «com as mesmas distâncias aos eixos» define bem o espelho e bate com a figura, que liga P ao espelho.
  - A reflexão eixo por eixo saiu, mas nada ficou errado. A ressalva sobre o sinal está em F14.
- **Parada 8, `texto[3]`, o aviso dos valores 0, 1 e −1:** a falta leva a erro. Está em F13.
- **Parada 8, `texto[4]`, a frase «Arco acima de 360° ou negativo: antes, tire as voltas (parada 9)» saiu: não leva a erro.**
  - O exemplo continua dizendo «na primeira volta».
  - Os exemplos e o Confira da parada 8 são todos da primeira volta.
  - O caminho que importa, tirar as voltas e depois usar o espelho, agora está na parada 9, `texto[2]`, que aponta de volta para a parada 8.
  - Ressalva sem código: as fórmulas de α na parada 8 (`texto[1]`) só valem para θ entre 0° e 360°, e a parada 8 não diz mais isso (com 510° daria 180° − 510° = −330°). Se quiser, ponha «(entre 0° e 360°)» depois de «Para o ângulo θ dado».
  - O resto do `texto[4]` está certo: as contas, «converta no fim (parada 2)» e o `mov`, que mostra 135° e 225°.
- **Parada 9, `texto[1]`, a volta com o mesmo denominador: certo.**
  - 2π = $\frac{8π}{4}$; cabem 2 voltas ($\frac{16π}{4}$) e sobra $\frac{π}{4}$. A 3.ª volta ($\frac{24π}{4}$) passaria.
  - O método vale para qualquer arco escrito com π.
  - Bate com o `mov` (765° = $\frac{17π}{4}$), cuja legenda mostra "2 volta(s) inteira(s) + 45°", e 45° = $\frac{π}{4}$.
- **Parada 9, `texto[2]`, «Se o arco que sobrou estiver no 2.º, no 3.º ou no 4.º quadrante, use o ângulo espelho (parada 8)»: certo.**
  - No 1.º quadrante não precisa de espelho, e a frase não fala de ponto sobre os eixos.
  - O exemplo da própria parada (−45° → 315°, no 4.º, com espelho de 45°) confere.
  - A parada 8 é a parada certa.

## Os outros parágrafos (estão certos)
- **Parada 2, `texto[2]`.**
  - «Se a medida não tem π, como 1 rad, multiplique por $\frac{180°}{π}$, com π ≈ 3,14…: 1 rad ≈ 57,3°» está certo.
  - O começo, «Para converter, use sempre», ficou igual, como o teste do marca-texto espera.
  - O `mov` (180°) mostra «π rad = 180°».
- **Parada 4, `texto[1]`.** «−60° termina no 4.º quadrante» está certo, e bate com o `mov`, que termina em −60°, e com a figura, que acende o 4.º.
- **Parada 5, `texto[2]`.** «Nos outros quadrantes também é assim, com o sinal da coordenada de P» está certo: P = (cos θ, sen θ) em qualquer quadrante. Bate com o `mov` (130°, 230° e 320°) e com a parada 10.
- **Parada 7, `texto[0]`.** A divisão por extenso está certa e bate com a tabela (tg 30° = $\frac{\sqrt{3}}{3}$). O formato também: $\frac{2}{\sqrt{3}}$ empilhada.
- **Parada 8, `texto[2]`.** «ponha o sinal que o seno, o cosseno ou a tangente tem no quadrante de P» está certo, sem nada ambíguo.

Veredito da primeira passada: REPROVADO: F13.

## Reconferência: as três frases corrigidas da parada 8

**O que mudou.** Reconstruí a versão que conferi acima: a base da rodada 3 mais os 10 parágrafos (`lente/base5.py`). A lição de agora difere dela só em três campos, todos da parada 8: `texto[0]`, `texto[1]` e `texto[3]`. No `texto[0]`, mudou só a última frase. Nenhum outro campo mudou.

### F13 · parada 8, `texto[3]`: resolvido
- **Frase nova, no fim do parágrafo:** «Se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°).»
- **A afirmação é verdadeira** para os seis casos. Conferi em Python que todas as respostas, na primeira volta, ficam sobre um eixo:
  - sen θ = 0 dá 0° e 180°; sen θ = 1 dá 90°; sen θ = −1 dá 270°;
  - cos θ = 0 dá 90° e 270°; cos θ = 1 dá 0°; cos θ = −1 dá 180°.
- **A lista do fim da parada 7 dá exatamente essas respostas** nos seis casos. O fim da parada 7 é o `texto[1]` dela: 0° é (1, 0), 90° é (0, 1), 180° é (−1, 0) e 270° é (0, −1).
  - Os dois casos que antes davam errado agora dão certo: com zero, o aluno acha os dois ângulos na lista; com cos θ = 1, a lista só tem 0°, e o 360° não aparece mais.
  - A frase vale só para seno e cosseno, e está certo excluir a tangente: tg θ = ±1 dá 45°, 135°, 225° e 315°, que não ficam nos eixos.
- **O exemplo** (cos θ = −1 dá 180°) está certo.
- **Formato:** menos U+2212, nenhum HTML, `$` em pares.
- **Observação sem código, opcional:** o `mov[3]` (150°, 210° e 330°) não mostra um ponto sobre o eixo. Se quiser que a figura mostre o exemplo, acrescente `[180, 900]` no fim do `mov[3]`. A legenda passa a mostrar "180° = π rad", cos = −1 e sen = 0, e a figura não desenha espelho sobre o eixo.

### F14 · parada 8, `texto[0]`: resolvido
- **Frase nova:** «O sinal é o que cada um tem no quadrante de P (tabela da parada 6).»
- **Por que está certo:** "cada um" retoma o seno, o cosseno e a tangente da frase anterior, e a frase agora diz que o sinal depende da função e do quadrante. A outra leitura, "cada um dos dois pontos", não faz sentido, porque o espelho nunca está no quadrante de P. Por isso não leva a erro.
- **Coerência:** bate com o `texto[2]` («o sinal que o seno, o cosseno ou a tangente tem no quadrante de P») e com a tabela da parada 6.

### Parada 8, `texto[1]`: certo
- **Frase nova:** «Para um ângulo θ entre 0° e 360°, o ângulo espelho α (alfa)…»
- **Por que está certo:** as fórmulas de α só valem na primeira volta. Em Python, 150°, 210° e 300° dão 30°, 30° e 60°; fora da primeira volta, 510° daria −330° e −60° daria 420°.
- **Coerência:**
  - com a parada 9, `texto[2]`, que manda tirar as voltas antes e usar o espelho depois;
  - com o Cuidado da parada 8 e com o exemplo (150°, 210° e 300°);
  - com o `mov[1]`, que passa por 150°, 210° e 300°.

### Kit e teste
- O kit tem as três frases iguais às do JSON, e `conteudo-novo.js` é idêntico ao kit.
- `cd app && npx vitest run src/testes/revisaoLivro.test.ts` deu **41 de 41**.

Nenhum problema alto ou médio ficou aberto nas frases conferidas.

APROVADO
