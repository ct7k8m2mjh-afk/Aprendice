/**
 * O CONE QUE NASCE DO GIRO E SE ABRE. O triângulo 3-4-5 dá uma volta em torno do cateto 4 e varre o cone; a lateral (uma cópia:
 * o cone fica) sai para a direita, gira até o corte ficar de frente e se abre até ficar plana: o setor de raio g e borda 2πr.
 * A lateral nunca estica: em todo quadro é um pedaço de superfície de cone de geratriz 5 e borda 6π (só a abertura cresce).
 */
import { texto, mao, some, seg, area, arco, ponto, base } from './ferramentas.mjs';
import { olho, soma, vez, dot } from './solido.mjs';
import { monta, suave } from './tempo.mjs';
export const cena = 'M11.3-2';
export const desc = 'Cone com raio 3, altura 4 e geratriz 5, que formam um triângulo retângulo. Ao lado, a lateral aberta: um pedaço de círculo de raio g, com a borda de comprimento 2πr e ângulo de 216 graus.';
export const alturas = [360, 330, 300, 270, 240];
const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, gr = (x) => x * PI / 180;
/** raio, altura, geratriz; EL é a abertura das elipses do livro (a mesma de M11.1.mjs) */
export const R = 3, HC = 4, G = Math.hypot(R, HC), EL = 0.27, FECHADO = Math.asin(R / G);
export const CAM = olho([1, 0, 0], [0, EL, 1]), PSI = Math.asin(EL * R / HC), O = [0, 0, 0], V = [0, 0, HC];
/** todo número escrito sai daqui (o 2 é o de 2πr) */
export const numeros = () => ({ raio: R, altura: HC, soma: R ** 2 + HC ** 2, geratriz: Math.sqrt(R ** 2 + HC ** 2), angulo: 360 * R / G, dois: 2 });

export const roteiro = {
  comeco: { ang: 0, eixo: 1, aTri: 0, ponta: 0, medidas: 0, aCone: 0, g: 0, nomeG: 0, c1: 0, c2: 0, c3: 0, longe: 0, pele: 0, aPele: 0, sai: 0, abre: 0, nomes: 0, pontos: 0, corre: 0, borda: 0 },
  momentos: [
    { fala: ['O triângulo gira', { com: 'ang', t: ' em volta do eixo.' }], luz: { aTri: 1, ponta: 1 }, move: { ang: { ate: 360, em: 3.4, reto: true } } },
    { fala: ['Virou um cone:', { com: 'medidas', t: ' raio {raio}, altura {altura}.' }], luz: { aCone: 1 }, move: { medidas: { ate: 1, em: 0.4 } } },
    { fala: ['O lado inclinado é a geratriz:', { com: 'c3', t: ' g = {geratriz}.' }], luz: { g: 1, nomeG: 1 }, move: { eixo: { ate: 0, em: 0.3 }, c1: { ate: 1, em: 0.35 }, c2: { ate: 1, em: 0.3, depois: 'c1', apos: 0.3 }, c3: { ate: 1, em: 0.3, depois: 'c2', apos: 0.3 } } },
    { fala: ['Tire a lateral,', { com: 'abre', t: ' corte em g e abra.' }], luz: { g: 1, nomeG: 1, pele: 1, aPele: 1 }, sai: ['c1', 'c2', 'c3'],
      move: { longe: { ate: 1, em: 1 }, nomeG: { ate: 0, em: 0.25, depois: 'longe', apos: -0.25 }, sai: { ate: 1, em: 1.1, depois: 'longe' }, abre: { ate: 1, em: 1.6, depois: 'sai', apos: -0.4, reto: true }, aPele: { ate: 0, em: 0.3, depois: 'abre', apos: -0.1 }, nomes: { ate: 1, em: 0.3, depois: 'aPele', apos: -0.15 } } },
    { fala: ['A borda é a volta da base:', { com: 'borda', t: ' 2πr.' }], luz: { g: 1, pele: 1, pontos: 1 }, move: { corre: { ate: 1, em: 1.8, reto: true }, borda: { ate: 1, em: 0.35, depois: 'corre', apos: -0.2 }, pontos: { ate: 0, em: 0.3, depois: 'corre' } } },
  ],
};
export const linha = monta(roteiro, numeros);

