/** Cenas de Matemática: segmentos, isometrias, Geometria espacial e cônicas. Regras das cenas em motor.ts. */
import { area, em, fracao, grupo, mix, ponto, ret, reta, reto, risco, seta, txt, type Cena } from './motor';

const forte = { c: 'c-m c-mf' };

/** AS sobre SB: as maiúsculas pedem um pouco mais de folga embaixo da barra */
const razao = (x: number, y: number, p: number) => (p > 0 ? txt(x, y - 8, 'AS', p) + reta(x - 18 * p, y, x + 18 * p, y, 1, 'c-l c-fino') + txt(x, y + 24, 'SB', p) : '');

/** Razão de divisão de segmento (G32): a parte menor cabe k vezes na maior */
export const razaoSegmento: Cena = {
  dur: 5.2,
  legenda: 'S divide AB na razão\u00a0k: AS mede k vezes SB.',
  desc: 'Segmento AB com o ponto S entre A e B. O pedaço SB, que mede 4, cabe duas vezes no pedaço AS, que mede 8. A razão k é AS sobre SB, 8 sobre 4, igual a 2.',
  quadro: (s) => {
    const xa = 30, xb = 270, y = 52, u = 20, xs = xa + 8 * u, anda = em(s, 0.9, 2.0), px = mix(xb, xs, anda), h = 16, yb = 78;
    const peca = (x: number, yy: number, p: number, c: string) => area(ret(x, yy, 4 * u, h), p, c);
    const v1 = em(s, 2.6, 3.2), v2 = em(s, 3.1, 3.7), mostra = em(s, 2.1, 2.5);
    return reta(xa, y, xb, y, em(s, 0, 0.7)) + ponto(xa, y, em(s, 0.1, 0.4), 'c-p c-p2') + ponto(xb, y, em(s, 0.5, 0.8), 'c-p c-p2')
      + txt(xa, y - 16, 'A', em(s, 0.2, 0.5), { c: 'c-r c-esc' }) + txt(xb, y - 16, 'B', em(s, 0.5, 0.8), { c: 'c-r c-esc' })
      + ponto(px, y, em(s, 0.8, 1.1), 'c-p', 6) + (s > 0.8 ? txt(px, y - 16, 'S', em(s, 1.4, 1.8), { c: 'c-r c-esc' }) : '')
      // o pedaço SB desce do segmento e é copiado duas vezes embaixo de AS
      + (v2 > 0 ? grupo(peca(0, 0, 1, 'c-a c-a2 c-fio'), mix(xs, xa, v2), yb) : '') + (v1 > 0 ? grupo(peca(0, 0, 1, 'c-a c-a2 c-fio'), mix(xs, xa + 4 * u, v1), yb) : '') + peca(xs, yb, mostra, 'c-a c-a3 c-fio')
      + txt(xa + 4 * u, yb + 40, 8, em(s, 3.7, 4.0)) + txt(xs + 2 * u, yb + 40, 4, mostra)
      + txt(74, 172, 'k =', em(s, 4.0, 4.4)) + razao(116, 164, em(s, 4.0, 4.4)) + txt(148, 172, '=', em(s, 4.2, 4.6)) + fracao(176, 164, 8, 4, em(s, 4.2, 4.6), { t: 28 }) + txt(222, 172, '= 2', em(s, 4.5, 5.0), { ...forte, t: 32 });
  },
};

