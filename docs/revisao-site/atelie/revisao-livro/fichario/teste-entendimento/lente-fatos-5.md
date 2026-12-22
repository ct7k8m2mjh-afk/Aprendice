# Lente de fatos, rodada 5: M10.4 "Ciclo trigonométrico e arcos", frases do `git diff`

Conferido em 22/12/2026. Nada foi alterado no repositório.

**Veredito: REPROVADO**, por 3 frases (F15, F16 e F17). Todas as outras frases novas foram aprovadas. A F15 é erro de resultado num extremo; a F16 e a F17 dão para ler de dois jeitos.

## Problemas, com o texto pronto

### F15 · ERRO · parada 9 (congruos), `texto[2]`
- **Trecho:** «Arco negativo: some 360° até ficar positivo.»
- **Erro:** nos múltiplos de 360° a regra dá a resposta errada. −360° + 360° = 0°, e 0° não é positivo; ao pé da letra o aluno soma mais uma volta e responde 360°. O parágrafo anterior, novo, diz «o 0° conta; o 360°, não»: a 1.ª determinação positiva de −360° é 0°.
- **Teste:** nos 3 600 arcos inteiros de −3 600° a −1°, a regra erra exatamente em −360°, −720°, …, −3 600° (10 casos). A frase já existia, mas passou a contradizer a definição que esta mudança pôs no `texto[1]`.
- **Correção:** «Arco negativo: some 360° até ele deixar de ser negativo.» (0 erros nos mesmos 3 600 arcos). O resto do parágrafo fica igual.

### F16 · DOIS SENTIDOS · parada 2 (radiano), exemplo, passo 1
- **Trecho:** «O ° some, porque aparece em cima e embaixo.»
- **Problema:** na fonte do site, «O ° some» fica quase igual a «0° some» (zero grau). Renderizei as duas em Familjen Grotesk 16 px: `lente5/r.png`. Além disso, «some» também é "adicione", e é com esse sentido que a parada 9 usa a palavra («some 360°»).
- **Correção:** «Multiplique por π sobre 180°. O símbolo de grau sai da conta, porque aparece em cima e embaixo.»

### F17 · DOIS SENTIDOS · parada 8 (reducao), `texto[3]`, passo 1
- **Trecho:** «Sem o sinal, procure o valor na linha dele na tabela da parada 7 (aqui, a do cosseno)».
- **Problema:** «dele» pode ser o valor ou o sinal, e «linha do valor» não diz qual é a linha. Isso decide a resposta: $\frac{1}{2}$ está na linha do seno (30°) e na do cosseno (60°), e só o parêntese do exemplo ajuda.
- **Correção:** «**1)** Sem o sinal, procure o valor na tabela da parada 7, na linha do que a prova deu (aqui, o cosseno): a coluna dá α = 45°.»

### Sugestão opcional (não reprova) · parada 8, `texto[4]`
- tg θ = 0 fica sem caminho: 0 não está na linha da tangente e o aviso só fala de seno e cosseno. O aluno não erra, só para. Se quiser cobrir: «Se o seno ou o cosseno for 0, 1 ou −1, ou se a tangente for 0, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°).» Com tg θ = 0, a lista dá 0° e 180°, que é o certo.

## Uma linha por frase

