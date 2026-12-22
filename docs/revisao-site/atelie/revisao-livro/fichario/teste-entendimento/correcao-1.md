# Teste de entendimento, rodada 1: correção (M10.4, Ciclo trigonométrico e arcos)

**Resultado: ainda não há certeza.** Os três alunos acertaram as 34 perguntas, mas 22 respostas vieram com lacuna e a lição tem 1 problema ALTO, 35 MÉDIOS e 17 BAIXOS (lista em `problemas-1.json`).

| Aluno | Certas | Sem lacuna | Sem certeza |
|---|---|---|---|
| Bia (só o pré-requisito) | 34/34 | 27 | p4c (respondeu no palpite) |
| Caio (frações, símbolos, frases longas) | 34/34 | 23 | p4c, p5b, p7b, p10b, cf4 |
| Duda (esqueceu quase tudo, troca seno e cosseno) | 34/34 | 30 | p4c (respondeu no palpite) |

Como corrigi:
- **certo**, **errado** ou **não sei**. **LACUNA**: um passo da resposta sem frase da lição que o ensine (apontado pelo aluno e conferido no texto). **No palpite**: resposta certa dada com "acho que…, não tenho certeza" por causa do texto. Conta como "não soube", então o problema que causou é ALTO.
- Conferi todas as citações dos alunos em `M10.4.json` e no pré-requisito (`geral.json`, M10.1 e M09.1). Todas existem. Nenhum aluno inventou frase.
- Não contei o que vai sair do livro ("Cai na prova", "Entendi", "Ainda não", contadores).

## Por item

L = problema da lição em `problemas-1.json`.

| Item | Bia | Caio | Duda |
|---|---|---|---|
| p1a, p1b, p1c | certo | certo | certo |
| p2a | certo, LACUNA L7 (meia volta = 180°) | certo, LACUNA L7 | certo |
| p2b, p2c | certo | certo | certo |
| p3a, p3b | certo | certo | certo |
| p3c | certo | certo, LACUNA L16 (cortar o 3 com o 3) | certo |
| p4a, p4b | certo | certo | certo |
| p4c | certo **no palpite**, LACUNA L20 | certo sem certeza, LACUNA L20 | certo **no palpite**, LACUNA L20 |
| p5a, p5c | certo | certo | certo |
| p5b | certo, LACUNA L36 (dividir por fração) | certo sem certeza, LACUNA L36 | certo |
| p6a, p6b, p6c | certo | certo | certo |
| p7a, p7c | certo | certo | certo |
| p7b | certo, LACUNA L36 ($\frac{1}{2}$ + (−1)) | certo sem certeza, LACUNA L36; travou em L34 | certo; travou em L34 (quase respondeu sen 180° = −1) |
| p8a, p8b, p8c | certo | certo | certo |
| p9a, p9b | certo | certo, LACUNA L43 (a conta do resto) | certo |
| p9c | certo | certo | certo |
| p10a | certo | certo | certo |
| p10b | certo, LACUNA L47 (fração ao quadrado) | certo sem certeza, LACUNA L47, L48, L36 (1 − $\frac{25}{169}$, "inverso") | certo, LACUNA L47 |
| p10c | certo, LACUNA L47 | certo, LACUNA L48 (a terna não é ligada ao seno) | certo, LACUNA L47 |
| cf1, cf2 | certo | certo | certo |
| cf3 | certo | certo, LACUNA L43 | certo |
| cf4 | certo, LACUNA L37 ("tive de inventar" como achar α pelo valor) | certo sem certeza, LACUNA L37, L53 | certo, LACUNA L37 (conferiu pelas alternativas) |

## O problema ALTO

**L20, parada 4.** O texto diz "2.º de 90° a 180°, 3.º de 180° a 270°": põe 180° em dois quadrantes. Depois diz só que esses pontos "ficam em cima dos eixos", sem dizer que não são de nenhum quadrante. No p4c, Bia e Duda responderam "acho que em nenhum dos dois, mas não tenho certeza", e Caio ficou sem certeza. A correção está em L20.

## Onde os três travaram (os MÉDIOS de 3 alunos)

- Parada 1: "1 110" com espaço comum (L1); a figura termina em "330° = $\frac{11π}{6}$ rad" (L2); "sen", "cos" e "A" aparecem antes de serem ensinados (L3); o arquinho do giro não tem seta (L4).
- Parada 2: o arco de 1 rad continua aceso no exemplo de 210° (L13).
- Parada 4: os eixos não mostram 0°, 90°, 180° e 270° (L21).
- Parada 5: x e y aparecem sem P = (x, y) (L23), e a figura não tem os nomes x, y e θ (L24).
- Parada 7: a linha da tangente ($\frac{\sqrt{3}}{3}$) não é explicada (L33).
- Pré-requisito: a lição faz contas com fração sem pôr "Frações e decimais" em "Antes você precisa saber" (L36).
- Parada 8: o caminho inverso (do valor para o ângulo) não tem exemplo, e é ele que o Confira 4 pede (L37); o ângulo α não é desenhado (L41).
- Parada 10: o exemplo não mostra a conta de elevar ao quadrado (L47) nem a de tirar a raiz (L48).

## O que não contei como problema da lição

- Caio, parada 4: "a figura para em 290°". A foto foi tirada com movimento reduzido. Na lição, P passa por 45°, 135°, 225° e 315°, um ângulo em cada quadrante.
- Caio, parada 5: "a figura mostra 50° com decimais". O texto fala de um P qualquer, e isso não muda a leitura.
- Caio, parada 7: "os pontos dos eixos não têm as coordenadas". A leitura embaixo da figura mostra cos e sen de cada ponto quando P passa por 0°, 90°, 180° e 270°. A foto parou em 60°.
- Caio, paradas 2, 3 e 10: "a conta não aparece riscada". A lição tem o `risca`. Quem não desenha o risco é o protótipo do Fichário (`m2/app.js` não usa `risca`). O site desenha (`app/src/ui/revisao-livro/caderno.ts`). A montagem do Fichário tem de manter o risco.

## Mudanças visuais

L2, L3, L4, L13, L14, L19, L21, L24, L28, L32, L41, L42 e L52 mexem na figura. Por isso, precisam do Aprovo do dono antes de ir ao site. As outras mudam só o texto da lição e não mexem na matemática nem nos ids.