/** Isometrias (G31): a mesma figura muda de lugar, gira e vira, sem mudar de tamanho */
export const isometrias: Cena = {
  dur: 5.8,
  legenda: 'Isometria muda a posição; o tamanho e a forma não mudam.',
  desc: 'Três quadros com a mesma bandeira antes e depois do movimento. Na translação, ela anda para o lado; na rotação, gira 90 graus em volta do ponto O; na reflexão, vira do outro lado do eixo r. O tamanho é sempre o mesmo.',
  quadro: (s) => {
    const ini = em(s, 0, 0.5), t1 = em(s, 0.8, 1.8), t2 = em(s, 2.2, 3.4), t3 = em(s, 3.9, 5.0);
    // a bandeira: mastro de 58 e pano de 27 por 24, com o pé em (0, 0)
    const pano = 'M0 0V-58L27 -46L0 -34', band = (c: string) => `<path class="${c}" d="${pano}"/><path class="c-l" d="M0 0V-58"/>`;
    const antes = `<path class="c-pj" d="${pano}"/>`;
    const nome = (x: number, a: string) => txt(x, 176, a, ini, { c: 'c-r c-esc', t: 17 });
    if (ini <= 0) return '';
    const P1 = 12, P2 = 156, P3 = 248, y = 118;
    const cheia = band('c-a c-a3 c-fio');
    return `<g opacity="${ini}">`
      + grupo(antes, P1, y) + (t1 > 0.25 ? seta(P1, y + 18, P1 + 42 * t1, y + 18, 1, 'c-l c-fino') : '') + grupo(cheia, P1 + 42 * t1, y)
      + grupo(antes, P2, y) + grupo(cheia, P2, y, -90 * t2, 0, 0) + ponto(P2, y, 1, 'c-p c-p2', 4)
      + `<path class="c-pj" d="M${P3} ${y - 76}V${y + 22}"/>` + grupo(antes, P3 + 8, y) + `<g transform="translate(${P3} ${y}) scale(${(1 - 2 * t3).toFixed(3)} 1)">` + grupo(cheia, 8, 0) + '</g></g>'
      + txt(P2 + 10, y + 20, 'O', ini, { c: 'c-r c-esc', t: 17 }) + txt(P3, y - 84, 'r', ini, { t: 24 })
      + nome(50, 'translação') + nome(152, 'rotação') + nome(246, 'reflexão');
  },
};

/** Geometria espacial (M11.6): três cones de água enchem o cilindro de mesma base e mesma altura */
export const coneCilindro: Cena = {
  dur: 6.0,
  legenda: 'Três cones enchem o cilindro de mesma base e mesma altura.',
  desc: 'Um cone com a ponta para baixo, em cima de um cilindro de mesma base e mesma altura h. A água do cone, despejada três vezes, enche o cilindro. O volume do cone é a área da base A vezes h sobre 3.',
  quadro: (s) => {
    const r = 42, ry = 8, h = 70, cx = 74, y0 = 20, yp = y0 + h, yc = 108, yb = yc + h, d = 0.95, ini = em(s, 0, 0.6), v = (x: number) => +x.toFixed(2);
    // cada vez, a água cai pela ponta em ritmo constante; o cone se enche de novo antes da próxima
    let caiu = 0, cone = 1;
    [0.9, 2.3, 3.7].forEach((t, i) => { const p = reto(s, t, t + d); caiu += p; if (p > 0) cone = p < 1 ? 1 - p : i < 2 ? em(s, t + d + 0.05, t + d + 0.4) : 0; });
    const f = Math.cbrt(cone), nivel = (h * caiu) / 3, yn = yb - nivel, cai = [0.9, 2.3, 3.7].some((t) => s > t && s < t + d);
    const elipse = (y: number, a: number, b: number) => `M${v(cx - a)} ${v(y)}a${v(a)} ${v(b)} 0 1 0 ${v(2 * a)} 0a${v(a)} ${v(b)} 0 1 0 ${v(-2 * a)} 0Z`;
    const conta = (i: number, t: number) => ponto(190 + 32 * i, 52, em(s, t, t + 0.3), 'c-p', 8);
    return (f > 0.02 ? area(`M${v(cx - r * f)} ${v(yp - h * f)}A${v(r * f)} ${v(ry * f)} 0 0 0 ${v(cx + r * f)} ${v(yp - h * f)}L${cx} ${yp}Z`, ini, 'c-a c-a3') + area(elipse(yp - h * f, r * f, ry * f), ini, 'c-a c-a2 c-fio') : '')
      + (cai ? `<path class="c-l" d="M${cx} ${yp + 2}V${v(yn)}"/>` : '')
      + (nivel > 0 ? area(`M${cx - r} ${v(yn)}V${yb}A${r} ${ry} 0 0 0 ${cx + r} ${yb}V${v(yn)}Z`, 1, 'c-a c-a3') + area(elipse(yn, r, ry), 1, 'c-a c-a2 c-fio') : '')
      + risco(elipse(y0, r, ry), ini) + risco(`M${cx - r} ${y0}L${cx} ${yp}L${cx + r} ${y0}`, ini)
      + risco(elipse(yc, r, ry), ini) + risco(`M${cx - r} ${yc}V${yb}A${r} ${ry} 0 0 0 ${cx + r} ${yb}V${yc}`, ini)
      + reta(cx + r + 12, y0, cx + r + 12, yp, ini, 'c-l2') + txt(cx + r + 24, y0 + 44, 'h', ini, { t: 24 }) + reta(cx + r + 12, yc, cx + r + 12, yb, ini, 'c-l2') + txt(cx + r + 24, yc + 44, 'h', ini, { t: 24 })
      + conta(0, 1.7) + conta(1, 3.1) + conta(2, 4.5) + txt(222, 86, '3 cones', em(s, 4.6, 5.0), { c: 'c-r c-esc' })
      + txt(222, 120, 'V do cone', em(s, 5.1, 5.6), { c: 'c-r c-esc' }) + txt(190, 169, '=', em(s, 5.1, 5.6), forte) + fracao(234, 161, 'A · h', 3, em(s, 5.1, 5.6), { ...forte, meia: 26 });
  },
};