| Onde | Frase | Parecer |
|---|---|---|
| P2, exemplo, passo 1 | «Multiplique por π sobre 180°.» | Aprovada: 210 · π/180 = 7π/6 |
| P2, exemplo, passo 1 | «O ° some, porque aparece em cima e embaixo.» | **F16** |
| P4, `texto[1]` | «…no sentido horário, negativo.» (sem o parêntese do −60°) | Aprovada: a frase fica completa; o exemplo foi para o `texto[2]` |
| P4, `texto[2]` | «No sentido anti-horário, começando pelo quadrante de cima, à direita: 1.º entre 0° e 90°…» | Aprovada |
| P4, `texto[2]` | «4.º entre 270° e 360° (é nele que −60° termina)» | Aprovada: −60° + 360° = 300°; «nele» só pode ser o 4.º |
| P5, `texto[1]` | «o cateto adjacente é o que encosta em θ (mede x), e o oposto é o que fica de frente para θ (mede y)» | Aprovada: a hipotenusa também encosta em θ, mas a frase fala só de catetos; bate com o `texto[0]` |
| P5, `texto[1]` | «Assim, cos θ = … = x, e sen θ = … = y.» | Aprovada |
| P5, `texto[2]` | «seno e cosseno ficam sempre de −1 a 1» | Aprovada: agora inclui os extremos, que acontecem em 0°, 90°, 180° e 270° |
| P5, `texto[3]` | «A tangente é o seno dividido pelo cosseno» | Aprovada: igual à parada 7; a exceção de 90° e 270° continua logo depois |
| P7, `texto[0]` | «Na tabela, o seno aumenta quando o ângulo vai de 30° a 60°; o cosseno tem os mesmos valores, de trás para a frente.» | Aprovada: confere com a tabela e com o Guarde |
| P8, `texto[0]` | «Sem contar o sinal, os dois pontos têm o mesmo seno, o mesmo cosseno e a mesma tangente» | Aprovada: testada em 356 ângulos fora dos eixos |
| P8, `texto[0]` | «Só o sinal pode mudar, conforme o quadrante de P (tabela da parada 6).» | Aprovada: «pode» está certo (no 3.º, a tangente não muda) |
| P8, `texto[3]` | «Caminho inverso, do valor para o ângulo. Exemplo: cos θ = −√2/2.» | Aprovada |
| P8, `texto[3]`, 1) | «Sem o sinal, procure o valor na linha dele na tabela da parada 7 (aqui, a do cosseno)» | **F17** |
| P8, `texto[3]`, 1) | «a coluna dá α = 45°» | Aprovada |
| P8, `texto[3]`, 2) | «Pelo sinal, ache os quadrantes na tabela da parada 6: o cosseno é negativo no 2.º e no 3.º.» | Aprovada |
| P8, `texto[3]`, 3) | «no 1.º quadrante, θ = α; no 2.º, θ = 180° − α; no 3.º, θ = 180° + α; no 4.º, θ = 360° − α» | Aprovada: é o inverso exato das fórmulas do `texto[1]` |
| P8, `texto[3]`, 3) | «Aqui, entre 0° e 360°, θ = 180° − 45° = 135° ou θ = 180° + 45° = 225°.» | Aprovada |
| P8, `texto[4]` | «Se a prova pedir radianos, converta no fim (parada 2): 3π/4 e 5π/4.» | Aprovada: 135/180 = 3/4 e 225/180 = 5/4 |
| P8, `texto[4]` | «Se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°).» | Aprovada nos 6 casos; ver a sugestão opcional |
| P9, `texto[1]` | «O arco côngruo que fica entre 0° e 360° (o 0° conta; o 360°, não) se chama 1.ª determinação positiva: é o resto da divisão por 360°» | Aprovada: existe sempre um só; é a definição da OBMEP (0 ≤ β < 2π) |
| P9, `texto[2]` | «Arco negativo: some 360° até ficar positivo.» | **F15** |
| P9, `texto[2]` | «Nos dois casos (arco grande ou negativo), se o arco achado estiver no 2.º, no 3.º ou no 4.º quadrante, use o ângulo espelho (parada 8).» | Aprovada: o parêntese explica quais são os dois casos |
| P9, exemplo, passo 2 | risco retirado | Aprovada: ver abaixo |

## O risco retirado no exemplo da parada 9
A conta continua correta e completa. Passo 1: 1 110° = 3 · 360° + 30°. Passo 2: «Fique com o resto: 1 110° − 1 080° = 30°» e sen 1 110° = sen 30° = 1/2. Ficou melhor: com «3 · 360° +» riscado, a linha 1 passava a dizer 1 110° = 30°, que é falso (os arcos são côngruos, não iguais).

## Remissões
Ordem: 1 porquê, 2 radiano, 3 arco, 4 ciclo, 5 seno e cosseno, 6 sinais, 7 notáveis, 8 redução, 9 côngruos, 10 relação fundamental.
- «parada 2» (radianos), «parada 6» (tabela de sinais), «tabela da parada 7», «fim da parada 7» (o último parágrafo, das coordenadas nos eixos) e «parada 8» (ângulo espelho): todas certas.
- Os parágrafos e os `mov` continuam em mesmo número em todas as paradas. Na parada 8, o `mov[3]` mostra 135° e 225° e o `mov[4]` mostra 180°, como o texto.

## Contradições com o resto da lição
Só a F15. Tabelas, fichas, Guarde, Cuidado, exemplos e as 4 questões do Confira batem com as frases novas (a 4.ª, cos x = −1/2, dá 120° e 240° pelos três passos).

