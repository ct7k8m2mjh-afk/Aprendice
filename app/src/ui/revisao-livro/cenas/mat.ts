/**
 * As cenas de Matemática do tabuleiro, uma por capítulo (a chave é o nome da casa, de logica/materiaInteira.AREAS_MAT).
 * Cada uma mostra a ideia principal do capítulo acontecendo, com números simples e conferidos. Tempos em segundos.
 */
import { area, em, fracao, grupo, letraPi, mix, noMeio, ponto, raiz, ret, reta, reto, risco, seta, txt, viaja, type Cena } from './motor';
import { briotRuffini, combinatoria, doisDados, giroComplexo, matrizes, mediaNivela, pascal, raizesCubica } from './mat-dados';
import { coneCilindro, elipse, euler, isometrias, piramide, razaoSegmento } from './mat-espacial';
import { areaCirculo, triangulos } from './mat-geometria';
import { financeira, meiaVida, numeracao, somaPA, teoriaConjuntos } from './mat-numeros';
import { proporcao } from './mat-novas';

const rot = { c: 'c-r' }, forte = { c: 'c-m c-mf' };

/** Conjuntos numéricos: cada conjunto dentro do seguinte */
const conjuntos: Cena = {
  dur: 4.6,
  legenda: 'Cada conjunto está dentro do seguinte.',
  desc: 'Quatro caixas, uma dentro da outra: naturais, com o 7; inteiros, com o menos 3; racionais, com um meio; reais, com raiz de 2 e pi fora da caixa dos racionais, porque são irracionais.',
  quadro: (s) => {
    const caixa = (x: number, y: number, w: number, h: number, a: number, c: string) =>
      area(`M${x + 14} ${y}h${w - 28}a14 14 0 0 1 14 14v${h - 28}a14 14 0 0 1 -14 14h${-(w - 28)}a14 14 0 0 1 -14 -14v${-(h - 28)}a14 14 0 0 1 14 -14Z`, em(s, a, a + 0.5), c);
    const pi = em(s, 3.7, 4.2);
    return caixa(6, 6, 288, 188, 3.0, 'c-a c-a0') + caixa(18, 30, 212, 152, 2.0, 'c-a c-fio') + caixa(30, 58, 140, 112, 1.0, 'c-a c-a2 c-fio') + caixa(42, 92, 84, 66, 0, 'c-a c-a3 c-fio')
      + txt(84, 114, 'Naturais', em(s, 0.2, 0.6), { c: 'c-r c-esc' }) + txt(84, 146, '7', em(s, 0.4, 0.8))
      + txt(160, 80, 'Inteiros', em(s, 1.2, 1.6), { c: 'c-r c-esc', a: 'end' }) + txt(148, 146, '−3', em(s, 1.4, 1.8))
      + txt(220, 52, 'Racionais', em(s, 2.2, 2.6), { ...rot, a: 'end' }) + fracao(200, 112, 1, 2, em(s, 2.4, 2.8))
      + txt(284, 28, 'Reais', em(s, 3.2, 3.6), { ...rot, a: 'end' }) + raiz(244, 96, 16, em(s, 3.4, 3.9), 'c-l c-fino c-tinta') + txt(270, 96, '2', em(s, 3.5, 3.9))
      + letraPi(263, 152, pi, 'c-l c-fino c-tinta', 1.25);
  },
};

/** Radiciação: a raiz quadrada é o lado do quadrado */
const radiciacao: Cena = {
  dur: 4.4,
  legenda: 'A raiz quadrada da área é o\u00a0lado do quadrado.',
  desc: 'Quadrado de 7 por 7 quadradinhos, 49 ao todo. Ao lado: 7 vezes 7 é igual a 49, então a raiz quadrada de 49 é 7.',
  quadro: (s) => {
    const L = 18, x0 = 32, y0 = 26, cheios = Math.floor(49 * reto(s, 0.7, 2.3) + 1e-6);
    let q = '';
    for (let i = 0; i < cheios; i++) q += `<rect class="c-a c-a2" x="${x0 + (i % 7) * L + 1}" y="${y0 + Math.floor(i / 7) * L + 1}" width="${L - 2}" height="${L - 2}" rx="2"/>`;
    return q + risco(ret(x0 - 2.3, y0 - 2.3, 7 * L + 4.6, 7 * L + 4.6), em(s, 0, 0.7))
      + txt(x0 + 63, y0 + 150, 7, em(s, 2.3, 2.7), { t: 24 }) + txt(x0 - 15, y0 + 71, 7, em(s, 2.3, 2.7), { t: 24 })
      + txt(231, 78, '7 × 7 = 49', em(s, 2.7, 3.2))
      + raiz(184, 132, 30, em(s, 3.4, 3.9), 'c-l') + txt(218, 132, 49, em(s, 3.5, 3.9), forte) + txt(256, 132, '= 7', em(s, 3.7, 4.1), forte);
  },
};

