# Lente de fatos, rodada 1: M10.4 (Ciclo trigonométrico e arcos), só as frases que mudaram

Conferido em 21/12/2026, sem alterar nenhum arquivo.

**Arquivos lidos**
- `docs/revisao/mat/licoes/M10.4.json`
- `docs/revisao-site/atelie/revisao-livro/prototipo/kit/conteudo.js`
- O `git diff` dos dois arquivos.
- O registro `mudancas-1.md`.
- As regras `docs/revisao/FORMATO-LICAO.md`.
- O motor da figura `app/src/ui/revisao-livro/figuras/ciclo.ts`, com `tocador.ts`.
- Como as telas tocam o `mov` e numeram as paradas (`Parada.tsx` e `Mapa.tsx`).

## Como foi conferido

1. **Lista das mudanças.** Comparei a lição de antes (`git show HEAD`) com a de agora, campo por campo. Saíram 62 campos mudados, e todos estão no registro `mudancas-1.md`. Nenhuma mudança ficou fora do registro.
2. **Contas.** Testei cada conta em Python (`lente/contas.py`). As 37 deram certo:
   - 180° sobre π ≈ 57,3°;
   - 210 e 180 por 30 dão 7 e 6; 120 e 180 por 60 dão 2 e 3; 3 e 6 por 3 dão 1 e 2;
   - $\frac{2π}{3}$ · 6 = 4π; 120 · 6 = 720;
   - 450° = 360° + 90°, com cos 450° = 0;
   - os sinais nos quadrantes, com 300° no 4.º quadrante;
   - tg 30° = $\frac{1}{\sqrt{3}}$ = $\frac{\sqrt{3}}{3}$, e a tabela dos notáveis;
   - (cos, sen) de 0°, 90°, 180° e 270°;
   - os ângulos espelho, e sen 135° = $\frac{\sqrt{2}}{2}$;
   - $\frac{17π}{4}$ = 4π + $\frac{π}{4}$, com 4π = 2 voltas;
   - 3 · 360 = 1 080; 4 · 360 = 1 440, que passa de 1 110; 1 110 − 1 080 = 30;
   - 1 000 = 2 · 360 + 280;
   - ($\frac{3}{5}$)² = $\frac{9}{25}$; 1 − $\frac{9}{25}$ = $\frac{16}{25}$; √16 = 4 e √25 = 5;
   - $\frac{3}{5}$ · (−$\frac{5}{4}$) = −$\frac{3}{4}$;
   - cos x = −$\frac{1}{2}$ na primeira volta dá 120° e 240°, ou seja $\frac{2π}{3}$ e $\frac{4π}{3}$;
   - sen² + cos² = 1 numa amostra de 200 ângulos.
3. **Formato.** Rodei um programa (`lente/diff.py`) sobre todos os textos novos, que confere:
   - menos sempre U+2212 (nenhum hífen usado como menos);
   - milhar sempre com U+202F (1 110, 1 080 e 1 000; os anos de "na_prova" ficam sem separador, o que está certo);
   - nenhuma fração "a/b" fora de `$…$`;
   - nenhum HTML;
   - `$` e `**` sempre em pares;
   - nenhum espaço estranho.

   Tudo certo.
4. **Kit igual ao JSON.** O teste compara os dois palavra por palavra: parágrafos, tabela, exemplo, guarde, cuidado, Confira, "antes" e o negrito. Ele passou. A cópia `conteudo-novo.js` é idêntica ao kit.
5. **Citações de paradas.** A tela numera as paradas de 1 a 10 ("Parada n de N" em `Parada.tsx` e `Mapa.tsx`). Todas as citações apontam a parada certa:
   - "a parada 4" é `ciclo`, onde o arco começa e para que lado gira;
   - "a parada 5" é `sencos`, com o triângulo;
   - "a tabela da parada 6" é a tabela de sinais;
   - "a tabela da parada 7" é a dos notáveis.
