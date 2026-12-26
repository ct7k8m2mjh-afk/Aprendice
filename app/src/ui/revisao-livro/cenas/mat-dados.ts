/** Cenas de Matemática: Contagem e estatística, e Álgebra avançada. Regras das cenas em motor.ts. */
import { area, em, fracao, grupo, mix, ponto, ret, reta, reto, risco, seta, txt, type Cena } from './motor';

const forte = { c: 'c-m c-mf' };

/** Análise combinatória (M13.1): cada camisa se junta a cada calça */
export const combinatoria: Cena = {
  dur: 5.6,
  legenda: 'Etapas independentes: multiplique as opções de cada etapa.',
  desc: 'Tabela com três camisas no alto e duas calças à esquerda, uma curta e uma comprida. Em cada encontro há uma camisa com uma calça: 3 vezes 2, seis combinações.',
  quadro: (s) => {
    const X = [108, 168, 228], Y = [66, 122], cor = ['c-a c-l c-fino', 'c-a c-a2 c-l c-fino', 'c-a c-a3 c-l c-fino'];
    const camisa = (k: number) => `<path class="${cor[k]}" d="M-7 0L-17 5L-13 14L-9 12V24H9V12L13 14L17 5L7 0Q0 5 -7 0Z"/>` + (k === 1 ? '<path class="c-l c-fino" d="M-9 15H9M-9 20H9"/>' : k === 2 ? '<path class="c-l c-fino" d="M0 6V24"/>' : '');
    const calca = (k: number) => `<path class="${cor[k * 2]}" d="M-9 0H9L10 ${k ? 24 : 15}H2L0 7L-2 ${k ? 24 : 15}H-10Z"/>`;
    const p0 = em(s, 0, 0.5), p1 = em(s, 0.5, 1.0);
    let q = reta(72, 44, 264, 44, p1, 'c-l c-fino') + reta(72, 44, 72, 172, p1, 'c-l c-fino');
    // as camisas descem para cada linha; as calças andam para cada coluna
    // (as peças que vão mais longe são desenhadas antes: passam por trás dos conjuntos prontos)
    for (const l of [1, 0]) for (const c of [2, 1, 0]) {
      const x = X[c], y = Y[l], t = 1.3 + l * 1.3 + c * 0.25, a = em(s, t, t + 0.7), b = em(s, t + 0.35, t + 1.05);
      if (b > 0) q += grupo(calca(l), mix(49, x, b), mix(y + 8, y + 24, b));
      if (a > 0) q += grupo(camisa(c), x, mix(10, y, a));
    }
    if (p0 > 0) q += `<g opacity="${p0}">` + X.map((x, c) => grupo(camisa(c), x, 10)).join('') + '</g>';
    if (p1 > 0) q += `<g opacity="${p1}">` + Y.map((y, l) => grupo(calca(l), 49, y + 8)).join('') + '</g>';
    return q + txt(168, 197, '3 × 2 = 6', em(s, 4.6, 5.1), forte);
  },
};

/** Fatorial e binômio de Newton (G19): o triângulo de Pascal cresce somando vizinhos */
export const pascal: Cena = {
  dur: 5.8,
  legenda: 'Pascal: cada número de dentro é a soma dos dois logo acima.',
  desc: 'Triângulo de Pascal até a linha 1, 4, 6, 4, 1. Cada número de dentro é a soma dos dois que estão logo acima dele. Em destaque, 3 mais 3 é igual a 6.',
  quadro: (s) => {
    const L = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]], px = (l: number, k: number) => 150 + (k - l / 2) * 54, py = (l: number) => 30 + l * 38, ini = [0.1, 0.4, 0.8, 1.9, 3.1];
    const marca = em(s, 4.6, 5.0);
    let q = '', nums = '', marcas = '';
    if (marca > 0) marcas = ponto(px(3, 1), py(3) - 9, marca, 'c-a c-fio', 16) + ponto(px(3, 2), py(3) - 9, marca, 'c-a c-fio', 16) + ponto(px(4, 2), py(4) - 9, marca, 'c-a c-a2 c-l c-fino', 17);
    L.forEach((linha, l) => linha.forEach((v, k) => {
      const dentro = k > 0 && k < l, t = ini[l] + (dentro ? (k - 1) * 0.12 : 0);
      if (dentro) for (const w of [k - 1, k]) {
        // de cada número de cima sai uma bolinha; quando as duas chegam, a soma aparece
        const p = em(s, t, t + 0.7), x1 = px(l - 1, w), y1 = py(l - 1) + 5, x2 = px(l, k), y2 = py(l) - 24;
        q += reta(x1 + (w < k ? 10 : -10), y1, x2 + (w < k ? -10.5 : 10.5), y2, p, 'c-l2') + (p > 0 && p < 1 ? ponto(mix(x1 + (w < k ? 9 : -9), x2, p), mix(y1, y2, p), 1, 'c-p', 4) : '');
      }
      nums += txt(px(l, k), py(l), v, dentro ? em(s, t + 0.65, t + 0.95) : em(s, t, t + 0.4), dentro ? forte : {});
    }));
    return q + marcas + nums + txt(244, 52, '3 + 3 = 6', em(s, 4.8, 5.3), { ...forte, t: 26 });
  },
};

