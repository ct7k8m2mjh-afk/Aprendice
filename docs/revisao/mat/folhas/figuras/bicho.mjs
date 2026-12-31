/**
 * O CAMALEÃO COM O ROSTO APROVADO (Rodada 7; dono, 31/12/2026: "voce pode melhorar.", "tudo"). Substitui o desenho de camaleao.mjs nas cenas
 * novas. Cabeça, corpo e cauda são ilustração (pecas/camaleao/novo.py), em três peles; olho, sobrancelha, pernas e língua são riscados aqui.
 * Ele nunca se vira: olha para a direita. O lugar dele é a ponta do FOCINHO; `y` é a linha em que pisa. Medidas em unidades da folha (1500 de
 * largura); na cena, s = 1 dá 126 px de largura por 76 de altura.
 */
import { ilustra } from './ilustra.mjs';
export const U = 0.082, CHAO = 762, FOCINHO = 1528, CABECA = 1.2, PESCOCO = [1060, 540], RAD = Math.PI / 180;
const TINTA = '#3A2C24', LIMA = '#D8DA45', ESCURO = '#2F6A3A', OSSO = '#B0926C', OSSO_LUZ = '#CBB28C';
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
/** a sobrancelha de osso: uma crista só, marrom-clara, colada na beirada de cima do olho; começa atrás dele e desce um pouco para o focinho. `alto` = px que ela sobe */
const crista = (C, r, de, ate, n) => Array.from({ length: n }, (_, i) => { const a = (de + (ate - de) * i / (n - 1)) * RAD; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; });
const SOBRE = [crista(OLHO, 105, 190, 336, 14), crista(LONGE, 66, 196, 338, 8)];
const osso = (T, g, alto, q, P = SOBRE[0], r = 14) => {
  const p = P.map((a) => { const b = T(naCabeca(a, g)); return [b[0], b[1] - alto]; }), d = 'M' + p.map((a) => a.map(n1).join(' ')).join('L'), k = r * CABECA * q, u = q / U;
  return `<path d="${d}" ${risco(TINTA, 2 * k + 2.2 * u)}/><path d="${d}" ${risco(OSSO, 2 * k)}/>` + p.map((a) => `<circle cx="${n1(a[0])}" cy="${n1(a[1] - k * 0.28)}" r="${n1(k * 0.62)}" style="fill:${OSSO_LUZ}"/>`).join('');
};
/** a volta de fora de cada peça: por ela passa o fio claro do tema escuro (--fo-fio), para o contorno não sumir na terra */
const VOLTA = { cauda: '424,252 452,418 432,521 346,494 315,492 307,500 355,537 378,572 388,611 381,671 354,717 320,747 273,768 216,772 140,748 78,690 52,627 49,570 35,550 43,500 81,425 151,357 176,351 203,329 225,328 249,309 281,308 312,287 340,291 360,275 392,273 424,252', corpo: '805,117 828,119 854,137 895,128 929,153 974,157 990,175 1007,220 1117,284 1171,372 1182,421 1179,481 1169,514 1141,558 1103,574 899,619 703,621 588,597 411,510 330,493 330,287 340,291 367,272 392,273 420,252 443,252 465,232 490,227 513,205 545,199 570,173 613,168 647,140 691,145 733,121 772,135 804,118', fechada: '1085,-32 1175,8 1241,66 1312,164 1314,190 1352,216 1381,254 1458,406 1458,427 1441,467 1378,521 1368,551 1343,557 1324,572 1303,572 1285,585 1263,583 1241,596 1221,591 1204,601 1180,595 1154,603 1139,594 1115,600 1102,593 1085,576 1082,540 1049,499 1026,413 993,352 990,318 1010,238 996,24 1018,-6 1059,-12 1084,-32', meia: '1079,-35 1169,3 1262,90 1310,161 1307,186 1348,212 1381,254 1458,403 1453,439 1423,462 1441,480 1440,503 1383,553 1377,575 1360,586 1344,585 1327,600 1266,607 1245,617 1220,609 1195,618 1179,609 1155,615 1136,603 1103,601 1085,579 1082,540 1049,499 1026,413 993,352 990,318 1010,238 996,19 1017,-6 1053,-14 1079,-35', aberta: '1083,-34 1172,6 1238,63 1311,162 1310,187 1367,233 1457,402 1451,442 1434,452 1406,448 1393,468 1434,536 1428,582 1394,618 1383,647 1354,651 1332,668 1309,663 1298,673 1279,677 1262,668 1236,677 1216,663 1193,668 1101,623 1086,591 1082,540 1049,499 1026,413 993,352 990,318 1010,238 1011,173 999,113 996,19 1016,-6 1057,-14 1082,-34', festa: '1091,-32 1180,12 1245,71 1317,168 1319,192 1354,218 1381,254 1457,403 1453,439 1424,452 1405,484 1434,566 1425,615 1402,639 1369,655 1346,685 1310,683 1278,693 1262,683 1235,691 1214,676 1189,679 1166,662 1146,663 1121,643 1090,632 1082,540 1049,499 1026,413 993,352 990,318 1010,238 996,19 1020,-8 1065,-12 1090,-31' };
const fio = (T, qual, k, apoio, g, u) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return `<polygon points="${VOLTA[qual].split(' ').map((v) => { const [a, b] = v.split(',').map(Number), x = (a - apoio[0]) * k, y = (b - apoio[1]) * k; return T([apoio[0] + x * c - y * s, apoio[1] + x * s + y * c]).map(n1).join(','); }).join(' ')}" style="fill:none;stroke:var(--fo-fio,none);stroke-width:${n1(2 * u)};stroke-linejoin:round"/>`; };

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
    tras: fio(T, 'cauda', 1, QUADRIL, o.cauda || 0, s) + fio(T, 'corpo', 1, [700, 400], 0, s) + fio(T, BOCAS[o.boca || 0], CABECA, PESCOCO, cabeca, s) + pernas(true),
    frente: uma('cauda', PECA.cauda, T(QUADRIL), QUADRIL, o.cauda || 0, 1) + uma('corpo', PECA.corpo, T([700, 400]), [700, 400], 0, 1) + pernas(false)
      + torre(T, LONGE, cabeca, 64, 30, longe, { ...op, raios: 8 }) + osso(T, cabeca, (o.osso || 0) * s, q, SOBRE[1], 11)
      + uma('cabeca', PECA.cabeca, T(PESCOCO), PESCOCO, cabeca, CABECA, 'cabeca-' + BOCAS[o.boca || 0]) + naBoca + torre(T, OLHO, cabeca, 100, 47, olhar, op) + osso(T, cabeca, (o.osso || 0) * s, q),
  };
};
