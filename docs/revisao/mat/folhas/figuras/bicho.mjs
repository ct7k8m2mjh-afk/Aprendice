/**
 * O CAMALEÃO COM O ROSTO APROVADO (Rodada 7; dono, 31/12/2026: "voce pode melhorar.", "tudo"). Substitui o desenho de camaleao.mjs nas cenas
 * novas. Cabeça, corpo e cauda são ilustração (pecas/camaleao/novo.py), em três peles; olho, sobrancelha, pernas e língua são riscados aqui.
 * Ele nunca se vira: olha para a direita. O lugar dele é a ponta do FOCINHO; `y` é a linha em que pisa. Medidas em unidades da folha (1500 de
 * largura); na cena, s = 1 dá 126 px de largura por 76 de altura.
 */
import { ilustra } from './ilustra.mjs';
export const U = 0.082, CHAO = 762, FOCINHO = 1528, CABECA = 1.2, PESCOCO = [1060, 540], RAD = Math.PI / 180;
const TINTA = '#3A2C24', LIMA = '#D8DA45', ESCURO = '#2F6A3A', CREME = '#EBD8B4';
const PECA = { cauda: { x: 28, y: 245, w: 429, h: 532 }, corpo: { x: 324, y: 111, w: 864, h: 520 }, cabeca: { x: 983, y: -41, w: 482, h: 740 } }, QUADRIL = [430, 420];
export const PELES = { verde: ['#77A52A', '#5C8722'], azul: ['#4078C0', '#30609E'], laranja: ['#DE6E2E', '#B95520'] };
export const BOCAS = ['fechada', 'meia', 'aberta', 'festa'];
export const pecas = ['cauda', 'corpo', ...BOCAS.map((b) => 'cabeca-' + b)].flatMap((p) => Object.keys(PELES).map((c) => `camaleao/n-${p}-${c}`));
const n1 = (v) => (Math.round(v * 10) / 10).toString(), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p);
const risco = (c, w, cheio = 'none', fim = 'round') => `style="fill:${cheio};stroke:${c};stroke-width:${n1(w)};stroke-linecap:${fim};stroke-linejoin:round"`;
/** um ponto da cabeça (nas unidades da folha), já maior e inclinado `g` graus, nas unidades do corpo */
const naCabeca = ([a, b], g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD), x = (a - PESCOCO[0]) * CABECA, y = (b - PESCOCO[1]) * CABECA; return [PESCOCO[0] + x * c - y * s, PESCOCO[1] + x * s + y * c]; };
const lugar = ({ x, y, s = 1, baixa = 0 }) => ([a, b]) => [x + (a - FOCINHO) * U * s, y + (b - CHAO) * U * s + baixa];
/** a ponta da boca, de onde sai a língua; e o canto de onde sai o balão */
export const boca = (o) => lugar(o)(naCabeca([1424, 441], o.cabeca || 0));
/** o olho de cá: para saber para onde ele olha */
const OLHO = [1222, 326], LONGE = [1396, 306];
export const olhoDe = (o) => lugar(o)(naCabeca(OLHO, o.cabeca || 0));

