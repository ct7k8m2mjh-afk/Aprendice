# Lente de fatos, rodada 2: M10.4, só o que mudou depois da rodada 1

Conferido em 21/12/2026, sem alterar nenhum arquivo. Os critérios são os mesmos da rodada 1: matemática testada com programa, precisão, figura e `mov`, tabela, exemplo, citações de paradas, formato e kit igual ao JSON.

## O que mudou nesta rodada
- **Comparação.** Comparei a lição de agora com a foto da rodada 1 que o redator guardou (`redator/M10.4.rodada1.json`). Antes, conferi que essa foto é o texto que revisei na rodada 1: ela tem "seta no centro", o exemplo de 135°, `mov[2]` = `[[150, 900]]` e o 1 110 no `mov[1]` da parada 9. O programa está em `lente/diff2.py`.
- **Resultado.** Saíram exatamente 8 campos mudados, os mesmos da seção "Rodada da lente" do registro:
  - parada 1, `mov[2]` (F7);
  - parada 4, `texto[1]` (F1);
  - parada 7, `texto[0]` (encurtado);
  - parada 8, `texto[2]` (F2);
  - parada 8, `texto[3]` (F3 a F6);
  - parada 9, `texto[1]` (encurtado);
  - parada 9, `mov[1]` (F8).

  Nenhuma mudança ficou fora do registro.
- **Kit.** O `diff` entre `redator/conteudo.rodada1.js` e o kit mostra as mesmas 6 frases, com o mesmo texto (`<b>` no lugar de `**`, `F()` e `R()` no lugar de `\frac` e `\sqrt`). A cópia `conteudo-novo.js` é idêntica ao kit.
- **Contas.** Testadas em Python (`lente/contas2.py`):
  - sen θ = $\frac{1}{2}$ entre 0° e 360° dá só 30° e 150°;
  - as quatro fórmulas com α = 30° dão 30°, 150°, 210° e 330°;
  - $\frac{17π}{4}$ = 765° = 2 · 360° + 45°, e $\frac{17π}{4}$ − 4π = $\frac{π}{4}$;
  - de 30° para 60° o seno sobe, e o cosseno é a mesma lista de trás para a frente;
  - tg 30° = $\frac{1}{\sqrt{3}}$ = $\frac{\sqrt{3}}{3}$;
  - quais ângulos dão 0, 1 e −1 em seno, cosseno e tangente (resultado em F9).
- **Formato.** `lente/diff.py` rodou sobre a lição inteira e deu tudo certo:
  - menos U+2212;
  - milhar U+202F;
  - nenhuma fração em linha;
  - nenhum HTML;
  - `$` e `**` em pares.
- **Teste.** `cd app && npx vitest run src/testes/revisaoLivro.test.ts` deu **41 de 41**. O teste também compara o kit com o JSON palavra por palavra, inclusive o negrito.

## Problemas

### F9 · MÉDIA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «e o valor sem o sinal dá α na tabela da parada 7 (0, 1 e −1 ficam sobre os eixos)»
- **Erro:** a frase é uma generalização falsa. Ela vale para o seno e para o cosseno, mas não para a tangente.
  - O texto[2] diz que a receita «vale também para a tangente».
  - A própria tabela da parada 7 tem tg 45° = 1.
  - Com tg θ = 1 ou tg θ = −1, o aluno vai procurar o ângulo nos eixos, onde ele não está.

  Além disso, quem fica sobre o eixo é o ponto (o ângulo), não o valor. A redação veio da correção que eu mesmo sugeri em F5, que tinha a mesma falha.
- **Prova:** em Python, entre 0° e 360°:

  | Função | 0 | 1 | −1 |
  |---|---|---|---|
  | seno | 0° e 180° | 90° | 270° |
  | cosseno | 90° e 270° | 0° | 180° |
  | tangente | 0° e 180° | 45° e 225° | 135° e 315° |

  Para seno e cosseno, todos esses ângulos ficam nos eixos. Para a tangente, os de 1 e de −1 ficam **dentro** de quadrantes.
- **Correção:** «(se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo)». Uma versão mais curta: «(seno ou cosseno 0, 1 ou −1: o ponto fica sobre um eixo)».

