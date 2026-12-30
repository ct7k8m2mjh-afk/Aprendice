GUIA PARA OS AUTORES DAS CENAS
(Guardado aqui em 30/12/2026. A seção 1 fala das três primeiras cenas; numa cena nova, seus arquivos são o `.mjs` dela, o JSON da página e o teste próprio. V = ferramentas/revisao-cenas. REGRA NOVA, dono, 30/12: todo número de uma conta sai, à vista, do desenho, e aparece primeiro no desenho e depois na conta, ou nos dois ao mesmo tempo, nunca primeiro na conta.)
ESTILO E FRASE (aprovados pelo dono em 30/12/2026 no vaso, M05.3-2, que é o modelo): o desenho é ilustração 2D, como a dos flashcards ("Nao é realista. É 2D"), e a frase fica à mão ao lado do que muda, com seta, nunca no pé. As regras estão em docs/revisao/FORMATO-LICAO.md, "O desenho e a frase da cena". Onde este guia fala em linha da frase no pé, em 38 letras ou em desenhar objeto com traço e área, vale o que está lá (até 6 palavras). Passo a passo das peças:
  1. Referência por objeto em OBJETOS-2.md. 2. Molde na medida exata (pecas/vaso/molde.py), que vai ao gerador como imagem de referência, com fundo magenta liso. 3. Pedidos em pecas/<cena>/pedidos.md. 4. Recorte e fio claro por programa (pecas/vaso/chave.py e pecas.py). 5. A cena posiciona com ilustra() e exporta `pecas` e `nota`. 6. Testes: cenasLivro (gerais) e cena-<nome> (modelo: cena-vaso.test.ts, com as sete folhas de verdade).
FIG = docs/revisao/mat/folhas/figuras
APP = app
V = ferramentas/revisao-cenas

1. SEUS ARQUIVOS (mexa só neles)
- Cubo: FIG/M11.1-2.mjs (página 2) e APP/src/testes/cena-M11.1-2.test.ts
- Parábola: FIG/M05.2.mjs (página 1; `cena = 'M05.2'`, SEM -1) e cena-M05.2.test.ts
- Cone: FIG/M11.3-2.mjs (página 2) e cena-M11.3-2.test.ts
O nome da cena é sempre o do arquivo, sem .mjs. NÃO mexa em tempo.mjs, solido.mjs, ferramentas.mjs, FiguraCena.tsx, folha.css, quadro.ts nem cenasLivro.test.ts: são de todos. Se faltar algo neles, avise no relatório. A M11.1 JÁ está em 4 páginas (2 = cubo, 3 = diagonais, 4 = planificação): não divida nem renomeie de novo.

2. MOLDE
```js
import { texto, mao, some, acende, seg, area, ponto, caminho } from './ferramentas.mjs';
import { camera, gira, rad, pinta, centro } from './solido.mjs';   // só para sólidos
import { monta } from './tempo.mjs';
export const cena = 'M11.1-2';
export const desc = 'Descrição da figura PRONTA, para quem não vê.';
export const alturas = [390, 360, 330, 300, 270, 240];             // múltiplos de 30
export const numeros = () => ({ aresta: 3, faces: 6, face: 9, total: 54 }); // TODO número escrito, saído da conta; pode ter listas
export const dados = ['aresta'];    // opcional: números que a frase dá de saída (não são resultado)
export const roteiro = { comeco: { … }, momentos: [ … ] };
export const linha = monta(roteiro, numeros);
export const desenho = (H, E = linha.fim) => '…svg…';              // função pura de H e E
```
Figura de 668 de largura; miolo de x 44 a 596, meio 320. Nomes: x de 40 a 632 e y de 0 a H. A linha da frase fica FORA do seu desenho, logo abaixo.

3. ROTEIRO (nunca escreva o segundo em que algo acontece)
```js
{ fala: 'A tampa levanta.', luz: { aTampa: 1 }, move: { tampa: { ate: 90, em: 1.1 } } }
{ fala: ['Cada face: 3 · 3', { com: 'nove', t: ' = {face}.' }, { com: 'soma', t: ' As 6: {total} cm².' }],
  luz: { a3: 1 }, sai: ['nomes'],
  move: { nove: { ate: 6, em: 2, reto: true }, soma: { ate: 1, em: 0.4, depois: 'nove' } } }
```
- comeco: toda trilha, com o valor do primeiro quadro. Não comece com a tela vazia.
- fala: texto ou pedaços. O pedaço com `com` entra quando aquela trilha começa a andar; o lugar dele já fica guardado. {nome} vem de numeros(). Aceita **negrito**, [sen:azul], [cos:terracota]. Termina com ponto.
- luz: { trilha: valor } ou ['trilha']. Acende no segundo 0 em 0,25 s e apaga sozinha no momento seguinte. A do último momento fica na figura pronta; se não quiser, apague: move: { aX: { ate: 0, em: 0.25, depois: 'soma' } }.
- sai: ['nomes']: volta ao valor do começo no segundo 0, em 0,25 s (o nome antigo sai antes de o novo entrar).
- move: { ate, em, apos?, depois?, reto? }. `apos` conta de quando o movimento do momento começa, já depois da espera; `depois: 'x'` conta de quando a trilha x acaba (x tem de vir antes na lista). `reto: true` = ritmo constante (x do gráfico, ângulo do giro). Lista [{…}, {…}] = a mesma trilha mais de uma vez, um item depois do outro.
- O motor calcula: espera = letras ÷ 24 (0,6 a 1,3 s; só conta o que já está escrito), parada de 0,8 s, mínimo de letras ÷ 13. Erro no roteiro aparece na hora, com o número do momento.
- RITMO (dono, 29/12): o que só se move, sem frase nova nem conta, leva até 0,8 s (volta inteira: até 1,8 s com giro: true). Conta: trilha com `conta: true` (ou os segundos de respiro, se for um termo que ainda não fecha a linha); quem vem `depois` dela espera 1,6 s e o fim do momento, 2,2 s. Até 8 momentos e 50 s. Veja o cabeçalho de tempo.mjs.
- Veja o relógio pronto: `node V/linha.mjs M11.1-2`