/** Expressões: o quadrado da soma em quatro partes */
const expressoes: Cena = {
  dur: 4.6,
  legenda: 'O quadrado da soma tem quatro partes: a², b² e duas vezes ab.',
  desc: 'Quadrado de lado a mais b dividido em quatro partes: a ao quadrado, b ao quadrado e dois retângulos a vezes b. Ao lado: a mais b, tudo ao quadrado, é igual a a ao quadrado mais 2ab mais b ao quadrado.',
  quadro: (s) => {
    const x = 27, y = 56, a = 72, b = 40;
    return area(ret(x, y, a, a), em(s, 0.9, 1.4), 'c-a c-a2') + area(ret(x + a, y, b, a), em(s, 1.5, 2.0)) + area(ret(x, y + a, a, b), em(s, 2.0, 2.5)) + area(ret(x + a, y + a, b, b), em(s, 2.6, 3.1), 'c-a c-a2')
      + risco(ret(x, y, a + b, a + b), em(s, 0, 0.7)) + reta(x + a, y, x + a, y + a + b, em(s, 0.5, 0.9), 'c-l c-fino') + reta(x, y + a, x + a + b, y + a, em(s, 0.5, 0.9), 'c-l c-fino')
      + txt(x + a / 2, y - 9, 'a', em(s, 0.3, 0.7), { t: 24 }) + txt(x + a + b / 2, y - 9, 'b', em(s, 0.3, 0.7), { t: 24 })
      + txt(x - 13, y + a / 2 + 7, 'a', em(s, 0.3, 0.7), { t: 24 }) + txt(x - 13, y + a + b / 2 + 7, 'b', em(s, 0.3, 0.7), { t: 24 })
      + txt(x + a / 2, y + a / 2 + 9, 'a²', em(s, 1.0, 1.4)) + txt(x + a + b / 2, y + a / 2 + 8, 'ab', em(s, 1.6, 2.0), { t: 24 })
      + txt(x + a / 2, y + a + b / 2 + 8, 'ab', em(s, 2.1, 2.5), { t: 24 }) + txt(x + a + b / 2, y + a + b / 2 + 8, 'b²', em(s, 2.7, 3.1), { t: 24 })
      + txt(225, 98, '(a + b)²', em(s, 3.2, 3.7)) + txt(225, 140, '= a² + 2ab + b²', em(s, 3.8, 4.3), { ...forte, t: 23 });
  },
};

/** Introdução às funções: cada x tem um único correspondente */
const funcaoIntro: Cena = {
  dur: 4.2,
  legenda: 'Na função, cada x de A leva a um único valor em B.',
  desc: 'Dois conjuntos, A e B. Setas levam o 1 ao 2, o 2 ao 4 e o 3 ao 6: a função f de x igual a 2x.',
  quadro: (s) => {
    const oval = (cx: number) => `M${cx - 40} 96a40 62 0 1 0 80 0a40 62 0 1 0 -80 0Z`;
    let q = area(oval(72), em(s, 0, 0.6), 'c-a c-fio') + area(oval(228), em(s, 0.2, 0.8), 'c-a c-fio') + txt(72, 22, 'A', em(s, 0.2, 0.7), rot) + txt(228, 22, 'B', em(s, 0.4, 0.9), rot);
    [1, 2, 3].forEach((v, i) => {
      const y = 68 + i * 34, t = 1.3 + i * 0.6;
      q += txt(72, y, v, em(s, 0.8 + i * 0.1, 1.2 + i * 0.1)) + seta(90, y - 8, 210, y - 8, em(s, t, t + 0.5)) + txt(228, y, 2 * v, em(s, t + 0.35, t + 0.7), forte);
    });
    return q + txt(150, 186, 'f(x) = 2x', em(s, 3.4, 3.9), { t: 24 });
  },
};

