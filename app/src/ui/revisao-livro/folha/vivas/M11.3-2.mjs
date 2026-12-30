/**
 * O CONE QUE NASCE DO GIRO E SE ABRE. O triângulo 3-4-5 dá uma volta em torno do cateto 4 e varre o cone. A geratriz sai por Pitágoras,
 * em três linhas. A lateral se solta: o cone (com as medidas) vai para a esquerda e ela, fechada, para a direita, os dois ao mesmo tempo.
 * Ela ganha o corte em g, atrás, da borda ao vértice, e se abre para os lados: a frente da borda não sai do lugar, e as duas beiras do
 * corte só sobem, até a folha ficar plana. É o setor de raio g e borda 2πr. No fim, por que a área é πrg: em fatias finas, cada uma é
 * quase um triângulo, base vezes g sobre 2; juntas, as fatias são a lateral toda e as bases são a borda.
 * A lateral nunca estica: em todo quadro é um pedaço de superfície de cone de geratriz 5 e borda 6π (só a abertura cresce).
 */
import { texto, mao, some, seg, area, ponto, base } from './ferramentas.mjs';
import { olho, soma, vez, dot } from './solido.mjs';
import { emLinhas } from './nota.mjs';
import { monta, suave } from './tempo.mjs';
export const cena = 'M11.3-2';
export const desc = 'Cone com raio 3, altura 4 e geratriz 5, que formam um triângulo retângulo. Ao lado, a lateral aberta: um pedaço de círculo de raio g, com a borda de comprimento 2πr, dividido em fatias finas. Cada fatia é quase um triângulo de altura g, com a base na borda. A área da lateral é 2πr vezes g, dividido por 2: πrg.';
export const alturas = [360, 330, 300, 270, 240];
const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, gr = (x) => x * PI / 180;
/** raio, altura, geratriz; EL é a abertura das elipses do livro (a mesma de M11.1.mjs) */
export const R = 3, HC = 4, G = Math.hypot(R, HC), EL = 0.27, FECHADO = Math.asin(R / G);
export const CAM = olho([1, 0, 0], [0, EL, 1]), PSI = Math.asin(EL * R / HC), O = [0, 0, 0], V = [0, 0, HC];
/** todo número escrito sai daqui (o 2 é o de 2πr e o da metade) */
export const numeros = () => ({ raio: R, altura: HC, quadrados: [R ** 2, HC ** 2], soma: R ** 2 + HC ** 2, geratriz: Math.sqrt(R ** 2 + HC ** 2), dois: 2 });
/** a lateral aberta: os graus que ela ocupa e as fatias em que se divide (número ímpar: a do meio fica em pé, com a altura g na vertical) */
export const ANGULO = 360 * R / G, FATIAS = 13;

