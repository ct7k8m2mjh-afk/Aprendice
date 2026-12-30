/**
 * O CAMALEÃO QUE ENSINA (dono, 30/12/2026: "O camaleao precisa explicar tudo anpartir de agora", "estudar forma de colocar no mapa explicando
 * de forma natural e original do app"). Uma peça só, para todas as cenas: nenhuma cena redesenha o bicho. Cada gesto tem um significado, que
 * não muda de uma cena para outra:
 *   1. a COR diz de quem ele fala (`tinge`, `az` e `la`): azul e laranja são as cores das peças da cena; verde é quando fala do todo;
 *   2. o LUGAR diz de onde vem o que ele conta (`x`, `y`, `c`): anda com os pés presos numa linha do desenho, nunca flutua;
 *   3. a LÍNGUA leva o número do desenho para a conta (`levando`, `linguaPor`): número nenhum se mexe sozinho;
 *   4. um OLHO segue o número e o outro fica no aluno (`olhar`, `longe`).
 * A fala sai da boca dele num balão: fala.mjs. Ele é desenhado por último, e nada dele passa por cima de número, conta ou fala.
 * O corpo, a cabeça e a cauda são ilustração (pecas/camaleao/camaleao-anda.py), cada um em verde, azul e laranja; pernas, pés, olhos e
 * língua são riscados aqui, porque mudam de forma. Medidas em unidades da folha de origem, com ele virado para a direita. O lugar dele é a
 * ponta do NARIZ, e a linha em que pisa é `y`. O passo: os pés andam em duplas cruzadas e, no chão, não escorregam; a cada PASSO px de
 * caminho os quatro voltam ao começo.
 */
import { ilustra } from './ilustra.mjs';
import { esquinas, ret } from './ferramentas.mjs';
const U = 0.156, RAD = Math.PI / 180, TINTA = '#301c16', FIO = 'rgba(252,250,245,.62)', NARIZ = 1080, CHAO = 652;
const PECA = { cauda: { w: 48.33, h: 83, px: 0.6954, py: 0.2122, em: [318, 462] }, corpo: { w: 101, h: 63.67, px: 0.5255, py: 1.171, em: [600, 645] }, cabeca: { w: 57.33, h: 80.33, px: 0.1849, py: 0.8241, em: [800, 440] }, mandibula: { w: 40.67, h: 21.33, px: 0.053, py: 0.0719, em: [846, 398] } };
export const pecas = Object.keys(PECA).flatMap((x) => ['anda', 'azul', 'laranja', 'anda-fio'].map((c) => `camaleao/${x}-${c}`));
const n1 = (v) => (Math.round(v * 10) / 10).toString(), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), PESCOCO = PECA.cabeca.em, CANTO = PECA.mandibula.em;
const gira = ([x, y], [a, b], g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [a + (x - a) * c - (y - b) * s, b + (x - a) * s + (y - b) * c]; };
/** para que lado ele está: 1 = direita, -1 = esquerda; `p` = quanto já virou. Ele vira em volta das mãos, que não saem do lugar */
export const lado = (p) => { const k = Math.cos(Math.PI * suave(lim(p))); return Math.abs(k) < 0.14 ? 0.14 * (k < 0 ? -1 : 1) : k; };
/** a ponta da boca, de onde saem a língua e a fala */
export const boca = ({ x, y, k = 1, s = 1, cabeca = 0 }) => { const q = gira([1050, 420], PESCOCO, cabeca); return [x + k * (q[0] - NARIZ) * U * s, y + (q[1] - CHAO) * U * s]; };
/** as três peles: verde (o total), azul e laranja (o carro de que ele fala) */
const PELE = [[101, 164, 86], [70, 122, 226], [232, 122, 50]], cor = (az, la, escura = 1, luz = 0) => `rgb(${[0, 1, 2].map((i) => { const v = mix(mix(PELE[0][i], PELE[1][i], az), PELE[2][i], la) * escura; return Math.round(v + (255 - v) * luz); }).join(',')})`;
const liga = (P) => 'M' + P.map((p) => p.map(n1).join(' ')).join('L'), T = (c, w, cheio = 'none') => `style="fill:${cheio};stroke:${c};stroke-width:${n1(w)};stroke-linecap:round;stroke-linejoin:round"`;