## Testes por programa (`lente5/testa.py`, lê a lição e as tabelas dela)
- **Parada 8, caminho inverso:** os 9 valores da tabela (seno, cosseno e tangente), com os dois sinais, contra a solução numérica em [0°, 360°): 18 casos, 0 erros. A linha usada foi a da função dada, que é o que a F17 pede para escrever.
- **Eixos:** seno e cosseno iguais a 0, 1 e −1 pela lista do fim da parada 7: 6 casos, 0 erros. tg θ = 0 (0° e 180°) não tem regra no texto.
- **Tabelas:** 9 valores notáveis e 12 sinais, 0 erros. Ângulo espelho em 356 ângulos fora dos eixos, 0 erros.
- **Parada 9, arcos de 0° a 3 600° (com os múltiplos), tirando as voltas inteiras:** 0 erros.
- **Parada 9, arcos de −3 600° a −1°:** com o texto atual, 10 erros, todos em múltiplos de 360° (dá 360°, o certo é 0°); com a correção da F15, 0 erros.
- **Contas soltas:** 17π/4 → π/4; −45° → 315°; 1 110° = 3 · 360° + 30°; 1 000° = 2 · 360° + 280°.
- **Teste do site** (`revisaoLivro.test.ts`): 58 de 58 com o texto como está. Ao corrigir o JSON, corrigir junto os dois `conteudo.js` do protótipo.

## Fontes consultadas
- OBMEP/IMPA, Material Teórico, Círculo trigonométrico, Parte 1: «A menor determinação positiva de um arco α é o valor do menor arco não-negativo β que é congruente a ele… devemos ter 0 ≤ β < 2π». https://cdnportaldaobmep.impa.br/portaldaobmep/uploads/material_teorico/83cobb4nkgsgk.pdf
- OBMEP/IMPA, Círculo trigonométrico, Parte 2 (P = (cos α, sen α), catetos com hipotenusa 1, redução com |sen α| = sen β e |cos α| = cos β, sinal pelo quadrante). https://cdnportaldaobmep.impa.br/portaldaobmep/uploads/material_teorico/a1kr4wqcoo0k8.pdf
- OBMEP/IMPA, exercícios de Círculo Trigonométrico, com arco negativo (−860° + 3 · 360° = 220°). https://cdnportaldaobmep.impa.br/portaldaobmep/uploads/material/c04oipxwhcg8c.pdf
- UFRGS, ângulos maiores que 360° (o ângulo procurado é o resto da divisão por 360°) e redução ao quadrante I (mesmo módulo, nem sempre o mesmo sinal). https://www.ufrgs.br/espmat/disciplinas/geotri/modulo3/cont_reducao2.html e https://www.ufrgs.br/espmat/disciplinas/geotri/modulo3/cont_reducao.html
- Blog do Enem: determinação principal em 0° ≤ α < 360°. https://blogdoenem.com.br/trigonometria-basica-arcos-congruos-e-primeira-determinacao-positiva/
- **Divergência entre fontes:** uma lista de exercícios da OBMEP dá 360° como primeira determinação positiva de −2 160° (https://cdnportaldaobmep.impa.br/portaldaobmep/uploads/material/sjc0frm8s30o.pdf). O material teórico da própria OBMEP e o Blog do Enem usam 0 ≤ β < 2π, a convenção da lição, que é a mesma do Confira («0 ≤ x < 2π»). A lição está certa em escolher uma e dizer qual é; a F15 é o único ponto em que ela não segue a que escolheu.

---

# Reconferência: as frases corrigidas

**Veredito: APROVADO.** F15, F16 e F17 resolvidas, e a sugestão da tangente 0 foi aplicada certa. Só essas frases mudaram na lição desde a primeira passada; os `mov` continuam iguais.

| Onde | Frase agora | Parecer |
|---|---|---|
| P2, exemplo, passo 1 (F16) | «Multiplique por π sobre 180°. O símbolo de grau sai da conta, porque aparece em cima e embaixo.» | Aprovada: um sentido só; bate com a conta |
| P8, `texto[3]`, 1) (F17) | «Sem o sinal, procure o valor na tabela da parada 7, na linha do que a prova deu (aqui, o cosseno): a coluna dá α = 45°.» | Aprovada: diz qual é a linha |
| P8, `texto[4]` | «Para radianos, converta no fim (parada 2): 3π/4 e 5π/4.» | Aprovada: mais curta que a anterior, com o mesmo sentido; 135° e 225° conferem |
| P8, `texto[4]` | «Se o seno ou o cosseno for 0, 1 ou −1, ou se a tangente for 0, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°).» | Aprovada: verdadeira nos 7 casos; tg θ = 1 e −1 ficam de fora, como devem (não caem em eixo) |
| P9, `texto[2]` (F15) | «Arco negativo: some 360° até ele deixar de ser negativo.» | Aprovada: −360° dá 0°, de acordo com o `texto[1]`; −45° dá 315° |