/** vistas em 3D: gira em volta do eixo vertical, inclina e projeta (x para a direita, y para cima, z para quem olha) */
const vista = (giro: number, inclina: number) => (p: readonly number[]): [number, number, number] => {
  const cg = Math.cos(giro), sg = Math.sin(giro), ci = Math.cos(inclina), si = Math.sin(inclina);
  const x = p[0] * cg + p[2] * sg, z = -p[0] * sg + p[2] * cg;
  return [x, p[1] * ci - z * si, p[1] * si + z * ci];
};

/** Geometria posicional e poliedros (G17): vértices, arestas e faces do cubo, e a relação de Euler */
export const euler: Cena = {
  dur: 6.0,
  legenda: 'Em todo poliedro convexo, V\u00a0−\u00a0A\u00a0+\u00a0F\u00a0=\u00a02.',
  desc: 'Um cubo com os vértices marcados, as arestas traçadas, as de trás tracejadas, e as faces pintadas. Ao lado: 8 vértices, 12 arestas e 6 faces; 8 menos 12 mais 6 é igual a 2.',
  quadro: (s) => {
    const olha = vista(-0.55 - Math.PI * (1 - em(s, 0, 4.6)), 0.42), cx = 88, cy = 88, u = 44;
    const vs = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
    const pt = vs.map((p) => { const q = olha(p); return [+(cx + u * q[0]).toFixed(2), +(cy - u * q[1]).toFixed(2)]; });
    const faces = [[1, 3, 7, 5], [4, 5, 7, 6], [2, 3, 7, 6], [0, 2, 6, 4], [0, 1, 3, 2], [0, 1, 5, 4]];
    const normal = [[1, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]].map((v) => olha(v)[2] > 0);
    const arestas: number[][] = [];
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) arestas.push([i, i | b]);
    let fundo = '', frente = '', pinta = '', atras = '';
    faces.forEach((f, k) => {
      const d = `M${f.map((i) => pt[i].join(' ')).join('L')}Z`, t = 3.0 + k * 0.2;
      if (normal[k]) pinta += area(d, em(s, t, t + 0.3), `c-a c-a${k % 3 === 2 ? 0 : k % 3 === 1 ? 2 : 3}`);
      // a face de trás aparece por transparência só enquanto é contada
      else atras += area(d, 0.7 * Math.min(em(s, t, t + 0.2), 1 - em(s, t + 0.3, t + 0.5)), 'c-a c-a3');
    });
    arestas.forEach(([i, j], k) => {
      const p = em(s, 1.2 + k * 0.12, 1.5 + k * 0.12), ve = faces.some((f, q) => normal[q] && f.includes(i) && f.includes(j));
      if (p <= 0) return;
      const d = `M${pt[i].join(' ')}L${mix(pt[i][0], pt[j][0], p).toFixed(2)} ${mix(pt[i][1], pt[j][1], p).toFixed(2)}`;
      if (ve) frente += `<path class="c-l" d="${d}"/>`; else fundo += `<path class="c-pj" d="${d}"/>`;
    });
    const nv = Math.round(8 * reto(s, 0.1, 1.0)), na = Math.round(12 * reto(s, 1.3, 2.9)), nf = Math.round(6 * reto(s, 3.0, 4.3));
    const linha = (y: number, num: number, nome: string, t: number) => num < 1 ? '' : txt(206, y, num, em(s, t, t + 0.3), { ...forte, a: 'end' }) + txt(214, y - 1, num === 1 ? nome.slice(0, -1) : nome, em(s, t, t + 0.3), { c: 'c-r c-esc', a: 'start' });
    return pinta + atras + fundo + frente + pt.map((q, i) => ponto(q[0], q[1], em(s, 0.1 + i * 0.11, 0.35 + i * 0.11), 'c-p c-p2', 5)).join('')
      + linha(48, nv, 'vértices', 0.1) + linha(84, na, 'arestas', 1.3) + linha(120, nf, 'faces', 3.0)
      + txt(124, 186, '8 − 12 + 6', em(s, 4.9, 5.5), { t: 32 }) + txt(209, 186, '= 2', em(s, 4.9, 5.5), { ...forte, t: 32 });
  },
};