/** as pernas: o quadril, o lugar do pé em repouso, a ordem do passo (0 ou meio ciclo), para que lado dobra e se é a de lá */
const PERNAS = [{ q: [745, 455], pe: 712, m: 0.5, dobra: 1, de: 'la' }, { q: [430, 470], pe: 520, m: 0, dobra: -1, de: 'la' }, { q: [722, 440], pe: 822, m: 0, dobra: 1, de: 'ca' }, { q: [372, 462], pe: 352, m: 0.5, dobra: -1, de: 'ca' }], COXA = 104, CANELA = 126;
/** onde está cada pé depois de `c` passos: no chão ele fica parado enquanto o corpo anda; no ar, avança um passo */
const pe = (P, c, passo) => { const f = c + P.m, i = Math.floor(f + 1e-9), r = f - i, v = lim((r - 0.05) / 0.4), q = suave(v); return { u: P.pe + (i + q - f + (P.m ? 0.25 : -0.25)) * passo, sobe: Math.sin(Math.PI * v) * 26 }; };
/** a perna de cá nasce do corpo sem risco em volta do ombro: o contorno só começa no meio da coxa */
const perna = (P, c, passo, q, ponto, peles) => {
  const f = pe(P, c, passo), pulso = [f.u - 6, CHAO - 34 - f.sobe], [a, b] = P.q, dx = pulso[0] - a, dy = pulso[1] - b, D = Math.min(Math.hypot(dx, dy), COXA + CANELA - 2), g = Math.atan2(dy, dx), h = Math.acos(lim((COXA ** 2 + D ** 2 - CANELA ** 2) / (2 * COXA * D), -1, 1)), J = [a + COXA * Math.cos(g + P.dobra * h), b + COXA * Math.sin(g + P.dobra * h)];
  const A = ponto(a, b), B = ponto(...J), C = ponto(...pulso), d1 = ponto(f.u + 34, CHAO + 4 - f.sobe * 1.1), d2 = ponto(f.u - 34, CHAO + 8 - f.sobe * 1.1), m1 = ponto(f.u + 26, CHAO - 26 - f.sobe), m2 = ponto(f.u - 32, CHAO - 22 - f.sobe), n = (p) => p.map(n1).join(' ');
  const R = P.de === 'ca' ? [mix(A[0], B[0], 0.42), mix(A[1], B[1], 0.42)] : A, risco = `M${n(R)}Q${n([mix(R[0], B[0], 0.8), mix(R[1], B[1], 0.8)])} ${n([(B[0] + C[0]) / 2, (B[1] + C[1]) / 2])}L${n(C)}`, osso = `M${n(A)}Q${n(B)} ${n([(B[0] + C[0]) / 2, (B[1] + C[1]) / 2])}L${n(C)}`, dedos = `M${n(C)}Q${n(m1)} ${n(d1)}M${n(C)}Q${n(m2)} ${n(d2)}`, w = P.de === 'ca' ? 50 : 42, pel = peles[P.de];
  return { fio: `<path d="${osso}" ${T(FIO, w * q + 4)}/><path d="${dedos}" ${T(FIO, 27 * q + 4)}/>`, svg: `<path d="${risco}" ${T(TINTA, w * q + 2.2).replace(P.de === 'ca' ? 'linecap:round' : '#', P.de === 'ca' ? 'linecap:butt' : '#')}/><path d="${dedos}" ${T(TINTA, 27 * q + 2.2)}/><path d="M${n(C)}h.1" ${T(TINTA, w * q + 2.2)}/><path d="${osso}" ${T(pel, w * q)}/><path d="${dedos}" ${T(pel, 27 * q)}/>` };
};

/**
 * o bicho. o = { x: a ponta do nariz, y: a linha em que pisa, s: tamanho, k: lado(), c: quantos passos já deu, passo: px de cada um, az e la: 0 a 1,
 * boca: 0 a 1, cabeca: graus (para baixo é mais), olhar: [x, y] do olho de cá, longe: [x, y] do olho de lá, fecha: a pálpebra }.
 * Devolve { tras: o que passa por trás da linha em que ele pisa (as pernas de lá), frente }. `naBoca` = a língua
 */