/* ---- a superfície de cone: vértice v, eixo a (do vértice para a base), meia abertura al, ângulo de `de` até `ate` contado de e1 para e2 */
/** o ponto a `ro` do vértice, no ângulo th em volta do eixo */
export const naCasca = ({ v, a, e1, e2, al }, ro, th) => soma(v, soma(vez(a, ro * Math.cos(al)), soma(vez(e1, ro * Math.sin(al) * Math.cos(th)), vez(e2, ro * Math.sin(al) * Math.sin(th)))));
/** a parte do cone já varrida pelo triângulo: do ângulo 0, de onde o ponto sai, até f (em graus) */
export const varrida = (f) => ({ v: V, a: [0, 0, -1], e1: [1, 0, 0], e2: [0, 1, 0], al: FECHADO, de: 0, ate: gr(f) });
/**
 * A lateral cortada em g. `sai`: ela gira 90° em volta do eixo e o corte vem para a frente. `abre`: a meia abertura vai do cone (sen = r/g)
 * até 90° e o eixo deita junto. O ângulo varrido é 2πr / (g · sen al): por isso a borda mede sempre 2πr. O meio dela é o ângulo 0.
 */
export function lateral({ sai, abre: x }) {
  const abre = (x + suave(x)) / 2; // sai e chega macio, sem correr no meio
  const c = -sai * PI / 2, w = abre * PI / 2, al = mix(FECHADO, PI / 2, abre), m = PI * R / (G * Math.sin(al)), deita = ([x, y, z]) => [x, y * Math.cos(w) + z * Math.sin(w), z * Math.cos(w) - y * Math.sin(w)];
  return { v: V, a: deita([0, 0, -1]), e1: deita([-Math.cos(c), -Math.sin(c), 0]), e2: deita([-Math.sin(c), Math.cos(c), 0]), al, de: -m, ate: m };
}
/** no ângulo th, o que se vê é o lado de fora? (a direção para fora da superfície aponta para o olho) */
export const deFora = (S, th) => Math.cos(S.al) * (Math.cos(th) * dot(S.e1, CAM.d) + Math.sin(th) * dot(S.e2, CAM.d)) - Math.sin(S.al) * dot(S.a, CAM.d) > 0;
/** os ângulos em que a superfície vira (o contorno do cone): ali a direção para fora fica de lado para o olho */
export function contorno({ a, e1, e2, al, de, ate }) {
  const x = dot(e1, CAM.d), y = dot(e2, CAM.d), m = Math.hypot(x, y), k = Math.tan(al) * dot(a, CAM.d) / m; if (!(Math.abs(k) < 1)) return [];
  const o = Math.atan2(y, x), q = Math.acos(k);
  return [o - q, o + q].map((t) => { while (t < de) t += 2 * PI; while (t >= de + 2 * PI) t -= 2 * PI; return t; }).filter((t) => t < ate).sort((p, r) => p - r);
}
/**
 * LINHA ESCONDIDA EXATA. O ponto (ro, th) da superfície está tapado por ela mesma? A reta que sai dele para o olho fura o cone em mais
 * um lugar (equação do 2.º grau com uma raiz zero): está tapado se esse lugar faz parte do pedaço que existe.
 */
