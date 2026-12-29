/**
 * O CUBO QUE SE ABRE: um cubo de aresta 3 gira, abre a tampa, deita os lados e, visto de cima, vira a cruz de 6 quadrados.
 * As faces são sempre as mesmas: cada uma gira em volta da aresta que a prende (dobradiça). O centímetro tem o mesmo tamanho
 * do primeiro ao último quadro, e o chão só sai do lugar quando a câmera sobe, já com tudo deitado. A aresta se chama `a` desde o
 * começo (a = 3 cm); no fim, o 3 entra no lugar do a na conta da área, e o 3² vira o 9 que está escrito em cada face.
 */
import { MEIO, PA, base, texto, mao, some, seg } from './ferramentas.mjs';
import { camera, gira, rad, pinta, centro, areaDaFace } from './solido.mjs';
import { monta, suave } from './tempo.mjs';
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
  comeco: { az: AZ + VOLTA, el: EL, tampa: 0, lados: 0, ultimo: 0, a1: 0, a2: 0, aTampa: 0, aLados: 0, aUltimo: 0, conta4: 0, quatro: 0, cTampa: 0, cBase: 0, seis: 0, a3: 0, nove: 0, troca: 0, regra: 0, tres: 0, seis9: 0, aSeis: 0, total: 0 },
  momentos: [
    { fala: 'Um cubo de aresta a = {aresta} cm.', luz: { a1: 1 }, move: { az: { ate: AZ, em: 1.5 }, a2: { ate: 1, em: 0.3, depois: 'az', apos: -0.15 } } },
    { fala: 'A tampa levanta.', luz: { aTampa: 1 }, sai: ['a2'], move: { tampa: { ate: 90, em: 1.1 } } },
    { fala: 'Três faces deitam.', luz: { aLados: 1 }, move: { lados: { ate: 90, em: 1.2 } } },
    { fala: ['A última deita', { com: 'ultimo', t: ' e leva a tampa.' }], luz: { aUltimo: 1, aTampa: 1 }, move: { ultimo: { ate: 90, em: 1.3 } } },
    { fala: ['De cima:', { com: 'quatro', t: ' {lados} laterais,' }, { com: 'cTampa', t: ' tampa' }, { com: 'cBase', t: ' e base.' }], move: {
      az: { ate: 0, em: 1.25 }, el: { ate: 90, em: 1.5 }, // endireita um pouco antes de acabar de subir: a cruz torta é mais alta e sairia por cima
      conta4: { ate: 4, em: 1.4, depois: 'el', reto: true }, quatro: { ate: 1, em: 0.25, depois: 'conta4', apos: -0.35, reto: true }, // junto com o quarto lado
      cTampa: { ate: 1, em: 0.25, depois: 'quatro', apos: 0.45, reto: true }, cBase: { ate: 1, em: 0.25, depois: 'cTampa', apos: 0.35, reto: true }, seis: { ate: 1, em: 0.3, depois: 'cBase', apos: 0.3 } } },
    { fala: ['Uma face: {aresta} · {aresta}', { com: 'nove', t: ' = {face} cm².' }, { com: 'regra', t: ' As {faces}:' }, { com: 'total', t: ' {total} cm².' }], luz: { a3: 1 }, move: {
      nove: [{ ate: 1, em: 0.45, reto: true }, { ate: 7, em: 2.7, reto: true }], troca: { ate: 1, em: 0.25, depois: 'nove', apos: -0.25 }, regra: { ate: 1, em: 0.25, depois: 'troca', reto: true },
      tres: { ate: 1, em: 0.8, depois: 'regra', apos: 0.35, reto: true },
      // primeiro o 3², que é o 9: as seis faces de 9 cm² acendem com ele; só depois o 6 multiplica
      seis9: { ate: 1, em: 0.25, depois: 'tres', apos: 0.25, reto: true }, aSeis: [{ ate: 1, em: 0.25, depois: 'tres', apos: 0.25 }, { ate: 0, em: 0.25, apos: 0.4 }], total: { ate: 1, em: 0.25, depois: 'seis9', apos: 0.65, reto: true } } },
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
  const vez9 = (i) => E.nove - AREA.indexOf(i), nomes = 1 - E.a3, passa = (x, i) => lim(Math.min(i === AREA[0] ? 1 : x / 0.5, (2 - x) / 0.9)); // a luz passa de face em face
  const luz = [0, E.aLados, E.aLados, E.aLados, E.aUltimo, E.aTampa].map((x, i) => Math.max(x, conta(i) * nomes, passa(vez9(i), i) * E.a3, E.aSeis));
  let o = pinta(F, C, P, { luz, dentro: 'f-tri' });
  // três arestas do mesmo canto, cada uma com a medida ao lado (a de pé fica acima do meio, longe do tracejado de trás)
  const O = P([0, 0, 0]), aresta = (q, p, s, lado) => { const v = P(q), m = [(O[0] + v[0]) / 2, (O[1] + v[1]) / 2]; return some(seg(O[0], O[1], v[0], v[1], 'f-arco') + lado(m, v, s), p); };
  const deBaixo = (m, v, s) => { const L = Math.hypot(v[0] - O[0], v[1] - O[1]), n = [(O[1] - v[1]) / L, (v[0] - O[0]) / L], k = Math.sign(n[1]), w = s.length > 1 ? 40.5 : 7, d = Math.abs(n[0]) * w + Math.abs(n[1]) * 8 + 8; return texto(m[0] + n[0] * k * d, m[1] + n[1] * k * d + 7, s, { c: 'm', solto: true }); };
  o += aresta([A, 0, 0], E.a1, `a = ${N.aresta} cm`, deBaixo) + aresta([0, A, 0], E.a2, String(N.aresta), deBaixo) + aresta([0, 0, A], E.a2, String(N.aresta), (m, v, s) => texto(m[0] + 10, m[1] - 12, s, { c: 'm semh', a: 'start', solto: true }));
  // o nome vai no meio da face e anda com ela; o da tampa entra quando ela já passou do perfil, e o "p" dele pede 2 px a mais embaixo
  // enquanto a face está inclinada (de cima, fica na mesma linha dos outros)
  const de = (i, s, p, op = {}) => { const f = F[i], [x, y] = P(centro(f)); return some(texto(x, y + 6.5 - (i === 5 ? 2 * (90 - E.el) / (90 - EL) : 0), s, { c: 'semh', solto: true, ...op }), p); };
  o += de(5, NOMES[5], nomes * lim((E.tampa - 77) / 11));
  for (const i of [0, 1, 2, 3, 4]) o += de(i, NOMES[i], conta(i) * nomes);
  for (let i = 0; i < 6; i++) o += de(i, N.face + ' cm²', lim(vez9(i) * 2), { c: 'm semh' });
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