/** Equações e sistemas: o que troca de lado troca de operação */
const equacoes: Cena = {
  dur: 6.0,
  legenda: 'O que soma passa subtraindo; o\u00a0que multiplica passa dividindo.',
  // nenhum quadro do meio mostra conta falsa: a linha 2 só aparece quando o − 3 chega (nunca se lê "2x = 11"); o 8 sobe e a
  // barra abre do centro antes de o 2 se soltar do x (nunca se lê "−8" nem "x = 8")
  desc: 'A equação 2x mais 3 igual a 11 resolvida em passos: o 3 passa para o outro lado subtraindo, 2x igual a 11 menos 3; a conta dá 2x igual a 8; o 2 passa dividindo, x igual a 8 sobre 2; x igual a 4.',
  quadro: (s) => {
    const l1 = em(s, 0, 0.5), l2 = em(s, 2.1, 2.5), desce3 = em(s, 1.3, 1.65), vai3 = em(s, 1.6, 2.2), l3 = em(s, 2.9, 3.4), sobe = em(s, 3.6, 3.8), barra = em(s, 3.8, 4.0), desce2 = em(s, 3.85, 4.15), vai2 = em(s, 4.1, 4.7), l4 = em(s, 5.1, 5.6);
    // os sinais de igual ficam um embaixo do outro e o espaço entre os termos é o mesmo em todas as linhas
    const igual = (y: number, p: number) => txt(151, y, '=', p);
    return txt(84, 31, '2x', l1) + txt(120, 31, '+ 3', l1) + igual(31, l1) + txt(176, 31, '11', l1)
      + txt(125, 73, '2x', l2) + igual(73, l2) + txt(176, 73, '11', l2)
      // o 3 desce e anda por baixo; ao cruzar a coluna do sinal de igual, troca de sinal
      + (desce3 > 0 ? viaja(120, mix(31, 73, desce3), 213.5, mix(31, 73, desce3), vai3 < 0.4 ? '+ 3' : '− 3', vai3, { arco: 0 }) : '')
      // linha 3: nasce como 2x = 8; o 8 sobe, a barra abre, e só então o 2 desce do 2x e corre por baixo do sinal de igual até a barra
      + (desce2 > 0 ? txt(131.2, 126, 'x', 1) : txt(125, 126, '2x', l3)) + igual(126, l3) + txt(mix(174, 179, sobe), 126 - 9 * sobe, '8', l3) + reta(179 - 14 * barra, 124, 179 + 14 * barra, 124, barra > 0 ? 1 : 0, 'c-l c-fino c-tinta')
      + (desce2 > 0 ? viaja(120.2, mix(126, 146, desce2), 179, mix(126, 146, desce2), '2', vai2, { arco: 0 }) : '')
      + txt(153.4, 186, 'x = 4', l4, { ...forte, t: 32 });
  },
};

/** Funções: a parábola, as raízes e o vértice */
const funcoes: Cena = {
  dur: 4.6,
  legenda: 'Raízes no eixo x; com a\u00a0>\u00a00, o\u00a0vértice é o ponto mais baixo.',
  desc: 'Parábola de y igual a x ao quadrado menos 4x mais 3, com as raízes 1 e 3 marcadas no eixo x e o vértice no ponto 2, menos 1.',
  quadro: (s) => {
    const ox = 40, oy = 128, u = 30;
    return reta(14, oy, 186, oy, em(s, 0, 0.6), 'c-l2') + reta(ox, 190, ox, 12, em(s, 0.1, 0.7), 'c-l2')
      + risco(`M${ox} ${oy - 3 * u}Q${ox + 2 * u} ${oy + 5 * u} ${ox + 4 * u} ${oy - 3 * u}`, em(s, 0.8, 2.2))
      + txt(238, 46, 'y = x² − 4x + 3', em(s, 1.6, 2.2), { t: 22 })
      + ponto(ox + u, oy, em(s, 2.6, 2.9)) + ponto(ox + 3 * u, oy, em(s, 2.8, 3.1))
      + txt(ox + u - 12, oy + 20, 1, em(s, 2.6, 2.9), { c: 'c-r c-esc' }) + txt(ox + 3 * u + 12, oy + 20, 3, em(s, 2.8, 3.1), { c: 'c-r c-esc' }) + txt(238, 100, 'raízes: 1 e 3', em(s, 2.8, 3.3), rot)
      + ponto(ox + 2 * u, oy + u, em(s, 3.5, 3.8), 'c-p c-p2') + txt(238, 150, 'vértice: (2, −1)', em(s, 3.6, 4.1), rot);
  },
};