4. PEÇAS
- `texto(x, y, 's', { c: 'm', a: 'start', solto: true })`: nomes e medidas. Dentro de área pintada, 'semh'.
- `mao(x, y, 's', { c, a })`: conta à mão, Caveat 28. Resultado: c: 'f' (700, cor da matéria). Também 'cos', 'sen', 'l'. A Caveat não tem √ θ α ≈ ≤ ≥ → Δ ∞; π tem.
- `some(svg, p)`: peça entrando ou saindo, p de 0 a 1.
- `acende(pontos, p)`: peça da vez (28% do azul) por cima da área; terracota: acende(pontos, p, 'f-vez-c'). Em cima de peça acesa, só texto na cor da tinta (o teste acusa cor).
- Classes: f-tri 11% azul · f-q 8% · f-tc terracota claro · f-dentro 5% (lado de dentro; no escuro quase some) · f-r e f-c traço 2,4 · f-arco azul 3 · f-pj tracejado · f-ax eixo · f-A ponto preto · f-P azul · f-b2 terracota cheio.
- Só `translate(x y)` como transform; gire por conta.
- Sólidos: `camera(az, el)` em graus (el 90 = de cima); `gira(p, origem, eixo, radianos)`; `pinta(F, cam, P, { luz: [0..1 por face], fora: 'f-tri', dentro: 'f-dentro' })` desenha faces na ordem certa, luz, linhas de trás e da frente. F = faces com vértices no sentido anti-horário visto de fora; P leva o ponto 3D ao palco. No escuro, experimente dentro: 'f-tri'.
- Cone: pode importar de './M11.1.mjs' (cone, encosta, lig); a cópia vai junto sozinha.

5. REGISTRAR
`cd APP && node scripts/figuras_folha.mjs M11.1` (SEMPRE com o seu ID: M11.1, M05.2 ou M11.3). Grava desenho, `cena` e `falas` no JSON e copia a cena e o que ela importa para vivas/. Rode a cada mudança, antes de fotografar.

6. FOTOGRAFAR (lê docs/revisao direto; abra o PNG com Read)
- `node V/quadros.cjs 'M11.1?p=2' 1366x657 claro`: começo, meio e fim de cada momento, em V/saida/. Com instantes: `… escuro 0.3 4.7 10.5`. TUDO=1 mostra a folha esquerda inteira em cada quadro; COLS=2 aumenta.
- `node V/foto.cjs 1440x900 claro 'M11.1?p=2'`: a página dupla inteira, figura pronta.
- Altura do desenho por janela:
  M05.2 p.1 e M11.1 p.2: 390 em 1280x720, 1366x768 e 1440x789; 360 em 1280x800 e 1440x900; 300 em 1366x657.
  M11.3 p.2: 270 em 1366x657 e 360 nas outras cinco.
  Olhe claro e escuro, ao menos na maior altura e na de 1366x657.

7. TESTAR
- `cd APP && CENA=M11.1-2 npx vitest run src/testes/cenasLivro.test.ts`: os testes gerais, só da sua cena (3 s). Cada falha diz o segundo e a peça. Cobram: 4 a 8 momentos, 50 s, o ritmo, 38 letras (contando espaços), momentos encostados, frase no tempo certo, espera e parada, algo muda até 0,3 s de cada frase, parado até 50%, último quadro = figura pronta, nome sem encostar em nome, traço cheio ou ponto em todas as alturas, nada pula (nome 12 px por quadro a 30/s; peça 9 px por quadro a 60/s) nem aparece ou some de uma vez, todo número em numeros() ou em conta refeita.
- Resultado na frase: quando o pedaço termina de acender (0,25 s), o número já tem de estar no desenho com 50% ou mais. Se a trilha dura até 0,5 s e a opacidade é a própria trilha, passa.
- Seu teste próprio, em cena-<nome>.test.ts (as contas da seção 6 do contrato):
```ts
import { expect, it } from 'vitest';
import { leQuadro, raio, igualdades } from './quadro';
// @ts-expect-error cena em .mjs
import * as C from '../ui/revisao-livro/folha/vivas/M11.1-2.mjs';
// @ts-expect-error motor em .mjs
import { estado } from '../ui/revisao-livro/folha/vivas/tempo.mjs';
it('a área é 54 em todo quadro', () => { for (let t = 0; t <= C.linha.dur; t += 1 / 30) { const { E } = estado(C.linha, t); /* … */ } });
```
  leQuadro(svg) devolve { nomes, tracos, pontos, areas } com posição e opacidade.
- `node V/toca.cjs 'M11.1?p=2' 1366x768 claro`: toca no ritmo real (cerca de 35 s) e confere o tocador inteiro. SO=mao,teclado roda só essas provas. Rode com a máquina calma: a medida de 60 quadros por segundo sofre se houver muita coisa junto.
- `node V/sabota.cjs M11.1-2 V/sab-<cena>.json`: estraga 5 ou mais pontos só na memória e vê se os testes acusam. Modelo da lista: V/sab-cubo.json.
- No fim: `npx tsc --noEmit`, `npx vitest run src/testes/folha.test.ts src/testes/cenasLivro.test.ts src/testes/cena-<nome>.test.ts` e `SITE=http://127.0.0.1:4885 node scripts/confere_folhas.cjs --telas 1280x720,1366x768,1366x657,1440x789,1280x800,1440x900 <ID>`.