export const camaleao = (o, naBoca = '') => {
  const { x, y, s = 1, k = 1, c = 0, passo = 30, az = 0, la = 0, boca: ab = 0, cabeca = 0, olhar = [0, 0], longe = [0, 0], fecha = 0 } = o, q = U * s, w = Math.sign(k), ponto = (u, v) => [x + k * (u - NARIZ) * q, y + (v - CHAO) * q], H = (p) => ponto(...gira(p, PESCOCO, cabeca));
  const balanca = Math.sin(2 * Math.PI * c), sobe = 5 * Math.abs(Math.sin(2 * Math.PI * c)), corpo = (u, v) => ponto(u, v - sobe), peles = { ca: cor(az, la), la: cor(az, la, 0.8) }, ps = passo / q, pernas = PERNAS.map((P) => ({ de: P.de, ...perna(P, c, ps, q, ponto, peles) }));
  const uma = (nome, g, em, tom, op = 1) => { const m = PECA[nome]; return ilustra(`camaleao/${nome}-${tom}`, { x: em[0], y: em[1], w: m.w * s, h: m.h * s, px: m.px, py: m.py, gira: w * g, sx: k, op }); };
  const peca = (nome, g, em) => (az >= 0.999 || la >= 0.999 ? '' : uma(nome, g, em, 'anda')) + (la >= 0.999 ? '' : uma(nome, g, em, 'azul', az)) + uma(nome, g, em, 'laranja', la), fio = (nome, g, em) => uma(nome, g, em, 'anda-fio');
  const canto = H(CANTO), mand = cabeca + 17 * ab, L = { cauda: [(o.cauda ?? 57) + 4 * balanca, corpo(...PECA.cauda.em)], corpo: [0, corpo(...PECA.corpo.em)], cabeca: [cabeca, ponto(...PESCOCO)], mandibula: [mand, canto] };
  let vao = ''; if (ab > 0.02) { const M = [[850, 398], [900, 420], [945, 420], [1000, 412], [1072, 402]], b = M.map((u) => H(gira([u[0] - 6, u[1] + 6], CANTO, 17 * ab))); vao = `<path d="${liga([...M.map(H), ...b.reverse()])}Z" ${T('#8a3038', 1, '#8a3038')}/>`; }
  // os dois olhos em torre, cada um para um lado: o de lá aparece por cima do focinho
  const largo = Math.abs(k), olho = (em, R, ir, [a, b]) => { const e = H(em), v = [k * a, b], i = [e[0] + v[0] * (R - ir) * 0.8 * q, e[1] + v[1] * (R - ir) * 0.8 * q], p = [i[0] + v[0] * 12 * q, i[1] + v[1] * 12 * q], C = (z, r, f, borda = 0) => `<ellipse cx="${n1(z[0])}" cy="${n1(z[1])}" rx="${n1(Math.max(0.3, r * q * largo))}" ry="${n1(r * q)}" style="fill:${f}${borda ? `;stroke:${TINTA};stroke-width:${borda}` : ''}"/>`;
    return C(e, R, cor(az, la, 0.92), 1.1) + C(i, ir, '#efa21f', 0.9) + C(p, ir * 0.6, '#1c1411') + `<circle cx="${n1(p[0] - 0.7 * s)}" cy="${n1(p[1] - 1.1 * s)}" r="${n1(0.95 * s)}" style="fill:#fdf6e6"/>` + (fecha > 0.02 && R > 50 ? `<ellipse cx="${n1(e[0])}" cy="${n1(e[1] - R * q * (1 - fecha))}" rx="${n1(R * q * largo * 0.94)}" ry="${n1(R * q * fecha)}" style="fill:${cor(az, la, 1, 0.08)};stroke:${TINTA};stroke-width:.9"/>` : ''); };
  // a emenda da cauda com a barriga, que se abriria com a cauda erguida
  const EM = liga([corpo(262, 478), corpo(312, 492), corpo(372, 506)]), emenda = `<path d="${EM}" ${T(TINTA, 56 * q + 2.2)}/><path d="${EM}" ${T(peles.ca, 56 * q)}/>`;
  const de = (qual) => pernas.filter((p) => p.de === qual), junto = (l, c2) => l.map((p) => p[c2]).join('');
  return {
    tras: ['cauda', 'corpo', 'mandibula', 'cabeca'].map((n) => fio(n, ...L[n])).join('') + junto(pernas, 'fio') + junto(de('la'), 'svg'),
    frente: emenda + peca('cauda', ...L.cauda) + peca('corpo', ...L.corpo) + junto(de('ca'), 'svg') + olho([992, 236], 46, 32, longe) + vao + peca('mandibula', ...L.mandibula) + naBoca + peca('cabeca', ...L.cabeca) + olho([917.5, 323.5], 66, 46, olhar),
  };
};
/** a língua: fina, com a ponta gorda que gruda. De `a` (a boca) até `b`; `verga` = quanto ela verga com o peso, em fração do comprimento */
export const lingua = (a, b, verga = 0) => {
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]); if (D < 1.5) return '';
  const N = 14, arco = 2 * verga * D, dx = (b[0] - a[0]) / D, dy = (b[1] - a[1]) / D, m = [(a[0] + b[0]) / 2 - dy * arco, (a[1] + b[1]) / 2 + dx * arco], q = (t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]), E = [], F = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = q(t), k = q(Math.min(1, t + 0.02)), j = q(Math.max(0, t - 0.02)), L = Math.hypot(k[0] - j[0], k[1] - j[1]) || 1, nx = -(k[1] - j[1]) / L, ny = (k[0] - j[0]) / L, r = 1.9 - 0.5 * Math.min(1, D / 120) * Math.sin(Math.PI * t); E.push([p[0] + nx * r, p[1] + ny * r]); F.unshift([p[0] - nx * r, p[1] - ny * r]); }
  const cx = n1(b[0]), cy = n1(b[1]), R = 1.6 + 2.9 * lim(D / 12), corpo = liga([...E, ...F]) + 'Z';
  return `<path d="${corpo}" ${T(TINTA, 2.2, TINTA)}/><circle cx="${cx}" cy="${cy}" r="${n1(R + 1.1)}" style="fill:${TINTA}"/><path d="${corpo}" ${T('none', 0, '#ee8f93')}/><circle cx="${cx}" cy="${cy}" r="${n1(R)}" style="fill:#ee8f93"/><circle cx="${n1(b[0] - 0.9)}" cy="${n1(b[1] - 1.1)}" r="${n1(R * 0.36)}" style="fill:#fbc9c9"/>`;
};
/** a língua que faz curva: `pts` = da boca até o que ela pega, passando pelos vãos entre os números; `p` = quanto dela está para fora, de 0 a 1 */
export const linguaPor = (pts, p, r = 14) => {
  const P = esquinas(pts.filter((a, i) => !i || Math.hypot(a[0] - pts[i - 1][0], a[1] - pts[i - 1][1]) > 2), r), d = P.map((a, i) => (i ? Math.hypot(a[0] - P[i - 1][0], a[1] - P[i - 1][1]) : 0)), alvo = d.reduce((a, b) => a + b, 0) * lim(p); if (alvo < 1.5) return '';
  const S = [P[0]]; let foi = 0; for (let i = 1; i < P.length; i++) { if (foi + d[i] >= alvo) { const t = d[i] ? (alvo - foi) / d[i] : 1; S.push([0, 1].map((c) => P[i - 1][c] + (P[i][c] - P[i - 1][c]) * t)); break; } foi += d[i]; S.push(P[i]); }
  const f = S[S.length - 1], R = 1.6 + 2.6 * lim(alvo / 12), corpo = liga(S), bola = `M${n1(f[0])} ${n1(f[1])}h.1`;
  return `<path d="${corpo}" ${T(TINTA, 5.4)}/><path d="${bola}" ${T(TINTA, 2 * R + 2.2)}/><path d="${corpo}" ${T('#ee8f93', 3.2)}/><path d="${bola}" ${T('#ee8f93', 2 * R)}/><path d="M${n1(f[0] - 0.9)} ${n1(f[1] - 1.1)}h.1" ${T('#fbc9c9', R * 0.72)}/>`;
};