6. **Tópico novo em "antes".** M01.1 "Frações e decimais" existe em `docs/revisao/mat/geral.json` com esse título.
7. **Teste:** `cd app && npx vitest run src/testes/revisaoLivro.test.ts` deu **41 de 41**.

## Problemas

### F1 · MÉDIA · parada 4 (ciclo) · `texto[1]`
- **Trecho:** «Girando no sentido **anti-horário** (o da seta no centro da figura), o arco é positivo»
- **Erro:** a frase manda o aluno olhar uma seta que a figura não tem.
- **Prova:** `ciclo.ts` não desenha seta nenhuma:
  - não há `marker` nem seta no SVG;
  - a classe `.lv-c-arco` de `livro.css` é só um traço, sem ponta.

  A seta é o problema L4, que está com o agente da figura. Como é mudança visual, ela ainda precisa da permissão do dono (CLAUDE.md, decisão de 11/11/2026), e pode não ser aprovada.
- **Correção:** o parêntese só vai ao ar junto com a seta, depois que o dono aprovar. Até lá, ou se a seta for recusada, trocar por «(o contrário do giro dos ponteiros do relógio)».

### F2 · MÉDIA · parada 8 (reducao) · `texto[2]`
- **Trecho:** «**2)** ponha o sinal que a função tem nesse quadrante.»
- **Erro:** "nesse" não tem a quem se referir na frase. O que vem logo antes é "ache o ângulo espelho", e o ângulo espelho está sempre no 1.º quadrante (texto[0]). Lida ao pé da letra, a receita manda pôr o sinal do 1.º quadrante, onde tudo é positivo. É justamente o erro que a parada quer evitar.
- **Prova:** cos 210° com o sinal do 1.º quadrante daria +$\frac{\sqrt{3}}{2}$. O certo, conferido em Python, é −$\frac{\sqrt{3}}{2}$ ≈ −0,866, como no próprio exemplo da parada. A redação antiga, "o sinal do quadrante", não tinha esse "nesse".
- **Correção:** «**2)** ponha o sinal que a função tem no quadrante do ponto P (o de θ).»

### F3 · MÉDIA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «o sinal do valor diz os quadrantes possíveis […] O ângulo é 180° − α no 2.º quadrante, 180° + α no 3.º e 360° − α no 4.º»
- **Erro:** a frase nova faz o aluno listar os quadrantes possíveis, mas só diz qual é o ângulo no 2.º, no 3.º e no 4.º. Falta o 1.º. Quando o valor é positivo, um dos dois quadrantes possíveis é sempre o 1.º:
  - seno positivo: 1.º e 2.º;
  - cosseno positivo: 1.º e 4.º;
  - tangente positiva: 1.º e 3.º.

  Numa questão do tipo "quais os valores de x, com 0 ≤ x < 2π", que é a mais comum, o aluno perde uma das respostas.
- **Prova:** sen θ = $\frac{\sqrt{2}}{2}$ com 0° ≤ θ < 360° tem duas soluções, 45° e 135° (conferido em Python). Seguindo o texto, o aluno acha só 135°.
- **Correção:** «O ângulo é o próprio α no 1.º quadrante, 180° − α no 2.º, 180° + α no 3.º e 360° − α no 4.º».

### F4 · MÉDIA · parada 8 (reducao) · `texto[3]` com o `mov[3]`
- **Trecho:** «por exemplo, sen θ = $\frac{\sqrt{2}}{2}$ no 2.º quadrante dá α = 45° e θ = 180° − 45° = 135°.»
- **Erro:** o exemplo novo não aparece na figura. Neste parágrafo, o `mov[3]` (que não mudou) é `[[150, 500], [210, 800], [330, 1000]]`:
  - a figura mostra o espelho de 30°, com a legenda "ângulo espelho: 30°" e sen = $\frac{1}{2}$ em 150°;
  - a figura para em 330°, com sen = −$\frac{1}{2}$.

  O aluno lê 45° e 135° e vê 30°, 150° e 330°.