/** Pirâmide regular e inscrições (G18): o triângulo de dentro sai da pirâmide e mostra a relação entre g, h e a */
export const piramide: Cena = {
  dur: 5.6,
  legenda: 'Na pirâmide regular, g²\u00a0=\u00a0h²\u00a0+\u00a0a²: g e a são os apótemas.',
  desc: 'Pirâmide de base quadrada com a altura h, o apótema da base a e o apótema da pirâmide g formando um triângulo retângulo. O mesmo triângulo, tirado da pirâmide e visto de frente, tem catetos h e a e hipotenusa g: g ao quadrado é h ao quadrado mais a ao quadrado.',
  quadro: (s) => {
    const olha = vista(0.9, 0.36), cx = 84, cy = 126, u = 17, P = (p: number[]): number[] => { const q = olha(p); return [cx + u * q[0], cy - u * q[1]]; };
    const H = 6, a = 3, V = P([0, H, 0]), O = P([0, 0, 0]), M = P([0, 0, a]), b = [[-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a]].map(P);
    const f = (q: number[]) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`, sai = em(s, 2.4, 3.6);
    // de frente, na mesma escala: h e a em ângulo reto
    const fr = [[212, 138 - u * H], [212, 138], [212 + u * a, 138]], [v2, o2, m2] = [V, O, M].map((q, i) => [mix(q[0], fr[i][0], sai), mix(q[1], fr[i][1], sai)]);
    const base = em(s, 0, 0.5), lados = em(s, 0.4, 1.0), tri = em(s, 1.7, 2.1), nomes = em(s, 3.6, 4.0);
    const dentro = em(s, 1.2, 1.7);
    return risco(`M${f(b[3])}L${f(b[0])}L${f(b[1])}`, base) + (lados >= 1 ? `<path class="c-pj" d="M${f(b[1])}L${f(b[2])}L${f(b[3])}M${f(b[2])}L${f(V)}"/>` : '')
      + area(`M${f(V)}L${f(O)}L${f(M)}Z`, tri, 'c-a c-a2')
      + [b[0], b[1], b[3]].map((q) => reta(V[0], V[1], q[0], q[1], lados)).join('')
      + reta(V[0], V[1], O[0], O[1], dentro, 'c-l c-fino c-tinta') + reta(O[0], O[1], M[0], M[1], dentro, 'c-l c-fino c-tinta') + reta(V[0], V[1], M[0], M[1], dentro, 'c-l c-fino c-tinta')
      + (sai > 0 ? area(`M${f(v2)}L${f(o2)}L${f(m2)}Z`, 1, 'c-a c-a2') + `<path class="c-l" d="M${f(v2)}L${f(o2)}L${f(m2)}Z"/>` : '')
      + risco(`M212 128h10v10`, em(s, 3.6, 3.9), 'c-l c-fino')
      + txt(199, 138 - (u * H) / 2 + 8, 'h', nomes, { t: 26 }) + txt(212 + (u * a) / 2, 160, 'a', nomes, { t: 26 }) + txt(212 + (u * a) / 2 + 16, 138 - (u * H) / 2 + 2, 'g', nomes, { ...forte, t: 26 })
      + txt(150, 193, 'g² = h² + a²', em(s, 4.4, 5.0), { ...forte, t: 30 });
  },
};

/** Cônicas (G09): o ponto anda na elipse e as duas distâncias somam sempre o mesmo */
export const elipse: Cena = {
  dur: 5.8,
  legenda: 'Na elipse, a soma das distâncias aos dois focos não muda.',
  desc: 'Elipse com os focos F1 e F2 e um ponto dela ligado aos dois. A distância m do ponto a F1 e a distância n do ponto a F2, postas lado a lado na barra de baixo, medem juntas 2a.',
  quadro: (s) => {
    const cx = 150, cy = 78, a = 90, b = 72, c = 54, ini = em(s, 0, 0.5), x0 = cx - a;
    // uma volta inteira e mais um pedaço: para em 110°, com m e n bem diferentes
    // (ritmo constante até 4,2 s e freio suave até 5 s)
    const fim = (2 + 110 / 180) * Math.PI, w = fim / 3.7, freio = 0.8 * reto(s, 4.2, 5.0), g = w * (3.3 * reto(s, 0.9, 4.2) + freio - (freio * freio) / 1.6), volta = Math.min(g, 2 * Math.PI);
    const px = cx + a * Math.cos(g), py = cy - b * Math.sin(g), m = a + c * Math.cos(g), nn = a - c * Math.cos(g), v = (x: number) => x.toFixed(2);
    let d = '';
    for (let t = 0; t <= volta + 1e-9; t += Math.PI / 60) d += `${d ? 'L' : 'M'}${v(cx + a * Math.cos(t))} ${v(cy - b * Math.sin(t))}`;
    if (volta < 2 * Math.PI && volta > 0) d += `L${v(px)} ${v(py)}`;
    // o meio do fio, um pouco para fora do triângulo P F1 F2
    const nome = (fx: number, lado: number, t: string) => { const mx = (px + fx) / 2, my = (py + cy) / 2, L = Math.hypot(px - fx, py - cy); return txt(mx + (lado * 15 * Math.abs(py - cy)) / L, my - 5, t, em(s, 5.0, 5.3), { t: 24 }); };
    const foco = (x: number, k: number) => ponto(x, cy, ini, 'c-p c-p2') + txt(x, cy + 25, `F<tspan dy="5" style="font-size:17px">${k}</tspan>`, s < 3 ? ini - em(s, 0.9, 1.1) : em(s, 5.0, 5.3), { c: 'c-r c-esc' });
    return (volta > 0 ? `<path class="c-l" d="${d}"/>` : '')
      + (ini >= 1 ? `<path class="c-l c-fino c-tinta" d="M${cx - c} ${cy}L${v(px)} ${v(py)}L${cx + c} ${cy}"/>` + area(ret(x0, 160, m, 13), 1, 'c-a c-a3 c-l c-fino') + area(ret(x0 + m, 160, nn, 13), 1, 'c-a c-l c-fino') : '')
      + foco(cx - c, 1) + foco(cx + c, 2) + ponto(px, py, ini, 'c-p', 6) + nome(cx - c, -1, 'm') + nome(cx + c, 1, 'n')
      + txt(150, 195, 'm + n = 2a', em(s, 5.1, 5.6), { ...forte, t: 24 });
  },
};