/** as pernas: quadril, onde o pé descansa, quando dá o passo (fração do ciclo), para que lado dobra, e se é a de lá */
const PERNAS = [{ q: [930, 505], pe: 1075, m: 0.5, d: 1, la: true }, { q: [575, 505], pe: 690, m: 0, d: -1, la: true }, { q: [900, 480], pe: 925, m: 0, d: 1 }, { q: [520, 485], pe: 500, m: 0.5, d: -1 }], COXA = 142, CANELA = 150;
/** onde está cada pé depois de `c` ciclos: no chão ele não escorrega; no ar, avança um ciclo inteiro. `sobe` = quanto levantou; `abre` = a pinça */
const pe = (P, c, ciclo) => { const f = c + P.m, i = Math.floor(f + 1e-9), r = f - i, v = lim((r - 0.04) / 0.42), q = suave(v); return { u: P.pe + (i + q - f + (P.m ? 0.25 : -0.25)) * ciclo, sobe: Math.sin(Math.PI * v) * 46, abre: Math.sin(Math.PI * v) }; };
const perna = (P, c, ciclo, T, q, pele) => {
  const f = pe(P, c, ciclo), pulso = [f.u - 8, CHAO - 40 - f.sobe], [a, b] = P.q, dx = pulso[0] - a, dy = pulso[1] - b, D = Math.min(Math.hypot(dx, dy), COXA + CANELA - 3), g = Math.atan2(dy, dx), h = Math.acos(lim((COXA ** 2 + D ** 2 - CANELA ** 2) / (2 * COXA * D), -1, 1)), J = [a + COXA * Math.cos(g + P.d * h), b + COXA * Math.sin(g + P.d * h)], n = (p) => T(p).map(n1).join(' '), w = (P.la ? 52 : 64) * q, z = (P.la ? 30 : 34) * q, ab = 14 * f.abre, k = q / U;
  // a pinça: dois dedos grossos que abraçam a beirada, um para a frente e outro para trás
  const ossos = `M${n([a, b])}Q${n(J)} ${n([(J[0] + pulso[0]) / 2, (J[1] + pulso[1]) / 2])}L${n(pulso)}`, frente = `M${n(pulso)}Q${n([f.u + 34 + ab, CHAO - 40 - f.sobe])} ${n([f.u + 42 + ab, CHAO + 22 - f.sobe])}`, tras = `M${n(pulso)}Q${n([f.u - 44 - ab, CHAO - 30 - f.sobe])} ${n([f.u - 40 - ab, CHAO + 14 - f.sobe])}`;
  // a de cá nasce do corpo: o contorno só começa abaixo do ombro
  const A = P.la ? [a, b] : [mix(a, J[0], 0.5), mix(a === 0 ? 0 : b, J[1], 0.5)], fora = `M${n(A)}Q${n([mix(A[0], J[0], 0.9), mix(A[1], J[1], 0.9)])} ${n([(J[0] + pulso[0]) / 2, (J[1] + pulso[1]) / 2])}L${n(pulso)}`;
  return `<path d="${fora}" ${risco(TINTA, w + 3 * k, 'none', P.la ? 'round' : 'butt')}/><path d="${frente}${tras}" ${risco(TINTA, z + 3 * k)}/><path d="M${n(pulso)}h.1" ${risco(TINTA, w + 3 * k)}/><path d="${ossos}" ${risco(pele, w)}/><path d="${frente}${tras}" ${risco(pele, z)}/>`;
};

/** a torre do olho: raios que vão da beirada até a íris. `v` = para onde olha (-1 a 1); `fecha` 0 a 1 = a pálpebra; `riso` 0 a 1 = o arco de alegria */
const torre = (T, em, g, R, ri, v, { fecha = 0, riso = 0, pele, q, raios = 10 }) => {
  const C = T(naCabeca(em, g)), r = R * CABECA * q, i = ri * CABECA * q, L = Math.hypot(v[0], v[1]) || 1, f = Math.min(1, L), I = [C[0] + v[0] / L * f * (r - i) * 0.62, C[1] + v[1] / L * f * (r - i) * 0.62], u = q / U, anel = 1.5 * u;
  let s = `<circle cx="${n1(C[0])}" cy="${n1(C[1])}" r="${n1(r)}" style="fill:${ESCURO};stroke:${TINTA};stroke-width:${anel}"/>`;
  for (let k = 0; k < raios; k++) { const a = (k + 0.5) * 2 * Math.PI / raios, m = 0.17, b = (r - anel / 2 - 0.1), P = (e, d, O) => `${n1(O[0] + Math.cos(e) * d)} ${n1(O[1] + Math.sin(e) * d)}`; s += `<path d="M${P(a - m, b, C)}L${P(a + m, b, C)}L${P(a + m, i, I)}L${P(a - m, i, I)}Z" style="fill:${LIMA}"/>`; }
  if (riso < 0.5) s += `<circle cx="${n1(I[0])}" cy="${n1(I[1])}" r="${n1(i)}" style="fill:#EFA21F;stroke:${TINTA};stroke-width:${n1(1.1 * u)}"/><circle cx="${n1(I[0])}" cy="${n1(I[1])}" r="${n1(i * 0.62)}" style="fill:#17110E"/><circle cx="${n1(I[0] + i * 0.24)}" cy="${n1(I[1] - i * 0.28)}" r="${n1(i * 0.24)}" style="fill:#FFFBEF"/>`;
  const meia = (h, d) => `M${n1(C[0] - r + 0.6)} ${n1(C[1] + d)}Q${n1(C[0])} ${n1(C[1] + d + h)} ${n1(C[0] + r - 0.6)} ${n1(C[1] + d)}`, A = `A${n1(r - 0.7)} ${n1(r - 0.7)} 0 0`;
  if (riso >= 0.5) s += `<path d="${meia(-r * 0.95, r * 0.12)}${A} 1 ${n1(C[0] - r + 0.6)} ${n1(C[1] + r * 0.12)}Z" style="fill:${pele}"/><path d="${meia(-r * 0.95, r * 0.12)}" ${risco(TINTA, 2.2 * u)}/>`;
  else if (fecha > 0.02) { const h = mix(-r, r * 0.35, fecha); s += `<path d="M${n1(C[0] - r + 0.6)} ${n1(C[1])}${A} 1 ${n1(C[0] + r - 0.6)} ${n1(C[1])}Q${n1(C[0])} ${n1(C[1] + 2 * h)} ${n1(C[0] - r + 0.6)} ${n1(C[1])}Z" style="fill:${pele};stroke:${TINTA};stroke-width:${n1(1.1 * u)}"/>`; }
  return s;
};
/** a sobrancelha de osso: faixa creme com contas, em peça solta. `alto` = px que ela sobe; a ponta de dentro nunca desce para o focinho */
const osso = (T, g, alto, q, P = [[1112, 262], [1146, 224], [1190, 200], [1236, 193], [1280, 203], [1314, 228]], r = 21) => {
  const p = P.map((a) => { const b = T(naCabeca(a, g)); return [b[0], b[1] - alto]; }), d = 'M' + p.map((a) => a.map(n1).join(' ')).join('L'), k = r * CABECA * q;
  return `<path d="${d}" ${risco(TINTA, 2 * k + 2 * q / U)}/><path d="${d}" ${risco(CREME, 1.5 * k)}/>` + p.map((a) => `<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="${n1(k)}" style="fill:${CREME};stroke:#A98C61;stroke-width:${n1(0.7 * q / U)}"/>`).join('');
};