- **Prova:** pela conta de `exato()` em `ciclo.ts`, o espelho de 150°, de 210° e de 330° é 30°, e o de 135° é 45°. Nenhum ponto do `mov[3]` é 135°.
- **Correção (uma das duas):**
  - (a) Trocar o `mov[3]` por `[[135, 500], [225, 800], [315, 1000], [135, 900]]`. Os três primeiros pontos têm espelho de 45°, um em cada quadrante, e o último volta ao 135° do exemplo. A figura tem valores exatos nesses ângulos.
  - (b) Trocar o exemplo para α = 30°, «sen θ = $\frac{1}{2}$ no 2.º quadrante dá α = 30° e θ = 180° − 30° = 150°», e terminar o `mov[3]` em `[150, 900]`.

### F5 · BAIXA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «e o valor sem o sinal dá α na tabela da parada 7»
- **Erro:** isso vale só para valores fora dos eixos. Os valores 0, 1 e −1 não estão na tabela (que tem 30°, 45° e 60°): estão no texto[1] da parada 7. O ângulo deles fica sobre um eixo, e a parada 4 agora diz que ponto sobre o eixo não pertence a nenhum quadrante. Por exemplo, em sen θ = 0 não há sinal que diga os quadrantes possíveis.
- **Prova:** a tabela da parada 7 só tem as colunas 30°, 45° e 60°. Com a regra de F3 aplicada, o caso de 1 e −1 ainda dá a resposta certa (α = 0° ou 90°). Por isso a gravidade é baixa.
- **Correção (opcional):** acrescentar «(se o valor for 0, 1 ou −1, o ângulo está sobre um eixo: veja o 2.º parágrafo da parada 7)».

### F6 · BAIXA · parada 8 (reducao) · `texto[3]`
- **Trecho:** «primeiro tire as voltas (próxima parte).»
- **Erro:** o mesmo parágrafo agora diz "a tabela da parada 7" e depois "próxima parte" para a parada 9. Os dois nomes, "parada" e "parte", ficam misturados.
- **Correção:** «(parada 9)».

### F7 · BAIXA · parada 1 (porque) · `mov[2]`
- **Trecho:** `[[150, 900]]`, no parágrafo «Essa circunferência é o **ciclo trigonométrico**…».
- **Erro:** o `mov[1]` termina em 1 110°, e `Tocador.rota` anima a partir do ângulo em que a figura está. Por isso a figura volta de 1 110° a 150° em 0,9 s: são 960° no sentido horário, quase 2,7 voltas para trás. Na parada 4 a lição vai chamar esse sentido de negativo, e na parada 1 ele ainda não foi explicado. Não há erro no texto.
- **Correção:** `[[0, 0], [150, 900]]`: a figura volta na hora para A e gira no sentido anti-horário até 150°. Com 0 ms, `vai()` vai direto ao ponto.

### F8 · BAIXA · parada 9 (congruos) · `texto[1]` com o `mov[1]`
- **Trecho:** «(por exemplo, $\frac{17π}{4}$ = 4π + $\frac{π}{4}$; tirando 4π, que são 2 voltas, fica $\frac{π}{4}$)»
- **Erro:** o aluno lê "2 voltas" enquanto a figura mostra 1 110°, com a legenda "3 volta(s) inteira(s) + 30°". A frase em graus do mesmo parágrafo bate com a figura. Só o exemplo em radianos não aparece nela.
- **Prova:** $\frac{17π}{4}$ = 765° = 2 · 360° + 45°.
- **Correção (opcional):** `mov[1]` = `[[0, 300], [765, 3000]]`. A legenda passa a mostrar "2 volta(s) inteira(s) + 45°". O exemplo da parada continua com o 1 110° no próprio `mov` de cada passo.

## Frases mudadas sem problema

Conferidas contra o critério 1 (contas), o 2 (verdade e precisão), o 3 (figura, tabela, exemplo, Guarde, Cuidado, Confira e citações) e o 4 (formato).

- **Parada 1**
  - `texto[1]`: "a parada 4 mostra" de onde o arco sai e para que lado gira; certo.
  - `texto[2]`: o p1c continua com a resposta "Falso", coerente com o texto novo.