/** Introdução à Geometria plana (é a casa do tópico M09.1, Teorema de Pitágoras): os quadrados dos lados, com 3, 4 e 5 */
const pitagoras: Cena = {
  dur: 6.0,
  legenda: 'O quadrado da hipotenusa é a\u00a0soma dos quadrados dos catetos.',
  desc: 'Triângulo retângulo de catetos 3 e 4 e hipotenusa 5, com um quadrado sobre cada lado: áreas 9, 16 e 25. Os 9 quadradinhos de um cateto e os 16 do outro enchem o quadrado da hipotenusa. Ao lado: 9 mais 16 é igual a 25.',
  quadro: (s) => {
    const u = 14, q9 = em(s, 0.9, 1.3), q16 = em(s, 1.2, 1.6), q25 = em(s, 1.6, 2.1), n9 = em(s, 2.9, 3.2), n16 = em(s, 3.9, 4.2), n25 = em(s, 4.35, 4.7);
    // os quadradinhos de 1 por 1 saem dos quadrados dos catetos e enchem o da hipotenusa, 5 por 5, sem sobrar nem faltar;
    // enchem do lado de fora para o triângulo: nenhum passa por cima de outro que já está no lugar
    const quadradinho = (i: number) => {
      const do9 = i < 9, k = do9 ? i : i - 9, l = do9 ? 3 : 4, t = do9 ? 2.1 + k * 0.05 : 2.75 + k * 0.045, p = em(s, t, t + 0.65), vaga = 24 - i, c = (vaga % 5) + 0.5, f = Math.floor(vaga / 5) + 0.5;
      const x = (do9 ? 54 : 96) + u * (l - 0.5 - (k % l)), y = (do9 ? 86 : 128) + u * (Math.floor(k / l) + 0.5);
      return grupo(area('M-6 -6h12v12h-12Z', do9 ? q9 : q16, `c-a ${do9 ? 'c-a3' : 'c-a2'} c-fio`), mix(x, 96 + u * (0.8 * c + 0.6 * f), p), mix(y, 86 + u * (0.6 * c - 0.8 * f), p), 36.87 * p);
    };
    let pecas = '';
    if (n25 < 1) for (let i = 0; i < 25; i++) pecas += quadradinho(i);
    return '<g transform="translate(-16 -15)">' + area('M54 86h42v42h-42Z', q9) + area('M96 128h56v56h-56Z', q16)
      + risco('M54 86h42v42h-42Z', q9, 'c-l2') + risco('M96 128h56v56h-56Z', q16, 'c-l2') + pecas + area('M96 86L152 128L194 72L138 30Z', n25, 'c-a c-a2') + risco('M96 86L152 128L194 72L138 30Z', q25, 'c-l2')
      + risco('M96 128L152 128L96 86Z', em(s, 0, 0.8)) + risco('M96 118h10v10', em(s, 0.6, 0.9), 'c-l c-fino')
      + txt(74.3, 115, 9, n9) + txt(123.8, 165, 16, n16) + txt(144.8, 88, 25, em(s, 4.55, 4.9))
      // o lado de cada quadrado, por fora: de onde saem o 3, o 4 e o 5 da conta
      + txt(42.4, 115, 3, q9, { t: 24 }) + txt(124, 203, 4, q16, { t: 24 }) + txt(178.4, 47, 5, q25, { t: 24 }) + '</g>'
      + txt(224.4, 113, '3² + 4² = 5²', em(s, 4.7, 5.1), { t: 24 }) + txt(224.4, 155, '9 + 16 = 25', em(s, 5.1, 5.6), { ...forte, t: 24 });
  },
};