/** LEVAR O NÚMERO. O tempo `p` da trilha: a língua sai (até SAI), gruda, leva (`noAr` = o caminho do número) e volta para a boca (de SOLTA em diante) */
export const SAI = 0.12, SOLTA = 0.88, noAr = (p) => lim((p - SAI) / (SOLTA - SAI)), estica = (p) => (p <= 0 || p >= 1 ? 0 : p < SAI ? p / SAI : p > SOLTA ? (1 - p) / (1 - SOLTA) : 1);
/** quanto ele está ocupado com aquilo: sobe no começo e desce no fim (para a cabeça e o olho) */
export const envolve = (p) => suave(lim(Math.min(p, 1 - p) / 0.14));
/**
 * o número na ponta da língua. `svg` = o que viaja() devolveu; `parado` = [meio x, meio y, largura, altura] dele quando não está viajando (a língua
 * indo ou voltando); `cobre` = o tamanho da caixinha que o cobre inteiro; `b0` = a boca; `via(c)` = por onde a língua passa até o número
 * (os vãos entre os nomes). A ponta gruda na beirada dele, do lado de onde ela chega. Devolve { svg, onde, pts, sai }: linguaPor(pts, sai)
 */
export const levando = (p, svg, parado, cobre, b0, via = () => []) => {
  const r = /<rect[^>]*x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/.exec(svg), k = r ? r.slice(1).map(Number) : null, c = k ? [k[0] + k[2] / 2, k[1] + k[3] / 2, Math.max(k[2], cobre[0]), Math.max(k[3], cobre[1])] : parado;
  // a caixinha cobre o número inteiro, em cima do papel: ele se lê até quando passa por cima do desenho
  if (k) { const cx = ret(n1(c[0] - c[2] / 2), n1(c[1] - c[3] / 2), n1(c[2]), n1(c[3]), 'f-vez', 4); svg = svg.replace(/<rect[^>]*\/>/, cx.replace('class="f-vez"', 'style="fill:var(--folha)"') + cx); }
  const meio = via(c), u = meio.length ? meio[meio.length - 1] : b0, dx = u[0] - c[0], dy = u[1] - c[1], e = Math.min(1, 1 / Math.max(Math.abs(dx) / (c[2] / 2 + 4), Math.abs(dy) / (c[3] / 2 + 4)));
  return { svg, onde: c, pts: [b0, ...meio, [c[0] + dx * e, c[1] + dy * e]], sai: estica(p) };
};
/** MUDAR DE COR (ou andar) junto com a fala: `plano(k)` = as trilhas do momento k, [nome, valor final, de que segundo, até que segundo]. Entram na linha do tempo já montada */
export const junto = (L, plano) => {
  const agora = {};
  L.M.forEach((m, k) => { for (const [nome, , ,] of plano(m, k)) agora[nome] ??= 0; });
  L.M.forEach((m, k) => { m.antes = { ...m.antes, ...agora }; for (const [nome, para, a, b, reto = false] of plano(m, k)) { m.trilhas.push({ nome, de: agora[nome], para, a, b, reto, luz: true }); agora[nome] = para; } m.depois = { ...m.depois, ...agora }; });
  L.fim = { ...L.fim, ...agora }; return L;
};