/** Probabilidade (M13.4): dois dados, 36 pares, 6 com soma 7 */
export const doisDados: Cena = {
  dur: 5.8,
  legenda: 'Com chances iguais: casos favoráveis sobre casos possíveis.',
  desc: 'Tabela de 6 por 6 com os 36 pares de dois dados. As 6 casas em que a soma é 7 têm um ponto e formam uma diagonal; ao lado, os dados mostram um desses pares, 6 e 1. A probabilidade de soma 7 é 6 sobre 36, igual a 1 sobre 6.',
  quadro: (s) => {
    const L = 24, x0 = 32, y0 = 36, ini = em(s, 0, 0.5), t0 = 1.35, dt = 0.5;
    let q = '';
    for (let i = 0; i < 6; i++) {
      q += txt(x0 + (i + 0.5) * L, y0 - 9, i + 1, ini, { c: 'c-r', t: 17 }) + txt(x0 - 13, y0 + (i + 0.5) * L + 6, i + 1, ini, { c: 'c-r', t: 17 });
      for (let j = 0; j < 6; j++) q += area(ret(x0 + j * L + 1, y0 + i * L + 1, L - 2, L - 2), em(s, 0.3 + (i + j) * 0.07, 0.6 + (i + j) * 0.07), 'c-a c-fio');
    }
    const k = Math.max(0, Math.min(5, Math.floor((s - t0) / dt)));
    for (let i = 0; i < 6; i++) q += ponto(x0 + (5.5 - i) * L, y0 + (i + 0.5) * L, em(s, t0 + i * dt, t0 + i * dt + 0.25), 'c-p', 8);
    // os dois dados mostram o par da vez: 1 e 6, 2 e 5, 3 e 4, 4 e 3, 5 e 2, 6 e 1
    const pintas: Record<number, number[][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
    const dado = (x: number, v: number) => `<rect class="c-a c-fio" x="${x}" y="22" width="40" height="40" rx="8"/>` + pintas[v].map(([a, b]) => ponto(x + 20 + 11 * a, 42 + 11 * b, 1, 'c-p2', 3.8)).join('');
    const pd = em(s, t0 - 0.35, t0);
    if (pd > 0) q += `<g opacity="${pd}">` + dado(194, k + 1) + dado(244, 6 - k) + '</g>';
    return q + txt(239, 88, 'soma 7', em(s, t0, t0 + 0.3), { c: 'c-r c-esc' })
      + txt(199.6, 142, 'P =', em(s, 4.5, 4.9), { t: 26 }) + fracao(234, 135, 6, 36, em(s, 4.5, 4.9)) + txt(260.8, 142, '=', em(s, 5.0, 5.4)) + fracao(282.5, 135, 1, 6, em(s, 5.0, 5.4), { ...forte, meia: 10 });
  },
};

/** Estatística (M14.1): a média é a altura em que todas as colunas ficam iguais */
export const mediaNivela: Cena = {
  dur: 5.4,
  legenda: 'A média é o total repartido por igual entre todos.',
  desc: 'Colunas de 2, 6, 3 e 5 blocos. Os blocos que sobram nas mais altas passam para as mais baixas, e as quatro ficam com 4. Ao lado: a média é 2 mais 6 mais 3 mais 5 sobre 4, igual a 4.',
  quadro: (s) => {
    const v = [2, 6, 3, 5], L = 20, w = 26, x = (c: number) => 20 + c * 34, base = 158, y = (k: number) => base - (k + 1) * L;
    const vai: Record<string, [number, number, number]> = { '1-5': [0, 2, 1.4], '1-4': [0, 3, 2.1], '3-4': [2, 3, 2.8] };
    let fixos = '', voam = '';
    v.forEach((n, c) => {
      for (let k = 0; k < n; k++) {
        const m = vai[`${c}-${k}`], p0 = em(s, 0.1 + k * 0.1, 0.4 + k * 0.1);
        if (!m) { fixos += area(ret(x(c), y(k) + 1, w, L - 2), p0, 'c-a c-a2 c-fio'); continue; }
        const p = em(s, m[2], m[2] + 0.8), lado = em(s, m[2], m[2] + 0.45), cai = em(s, m[2] + 0.4, m[2] + 0.8);
        if (p > 0) fixos += `<path class="c-pj" d="${ret(x(c), y(k) + 1, w, L - 2)}"/>`;
        voam += area(ret(mix(x(c), x(m[0]), lado), mix(y(k), y(m[1]), cai) + 1, w, L - 2), p0, 'c-a c-a3 c-fio');
      }
      fixos += txt(x(c) + w / 2, base + 26, n, em(s, 0.4, 0.8), { t: 26 });
    });
    return reta(10, base + 1, 158, base + 1, em(s, 0, 0.4), 'c-l2') + fixos + voam + reta(10, base - 4 * L, 158, base - 4 * L, em(s, 3.6, 4.0))
      + txt(232, 42, 'média', em(s, 4.0, 4.4), { c: 'c-r c-esc' }) + fracao(232, 84, '2 + 6 + 3 + 5', 4, em(s, 4.0, 4.4), { meia: 59, t: 25 }) + txt(232, 150, '= 4', em(s, 4.6, 5.1), { ...forte, t: 32 });
  },
};

/** Álgebra linear (M15.1): linha de A vezes coluna de B */
export const matrizes: Cena = {
  dur: 6.0,
  legenda: 'Linha de A vezes coluna de B: multiplique os pares e some.',
  desc: 'Matriz A, com linhas 1, 2 e 3, 4, vezes matriz B, com linhas 2, 0 e 1, 3, igual à matriz de linhas 4, 6 e 10, 12. Em destaque, a primeira linha de A e a primeira coluna de B: 1 vezes 2 mais 2 vezes 1 é igual a 4.',
  quadro: (s) => {
    const A = [[1, 2], [3, 4]], B = [[2, 0], [1, 3]], C = [[4, 6], [10, 12]], xa = [28, 60], xb = [115, 147], xc = [218, 264], Y = [66, 104];
    const ini = em(s, 0, 0.5), faixa = em(s, 0.8, 1.2);
    const par = (x1: number, x2: number, p: number) => risco(`M${x1 + 6} 36q-14 39 0 78M${x2 - 6} 36q14 39 0 78`, p, 'c-l c-fino');
    const mat = (M: number[][], x: number[], p: number) => M.map((l, i) => l.map((v, j) => txt(x[j], Y[i], v, p)).join('')).join('');
    // os quatro números da conta acendem no lugar deles; cada um nasce de novo logo abaixo da matriz e desce para a conta
    // (se atravessassem a matriz, cobririam os números da segunda linha)
    const vagas = [66, 104, 148, 186], de = [[xa[0], Y[0], 1], [xb[0], Y[0], 2], [xa[1], Y[0], 2], [xb[0], Y[1], 1]];
    // acende só na cor, sem subir: o número já está ali, e subindo se via dobrado
    const acende = (x: number, y: number, v: number, p: number) => (p > 0 ? `<g opacity="${+p.toFixed(2)}">${txt(x, y, v, 1, forte)}</g>` : '');
    let voo = '';
    de.forEach(([x, y, v], i) => {
      const t = 1.4 + Math.floor(i / 2) * 0.85, lado = em(s, t + 0.25, t + 0.6), desce = em(s, t + 0.6, t + 0.85);
      voo += acende(x, y, v, em(s, t, t + 0.25)) + (s > t + 0.1 ? grupo(txt(0, 0, v, em(s, t + 0.1, t + 0.25), forte), mix(x, vagas[i], lado), mix(140, 172, desce)) : '');
    });
    const sinais = txt(85, 172, '×', em(s, 2.2, 2.4)) + txt(126, 172, '+', em(s, 3.1, 3.3)) + txt(167, 172, '×', em(s, 3.1, 3.3)) + txt(208, 172, '=', em(s, 3.3, 3.6));
    const res = em(s, 3.5, 3.8), sobe = em(s, 4.0, 4.45), entra = em(s, 4.4, 4.7), resto = em(s, 5.0, 5.5);
    return area(ret(15, 41, 58, 34), faixa, 'c-a c-a2 c-fio') + area(ret(101, 41, 28, 72), faixa, 'c-a c-a2 c-fio')
      + txt(44, 24, 'A', ini, { c: 'c-r c-esc' }) + txt(128, 24, 'B', ini, { c: 'c-r c-esc' })
      + par(6, 82, ini) + par(90, 166, ini) + txt(180.8, 84, '=', ini) + par(194, 288, ini) + mat(A, xa, ini) + mat(B, xb, ini)
      + sinais + voo + txt(230, 172, 4, res, forte) + (sobe > 0 ? txt(mix(mix(230, 239, sobe), xc[0], entra), mix(172, Y[0], sobe), 4, 1, forte) : '')
      + txt(xc[1], Y[0], C[0][1], resto) + txt(xc[0], Y[1], C[1][0], resto) + txt(xc[1], Y[1], C[1][1], resto);
  },
};

/** Polinômios (G24): o dispositivo de Briot-Ruffini andando */
export const briotRuffini: Cena = {
  dur: 6.0,
  legenda: 'Divisor x\u00a0−\u00a0a: desça, multiplique por a e some ao próximo.',
  desc: 'Divisão de x ao quadrado menos 5x mais 7 por x menos 2, pelo dispositivo de Briot-Ruffini. Em cima, 1, menos 5 e 7; no meio, os produtos por 2: 2 e menos 6; embaixo, as somas: 1, menos 3 e 1. O quociente é x menos 3 e o resto é 1.',
  quadro: (s) => {
    const X = [120, 184, 248], y1 = 66, y2 = 100, y3 = 146, ini = em(s, 0, 0.5);
    // cada passo é uma flechinha: o 1 desce; "1 × 2" e "− 3 × 2" se leem embaixo e o produto já nasce pronto na coluna seguinte
    const passo = (x1: number, ya: number, x2: number, yb: number, vezes: number, t: number) => {
      const fica = Math.min(em(s, t, t + 0.2), 1 - em(s, t + 1.0, t + 1.2));
      return fica > 0 ? `<g opacity="${fica.toFixed(3)}">` + (vezes ? txt(vezes, y3, '× 2', 1, { c: 'c-m' }) : '') + seta(x1, ya, x2, yb, em(s, t + 0.25, t + 0.55), 'c-l c-fino') + '</g>' : '';
    };
    const fim = em(s, 5.1, 5.6);
    return txt(130, 26, 'x² − 5x + 7', ini, { t: 26, a: 'end' }) + txt(185, 25, 'dividido por', ini, { c: 'c-r c-esc', t: 17 }) + txt(235, 26, 'x − 2', ini, { t: 26, a: 'start' })
      + reta(84, 44, 84, 158, ini, 'c-l c-fino') + reta(30, 116, 284, 116, ini, 'c-l c-fino') + txt(56, y1, 2, ini, forte)
      + txt(X[0], y1, 1, ini) + txt(X[1], y1, '−5', ini) + txt(X[2], y1, '+7', ini)
      + passo(X[0], 76, X[0], 122, 0, 0.7) + txt(X[0], y3, 1, em(s, 1.2, 1.5), forte)
      + passo(162, 120, 173, 107, 151, 1.9) + txt(X[1], y2, '+2', em(s, 2.4, 2.7)) + txt(X[1], y3, '−3', em(s, 3.1, 3.4), forte)
      + passo(233, 120, 242, 107, 222, 3.5) + txt(X[2], y2, '−6', em(s, 4.0, 4.3)) + txt(X[2], y3, 1, em(s, 4.7, 5.0), forte)
      + txt(142, 189, 'quociente', fim, { c: 'c-r c-esc', t: 17, a: 'end' }) + txt(147, 190, 'x − 3', fim, { ...forte, t: 26, a: 'start' }) + txt(254, 189, 'resto', fim, { c: 'c-r c-esc', t: 17, a: 'end' }) + txt(259, 190, '1', fim, { ...forte, t: 26, a: 'start' });
  },
};

/** Equações polinomiais (G23): o ponto percorre o gráfico e marca cada raiz */
export const raizesCubica: Cena = {
  dur: 5.6,
  legenda: 'As raízes reais são os x em que o gráfico encontra o eixo x.',
  desc: 'Gráfico de y igual a x ao cubo menos 2x ao quadrado menos x mais 2, que cruza o eixo x em menos 1, 1 e 2. A equação fatorada é x mais 1, vezes x menos 1, vezes x menos 2, igual a zero.',
  quadro: (s) => {
    const ox = 118, oy = 84, ux = 46, uy = 24, f = (x: number) => (x + 1) * (x - 1) * (x - 2), ini = em(s, 0, 0.6), v = (x: number) => x.toFixed(2);
    const de = -1.38, ate = 2.5, x = mix(de, ate, reto(s, 0.8, 4.0));
    let d = '';
    for (let a = de; a < x; a += 0.04) d += `${d ? 'L' : 'M'}${v(ox + ux * a)} ${v(oy - uy * f(a))}`;
    if (d) d += `L${v(ox + ux * x)} ${v(oy - uy * f(x))}`;
    const raiz = (r: number, dx: number) => { const t = 0.8 + (3.2 * (r - de)) / (ate - de); return ponto(ox + ux * r, oy, em(s, t, t + 0.25), 'c-p', 6) + txt(ox + ux * r + dx, oy + 26, r < 0 ? `−${-r}` : r, em(s, t, t + 0.3), forte); };
    return reta(24, oy, 284, oy, ini, 'c-l2') + reta(ox, 158, ox, 12, ini, 'c-l2') + txt(278, oy - 10, 'x', ini, { t: 24 }) + txt(ox + 14, 24, 'y', ini, { t: 24 })
      + (d ? `<path class="c-l" d="${d}"/>` + (x < ate ? ponto(ox + ux * x, oy - uy * f(x), 1, 'c-p c-p2', 5) : '') : '')
      + raiz(-1, 16) + raiz(1, -12) + raiz(2, 14)
      // cada raiz marcada traz o fator dela
      + [-1, 1, 2].map((r, k) => { const t = 0.8 + (3.2 * (r - de)) / (ate - de); return txt(66.7 + 64.3 * k, 190, `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`, em(s, t + 0.3, t + 0.7), { t: 27 }); }).join('') + txt(249.7, 190, '= 0', em(s, 4.5, 4.9), { t: 27 });
  },
};

/** Números complexos (M16.2): multiplicar por i gira um quarto de volta */
export const giroComplexo: Cena = {
  dur: 6.0,
  legenda: 'Multiplicar por i gira o número 90° no sentido anti-horário.',
  desc: 'Plano complexo com os pontos 1, i, menos 1 e menos i, separados por quartos de volta num círculo tracejado; uma pontinha mostra o giro anti-horário e a seta termina no 1. Ao lado: 1 vezes i é i; i vezes i é menos 1; menos 1 vezes i é menos i; menos i vezes i é 1.',
  quadro: (s) => {
    const cx = 94, cy = 100, r = 58, ini = em(s, 0, 0.6), t = [0.9, 2.1, 3.3, 4.5], nomes = ['1', 'i', '−1', '−i'];
    let g = 0;
    for (const a of t) g += 90 * em(s, a, a + 0.8);
    const rad = (g * Math.PI) / 180, px = cx + r * Math.cos(rad), py = cy - r * Math.sin(rad), lugar = [[74, 26], [14, -r - 8], [-76, 26], [16, r + 20]];
    const conta = ['1 · i = i', 'i · i = −1', '−1 · i = −i', '−i · i = 1'];
    let arco = '';
    for (let a = 0; a <= g + 1e-9; a += 3) arco += `${arco ? 'L' : 'M'}${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(cy - r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
    return reta(4, cy, 184, cy, ini, 'c-l2') + reta(cx, 190, cx, 10, ini, 'c-l2') + (g > 0 ? `<path class="c-pj" d="${arco}"/>` : '')
      + (g > 50 ? seta(cx + r * Math.cos(0.84), cy - r * Math.sin(0.84), cx + r * Math.cos(0.88), cy - r * Math.sin(0.88), 1, 'c-l c-fino') : '')
      + seta(cx, cy, cx + (px - cx) * 0.89 * ini, cy + (py - cy) * 0.89 * ini, ini > 0 ? 1 : 0)
      + [0, 1, 2, 3].map((k) => { const p = k ? em(s, t[k - 1] + 0.7, t[k - 1] + 0.95) : ini, a = (k * Math.PI) / 2; return ponto(cx + r * Math.cos(a), cy - r * Math.sin(a), p, 'c-p', 5) + txt(cx + lugar[k][0], cy + lugar[k][1], nomes[k], p); }).join('')
      + conta.map((c, k) => txt(k === 1 ? 253.1 : 240.6, 48 + k * 40, c, em(s, t[k] + 0.7, t[k] + 1.05), { ...(k === 1 ? forte : {}), t: 26 })).join('');
  },
};