export function tapado(S, ro, th) {
  const w = soma(naCasca(S, ro, th), vez(S.v, -1)), d = CAM.d, k = Math.cos(S.al) ** 2, wa = dot(w, S.a), da = dot(d, S.a), l = -2 * (wa * da - k * dot(w, d)) / (da * da - k * dot(d, d));
  if (!(l > 1e-6)) return false;
  const q = soma(w, vez(d, l)); if (dot(q, S.a) <= 0 || Math.hypot(...q) > G) return false;
  let t = Math.atan2(dot(q, S.e2), dot(q, S.e1)); while (t < S.de) t += 2 * PI; return t < S.ate;
}
/** corta uma linha (função de 0 a 1) nos lugares em que ela passa de vista a tapada */
export function pedacos(tapa, n = 60) {
  const o = []; let ini = 0, st = tapa(0.5 / n);
  for (let i = 1; i < n; i++) { const s = tapa((i + 0.5) / n); if (s !== st) { let a = (i - 0.5) / n, b = (i + 0.5) / n; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (tapa(m) === st) a = m; else b = m; } o.push({ t0: ini, t1: a, ve: !st }); ini = a; st = s; } }
  o.push({ t0: ini, t1: 1, ve: !st }); return o;
}
const n1 = (x) => (Math.round(x * 10) / 10).toString();
const risco = (pts, c) => `<path class="${c}" d="M${pts.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}" style="fill:none"/>`;
const giro = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / gr(3))); return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n)); };
/**
 * A superfície no estilo do livro: o lado de dentro primeiro, o de fora por cima; borda à vista cheia, tapada tracejada.
 * `reta` (0 a 1): no cone parado, os lados descem até as pontas da elipse, como na figura da página (o contorno exato fica 3 px para fora).
 * Assim sobra uma lasca da elipse do lado de fora de cada lado; `lasca` (direita, esquerda) é a força dela: 1 enquanto a parede da frente não chega ali.
 */
export function casca(S, P, { luz = 0, corte = 'f-sen', reta = 0, lasca = [0, 0] } = {}) {
  if (S.ate - S.de < 1e-3) return '';
  const p = (ro, th) => P(naCasca(S, ro, th)), v = p(0, 0), exato = contorno(S), k = PSI * reta;
  const C = exato.map((t) => lim(t + (deFora(S, t + 0.01) ? k : -k), S.de, S.ate)).sort((a, b) => a - b), q = [S.de, ...C, S.ate]; let dentro = '', fora = '', o = '';
  for (let i = 1; i < q.length; i++) {
    if (q[i] - q[i - 1] < 1e-3) continue;
    const de = deFora(S, (q[i - 1] + q[i]) / 2), arc = giro(q[i - 1], q[i]).filter((t, j, a) => de || !j || j === a.length - 1 || !C.some((c) => Math.abs(t - c) < 2 * k)), pts = [v, ...arc.map((t) => p(G, t))];
    if (de) fora += area(pts, 'f-tri') + some(area(pts, 'f-vez'), luz); else dentro += area(pts, 'f-tri') + some(area(pts, 'f-vez'), luz * 0.45);
  }
  // onde a superfície vira; perto do corte some, para não virar risco duplo
  for (const t of C) { const b = p(G, t); o += some(seg(v[0], v[1], b[0], b[1]), lim((Math.min(t - S.de, S.ate - t) * 180 / PI - 12) / 10)); }
  const naLasca = (t) => (k > 0 ? exato.findIndex((c, i) => Math.abs(t - c) <= Math.abs(C[i] - c)) : -1), escondida = (t) => { const i = naLasca(t); return i < 0 ? tapado(S, G, t) : lasca[i] < 1; };
  exato.forEach((c, i) => { if (lasca[i] < 1) o += some(risco(giro(...[C[i], 2 * c - C[i]].sort((a, b) => a - b)).map((t) => p(G, t)), 'f-cos'), lasca[i]); });
  // (o tracejado começa na ponta que não anda: os tracinhos não correm; e fica só dentro do contorno)
  // (a borda cheia que sai de trás de outra parte começa 3 px depois, senão a ponta redonda dela aparece por cima)
  const u = P([1, 0, 0]), z = P([0, 0, 0]), s1 = 0.2 * Math.hypot(u[0] - z[0], u[1] - z[1]) * G, px = (t) => { const a = p(G, t - 0.005), b = p(G, t + 0.005); return 0.034 / Math.max(0.01 * s1, Math.hypot(b[0] - a[0], b[1] - a[1])); }, solto = (x) => x > 0 && x < 1 && !C.some((c) => Math.abs(mix(S.de, S.ate, x) - c) < 0.03);
  for (const { t0, t1, ve } of pedacos((x) => escondida(mix(S.de, S.ate, x)))) {
    let a0 = mix(S.de, S.ate, t0), a1 = mix(S.de, S.ate, t1); if (ve) { if (solto(t0)) a0 += px(a0); if (solto(t1)) a1 -= px(a1); if (a1 <= a0) continue; }
    let a = giro(a0, a1); if (!ve) a = a.filter((t) => !C.some((c) => Math.abs(t - c) < 2 * k)).reverse(); if (a.length > 1) o += risco(a.map((t) => p(G, t)), ve ? 'f-cos' : 'f-pj');
  }
  if (corte) for (const t of [S.de, S.ate]) for (const x of pedacos((k) => tapado(S, k * G, t), 24)) { const a = p(x.t0 * G, t), b = p(x.t1 * G, t); o += seg(a[0], a[1], b[0], b[1], x.ve ? corte : 'f-pj'); }
  return dentro + fora + o;
}

