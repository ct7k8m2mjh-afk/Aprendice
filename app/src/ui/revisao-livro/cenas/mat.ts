/**
 * As cenas de Matemática do tabuleiro, uma por capítulo (a chave é o nome da casa, de logica/materiaInteira.AREAS_MAT).
 * Cada uma mostra a ideia principal do capítulo acontecendo, com números simples e conferidos. Tempos em segundos.
 */
import { area, em, fracao, mix, ponto, raiz, ret, reta, reto, risco, seta, txt, viaja, type Cena } from './motor';
import { briotRuffini, combinatoria, doisDados, giroComplexo, matrizes, mediaNivela, pascal, raizesCubica } from './mat-dados';
import { coneCilindro, elipse, euler, isometrias, piramide, razaoSegmento } from './mat-espacial';
import { areaCirculo, triangulos } from './mat-geometria';
import { financeira, meiaVida, numeracao, somaPA, teoriaConjuntos } from './mat-numeros';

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
    return caixa(6, 6, 288, 188, 3.0, 'c-a c-a0') + caixa(18, 30, 212, 152, 2.0, 'c-a c-fio') + caixa(30, 58, 140, 112, 1.0, 'c-a c-a2') + caixa(42, 92, 76, 66, 0, 'c-a c-a3')
      + txt(80, 113, 'Naturais', em(s, 0.2, 0.6), { c: 'c-r c-esc' }) + txt(80, 147, '7', em(s, 0.4, 0.8))
      + txt(160, 80, 'Inteiros', em(s, 1.2, 1.6), { c: 'c-r c-esc', a: 'end' }) + txt(142, 140, '−3', em(s, 1.4, 1.8))
      + txt(220, 52, 'Racionais', em(s, 2.2, 2.6), { ...rot, a: 'end' }) + fracao(200, 112, 1, 2, em(s, 2.4, 2.8))
      + txt(284, 28, 'Reais', em(s, 3.2, 3.6), { ...rot, a: 'end' }) + raiz(244, 96, 16, em(s, 3.4, 3.9)) + txt(270, 96, '2', em(s, 3.5, 3.9))
      + risco('M250 134h22M256 134v18M267 134v13q0 5 5 5', pi, 'c-l c-fino c-tinta');
  },
};

/** Radiciação: a raiz quadrada é o lado do quadrado */
const radiciacao: Cena = {
  dur: 4.4,
  legenda: 'A raiz quadrada de 49 é o lado do quadrado de área 49.',
  desc: 'Quadrado de 7 por 7 quadradinhos, 49 ao todo. Ao lado: 7 vezes 7 é igual a 49, então a raiz quadrada de 49 é 7.',
  quadro: (s) => {
    const L = 18, x0 = 26, y0 = 26, cheios = Math.floor(49 * reto(s, 0.7, 2.3) + 1e-6);
    let q = '';
    for (let i = 0; i < cheios; i++) q += `<rect class="c-a c-a2" x="${x0 + (i % 7) * L + 1}" y="${y0 + Math.floor(i / 7) * L + 1}" width="${L - 2}" height="${L - 2}" rx="2"/>`;
    return q + risco(ret(x0, y0, 7 * L, 7 * L), em(s, 0, 0.7))
      + txt(x0 + 63, y0 + 150, 7, em(s, 2.3, 2.7), { t: 24 }) + txt(x0 - 12, y0 + 71, 7, em(s, 2.3, 2.7), { t: 24 })
      + txt(228, 78, '7 × 7 = 49', em(s, 2.7, 3.2))
      + raiz(184, 132, 30, em(s, 3.4, 3.9), 'c-l') + txt(217, 132, 49, em(s, 3.5, 3.9), forte) + txt(264, 132, '= 7', em(s, 3.7, 4.1), forte);
  },
};

