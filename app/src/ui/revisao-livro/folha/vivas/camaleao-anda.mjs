/**
 * O CAMALEÃO QUE ENSINA DENTRO DO DESENHO (dono, 30/12/2026: "Eu quero que o camaleao explique", "estudar forma de colocar no mapa explicando
 * de forma natural e original do app"). Ele anda com os pés presos numa linha do desenho, muda de cor para dizer de quem fala, leva o número
 * com a língua e olha com um olho para a conta e com o outro para o aluno. O corpo, a cabeça e a cauda são ilustração (pecas/camaleao/
 * camaleao-anda.py), cada um em verde, azul e laranja; pernas, pés, olhos e língua são riscados aqui, porque mudam de forma.
 * Medidas em unidades da folha de origem, com ele virado para a direita. O lugar dele é a ponta do NARIZ, e a linha em que pisa é `y`.
 * O passo: os pés andam em duplas cruzadas e, no chão, não escorregam; a cada PASSO px de caminho os quatro voltam ao começo.
 */
import { ilustra } from './ilustra.mjs';
import { esquinas } from './ferramentas.mjs';
import { lingua } from './camaleao.mjs';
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
export { lingua };
/** a língua que faz curva: `pts` = da boca até o que ela pega, passando pelos vãos entre os números; `p` = quanto dela está para fora, de 0 a 1 */
export const linguaPor = (pts, p, r = 14) => {
  const P = esquinas(pts.filter((a, i) => !i || Math.hypot(a[0] - pts[i - 1][0], a[1] - pts[i - 1][1]) > 2), r), d = P.map((a, i) => (i ? Math.hypot(a[0] - P[i - 1][0], a[1] - P[i - 1][1]) : 0)), alvo = d.reduce((a, b) => a + b, 0) * lim(p); if (alvo < 1.5) return '';
  const S = [P[0]]; let foi = 0; for (let i = 1; i < P.length; i++) { if (foi + d[i] >= alvo) { const t = d[i] ? (alvo - foi) / d[i] : 1; S.push([0, 1].map((c) => P[i - 1][c] + (P[i][c] - P[i - 1][c]) * t)); break; } foi += d[i]; S.push(P[i]); }
  const f = S[S.length - 1], R = 1.6 + 2.6 * lim(alvo / 12), corpo = liga(S), bola = `M${n1(f[0])} ${n1(f[1])}h.1`;
  return `<path d="${corpo}" ${T(TINTA, 5.4)}/><path d="${bola}" ${T(TINTA, 2 * R + 2.2)}/><path d="${corpo}" ${T('#ee8f93', 3.2)}/><path d="${bola}" ${T('#ee8f93', 2 * R)}/><path d="M${n1(f[0] - 0.9)} ${n1(f[1] - 1.1)}h.1" ${T('#fbc9c9', R * 0.72)}/>`;
};