/** Trigonometria: o ponto que gira desenha a onda do seno */
const trigonometria: Cena = {
  dur: 5.6,
  legenda: 'O seno é a altura do\u00a0ponto que gira no ciclo.',
  desc: 'À esquerda, um ponto dá uma volta no ciclo trigonométrico; à direita, a altura dele em cada instante desenha a onda do seno, de 0 a 360 graus. No fim, o ponto para em 60 graus, com a altura marcada nos dois desenhos.',
  quadro: (s) => {
    const cx = 62, cy = 100, r = 46, x0 = 130, larg = 160, ini = em(s, 0, 0.6), th = 2 * Math.PI * reto(s, 0.7, 4.5);
    // depois da volta, o ponto recomeça e para em 60°: a figura que fica na tela mostra a altura de que a legenda fala
    // (a ligação com a onda some no fim da curva e volta no começo dela, para não saltar de um lado ao outro)
    const mais = (Math.PI / 3) * em(s, 4.8, 5.4), g = s > 4.8 ? mais : th, liga = s > 4.8 ? em(s, 4.8, 5.1) : 1 - em(s, 4.5, 4.75);
    const px = cx + r * Math.cos(g), py = cy - r * Math.sin(g), wx = x0 + larg * g / (2 * Math.PI);
    let onda = '';
    for (let a = 0; a <= th + 1e-9; a += Math.PI / 36) onda += `${onda ? 'L' : 'M'}${(x0 + larg * a / (2 * Math.PI)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
    if (onda && th < 2 * Math.PI) onda += `L${wx.toFixed(1)} ${py.toFixed(1)}`;
    return risco(`M${cx + r} ${cy}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`, ini, 'c-l2') + reta(8, cy, 292, cy, ini, 'c-l2') + reta(cx, 46, cx, 154, ini, 'c-l2')
      + (ini >= 1 ? `<path class="c-pj" opacity="${+liga.toFixed(2)}" d="M${px.toFixed(1)} ${py.toFixed(1)}L${wx.toFixed(1)} ${py.toFixed(1)}"/><path class="c-l c-fino" d="M${cx} ${cy}L${px.toFixed(1)} ${py.toFixed(1)}"/><path class="c-l" d="M${px.toFixed(1)} ${cy}L${px.toFixed(1)} ${py.toFixed(1)}"/>`
        + (onda ? `<path class="c-l" d="${onda}"/>` : '') + `<path class="c-l c-fino" opacity="${+liga.toFixed(2)}" d="M${wx.toFixed(1)} ${cy}L${wx.toFixed(1)} ${py.toFixed(1)}"/>` + ponto(px, py, 1) + ponto(wx, py, liga, 'c-p c-p2', 4) : '')
      + txt(121.6, 47, 'sen 60°', em(s, 5.2, 5.6), { ...forte, t: 26 })
      // os dois graus entram quando a onda acaba: antes, a linha tracejada passaria por cima do 0°
      + txt(x0 + larg + 2, cy - 9, '360°', em(s, 4.4, 4.8), { ...rot, a: 'end' }) + txt(x0, cy + 21, '0°', em(s, 4.4, 4.8), rot);
  },
};

/** Geometria analítica: a distância entre dois pontos */
const analitica: Cena = {
  dur: 5.9,
  legenda: 'A distância entre dois pontos sai por Pitágoras.',
  desc: 'No plano cartesiano, os pontos A, em 1 e 1, e B, em 5 e 4, ligados pelo segmento d. Um triângulo retângulo de catetos 4 e 3 tem esse segmento como hipotenusa: 5 menos 1 dá o cateto 4, e 4 menos 1 dá o cateto 3. Então d ao quadrado é 4 ao quadrado mais 3 ao quadrado, que é 25, e d é 5.',
  quadro: (s) => {
    const ox = 24, oy = 180, u = 28, ax = ox + u, ay = oy - u, bx = ox + 5 * u, by = oy - 4 * u, xb = mix(ax, bx, 0.68), yb = mix(ay, by, 0.5) + 8;
    const conta = 1 - em(s, 3.3, 3.5), vira = em(s, 3.5, 3.8), some = (q: string, p: number) => (p > 0 ? `<g opacity="${+p.toFixed(2)}">${q}</g>` : '');
    return reta(10, oy, 186, oy, em(s, 0, 0.5), 'c-l2') + reta(ox, 194, ox, 24, em(s, 0.1, 0.6), 'c-l2')
      + area(`M${ax} ${ay}L${bx} ${ay}L${bx} ${by}Z`, em(s, 2.5, 3.0))
      + reta(ax, ay, bx, ay, em(s, 1.8, 2.2), 'c-l c-fino') + reta(bx, ay, bx, by, em(s, 2.1, 2.5), 'c-l c-fino') + risco(`M${bx - 10} ${ay}v-10h10`, em(s, 2.5, 2.8), 'c-l c-fino')
      + reta(ax, ay, bx, by, em(s, 1.1, 1.7))
      + ponto(ax, ay, em(s, 0.6, 0.9)) + ponto(bx, by, em(s, 0.8, 1.1))
      + txt(ox + 6, ay + 21, 'A(1, 1)', em(s, 0.6, 1.0), { ...rot, a: 'start' }) + txt(bx, by - 12, 'B(5, 4)', em(s, 0.8, 1.2), rot)
      + txt(mix(ax, bx, 0.5) - 12, mix(ay, by, 0.5) - 8, 'd', em(s, 1.4, 1.8), { ...forte, t: 26 })
      // os catetos são as diferenças das coordenadas: a conta aparece e dá lugar ao número (só pela opacidade, para não descer sobre o eixo)
      + some(txt(xb + 4.4, ay + 22, '5 − 1', 1, { t: 24 }), conta * em(s, 1.9, 2.2)) + some(txt(bx + 9, yb, '4 − 1', 1, { t: 24, a: 'start' }), conta * em(s, 2.3, 2.6))
      + some(txt(xb + 2.4, ay + 22, 4, 1, { t: 24 }) + txt(bx + 15.4, yb, 3, 1, { t: 24 }), vira)
      + txt(202, 74, 'd² = 4² + 3²', em(s, 4.0, 4.4), { t: 22, a: 'start' }) + txt(202, 104, 'd² = 25', em(s, 4.6, 5.0), { t: 22, a: 'start' }) + txt(200, 146, 'd = 5', em(s, 5.2, 5.6), { ...forte, t: 32, a: 'start' });
  },
};

export const CENAS_MAT: Readonly<Record<string, Cena>> = {
  'Conjuntos numéricos': conjuntos,
  'Radiciação': noMeio(radiciacao, 2.4, 0.5),
  'Expressões numéricas e algébricas': expressoes,
  'Razão e proporção': proporcao,
  'Ângulos, Pitágoras e semelhança': pitagoras,
  'Introdução às funções': funcaoIntro,
  'Equações e sistemas': equacoes,
  'Funções': noMeio(funcoes, -3.2, -1),
  'Introdução à Geometria plana': pitagoras,
  'Trigonometria': noMeio(trigonometria, 0, 8.6),
  'Geometria analítica': noMeio(analitica, -2.8, -9),
  'Teoria dos conjuntos': noMeio(teoriaConjuntos, 0, -2),
  'Matemática financeira': financeira,
  'Lógica e sistemas de numeração': numeracao,
  'Exponenciais e logaritmos': noMeio(meiaVida, -1, -5.5),
  'Sequências numéricas': noMeio(somaPA, -5.6, -2.4),
  'Triângulos': noMeio(triangulos, -3.2, 0),
  'Áreas e polígonos': noMeio(areaCirculo, 5, -2),
  'Razão de divisão de segmento': noMeio(razaoSegmento, 0, -6.9),
  'Isometrias': isometrias,
  'Geometria espacial': noMeio(coneCilindro, 13.6, 1),
  'Geometria posicional e poliedros': noMeio(euler, 0.6, -3.2),
  'Pirâmide regular e inscrições': noMeio(piramide, 12.2, -14),
  'Cônicas': elipse,
  'Análise combinatória': noMeio(combinatoria, -1.5, -3),
  'Fatorial e binômio de Newton': noMeio(pascal, -11.2, -2.6),
  'Probabilidade': noMeio(doisDados, -4.1, 2.2),
  'Estatística': noMeio(mediaNivela, 0, -6.6),
  'Álgebra linear': noMeio(matrizes, 3, 7.5),
  'Polinômios': noMeio(briotRuffini, -7, 0.8),
  'Equações polinomiais': noMeio(raizesCubica, -4, -2.4),
  'Números complexos': noMeio(giroComplexo, 3.2, 0),
};