/** Expressões: o quadrado da soma em quatro partes */
const expressoes: Cena = {
  dur: 4.6,
  legenda: 'O quadrado da soma tem quatro partes: a², b² e duas vezes ab.',
  desc: 'Quadrado de lado a mais b dividido em quatro partes: a ao quadrado, b ao quadrado e dois retângulos a vezes b. Ao lado: a mais b, tudo ao quadrado, é igual a a ao quadrado mais 2ab mais b ao quadrado.',
  quadro: (s) => {
    const x = 22, y = 44, a = 72, b = 40;
    return area(ret(x, y, a, a), em(s, 0.9, 1.4), 'c-a c-a2') + area(ret(x + a, y, b, a), em(s, 1.5, 2.0)) + area(ret(x, y + a, a, b), em(s, 2.0, 2.5)) + area(ret(x + a, y + a, b, b), em(s, 2.6, 3.1), 'c-a c-a2')
      + risco(ret(x, y, a + b, a + b), em(s, 0, 0.7)) + reta(x + a, y, x + a, y + a + b, em(s, 0.5, 0.9), 'c-l c-fino') + reta(x, y + a, x + a + b, y + a, em(s, 0.5, 0.9), 'c-l c-fino')
      + txt(x + a / 2, y - 9, 'a', em(s, 0.3, 0.7), { t: 24 }) + txt(x + a + b / 2, y - 9, 'b', em(s, 0.3, 0.7), { t: 24 })
      + txt(x - 11, y + a / 2 + 7, 'a', em(s, 0.3, 0.7), { t: 24 }) + txt(x - 11, y + a + b / 2 + 7, 'b', em(s, 0.3, 0.7), { t: 24 })
      + txt(x + a / 2, y + a / 2 + 9, 'a²', em(s, 1.0, 1.4)) + txt(x + a + b / 2, y + a / 2 + 8, 'ab', em(s, 1.6, 2.0), { t: 24 })
      + txt(x + a / 2, y + a + b / 2 + 8, 'ab', em(s, 2.1, 2.5), { t: 24 }) + txt(x + a + b / 2, y + a + b / 2 + 8, 'b²', em(s, 2.7, 3.1), { t: 24 })
      + txt(222, 86, '(a + b)²', em(s, 3.2, 3.7)) + txt(222, 128, '= a² + 2ab + b²', em(s, 3.8, 4.3), { ...forte, t: 23 });
  },
};

/** Introdução às funções: cada x tem um único correspondente */
const funcaoIntro: Cena = {
  dur: 4.2,
  legenda: 'Na função, cada x de A leva a um único valor em B.',
  desc: 'Dois conjuntos, A e B. Setas levam o 1 ao 2, o 2 ao 4 e o 3 ao 6: a função f de x igual a 2x.',
  quadro: (s) => {
    const oval = (cx: number) => `M${cx - 40} 104a40 62 0 1 0 80 0a40 62 0 1 0 -80 0Z`;
    let q = area(oval(72), em(s, 0, 0.6)) + area(oval(228), em(s, 0.2, 0.8)) + txt(72, 30, 'A', em(s, 0.2, 0.7), rot) + txt(228, 30, 'B', em(s, 0.4, 0.9), rot);
    [1, 2, 3].forEach((v, i) => {
      const y = 76 + i * 34, t = 1.3 + i * 0.6;
      q += txt(72, y, v, em(s, 0.8 + i * 0.1, 1.2 + i * 0.1)) + seta(92, y - 8, 204, y - 8, em(s, t, t + 0.5)) + txt(228, y, 2 * v, em(s, t + 0.35, t + 0.7), forte);
    });
    return q + txt(150, 194, 'f(x) = 2x', em(s, 3.4, 3.9), { t: 24 });
  },
};

/** Equações e sistemas: o que troca de lado troca de operação */
const equacoes: Cena = {
  dur: 6.0,
  legenda: 'O que soma passa subtraindo; o que multiplica passa dividindo.',
  // nenhum quadro do meio mostra conta falsa: a linha 2 só aparece quando o − 3 chega (nunca se lê "2x = 11"); o 8 sobe e a
  // barra abre do centro antes de o 2 se soltar do x (nunca se lê "−8" nem "x = 8")
  desc: 'A equação 2x mais 3 igual a 11 resolvida em passos: o 3 passa para o outro lado subtraindo, 2x igual a 11 menos 3; a conta dá 2x igual a 8; o 2 passa dividindo, x igual a 8 sobre 2; x igual a 4.',
  quadro: (s) => {
    const l1 = em(s, 0, 0.5), l2 = em(s, 1.9, 2.3), vai3 = em(s, 1.3, 2.3), l3 = em(s, 2.9, 3.4), vai2 = em(s, 3.8, 4.6), sobe = em(s, 3.7, 3.9), barra = em(s, 3.9, 4.1), l4 = em(s, 5.1, 5.6);
    return txt(96, 34, '2x', l1) + txt(140, 34, '+ 3', l1) + txt(178, 34, '=', l1) + txt(210, 34, '11', l1)
      + txt(96, 78, '2x', l2) + txt(136, 78, '=', l2) + txt(170, 78, '11', l2)
      + (vai3 > 0 ? viaja(140, 34, 214, 78, vai3 < 0.5 ? '+ 3' : '− 3', vai3, { arco: -8 }) : '')
      // linha 3: nasce como 2x = 8; depois o 2 sai do 2x e desce para baixo do 8, onde a barra já espera por ele
      + (vai2 > 0 ? txt(108, 134, 'x', 1) : txt(104, 134, '2x', l3)) + txt(138, 134, '=', l3) + txt(178, 134 - 8 * sobe, '8', l3) + reta(178 - 14 * barra, 132, 178 + 14 * barra, 132, barra > 0 ? 1 : 0, 'c-l c-fino c-tinta')
      + (vai2 > 0 ? viaja(97, 134, 178, 156, '2', vai2, { arco: -14 }) : '')
      + txt(150, 192, 'x = 4', l4, { ...forte, t: 34 });
  },
};