## Testes por programa (`lente5/testa.py` e `lente5/testa2.py`)
- Caminho inverso: 18 casos, 0 erros.
- Eixos, pelo aviso novo: seno e cosseno iguais a 0, 1 e −1, e tangente 0: 7 casos, 0 erros (tg θ = 0 dá 0° e 180°).
- 1.ª determinação positiva: arcos de 0° a 3 600° e de −36 000° a −1°, com todos os múltiplos de 360°: 0 erros.
- `revisaoLivro.test.ts`: 58 de 58 (compara o kit com o JSON). Os dois `conteudo.js` são idênticos entre si.
- Gabarito `teste.json` desta pasta: nenhuma citação com o texto antigo da lição.

## Observação, não bloqueia
A cópia do teste que está no repositório (`docs/revisao-site/atelie/revisao-livro/fichario/teste-entendimento/teste.json` e `monta_teste.py`) ainda cita as frases antigas. Se ela for só registro da rodada passada, pode ficar; se for o gabarito em uso, falta atualizar.

---

# Reconferência 2: fim da parada 8, `texto[4]`

- **Frase:** «Se o seno ou o cosseno for 0, 1 ou −1, o ponto fica sobre um eixo: use as coordenadas do fim da parada 7 (cos θ = −1 dá θ = 180°). Tangente 0 quer dizer seno 0.»
- **Verdadeira nos dois sentidos:** tg θ = sen θ/cos θ só dá 0 com sen θ = 0, e, onde o seno é 0, o cosseno é 1 ou −1, então a tangente existe e vale 0. Por programa, em [0°, 360°): tg θ = 0 em 0° e 180°, os mesmos ângulos de sen θ = 0 e os mesmos que a lista do fim da parada 7 dá.
- **Resolve o travamento:** seno 0 cai no aviso logo antes, e o seno está nas coordenadas (cos, sen). Bate com a definição de tangente da parada 5.
- **Veredito: APROVADO.**

---

# Reconferência 3: os quatro trechos mudados depois do reteste

**Veredito: APROVADO.**

- **Parada 4, `texto[2]`, sem «(é nele que −60° termina)»:** aprovada. A lista dos quadrantes fica completa. Nenhum texto, tabela, exemplo, Guarde ou Confira depende do trecho: −60° não aparece mais em frase nenhuma da lição. A figura do `texto[1]` ainda gira até −60°, e combina com «no sentido horário, negativo». O arco negativo com quadrante é explicado na parada 9 (−45° + 360° = 315°), sem usar a parada 4 além dos quadrantes.
- **Parada 8, `texto[2]`, «Receita: primeiro, ache o ângulo espelho; depois, ponha o sinal que o seno, o cosseno ou a tangente tem no quadrante de P.»:** aprovada. Bate com o Guarde e com os 3 passos do exemplo, e a numeração 1), 2), 3) agora só existe no caminho inverso. Nada mais cita «dois passos».
- **Parada 8, `texto[3]`, «**Caminho inverso**, do valor para o ângulo.»:** aprovada. Só entrou o negrito; o resto é o texto já aprovado.
- **Parada 9, `texto[2]`, «use o ângulo espelho e o sinal do quadrante (parada 8)»:** aprovada, e mais completa que antes (só o espelho daria o valor sem o sinal). A remissão está certa.

**Testes:** receita (espelho mais sinal) depois da redução da parada 9, em todos os arcos inteiros de −3 600° a 3 600° fora dos eixos, para seno, cosseno e tangente: 21 360 casos, 0 erros. Os testes anteriores, de novo: 0 erros. `revisaoLivro.test.ts`: 58 de 58. Os dois `conteudo.js` são idênticos. Gabarito `teste.json` desta pasta: nenhuma citação com texto antigo da lição.