/** o galho em que ele anda, de x0 a x1: um pé de árvore que nasce do chão no x `tronco` e segura o ramo deitado. `y` = a linha em que ele pisa; `chao` = a linha do chão */
export const galho = ({ x0, x1, tronco, y }, chao) => {
  const P = (t) => t.replace(/(-?[\d.]+),([yc])(-?[\d.]+)/g, (_, a, q, b) => `${n1(tronco + +a)} ${n1((q === 'y' ? y : chao) + +b)}`), CASCA = '#a8703f', SOMBRA = '#8a5930', LUZ = '#c89460', W = x1 - x0, X = (f) => n1(x0 + W * f), Y = (v) => n1(y + 4 + v);
  const ramo = (s) => `M${X(0)} ${Y(2.4 - s)}C${X(0.16)} ${Y(-1.4 - s)} ${X(0.34)} ${Y(2.6 - s)} ${X(0.56)} ${Y(-0.4 - s)}C${X(0.74)} ${Y(-2 - s)} ${X(0.86)} ${Y(1.6 - s)} ${X(1)} ${Y(-1.6 - s)}`, pe = P('M-21,c0C-12,c-3 -11,c-12 -11,c-24C-11,c-40 -15,y30 -20,y6L-10,y6C-7,y18 -4,y26 -2,y29C2,y22 7,y14 14,y4L22,y6C14,y18 4,y28 1,y40C-1,y52 0,c-20 1,c-12C2,c-4 5,c-2 11,c0Z'), dobra = P('M-3,y38C-5,y52 -4,c-22 -3,c-10'), folha = P('M-9,y48C-16,y38 -26,y38 -31,y43C-26,y51 -16,y53 -9,y48Z'), veia = P('M-10,y48C-17,y44 -22,y43 -27,y43.5');
  return { fio: `<path d="${pe}" ${T(FIO, 3.6)}/><path d="${ramo(0)}" ${T(FIO, 11.4)}/><path d="${folha}" ${T(FIO, 3.6)}/>`, svg: `<path d="${folha}" ${T(TINTA, 1.3, '#63a755')}/><path d="${veia}" ${T('#3c7e46', 1)}/><path d="${pe}" ${T(TINTA, 1.4, CASCA)}/><path d="${dobra}" ${T(SOMBRA, 1.6)}/><path d="${ramo(0)}" ${T(TINTA, 9.2)}/><path d="${ramo(0)}" ${T(CASCA, 6.5)}/><path d="${ramo(1.6)}" ${T(LUZ, 1.4)}/>` };
};