/** Funções: a parábola, as raízes e o vértice */
const funcoes: Cena = {
  dur: 4.6,
  legenda: 'Raízes no eixo x; com a\u00a0>\u00a00, o vértice é o ponto mais baixo.',
  desc: 'Parábola de y igual a x ao quadrado menos 4x mais 3, com as raízes 1 e 3 marcadas no eixo x e o vértice no ponto 2, menos 1.',
  quadro: (s) => {
    const ox = 40, oy = 128, u = 30;
    return reta(14, oy, 186, oy, em(s, 0, 0.6), 'c-l2') + reta(ox, 190, ox, 12, em(s, 0.1, 0.7), 'c-l2')
      + risco(`M${ox} ${oy - 3 * u}Q${ox + 2 * u} ${oy + 5 * u} ${ox + 4 * u} ${oy - 3 * u}`, em(s, 0.8, 2.2))
      + txt(238, 46, 'y = x² − 4x + 3', em(s, 1.6, 2.2), { t: 22 })
      + ponto(ox + u, oy, em(s, 2.6, 2.9)) + ponto(ox + 3 * u, oy, em(s, 2.8, 3.1)) + txt(238, 100, 'raízes: 1 e 3', em(s, 2.8, 3.3), rot)
      + ponto(ox + 2 * u, oy + u, em(s, 3.5, 3.8), 'c-p c-p2') + txt(238, 150, 'vértice: (2, −1)', em(s, 3.6, 4.1), rot);
  },
};

/** Introdução à Geometria plana (é a casa do tópico M09.1, Teorema de Pitágoras): os quadrados dos lados, com 3, 4 e 5 */
const pitagoras: Cena = {
  dur: 5.0,
  legenda: 'O quadrado da hipotenusa é a soma dos quadrados dos catetos.',
  desc: 'Triângulo retângulo de catetos 3 e 4 e hipotenusa 5, com um quadrado sobre cada lado: áreas 9, 16 e 25. Ao lado: 9 mais 16 é igual a 25.',
  quadro: (s) => {
    const q9 = em(s, 1.0, 1.5), q16 = em(s, 1.6, 2.1), q25 = em(s, 2.3, 3.0);
    return '<g transform="translate(0 -9)">' + area('M54 86h42v42h-42Z', q9) + area('M96 128h56v56h-56Z', q16) + area('M96 86L152 128L194 72L138 30Z', q25, 'c-a c-a2')
      + risco('M54 86h42v42h-42Z', q9, 'c-l2') + risco('M96 128h56v56h-56Z', q16, 'c-l2') + risco('M96 86L152 128L194 72L138 30Z', q25, 'c-l2')
      + risco('M96 128L152 128L96 86Z', em(s, 0, 0.8)) + risco('M96 118h10v10', em(s, 0.6, 0.9), 'c-l c-fino')
      + txt(75, 115, 9, q9) + txt(124, 165, 16, q16) + txt(145, 88, 25, q25)
      // o lado de cada quadrado, por fora: de onde saem o 3, o 4 e o 5 da conta
      + txt(43, 116, 3, q9, { t: 24 }) + txt(124, 201, 4, q16, { t: 24 }) + txt(176, 47, 5, q25, { t: 24 }) + '</g>'
      + txt(238, 122, '3² + 4² = 5²', em(s, 3.3, 3.8), { t: 24 }) + txt(238, 164, '9 + 16 = 25', em(s, 4.0, 4.5), { ...forte, t: 24 });
  },
};