### F10 · BAIXA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «sen θ = $\frac{1}{2}$ dá α = 30°; o seno é positivo no 1.º e no 2.º, então θ = 30° ou θ = 180° − 30° = 150°.»
- **Erro:** a resposta só vale na primeira volta, e a frase não diz isso. Sem esse limite, 390°, 510° e outros também servem. O Confira 4 deixa o intervalo explícito.
- **Prova:** sen 390° = sen 30° = $\frac{1}{2}$.
- **Correção (opcional, o parágrafo já é o mais longo):** «então, na primeira volta, θ = 30° ou θ = 180° − 30° = 150°».

## As outras mudanças estão certas

- **F1 · parada 4, `texto[1]`.** «(o contrário do giro dos ponteiros do relógio)» está certo, e a frase não depende mais da seta. Bate com o guarde «anti-horário é positivo».
- **F2 · parada 8, `texto[2]`.** «ponha o sinal da função no quadrante do ponto P (o de θ)» não deixa mais dúvida sobre qual quadrante usar. Bate com o texto[0] («no quadrante do ponto»), com o exemplo (150°, 210° e 300°) e com o guarde.
- **F3 a F6 · parada 8, `texto[3]`, fora o que está em F9 e F10.**
  - «o próprio α no 1.º quadrante» fecha a lacuna de F3.
  - O exemplo novo, com α = 30° e θ = 30° ou 150°, bate com a figura. O `mov[3]` (150°, 210° e 330°) passa pelo 150° do exemplo, onde a legenda mostra "ângulo espelho: 30°" e sen = $\frac{1}{2}$. Depois mostra 180° + α e 360° − α com o mesmo α = 30°.
  - A citação «(parada 9)» aponta a parada certa ("Arcos de mais de uma volta"), e «a tabela da parada 7» também.
  - «o sinal diz os quadrantes possíveis» continua claro, porque a frase começa com «a prova dá o valor».
- **F7 · parada 1, `mov[2]`.** O novo valor, `[[0, 0], [150, 900]]`, funciona: `vai(0, 0)` leva o ponto na hora para A, e depois de 120 ms ele gira no sentido anti-horário até 150°. Com "reduzir movimento", a figura vai direto para 150°.
- **F8 · parada 9, `mov[1]`.** Com `[[0, 300], [765, 3000]]`, a legenda da figura mostra "765°" e "2 volta(s) inteira(s) + 45°", com cos e sen = $\frac{\sqrt{2}}{2}$. Isso bate com «2 voltas e mais $\frac{π}{4}$», porque $\frac{π}{4}$ = 45° na tabela da parada 2. O exemplo da parada (1 110°) tem o próprio `mov`, que começa do 0, e não foi afetado.
- **Parada 9, `texto[1]`, encurtado.** «$\frac{17π}{4}$ = 4π + $\frac{π}{4}$, ou seja, 2 voltas e mais $\frac{π}{4}$» está certo. A conta de que 4π são 2 voltas continua escrita. O resultado $\frac{π}{4}$ não aparece mais como «fica $\frac{π}{4}$», mas a frase anterior manda ficar com o resto, que é o $\frac{π}{4}$. Nenhum passo saiu.

### Parada 7, `texto[0]`: saiu algum passo que ensinava?

**Não.** Conferi cada passo:

1. **Os valores do seno (1/2, √2/2 e √3/2).**
   - Saíram do texto, mas a tabela entra no mesmo passo (`tabela.em` = 0), com sen, cos e tg de 30°, 45° e 60°.
   - O texto agora começa com «Na tabela», que manda o aluno olhar para ela.
   - O guarde também lista os três valores.
   - O passo continua na tela.
2. **O seno sobe de 30° para 60°.** Ficou e está certo: 0,5 < 0,707 < 0,866.
3. **O cosseno tem os mesmos valores, de trás para a frente.** Ficou, com a mesma expressão do guarde. Era a parte que travou o aluno da rodada 1 com «na ordem contrária».
4. **A tangente é seno dividido por cosseno, e $\frac{1}{\sqrt{3}}$ = $\frac{\sqrt{3}}{3}$.** Ficou inteira, com a conta de multiplicar em cima e embaixo por $\sqrt{3}$. Era o L33.

Uma ressalva, que não é erro: o aluno da rodada 1 reclamou que «o texto não escreve os valores: eles estão só na tabela e no guarde». Isso volta em parte, mas agora a frase aponta a tabela. O teste de entendimento da rodada 2 dirá se basta. O `mov[0]` (30°, 45° e 60°) bate com o texto.

APROVADO não, porque há um problema MÉDIO.

REPROVADO: F9