/** a geratriz fica azul do momento 2 até o fim */
const azul = { g: 1 };
export const roteiro = {
  comeco: { ang: 0, eixo: 1, aTri: 0, ponta: 0, aCone: 0, g: 0, medidas: 0, c1: 0, c2: 0, c3: 0, c4: 0, c5: 0, aPele: 0, sai: 0, corte: 0, abre: 0, nomes: 0, pontos: 0, corre: 0, borda: 0, fatias: 0, forte: 0, uma: 0, base: 0, aDela: 0, vezes: 0, metade: 0, junta: 0, troca: 0, corta: 0, area: 0, todas: 0 },
  momentos: [
    { fala: ['Gire o triângulo:', { com: 'aCone', t: ' vira um cone.' }], luz: { aTri: 1, ponta: 1 }, move: { ang: { ate: 360, em: 1.8, reto: true, giro: true }, aCone: { ate: 1, em: 0.4, depois: 'ang', apos: -0.15 } } },
    // a linha da geratriz, as medidas de onde ela sai e a conta, uma linha por vez
    { fala: ['A geratriz,', { com: 'c1', t: ' por Pitágoras:' }, { com: 'c5', t: ' g = {geratriz}.' }], luz: azul, sai: ['aCone'], move: { eixo: { ate: 0, em: 0.3 }, medidas: { ate: 1, em: 0.3 },
      c1: { ate: 1, em: 0.9, depois: 'medidas', apos: 0.3, conta: true }, c2: { ate: 1, em: 0.6, depois: 'c1', conta: 1 }, c3: { ate: 1, em: 0.3, depois: 'c2', conta: true }, c4: { ate: 1, em: 0.4, depois: 'c3', conta: 1 }, c5: { ate: 1, em: 0.3, depois: 'c4', conta: true } } },
    // a parede acende e se solta: o cone para um lado, ela para o outro; depois o corte, atrás, e ela se abre
    { fala: ['Tire a lateral,', { com: 'corte', t: ' corte' }, { com: 'abre', t: ' e abra.' }], luz: { ...azul, aPele: 1 }, sai: ['c1', 'c2', 'c3', 'c4', 'c5'],
      move: { sai: { ate: 1, em: 0.8 }, corte: { ate: 1, em: 0.5, depois: 'sai', apos: 0.2 }, abre: { ate: 1, em: 1.8, depois: 'corte', apos: 0.35, reto: true, giro: true }, nomes: { ate: 1, em: 0.3, depois: 'abre' } } },
    { fala: ['A borda', { com: 'corre', t: ' é a volta:' }, { com: 'borda', t: ' {dois}πr.' }], luz: { ...azul, pontos: 1 }, move: { corre: { ate: 1, em: 1.4, reto: true, giro: true }, borda: { ate: 1, em: 0.3, depois: 'corre', conta: 1.2 } } },
    // por que "sobre 2": é o do triângulo. A conta de uma fatia e a de todas têm a mesma forma; só a base vira a borda
    { fala: ['Cada fatia', { com: 'uma', t: ' é quase um triângulo.' }], luz: { ...azul, fatias: 1, forte: 1 }, move: { uma: { ate: 1, em: 0.4 }, base: { ate: 1, em: 0.4, depois: 'uma', apos: 0.3, conta: 1.2 } } },
    { fala: ['Área dela:', { com: 'vezes', t: ' base · g,' }, { com: 'metade', t: ' sobre {dois}.' }], luz: { ...azul, fatias: 1, forte: 1, aDela: 1 }, move: { vezes: { ate: 1, em: 0.8, conta: 1 }, metade: { ate: 1, em: 0.4, depois: 'vezes', conta: true } } },
    // a luz passa de uma fatia para todas, e a base cresce até ser a borda: a conta deixa de ser a de uma e passa a ser a da lateral toda
    { fala: ['Todas as bases:', { com: 'junta', t: ' a borda,' }, { com: 'troca', t: ' {dois}πr.' }], luz: { ...azul, fatias: 1, forte: 1, todas: 1 }, move: { junta: { ate: 1, em: 0.8 }, troca: { ate: 1, em: 0.6, depois: 'junta', apos: 0.4, conta: true } } },
    { fala: ['Corte os {dois}:', { com: 'area', t: ' área lateral πrg.' }], luz: { ...azul, fatias: 1, todas: 1 }, move: { corta: { ate: 1, em: 0.9, conta: true }, area: { ate: 1, em: 0.4, depois: 'corta', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

/* ---- a superfície de cone: vértice v, eixo a (do vértice para a base), meia abertura al, ângulo de `de` até `ate` contado de e1 para e2 */
/** o ponto a `ro` do vértice, no ângulo th em volta do eixo */
export const naCasca = ({ v, a, e1, e2, al }, ro, th) => soma(v, soma(vez(a, ro * Math.cos(al)), soma(vez(e1, ro * Math.sin(al) * Math.cos(th)), vez(e2, ro * Math.sin(al) * Math.sin(th)))));
/** a parte do cone já varrida pelo triângulo: do ângulo 0, de onde o ponto sai, até f (em graus) */
export const varrida = (f) => ({ v: V, a: [0, 0, -1], e1: [1, 0, 0], e2: [0, 1, 0], al: FECHADO, de: 0, ate: gr(f) });
/**
 * A lateral cortada em g. `sai`: ela gira 90° em volta do eixo e o corte vai para trás. `abre`: a meia abertura vai do cone (sen = r/g)
 * até 90° e o eixo deita junto, para trás: a frente da borda quase não sai do lugar, e a folha termina de frente. O ângulo varrido é 2πr / (g · sen al): por isso a borda mede sempre 2πr. O meio dela é o ângulo 0.
 */
export function lateral({ sai, abre: x }) {
  const abre = (x + suave(x)) / 2; // sai e chega macio, sem correr no meio
  const c = sai * PI / 2, w = -abre * PI / 2, al = mix(FECHADO, PI / 2, abre), m = PI * R / (G * Math.sin(al)), deita = ([x, y, z]) => [x, y * Math.cos(w) + z * Math.sin(w), z * Math.cos(w) - y * Math.sin(w)];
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
/** o lado de dentro acende menos que o de fora; o corte tapado se vê através da parede, que é de vidro */
const DENTRO = 0.45, VIDRO = 0.7;
/** o corte atrás da parede é tracejado, como toda linha escondida do livro; ao abrir, os vãos se fecham antes de a beira aparecer */
const atras = (c, vidro) => (vidro >= 0.999 ? c : `${c}" style="stroke-dasharray:9 ${n1(7 * (1 - vidro) / (1 - VIDRO))};stroke-linecap:butt`);
const n1 = (x) => (Math.round(x * 10) / 10).toString();
const risco = (pts, c) => `<path class="${c}" d="M${pts.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}" style="fill:none"/>`;
const giro = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / gr(3))); return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n)); };
/**
 * A superfície no estilo do livro: o lado de dentro primeiro, o de fora por cima; borda à vista cheia, tapada tracejada.
 * `reta` (0 a 1): no cone parado, os lados descem até as pontas da elipse, como na figura da página (o contorno exato fica 3 px para fora).
 * `volta` (0 a 1): a parte tapada da borda também fica terracota, para se ver que a volta é inteira.
 * Assim sobra uma lasca da elipse do lado de fora de cada lado; `lasca` (direita, esquerda) é a força dela: 1 enquanto a parede da frente não chega ali.
 */
export function casca(S, P, { luz = 0, corte = 'f-sen', reta = 0, lasca = [0, 0], volta = 0, vidro = VIDRO } = {}) {
  if (S.ate - S.de < 1e-3) return '';
  const p = (ro, th) => P(naCasca(S, ro, th)), v = p(0, 0), exato = contorno(S), k = PSI * reta;
  const C = exato.map((t) => lim(t + (deFora(S, t + 0.01) ? k : -k), S.de, S.ate)).sort((a, b) => a - b), q = [S.de, ...C, S.ate]; let dentro = '', fora = '', o = '';
  // sem corte, a volta fechada é uma parede só: o último pedaço continua no primeiro, sem emenda à vista
  if (!corte && C.length && S.ate - S.de > 2 * PI - 1e-6) { q.shift(); q.pop(); q.push(q[0] + 2 * PI); }
  for (let i = 1; i < q.length; i++) {
    if (q[i] - q[i - 1] < 1e-3) continue;
    const de = deFora(S, (q[i - 1] + q[i]) / 2), arc = giro(q[i - 1], q[i]).filter((t, j, a) => de || !j || j === a.length - 1 || !C.some((c) => Math.abs(t - c) < 2 * k)), pts = [v, ...arc.map((t) => p(G, t))];
    if (de) fora += area(pts, 'f-tri') + some(area(pts, 'f-vez'), luz); else dentro += area(pts, 'f-tri') + some(area(pts, 'f-vez'), luz * DENTRO);
  }
  // onde a superfície vira; perto do corte riscado some, para não virar risco duplo
  for (const t of C) { const b = p(G, t); o += some(seg(v[0], v[1], b[0], b[1]), corte ? lim((Math.min(t - S.de, S.ate - t) * 180 / PI - 12) / 10) : 1); }
  const naLasca = (t) => (k > 0 ? exato.findIndex((c, i) => Math.abs(t - c) <= Math.abs(C[i] - c)) : -1), escondida = (t) => { const i = naLasca(t); return i < 0 ? tapado(S, G, t) : lasca[i] < 1; };
  exato.forEach((c, i) => { if (lasca[i] < 1) o += some(risco(giro(...[C[i], 2 * c - C[i]].sort((a, b) => a - b)).map((t) => p(G, t)), 'f-cos'), lasca[i]); });
  // (o tracejado começa na ponta que não anda: os tracinhos não correm; e fica só dentro do contorno)
  // (a borda cheia que sai de trás de outra parte começa 3 px depois, senão a ponta redonda dela aparece por cima)
  const u = P([1, 0, 0]), z = P([0, 0, 0]), s1 = 0.2 * Math.hypot(u[0] - z[0], u[1] - z[1]) * G, px = (t) => { const a = p(G, t - 0.005), b = p(G, t + 0.005); return 0.034 / Math.max(0.01 * s1, Math.hypot(b[0] - a[0], b[1] - a[1])); }, solto = (x) => x > 0 && x < 1 && !C.some((c) => Math.abs(mix(S.de, S.ate, x) - c) < 0.03);
  for (const { t0, t1, ve } of pedacos((x) => escondida(mix(S.de, S.ate, x)), 180)) {
    let a0 = mix(S.de, S.ate, t0), a1 = mix(S.de, S.ate, t1); if (ve) { if (solto(t0)) a0 += px(a0); if (solto(t1)) a1 -= px(a1); if (a1 <= a0) continue; }
    let a = giro(a0, a1); if (!ve) a = a.filter((t) => !C.some((c) => Math.abs(t - c) < 2 * k)).reverse(); if (a.length > 1) { const linha = risco(a.map((t) => p(G, t)), ve ? 'f-cos' : 'f-pj'); o += linha + (ve ? '' : some(linha.replace('fill:none', 'fill:none;stroke:var(--lv-cos);stroke-width:4'), volta)); }
  }
  // o corte (enquanto fechado, as duas beiras são uma linha só)
  if (corte) for (const t of S.ate - S.de > 2 * PI - 1e-6 ? [S.de] : [S.de, S.ate]) for (const x of pedacos((k) => tapado(S, k * G, t), 24)) { const a = p(x.t0 * G, t), b = p(x.t1 * G, t); o += some(seg(b[0], b[1], a[0], a[1], x.ve ? corte : atras(corte, vidro)), x.ve ? 1 : vidro); }
  return dentro + fora + o;
}

/**
 * Os lugares do palco: no começo, um cone só, grande, no meio; com a lateral solta (`sai` = 1), o cone à esquerda e ela à direita. Os dois
 * partem do mesmo lugar e andam juntos, com os vértices sempre na mesma altura: C é onde o vértice da lateral para, D onde ele está agora.
 */
export function palco(H, { sai = 1 } = {}) {
  const s0 = H >= 300 ? 33 : H >= 270 ? 32 : 31.4, y0 = H >= 300 ? 76 : H >= 270 ? 72 : 69 /* encostado em cima: embaixo fica a frase */, s1 = Math.min(51, (H - 14) / (HC + 1.65));
  const s = mix(s1, s0, sai), X = mix(320, 46 + R * s0, sai), Y = mix((H - (HC + 1.65) * s1) / 2 + (HC + 0.5) * s1, y0 + HC * s0, sai), cx = 604 - G * s0;
  return { s, X, Y, C: [cx, y0], D: [mix(320, cx, sai), Y - HC * s], P: (p) => { const [x, y] = CAM.tela(p); return [X + s * x, Y - s * y]; } };
}
/** `semLateral` (só `true`; na página, vem ali a largura a mais da folha): o mesmo quadro sem a lateral solta (é por ele que os testes sabem que riscos são dela) */
export const desenho = (H, E = linha.fim, semLateral = false) => {
  const N = numeros(), { s, X, Y, C, D, P } = palco(H, E), f = E.ang, r = R * s, h = HC * s, A = gr(f), tri = [R * Math.cos(A), R * Math.sin(A), 0], lig = (a, b, c) => { const p = P(a), q = P(b); return seg(p[0], p[1], q[0], q[1], c); };
  // o chão, o eixo e a parede que o triângulo já varreu (ela cobre o eixo quando passa pela frente)
  // (o que o chão tem do lado de fora de cada lado do cone some quando a parede da frente passa: à esquerda aos 180°, à direita no fim da volta)
  const lasca = [lim((360 - f) / 10), lim((190 - f) / 10)], [dir, esq] = lasca, beira = (a, b) => giro(a, b).map((t) => P([R * Math.cos(t), R * Math.sin(t), 0])), k2 = 2 * PSI;
  let o = f > 0 && f < 360 ? area([P(O), ...(esq < 1 ? [P([R, 0, 0]), ...beira(dir < 1 ? k2 : 0, PI - k2), ...beira(PI, A)] : beira(0, A))], 'f-tc') + some(area(beira(0, k2), 'f-tc'), dir < 1 ? dir : 0) + some(area(beira(PI - k2, PI), 'f-tc'), esq < 1 ? esq : 0) : '';
  if (E.eixo > 0.01) o += some(lig([0, 0, -1.15], O, 'f-ax') + lig(V, [0, 0, HC + 0.5], 'f-ax') + texto(X + 10, Y - h - 0.5 * s + 13, 'eixo', { a: 'start', solto: true, c: 'l' }), E.eixo);
  o += casca(varrida(f), P, { luz: E.aCone * 0.6, corte: null, reta: 1, lasca, volta: E.pontos });
  if (f > 0 && f < 360) { const d = varrida(f).de; o += lig(V, [R * Math.cos(d), R * Math.sin(d), 0], 'f-r'); }
  // o triângulo: do lado da frente, ele passa por dentro da parede, que é de vidro
  const T = [O, tri, V].map(P); o += area(T, 'f-q') + some(area(T, 'f-vez'), E.aTri * mix(1, 0.4, lim((f - 270) / 40)));
  const ger = E.g > 0.01 ? lig(V, tri.map((x, i) => mix(V[i], x, E.g)), 'f-sen') : ''; o += lig(O, tri) + lig(O, V) + lig(V, tri) + ger;
  const l = 14 / s, k = (u, z) => P([l * u * Math.cos(A), l * u * Math.sin(A), l * z]), m = [k(1, 0), k(1, 1), k(0, 1)]; o += `<path class="f-r" style="fill:none;stroke-width:1.8" d="M${m.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L')}"/>`;
  // as medidas saem quando a parede acende (ela passa por cima) e voltam juntas quando o cone está parando
  const L = lateral(E), livre = 1 - E.aPele * (1 - lim((E.sai - 0.8) / 0.2)), solta = semLateral === true ? 0 : E.sai > 0 ? 1 : E.aPele, PL = (p) => { const [x, y] = P(p); return [x + D[0] - X, y]; };
  // o raio, embaixo do raio: no meio do vão entre ele e a borda da frente, que é estreito quando o cone está pequeno
  const xr = X + 0.265 * r, vao = EL * r * Math.sqrt(1 - ((xr + 17.5 - X) / r) ** 2) - 3; o += some(texto(xr, Y + Math.min(19, (1.2 + vao) / 2 + 5.7), `r = ${N.raio}`, { c: 'semh', solto: true }), E.medidas * livre);
  o += some(texto(X - 8, Y - h * 0.3, `h = ${N.altura}`, { c: 'semh', a: 'end', solto: true }), E.medidas * livre);
  o += some(ponto(...P(tri), 'f-A', 6), E.ponta);
  const gx = X + r * 0.58 + 12, gy = Y - h * 0.46; o += some(texto(gx, gy, 'g', { c: 'm sen', a: 'start', solto: true }), lim(E.g * 1.7 - 0.35) * livre) + some(texto(gx + 16.7, gy, `= ${N.geratriz}`, { c: 'm sen', a: 'start', solto: true }), E.sai > 0 ? livre : 0);
  // Pitágoras, à mão, sentado na pauta: três linhas, com os sinais de igual um embaixo do outro
  const cx = 431, cy = base(Y - h), ig = cx + 25.8, conta = (x, y, s, c, p) => some(mao(x, y, s, { a: 'start', c }), p);
  // (ela entra termo a termo e sai inteira, de uma vez, quando a parede acende)
  const escrita = (x, y, termos, p) => (E.aPele > 0 ? some(escreve(x, y, termos, 1), p) : escreve(x, y, termos, p));
  o += escrita(cx, cy, ['g²', ' = ', `${N.raio}²`, ' + ', `${N.altura}²`], E.c1) + escrita(ig, cy + 30, ['= ', `${N.quadrados[0]}`, ' + ', `${N.quadrados[1]}`], E.c2) + conta(ig + 90, cy + 30, `= ${N.soma}`, '', E.c3);
  o += conta(ig - 16.9, cy + 60, 'g =', '', E.c4) + some(raiz(ig + 20, cy + 60, 27), E.c4) + conta(ig + 37, cy + 60, N.soma, '', E.c4) + conta(ig + 71, cy + 60, `= ${N.geratriz}`, 'f', E.c5);
  // a lateral: sai fechada de cima do cone, vai para a direita, é cortada em g (o risco sobe da borda ao vértice, atrás) e se abre
  const cortada = E.corte >= 1, surge = lim((E.abre - 0.1) / 0.14); // (as beiras do corte firmam a cor antes de sair de trás da parede)
  if (solta > 0.01) o += some(casca(L, PL, { luz: Math.max(E.aPele * (1 - lim((E.abre - 0.75) / 0.2)), E.todas * 0.6), corte: cortada ? 'f-sen' : null, reta: lim(1 - E.sai * 5), volta: surge, vidro: mix(VIDRO, 1, surge) }), solta) + some(ger, 1 - lim(E.sai / 0.12)); // (ela sai pela frente do cone: o g dele fica atrás dela até ela passar)
  if (E.corte > 0 && !cortada) { const a = PL(naCasca(L, G, L.de)), b = PL(naCasca(L, G * (1 - E.corte), L.de)); o += some(seg(a[0], a[1], b[0], b[1], atras('f-sen', VIDRO)), VIDRO); }
  o += some(texto(C[0] + 14, C[1] + h * 0.5, 'g', { c: 'm semh', a: 'start', solto: true }), E.corte * (1 - lim(E.abre / 0.045)));
  // as fatias (só com a folha plana): a do meio, em pé, com os dois lados em azul (são g) e a base na borda. Com "juntas", a base
  // engrossada cresce para os dois lados, de fatia em fatia, até ser a borda inteira
  const g = G * s, em = (gr0, ro) => [C[0] + ro * Math.cos(gr(gr0)), C[1] - ro * Math.sin(gr(gr0))], raioDe = (i) => 270 - ANGULO / 2 + ANGULO * i / FATIAS, f1 = raioDe((FATIAS - 1) / 2), f2 = raioDe((FATIAS + 1) / 2);
  if (E.fatias > 0) {
    o += some(area([C, ...Array.from({ length: 9 }, (_, i) => em(mix(f1, f2, i / 8), g - 3))], 'f-vez'), Math.max(E.uma * 0.5, E.aDela) * (1 - E.todas));
    o += some(Array.from({ length: FATIAS - 1 }, (_, i) => seg(...C, ...em(raioDe(i + 1), g - 3), 'f-ax')).join(''), E.fatias) + some(seg(...C, ...em(f1, g - 4), 'f-arco') + seg(...C, ...em(f2, g - 4), 'f-arco') + texto(C[0], C[1] + 0.68 * g, 'g', { c: 'm semh', solto: true }), E.uma);
    const meia = mix(ANGULO / FATIAS, ANGULO, E.junta) / 2; o += some(`<path class="f-cos" style="fill:none;stroke-width:10;stroke-linecap:butt" d="M${giro(gr(270 - meia), gr(270 + meia)).map((t) => em(t * 180 / PI, g).map(n1).join(' ')).join('L')}"/>`, E.base * E.forte);
  }
  // os nomes ficam do lado de fora da folha: dentro dela passam as fatias
  const [ex, ey] = [0.64 * g * Math.cos(gr(18)), 0.64 * g * Math.sin(gr(18))], [bx1, by1] = em(300, g);
  o += some(texto(C[0] - ex - 4, C[1] - ey - 15, 'g', { c: 'm sen semh', solto: true }) + texto(C[0] + ex + 4, C[1] - ey - 15, 'g', { c: 'm sen semh', solto: true }) + texto(C[0], C[1] - 34, 'lateral aberta', { c: 'p semh', solto: true }), E.nomes);
  o += some(texto(bx1 + 12, by1 + 15, `borda ${N.dois}πr`, { c: 'cos semh', a: 'start', solto: true }), E.borda);
  // a base da fatia, com o nome embaixo dela, enquanto se fala de uma fatia (na altura menor, que nenhuma janela usa, não cabe)
  if (H >= 270) o += some(texto(C[0], C[1] + g + 22, 'base', { c: 'cos semh', solto: true }), E.base * (1 - lim(E.junta * 3)));
  // a conta da área, à mão, em cima do cone pequeno: fração empilhada, com o "=" e o resultado na pauta e a barra na altura do "=".
  // Primeiro a de uma fatia (base vezes g, sobre 2); depois a de todas: a base vira a borda, 2πr
  const by = Math.max(53, 23 + 30 * Math.floor((C[1] - 45) / 30)), bx = 87, x0 = bx - 36;
  o += conta(x0, by - 17, 'base', 'cos', lim(E.vezes * 3) * lim(1 - E.troca * 2.2)) + conta(x0 + 50.5, by - 17, '·', '', lim(E.vezes * 3 - 1)) + conta(x0 + 61.5, by - 17, 'g', 'sen', lim(E.vezes * 3 - 2)) + conta(x0 + 0.5, by - 17, `${N.dois}πr`, 'cos', lim(E.troca * 2.2 - 1.2));
  o += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${bx - 41}" y1="${by - 7}" x2="${bx + 41}" y2="${by - 7}"/>` + mao(bx, by + 13, `${N.dois}`), E.metade) + conta(bx + 50, by, '= πrg', 'f', E.area);
  // o 2 de cima corta com o 2 de baixo: risca um, risca o outro, e só então sai o πrg (o risco desce para a direita: no outro sentido, ele se confunde com a perna do 2)
  const corta = (x, y, p) => some(seg(x + 2, y - 17.5, mix(x + 2, x + 13.5, p), mix(y - 17.5, y + 2.5, p), 'f-r f-risca" style="stroke:var(--cad-tinta);stroke-width:1.9'), lim(p * 5)); o += corta(x0 + 0.5, by - 17, lim(E.corta * 2.5)) + corta(bx - 6, by + 13, lim(E.corta * 2.5 - 1.5));
  // dois pontos andam o mesmo tanto ao mesmo tempo: um dá a volta na base, o outro vai de uma ponta à outra da borda aberta
  const b = -2 * PI * E.corre, tras = lim(Math.sin(b) * 5); o += some(ponto(...P([R * Math.cos(b), R * Math.sin(b), 0]), 'f-A', 5), E.pontos * mix(1, 0.7, tras)) + some(ponto(...PL(naCasca(L, G, mix(L.de, L.ate, E.corre))), 'f-A', 5), E.pontos);
  return o;
};
/** o sinal de raiz à mão (a letra não tem √): a barra cobre `w` px a partir de x + 15; o número senta em y */
const raiz = (x, y, w) => `<path class="f-r" style="fill:none;stroke:var(--cad-tinta);stroke-width:1.9;stroke-linejoin:round" d="M${n1(x)} ${n1(y - 7)}l3.2 -2.2l4.6 9.6l6.4 -20.8h${w + 4}"/>`;
/** a conta escrita termo a termo, na ordem em que a mão escreve: p de 0 (nada) a 1 (a linha inteira) */
const escreve = (x, y, termos, p) => {
  const n = termos.length, op = (i) => lim(p * n - i).toFixed(2); if (p <= 0) return ''; if (p >= 1) return mao(x, y, termos.join(''), { a: 'start' });
  return some(mao(x, y, '@', { a: 'start' }).replace('@', termos.map((t, i) => (i ? `<tspan style="fill-opacity:${op(i)};stroke-opacity:${op(i)}">${t}</tspan>` : t)).join('')), lim(p * n));
};

/**
 * A frase ao lado do que muda: em cima, à esquerda do cone grande; depois, embaixo do cone pequeno, com a seta na lateral aberta. Nas contas
 * (Área dela, Corte os 2) não há seta.
 */
export const nota = (H, { k: m, pedacos: p, E }, { z = 1, extra = 0 } = {}) => {
  const min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), { s, X, Y, C } = palco(H, E), g = G * s, h = HC * s, x = 48 - extra / 2, junto = m > 1 && H < 300;
  const L = m === 1 ? [[p[0], p[1]], [p[2]]] : [[p[0]], p.slice(1)], y = m < 2 ? 44 : junto ? H - 13 : H - 46;
  // a ponta: o lado do cone, a geratriz, a borda da lateral e a base da fatia
  const borda = [C[0] - (junto ? 0.5 : 0.74) * (g + 9), C[1] + (junto ? 0.866 : 0.67) * (g + 9)], alvo = [[X - 0.3 * R * s - 8, Y - 0.7 * h - 4], [X + 0.16 * R * s + 8, Y - 0.84 * h - 3], borda, borda, [C[0] - 30, C[1] + g + 5], null, borda, null][m];
  return emLinhas(L, { x, y, cor: [5, 7].includes(m) ? 'sen' : m === 3 || m === 6 ? 'cos' : '', alvo, meio: m === 1 ? [alvo[0] + 6, y - 16] : null, t1, t2, salta: 34, junto, some: m === 2 ? lim(E.abre * 3 - 1.6) : 1 });
};