- **Parada 2**
  - `texto[0]`, `texto[1]` e `texto[2]`: 57,3° bate com o `mov[0]` (57,3) e com a legenda da figura, "≈ 57,3°".
  - `exemplo.passos[1].faz`: o "°" se cancela de fato entre 210° · $\frac{π}{180°}$ e $\frac{210π}{180}$.
  - `guarde`: o trecho de `guarde_forte` continua dentro dele.
- **Parada 3**
  - `texto[0]` e `texto[1]`: θ aparece aqui pela primeira vez na lição, e por isso a explicação está no lugar certo.
  - `exemplo`: enunciado e passos 0 e 1 certos; o risca 3 → 1 e 6 → 2 bate com "simplifique 3 e 6 por 3".
  - `cuidado`: 120 · 6 = 720, certo.
- **Parada 4**
  - `texto[0]`: certo.
  - `texto[1]`: certo, menos o parêntese de F1.
  - `texto[2]`: os eixos não pertencem a quadrante nenhum. A figura não acende quadrante quando o ponto está no eixo (`noEixo`), e o `mov`, com 45°, 135°, 225° e 315°, só passa por pontos fora dos eixos.
- **Parada 5:** `texto[0]`, `texto[2]` e `texto[3]` certos.
  - O cateto deitado medindo x e o em pé medindo y vale no 1.º quadrante, que é o do `mov` (50°).
  - O sinal com x negativo à esquerda e y negativo abaixo bate com os pontos do `mov` (130°, 230° e 320°).
  - 450° = 360° + 90°, certo.
- **Parada 6**
  - `texto[0]` e `texto[2]`: certos.
  - Cabeçalho da tabela: certo.
  - `mov` e `valores` com 300°, que está no 4.º quadrante: a legenda mostra "cos = $\frac{1}{2}$ (+)", "sen = −$\frac{\sqrt{3}}{2}$ (−)" e "tg: −".
  - O guarde "em cima é positivo" já não choca com "sobre os eixos".
- **Parada 7:** `texto[0]` e `texto[1]` batem com a tabela (sen, cos e tg) e com o guarde ("de trás para a frente").
- **Parada 8:** `texto[0]` e `texto[1]` certos. Batem com o exemplo (150°, 210° e 300°), com o cuidado ("até o eixo horizontal") e com o Confira 2 e 4.
- **Parada 9**
  - `pergunta` e `texto[0]` certos: θ + k · 360°, com k inteiro, tem k como o número de voltas somadas, ou tiradas quando k é negativo.
  - `texto[1]` certo: a 1.ª determinação positiva vai de 0° até antes de 360°. A diferença com a figura está em F8.
  - `exemplo` inteiro certo; o risca "3 · 360° +" continua achando o trecho.
- **Parada 10:** `texto[0]` e `texto[1]` certos: os catetos são o cosseno e o seno sem o sinal, e sen² θ quer dizer (sen θ)². O enunciado e os passos 0 e 2 do exemplo também estão certos.
- **Confira:** o 3 (p, porque) e o 4 (p) certos.
- **"antes":** certo.

**Nota de formato, sem problema:** "multiplique por π sobre 180°" (parada 3, passo 0, `faz`) escreve a fração por extenso, e não como "a/b". É a mesma forma já aprovada no passo 0 da parada 2, e a conta ao lado mostra a fração empilhada.

## Para quem vem depois (não são problemas do texto)
- A cena `giro` mostra "150° = $\frac{5π}{6}$ rad" na parada 1, antes de o radiano ser ensinado. Essa parte do L2 está com o agente da figura.
- O teste de entendimento (`monta_teste.py`) cita frases da lição. Das 107 citações, 43 citam frases antigas que já não existem no texto novo. Por exemplo, o p1c cita «Tudo o que você sabe do triângulo continua valendo dentro dele.». Elas precisam ser atualizadas antes de rodar o teste de novo.
- A cópia do site, `app/public/conteudo/mat/revisao/licoes/M10.4.json`, ainda não foi refeita.

REPROVADO: F1, F2, F3, F4