/** Trigonometria: o ponto que gira desenha a onda do seno */
const trigonometria: Cena = {
  dur: 5.6,
  legenda: 'O seno é a altura do ponto que gira no ciclo.',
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
        + (onda ? `<path class="c-l" d="${onda}"/>` : '') + ponto(px, py, 1) + ponto(wx, py, liga, 'c-p c-p2', 4) : '')
      + txt(x0 + larg + 2, cy + 68, '360°', em(s, 4.4, 4.8), { ...rot, a: 'end' }) + txt(x0, cy + 68, '0°', ini, rot);
  },
};

/** Geometria analítica: a distância entre dois pontos */
const analitica: Cena = {
  dur: 5.4,
  legenda: 'A distância entre dois pontos sai por Pitágoras.',
  desc: 'No plano cartesiano, os pontos A, em 1 e 1, e B, em 5 e 4, ligados pelo segmento d. Um triângulo retângulo de catetos 4 e 3 tem esse segmento como hipotenusa: d ao quadrado é 4 ao quadrado mais 3 ao quadrado, então d é 5.',
  quadro: (s) => {
    const ox = 30, oy = 176, u = 26, ax = ox + u, ay = oy - u, bx = ox + 5 * u, by = oy - 4 * u;
    return reta(16, oy, 190, oy, em(s, 0, 0.6), 'c-l2') + reta(ox, 190, ox, 16, em(s, 0.1, 0.7), 'c-l2')
      + area(`M${ax} ${ay}L${bx} ${ay}L${bx} ${by}Z`, em(s, 3.0, 3.5))
      + reta(ax, ay, bx, ay, em(s, 2.2, 2.7), 'c-l c-fino') + reta(bx, ay, bx, by, em(s, 2.6, 3.1), 'c-l c-fino') + risco(`M${bx - 10} ${ay}v-10h10`, em(s, 3.0, 3.3), 'c-l c-fino')
      + reta(ax, ay, bx, by, em(s, 1.4, 2.1))
      + ponto(ax, ay, em(s, 0.8, 1.1)) + ponto(bx, by, em(s, 1.0, 1.3))
      + txt(ox + 6, ay + 21, 'A(1, 1)', em(s, 0.8, 1.2), { ...rot, a: 'start' }) + txt(bx, by - 12, 'B(5, 4)', em(s, 1.0, 1.4), rot)
      + txt(mix(ax, bx, 0.5) - 12, mix(ay, by, 0.5) - 8, 'd', em(s, 1.8, 2.2), { ...forte, t: 26 })
      + txt(mix(ax, bx, 0.68), ay + 22, 4, em(s, 2.4, 2.8), { t: 24 }) + txt(bx + 13, mix(ay, by, 0.5) + 8, 3, em(s, 2.8, 3.2), { t: 24 })
      + txt(246, 96, 'd² = 4² + 3²', em(s, 3.7, 4.2), { t: 22 }) + txt(246, 138, 'd = 5', em(s, 4.5, 5.0), { ...forte, t: 32 });
  },
};

export const CENAS_MAT: Readonly<Record<string, Cena>> = {
  'Conjuntos numéricos': conjuntos,
  'Radiciação': radiciacao,
  'Expressões numéricas e algébricas': expressoes,
  'Introdução às funções': funcaoIntro,
  'Equações e sistemas': equacoes,
  'Funções': funcoes,
  'Introdução à Geometria plana': pitagoras,
  'Trigonometria': trigonometria,
  'Geometria analítica': analitica,
  'Teoria dos conjuntos': teoriaConjuntos,
  'Matemática financeira': financeira,
  'Lógica e sistemas de numeração': numeracao,
  'Exponenciais e logaritmos': meiaVida,
  'Sequências numéricas': somaPA,
  'Triângulos': triangulos,
  'Áreas e polígonos': areaCirculo,
  'Razão de divisão de segmento': razaoSegmento,
  'Isometrias': isometrias,
  'Geometria espacial': coneCilindro,
  'Geometria posicional e poliedros': euler,
  'Pirâmide regular e inscrições': piramide,
  'Cônicas': elipse,
  'Análise combinatória': combinatoria,
  'Fatorial e binômio de Newton': pascal,
  'Probabilidade': doisDados,
  'Estatística': mediaNivela,
  'Álgebra linear': matrizes,
  'Polinômios': briotRuffini,
  'Equações polinomiais': raizesCubica,
  'Números complexos': giroComplexo,
};
