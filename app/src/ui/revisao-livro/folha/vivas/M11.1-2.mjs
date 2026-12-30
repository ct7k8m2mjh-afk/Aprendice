/**
 * O CUBO QUE SE ABRE: um cubo de aresta 3 gira, abre a tampa, deita os lados e, visto de cima, vira a cruz de 6 quadrados.
 * As faces são sempre as mesmas: cada uma gira em volta da aresta que a prende (dobradiça). O centímetro tem o mesmo tamanho
 * do primeiro ao último quadro, e o chão só sai do lugar quando a câmera sobe, já com tudo deitado. A aresta se chama `a` desde o
 * começo (a = 3 cm); no fim, o 3 entra no lugar do a na conta da área, e o 3² vira o 9 que está escrito em cada face.
 * O ritmo é o que o dono pediu em 29/12: abrir o cubo é rápido (até 0,8 s por movimento); a conta vai uma passagem por vez.
 */
import { MEIO, PA, base, texto, mao, some, seg } from './ferramentas.mjs';
import { camera, gira, rad, pinta, centro, areaDaFace } from './solido.mjs';
import { monta, suave } from './tempo.mjs';
import { emLinhas } from './nota.mjs';
export const cena = 'M11.1-2';
export const desc = 'Um cubo de aresta a igual a 3 centímetros, aberto e visto de cima: seis quadrados iguais, em forma de cruz. Cada um mede 9 centímetros quadrados. Ao lado, a conta da área total: S é 6 vezes a², ou seja, 6 vezes 3 ao quadrado: 6 vezes 9, que dá 54 centímetros quadrados.';
export const alturas = [390, 360, 330, 300, 270, 240];
/** a aresta; de onde a câmera olha enquanto o cubo se abre (em volta e para cima, em graus) e quanto o cubo gira ao entrar */
const A = 3, AZ = -55, EL = 24, VOLTA = 42;
/** o que fica livre entre o desenho e a frase (no pé) e acima da cruz (na cabeça) */
export const PE = 19, CABECA = 3;
export const NOMES = ['base', 'lateral', 'lateral', 'lateral', 'lateral', 'tampa'];
/** três lados abertos `lados` graus, o último (que leva a tampa) `ultimo` graus e a tampa `tampa` graus na dobradiça dela */
export function faces({ lados: t, ultimo: v, tampa: u }, a = A) {
  const T = rad(t), V = rad(v), U = rad(u), g = (F, o, k, x) => F.map((p) => gira(p, o, k, x)), Y = [0, 1, 0], X = [1, 0, 0];
  const dir = (F) => g(F, [a, 0, 0], Y, V);
  return [
    [[0, 0, 0], [0, a, 0], [a, a, 0], [a, 0, 0]],
    g([[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a]], [0, 0, 0], X, T),
    g([[a, a, 0], [0, a, 0], [0, a, a], [a, a, a]], [0, a, 0], X, -T),
    g([[0, a, 0], [0, 0, 0], [0, 0, a], [0, a, a]], [0, 0, 0], Y, -T),
    dir([[a, 0, 0], [a, a, 0], [a, a, a], [a, 0, a]]),
    dir(g([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], [a, 0, a], Y, U)),
  ];
}
/** todo número escrito sai daqui */
export const numeros = () => { const S = faces({ lados: 90, ultimo: 90, tampa: 90 }).map(areaDaFace); return { aresta: A, faces: S.length, lados: NOMES.filter((n) => n === 'lateral').length, uma: 1, face: S[0], total: S.reduce((x, y) => x + y, 0) }; };
export const roteiro = {
  comeco: { az: AZ + VOLTA, el: EL, tampa: 0, lados: 0, ultimo: 0, a1: 0, aTampa: 0, aLados: 0, aUltimo: 0, conta4: 0, quatro: 0, cTampa: 0, cBase: 0, seis: 0, a3: 0, aUma: 0, nove: 0, aSeis: 0, troca: 0, regra: 0, tres: 0, seis9: 0, total: 0 },
  momentos: [
    { fala: ['Cubo de aresta', ' {aresta} cm.'], luz: { a1: 1 }, move: { az: { ate: AZ, em: 0.8 } } },
    { fala: ['Abra', ' a tampa.'], luz: { aTampa: 1 }, move: { tampa: { ate: 90, em: 0.6 } } },
    { fala: ['Abaixe', ' três laterais.'], luz: { aLados: 1 }, move: { lados: { ate: 90, em: 0.6 } } },
    { fala: ['A última', { com: 'ultimo', t: ' leva a tampa.' }], luz: { aUltimo: 1, aTampa: 1 }, move: { ultimo: { ate: 90, em: 0.8 } } },
    { fala: ['De cima:', { com: 'quatro', t: ' {lados} laterais,' }, { com: 'cTampa', t: ' tampa,' }, { com: 'cBase', t: ' base.' }], move: {
      az: { ate: 0, em: 0.95, giro: true }, el: { ate: 90, em: 1.1, giro: true }, // a volta da câmera; endireita antes de acabar de subir: a cruz torta é mais alta e sairia por cima
      conta4: { ate: 4, em: 0.8, depois: 'el', reto: true }, quatro: { ate: 1, em: 0.14, depois: 'conta4', apos: -0.2, reto: true }, // junto com o quarto lado
      cTampa: { ate: 1, em: 0.25, depois: 'quatro', apos: 0.35, reto: true }, cBase: { ate: 1, em: 0.25, depois: 'cTampa', apos: 0.3, reto: true }, seis: { ate: 1, em: 0.25, depois: 'cBase', apos: 0.25, conta: true } } },
    // a primeira face, com os dois lados medidos; lida a conta, o mesmo 9 vai para as outras cinco
    { fala: ['Cada face:', ' {aresta} · {aresta}', { com: 'nove', t: ' = {face} cm².' }], luz: { a3: 1, aUma: 1 }, move: { nove: [{ ate: 1, em: 0.25, reto: true, conta: 1 }, { ate: 6, em: 0.8, reto: true }] } },
    // as "6 faces" da contagem ficam até a frase nova ser lida; depois, uma passagem por vez, e cada uma fica parada antes da seguinte
    { fala: ['Some tudo:', { com: 'seis9', t: ' {faces} · {face}' }, { com: 'total', t: ' = {total} cm².' }], luz: { a3: 1, aSeis: 1 }, move: {
      troca: { ate: 1, em: 0.25 }, regra: { ate: 1, em: 0.25, depois: 'troca', conta: true }, tres: { ate: 1, em: 0.6, depois: 'regra', reto: true, conta: true },
      seis9: { ate: 1, em: 0.25, depois: 'tres', reto: true, conta: true }, total: { ate: 1, em: 0.25, depois: 'seis9', reto: true, conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);
const lim = (x) => Math.max(0, Math.min(1, x)), entre = (x, y, p) => x + (y - x) * p;
/** px por cm: o maior em que a cruz inteira cabe vista de cima. As dobras cabem no mesmo tamanho (envelope de 2,84 arestas) */
const escala = (H) => Math.min(544 / (4 * A), (H - PE - CABECA) / (3 * A));
/** do meio do chão até a ponta mais baixa dos lados deitados, em arestas, com a câmera em `az` (o maior dos dois lados da frente, sem quina) */
const frente = (az) => { const x = Math.abs(Math.sin(rad(az))), y = Math.cos(rad(az)); return Math.hypot((1.5 * x + y / 2) ** 6, (1.5 * y + x / 2) ** 6) ** (1 / 6); };
export function palco(H, E) {
  const s = escala(H), C = camera(E.az, E.el), p = (E.el - EL) / (90 - EL), [gx, gy] = C.tela([A / 2, A / 2, 0]);
  // o meio do chão fica parado enquanto o cubo gira e se abre. Quando a câmera sobe, ele anda até o lugar da cruz no meio do palco,
  // com a ponta de baixo sempre a PE px (ou mais) da frase
  const ox = entre(MEIO, MEIO - s * A / 2, p) - s * gx, oy = H - PE - s * A * Math.sin(rad(E.el)) * frente(E.el > EL ? E.az : AZ) + s * gy;
  return { C, s, P: (q) => { const [x, y] = C.tela(q); return [ox + s * x, oy - s * y]; } };
}
/** a ordem em que as faces são contadas de cima: os lados, em volta da base; depois a tampa e a base */
const CONTA = [3, 2, 4, 1, 5, 0];
/** e a ordem em que ganham a área: da esquerda para a direita */
const AREA = [3, 2, 0, 1, 4, 5];
export const desenho = (H, E = linha.fim) => {
  const { C, P, s } = palco(H, E), F = faces(E), N = numeros(), conta = (i) => { const k = CONTA.indexOf(i); return lim(k < 4 ? (E.conta4 - k) * 1.4 : k < 5 ? E.cTampa : E.cBase); };
  const nomes = 1 - E.a3;
  // soma, e não o maior: a face que continua na vez de um momento para o outro não clareia no meio da troca
  const luz = [0, E.aLados, E.aLados, E.aLados, E.aUltimo, E.aTampa].map((x, i) => lim(x + conta(i) * nomes + (i === AREA[0] ? E.aUma : 0) + E.aSeis));
  let o = pinta(F, C, P, { luz, dentro: 'f-tri' });
  // a aresta da frente, com a medida embaixo dela, a 8 px do traço em qualquer giro
  if (E.a1) {
    const O = P([0, 0, 0]), v = P([A, 0, 0]), L = Math.hypot(v[0] - O[0], v[1] - O[1]), n = [(O[1] - v[1]) / L, (v[0] - O[0]) / L], k = Math.sign(n[1]), d = Math.abs(n[0]) * 40.5 + Math.abs(n[1]) * 8 + 8;
    o += some(seg(O[0], O[1], v[0], v[1], 'f-arco') + texto((O[0] + v[0]) / 2 + n[0] * k * d, (O[1] + v[1]) / 2 + n[1] * k * d + 7, `a = ${N.aresta} cm`, { c: 'm', solto: true }), E.a1);
  }
  // o nome vai no meio da face e anda com ela; o da tampa entra quando ela já passou do perfil, e o "p" dele pede 2 px a mais embaixo
  // enquanto a face está inclinada (de cima, fica na mesma linha dos outros)
  const de = (i, s, p, op = {}) => { const f = F[i], [x, y] = P(centro(f)); return some(texto(x, y + 6.5 - (i === 5 ? 2 * (90 - E.el) / (90 - EL) : 0), s, { c: 'semh', solto: true, ...op }), p); };
  o += de(5, NOMES[5], nomes * lim((E.tampa - 77) / 11));
  for (const i of [0, 1, 2, 3, 4]) o += de(i, NOMES[i], conta(i) * nomes);
  for (let i = 0; i < 6; i++) o += de(i, N.face + ' cm²', lim(E.nove - AREA.indexOf(i)), { c: 'm semh' });
  // no canto vazio da cruz, à mão e em cima da pauta: quantas faces são e quanto elas somam (só o resultado tem cor)
  if (E.el >= 90) {
    const [x0, y0] = P([A, 0, 0]), y1 = base(y0 + s * A * 0.42), y2 = y1 + PA, v = 1 - E.troca, m = (dx, y, t, op, p) => some(mao(x0 + 18 + dx, y, t, { a: 'start', ...op }), p);
    o += m(0, y1, String(N.lados), {}, E.quatro * v) + m(19.4, y1, '+ ' + N.uma, {}, E.cTampa * v) + m(58, y1, '+ ' + N.uma, {}, E.cBase * v) + m(96.6, y1, `= ${N.faces} faces`, {}, E.seis * v);
    // a regra e, embaixo, a mesma conta com o 3 no lugar do a: escreve até o ponto da multiplicação, e aí o 3 desce do a² para o lugar dele
    const cai = lim((E.tres - 0.35) / 0.65);
    o += m(0, y1, `S = ${N.faces} ·`, {}, E.regra) + m(71.6, y1, 'a²', {}, E.regra) + m(0, y2, `S = ${N.faces} ·`, {}, lim(E.tres / 0.3)) + m(71.6, y2 - 10 * (1 - suave(cai)), N.aresta + '²', {}, lim(cai * 1.6));
    o += m(99.9, y2, `= ${N.faces} · ${N.face}`, {}, E.seis9) + m(170.1, y2, '=', {}, E.total) + m(189.4, y2, N.total + ' cm²', { c: 'f' }, E.total);
  }
  // os dois lados de uma face, riscados de azul como no cubo; o nome da aresta fica a 10 px da face vizinha (nas alturas menores, sem o cm)
  if (E.a3) {
    const e = P([-A, 0, 0]), f = P([-A, A, 0]), g = P([0, 0, 0]), cm = s * A > 92;
    o += some(seg(e[0], e[1], f[0], f[1], 'f-arco') + seg(e[0], e[1], g[0], g[1], 'f-arco') + texto(f[0] - 9, (e[1] + f[1]) / 2 + 7, N.aresta, { a: 'end', c: 'm', solto: true })
      + texto(Math.min((e[0] + g[0]) / 2, g[0] - 10 - (cm ? 40.5 : 23.4)), e[1] + 24, `a = ${N.aresta}${cm ? ' cm' : ''}`, { c: 'm', solto: true }), E.a3);
  }
  return o;
};

/**
 * A frase ao lado do que muda. Enquanto o cubo se abre, ela fica à direita, no alto, com a seta na peça da vez (a ponta anda com a peça);
 * com a cruz pronta, no canto vazio de cima, onde nada passa.
 */
export const nota = (H, { k: m, pedacos: p, E }, { z = 1, extra = 0 } = {}) => {
  const min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), { P, s } = palco(H, E), F = faces(E), some = 1 - lim((E.el - EL) / 12);
  const L = m === 4 ? [[p[0], p[1]], [p[2], p[3]]] : [[p[0]], p.slice(1)], cruz = m >= 4, esq = m === 3 /* a última cai para a direita: a frase fica do outro lado */, x = cruz ? MEIO + s * A / 2 + 22 : esq ? 48 - extra / 4 : 470 + extra / 4, y = cruz ? Math.max(38, s * A * 0.36) : 48;
  // a ponta da seta: a aresta azul; o canto de fora da tampa; o canto mais à direita da lateral da direita
  const v = m === 0 ? P([A, 0, 0]) : m === 1 ? P(F[5][0]) : m === 3 ? P(F[5][3]) : m === 2 ? [1, 2, 3].flatMap((i) => F[i].map(P)).reduce((a, b) => (b[0] > a[0] ? b : a)) : null, alvo = v && (esq ? [v[0] - 7, v[1] - 3] : m > 1 ? [v[0], v[1] - 7] : [v[0] + 7, v[1] - 3]);
  return emLinhas(L, { x, y, cor: m > 4 ? 'sen' : '', alvo, lado: esq ? 'dir' : 'esq', meio: alvo && !esq && (m > 1 ? [x - 16, y + (alvo[1] - y) * 0.7] : [Math.min(x - 14, alvo[0] + 40), y + (alvo[1] - y) * 0.35]), t1, t2, some });
};