/**
 * o bicho. o = { x, y: a ponta do focinho e o chão, s, c: ciclos de passo já andados, ciclo: px de cada um, pele, nova: a cor que está chegando,
 * tinge: 0 a 1 (nasce no olho e corre até a cauda), meio: 0 a 1 (`nova` entra pela cauda e para no meio do corpo), boca: 0 a 3, cabeca: graus,
 * olhar, longe: [x, y], osso: px, fecha, riso, baixa: px, cauda: graus }. Devolve { tras, frente }
 */
export const bicho = (o, naBoca = '') => {
  const { s = 1, c = 0, ciclo = 27, pele = 'verde', nova = null, tinge = 0, meio = 0, cabeca = 0, olhar = [0, 0], longe = [0, 0], fecha = 0, riso = 0 } = o, q = U * s, T0 = lugar(o), chao = lugar({ ...o, baixa: 0 }), anda = 7 * Math.abs(Math.sin(2 * Math.PI * c)), T = ([a, b]) => T0([a, b - anda]);
  // a janela da cor nova, em unidades: do olho para os dois lados, ou da cauda até o meio
  const E0 = 1240, J = !nova ? null : meio > 0 ? [0, 760 * meio] : [E0 - 1240 * tinge, E0 + 320 * tinge], tem = (u) => (J && u >= J[0] && u <= J[1] ? nova : pele);
  const uma = (nome, m, em, apoio, g, k, qual) => { const w = m.w * k * q, h = m.h * k * q, px = (apoio[0] - m.x) / m.w, py = (apoio[1] - m.y) / m.h, u0 = apoio[0] + (m.x - apoio[0]) * k, W = m.w * k, base = { x: em[0], y: em[1], w, h, px, py, gira: g }; const f = J ? [lim((J[0] - u0) / W), lim((J[1] - u0) / W)] : [0, 0];
    return (f[0] <= 0 && f[1] >= 1 ? '' : ilustra(`camaleao/n-${qual || nome}-${pele}`, base)) + (f[1] > f[0] ? ilustra(`camaleao/n-${qual || nome}-${nova}`, { ...base, corte: { x0: f[0], x1: f[1] } }) : ''); };
  const pernas = (la) => PERNAS.filter((P) => !!P.la === la).map((P) => perna(P, c, ciclo / q, (p) => (p[1] > CHAO - 170 ? chao(p) : T(p)), q, PELES[tem(P.q[0])][la ? 1 : 0])).join('');
  const rosto = PELES[tem(1240)][0], op = { fecha, riso, pele: rosto, q };
  return {
    tras: pernas(true),
    frente: uma('cauda', PECA.cauda, T(QUADRIL), QUADRIL, o.cauda || 0, 1) + uma('corpo', PECA.corpo, T([700, 400]), [700, 400], 0, 1) + pernas(false)
      + osso(T, cabeca, (o.osso || 0) * s, q, [[1362, 240], [1390, 226], [1422, 232]], 15) + torre(T, LONGE, cabeca, 64, 30, longe, { ...op, raios: 8 })
      + uma('cabeca', PECA.cabeca, T(PESCOCO), PESCOCO, cabeca, CABECA, 'cabeca-' + BOCAS[o.boca || 0]) + naBoca + torre(T, OLHO, cabeca, 100, 47, olhar, op) + osso(T, cabeca, (o.osso || 0) * s, q),
  };
};
