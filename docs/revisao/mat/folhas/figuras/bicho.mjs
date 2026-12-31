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
const perna = (P, c, ciclo, T, q, pele, soFio) => {
  const f = pe(P, c, ciclo), pulso = [f.u - 8, CHAO - 40 - f.sobe], [a, b] = P.q, dx = pulso[0] - a, dy = pulso[1] - b, D = Math.min(Math.hypot(dx, dy), COXA + CANELA - 3), g = Math.atan2(dy, dx), h = Math.acos(lim((COXA ** 2 + D ** 2 - CANELA ** 2) / (2 * COXA * D), -1, 1)), J = [a + COXA * Math.cos(g + P.d * h), b + COXA * Math.sin(g + P.d * h)], n = (p) => T(p).map(n1).join(' '), w = (P.la ? 52 : 64) * q, z = (P.la ? 30 : 34) * q, ab = 14 * f.abre, k = q / U;
  // a pinça: dois dedos grossos que abraçam a beirada, um para a frente e outro para trás
  const ossos = `M${n([a, b])}Q${n(J)} ${n([(J[0] + pulso[0]) / 2, (J[1] + pulso[1]) / 2])}L${n(pulso)}`, frente = `M${n(pulso)}Q${n([f.u + 34 + ab, CHAO - 40 - f.sobe])} ${n([f.u + 42 + ab, CHAO + 22 - f.sobe])}`, tras = `M${n(pulso)}Q${n([f.u - 44 - ab, CHAO - 30 - f.sobe])} ${n([f.u - 40 - ab, CHAO + 14 - f.sobe])}`;
  // a de cá nasce do corpo: o contorno só começa abaixo do ombro
  const A = P.la ? [a, b] : [mix(a, J[0], 0.5), mix(a === 0 ? 0 : b, J[1], 0.5)], fora = `M${n(A)}Q${n([mix(A[0], J[0], 0.9), mix(A[1], J[1], 0.9)])} ${n([(J[0] + pulso[0]) / 2, (J[1] + pulso[1]) / 2])}L${n(pulso)}`;
  if (soFio) { const claro = 'var(--fo-fio,none)'; return `<path d="${fora}" ${risco(claro, w + 5.4 * k)}/><path d="${frente}${tras}" ${risco(claro, z + 5.4 * k)}/>`; } // o fio claro do escuro também contorna as pernas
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
const SOBRE = [crista([OLHO[0] + 6, OLHO[1] - 26], 106, 214, 336, 12), crista([LONGE[0], LONGE[1] - 18], 66, 212, 338, 7)]; // afastada do olho e curta atrás: o olho fica acordado
const osso = (T, g, alto, q, P = SOBRE[0], r = 14) => {
  const p = P.map((a) => { const b = T(naCabeca(a, g)); return [b[0], b[1] - alto]; }), d = 'M' + p.map((a) => a.map(n1).join(' ')).join('L'), k = r * CABECA * q, u = q / U;
  return `<path d="${d}" ${risco(TINTA, 2 * k + 2.2 * u)}/><path d="${d}" ${risco(OSSO, 2 * k)}/>` + p.map((a) => `<circle cx="${n1(a[0])}" cy="${n1(a[1] - k * 0.28)}" r="${n1(k * 0.62)}" style="fill:${OSSO_LUZ}"/>`).join('');
};
/** a volta de fora de cada peça: por ela passa o fio claro do tema escuro (--fo-fio), para o contorno não sumir na terra */
const VOLTA = { cauda: '416,251 434,275 439,309 445,343 450,377 455,411 452,445 446,478 438,512 410,519 378,507 347,511 363,540 381,569 391,602 392,636 386,670 372,701 351,728 324,750 294,765 261,774 226,776 192,773 159,763 129,747 102,726 79,700 62,671 51,639 44,605 40,571 31,539 38,505 50,473 67,443 86,415 109,389 135,367 163,348 192,330 224,319 255,303 287,294 319,283 352,274 385,265', corpo: '801,114 834,117 866,125 900,125 929,142 962,148 989,167 1001,198 1023,222 1054,237 1083,253 1111,272 1135,297 1154,324 1169,355 1180,386 1187,420 1187,453 1182,487 1172,519 1154,547 1129,569 1097,580 1064,589 1031,596 998,604 965,611 932,618 899,624 865,628 831,630 797,630 764,630 730,628 696,625 663,620 630,613 597,605 565,593 534,579 504,563 475,547 445,531 413,519 382,508 349,500 325,481 325,447 325,413 325,379 325,345 325,312 337,283 368,268 400,258 431,246 461,230 491,217 519,198 550,185 577,165 610,158 638,140 671,134 704,127 735,116 768,122', fechada: '1082,-35 1114,-25 1145,-13 1175,4 1201,26 1226,49 1250,73 1271,100 1291,127 1310,155 1324,186 1349,209 1372,234 1391,262 1407,292 1422,323 1439,353 1456,382 1462,415 1450,447 1433,476 1410,501 1387,526 1372,556 1342,573 1311,585 1278,595 1245,602 1211,603 1177,600 1144,594 1110,589 1085,567 1072,536 1051,509 1039,477 1030,444 1019,412 1001,383 989,351 986,318 992,284 1001,251 1003,217 1001,183 999,149 995,115 993,81 991,47 996,14 1019,-10 1052,-19', meia: '1076,-38 1108,-29 1139,-17 1169,-0 1196,20 1221,43 1245,66 1267,92 1287,119 1305,148 1318,179 1341,202 1366,225 1385,253 1402,282 1417,313 1433,342 1450,372 1463,403 1454,434 1442,465 1447,498 1442,531 1421,558 1396,581 1380,610 1354,632 1325,650 1292,655 1258,654 1225,650 1194,636 1166,618 1134,606 1103,595 1083,568 1071,536 1051,509 1039,477 1030,444 1019,413 1001,384 989,352 986,319 992,285 1001,252 1003,219 1001,185 999,151 995,118 993,84 991,50 994,16 1015,-10 1047,-21', aberta: '1080,-37 1112,-28 1143,-16 1172,2 1199,22 1223,45 1247,69 1269,95 1289,122 1307,150 1320,181 1344,204 1368,227 1387,255 1403,285 1418,315 1434,344 1451,374 1463,405 1452,436 1422,450 1403,473 1423,500 1438,530 1439,564 1424,594 1402,620 1386,649 1355,661 1323,673 1291,680 1257,679 1224,676 1191,671 1159,658 1129,643 1101,626 1088,595 1079,563 1068,531 1048,504 1038,472 1029,439 1016,408 999,379 988,348 987,314 993,281 1002,248 1003,215 1002,181 999,147 995,114 992,80 991,46 995,13 1018,-11 1050,-21', festa: '1092,-35 1123,-23 1154,-8 1183,10 1209,31 1233,55 1256,81 1277,107 1297,135 1317,162 1332,193 1357,215 1378,242 1396,271 1411,302 1427,332 1444,362 1461,391 1459,425 1435,448 1413,473 1416,506 1431,537 1439,570 1435,603 1417,632 1390,652 1363,672 1336,692 1303,695 1269,695 1235,694 1202,685 1170,674 1138,663 1108,647 1083,626 1080,592 1078,558 1065,527 1046,499 1036,467 1027,434 1013,403 996,373 987,341 987,307 994,273 1003,240 1002,206 1000,172 997,138 994,104 992,70 991,36 1000,4 1028,-15 1061,-20' };
const fio = (T, qual, k, apoio, g, u) => {
  const c = Math.cos(g * RAD), s = Math.sin(g * RAD), P = VOLTA[qual].split(' ').map((v) => { const [a, b] = v.split(',').map(Number), x = (a - apoio[0]) * k, y = (b - apoio[1]) * k; return T([apoio[0] + x * c - y * s, apoio[1] + x * s + y * c]); }), M = (a, b) => `${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2)}`;
  return `<path d="M${M(P.at(-1), P[0])}${P.map((a, i) => `Q${a.map(n1).join(' ')} ${M(a, P[(i + 1) % P.length])}`).join('')}Z" style="fill:none;stroke:var(--fo-fio,none);stroke-width:${n1(2 * u)}"/>`;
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
  const pernas = (la, soFio) => PERNAS.filter((P) => soFio || !!P.la === la).map((P) => perna(P, c, ciclo / q, (p) => (p[1] > CHAO - 170 ? chao(p) : T(p)), q, PELES[tem(P.q[0])][la ? 1 : 0], soFio)).join('');
  const rosto = PELES[tem(1240)][0], op = { fecha, riso, pele: rosto, q };
  return {
    tras: pernas(false, true) + fio(T, 'cauda', 1, QUADRIL, o.cauda || 0, s) + fio(T, 'corpo', 1, [700, 400], 0, s) + fio(T, BOCAS[o.boca || 0], CABECA, PESCOCO, cabeca, s) + pernas(true),
    frente: uma('cauda', PECA.cauda, T(QUADRIL), QUADRIL, o.cauda || 0, 1) + uma('corpo', PECA.corpo, T([700, 400]), [700, 400], 0, 1) + pernas(false)
      + torre(T, LONGE, cabeca, 64, 30, longe, { ...op, raios: 8 }) + osso(T, cabeca, (o.osso || 0) * s, q, SOBRE[1], 11)
      + uma('cabeca', PECA.cabeca, T(PESCOCO), PESCOCO, cabeca, CABECA, 'cabeca-' + BOCAS[o.boca || 0]) + naBoca + torre(T, OLHO, cabeca, 100, 47, olhar, op) + osso(T, cabeca, (o.osso || 0) * s, q),
  };
};