/** os lugares do palco: de perto (o cone no meio) e de longe (o cone à esquerda, a lateral aberta à direita), com a mesma altura de vértice */
export function palco(H, { longe = 1 } = {}) {
  const s0 = H >= 300 ? 33 : H >= 270 ? 32 : 29, y0 = (H - 1.309 * G * s0) / 2 + 0.309 * G * s0, s1 = Math.min(61, (H - 14) / (HC + 1.65));
  const s = mix(s1, s0, longe), X = mix(320, 46 + R * s0, longe), Y = mix(8 + (HC + 0.5) * s1, y0 + HC * s0, longe);
  return { s, X, Y, C: [604 - G * s0, y0], P: (p) => { const [x, y] = CAM.tela(p); return [X + s * x, Y - s * y]; } };
}
export const desenho = (H, E = linha.fim) => {
  const N = numeros(), { s, X, Y, C, P } = palco(H, E), f = E.ang, r = R * s, h = HC * s, A = gr(f), tri = [R * Math.cos(A), R * Math.sin(A), 0], lig = (a, b, c) => { const p = P(a), q = P(b); return seg(p[0], p[1], q[0], q[1], c); };
  // o chão, o eixo e a parede que o triângulo já varreu (ela cobre o eixo quando passa pela frente)
  // (o que o chão tem do lado de fora de cada lado do cone some quando a parede da frente passa: à esquerda aos 180°, à direita no fim da volta)
  const lasca = [lim((360 - f) / 10), lim((190 - f) / 10)], [dir, esq] = lasca, beira = (a, b) => giro(a, b).map((t) => P([R * Math.cos(t), R * Math.sin(t), 0])), k2 = 2 * PSI;
  let o = f > 0 && f < 360 ? area([P(O), ...(esq < 1 ? [P([R, 0, 0]), ...beira(dir < 1 ? k2 : 0, PI - k2), ...beira(PI, A)] : beira(0, A))], 'f-tc') + some(area(beira(0, k2), 'f-tc'), dir < 1 ? dir : 0) + some(area(beira(PI - k2, PI), 'f-tc'), esq < 1 ? esq : 0) : '';
  if (E.eixo > 0.01) o += some(lig([0, 0, -1.15], O, 'f-ax') + lig(V, [0, 0, HC + 0.5], 'f-ax') + texto(X + 10, Y - h - 0.5 * s + 13, 'eixo', { a: 'start', solto: true, c: 'l' }), E.eixo);
  o += casca(varrida(f), P, { luz: E.aCone * 0.6, corte: null, reta: 1, lasca });
  if (f > 0 && f < 360) { const d = varrida(f).de; o += lig(V, [R * Math.cos(d), R * Math.sin(d), 0], 'f-r'); }
  // o triângulo: do lado da frente, ele passa por dentro da parede, que é de vidro
  const T = [O, tri, V].map(P); o += area(T, 'f-q') + some(area(T, 'f-vez'), E.aTri * mix(1, 0.4, lim((f - 270) / 40)));
  o += lig(O, tri) + lig(O, V) + lig(V, tri) + some(lig(V, tri, 'f-sen'), E.g);
  const l = 14 / s, k = (u, z) => P([l * u * Math.cos(A), l * u * Math.sin(A), l * z]), m = [k(1, 0), k(1, 1), k(0, 1)]; o += `<path class="f-r" style="fill:none;stroke-width:1.8" d="M${m.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}"/>`;
  o += some(texto(X + Math.max(37, r * 0.385), Y - 5, `r = ${N.raio}`, { c: 'semh', solto: true }) + texto(X - 8, Y - h * 0.3, `h = ${N.altura}`, { c: 'semh', a: 'end', solto: true }), E.medidas * mix(1, lim((E.sai - 0.6) / 0.2), E.pele)); // enquanto a lateral passa por cima, nada escrito embaixo
  o += some(ponto(...P(tri), 'f-A', 6), E.ponta);
  // a geratriz, à mão, sentada na pauta
  const cx = 431, cy = base(Y - h + 26); o += some(texto(X + r * 0.58 + 12, Y - h * 0.46, 'g', { c: 'm sen', a: 'start', solto: true }), E.nomeG);
  o += some(mao(cx, cy, `g² = ${N.raio}² + ${N.altura}²`, { a: 'start' }), E.c1) + some(mao(cx + 121, cy, `= ${N.soma}`, { a: 'start' }), E.c2) + some(mao(cx, cy + 30, `g = ${N.geratriz}`, { a: 'start', c: 'f' }), E.c3);
  // a lateral: sai de cima do cone, vem para a direita e se abre
  const L = lateral(E), dx = (C[0] - X) * E.sai, dy = (C[1] - (Y - h)) * E.sai, PL = (p) => { const [x, y] = P(p); return [x + dx, y + dy]; };
  if (E.pele > 0.01) o += some(casca(L, PL, { luz: E.aPele, reta: lim(1 - E.sai * 5) }), E.pele);
  const g = G * s, a18 = gr(18), px = g * Math.cos(a18) / 2, py = g * Math.sin(a18) / 2;
  o += some(texto(C[0] - px + 6, C[1] - py + 26, 'g', { c: 'm sen semh', solto: true }) + texto(C[0] + px - 6, C[1] - py + 26, 'g', { c: 'm sen semh', solto: true }) + arco(C[0], C[1], 26, 162, 162 + N.angulo) + texto(C[0], C[1] + 48, `${N.angulo}°`, { c: 'm p semh', solto: true })
    + texto(C[0], C[1] + g * 0.5 + 4, 'lateral aberta', { c: 'p semh', solto: true }) + texto(X + r / 2 + 12, Y - h * 0.6, `g = ${N.geratriz}`, { c: 'm sen', a: 'start', solto: true }), E.nomes);
  o += some(texto(C[0], C[1] + g - 14, `borda ${N.dois}πr`, { c: 'm cos semh', solto: true }), E.borda);
  // dois pontos andam o mesmo tanto ao mesmo tempo: um dá a volta na base, o outro vai de uma ponta à outra da borda aberta
  const b = -2 * PI * E.corre, tras = lim(Math.sin(b) * 5); o += some(ponto(...P([R * Math.cos(b), R * Math.sin(b), 0]), 'f-A', 6), E.pontos * mix(1, 0.28, tras)) + some(ponto(...PL(naCasca(L, G, mix(L.de, L.ate, E.corre))), 'f-A', 6), E.pontos);
  return o;
};
