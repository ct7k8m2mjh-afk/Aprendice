/** Esfera no cilindro, cilindro no cubo e cubo no cilindro: em cada um, o diâmetro 2R em destaque. */
import { texto, seg, areaLivre, caminho } from './ferramentas.mjs';
import { cav, caixa, cilindro, esfera, lig, tx } from './M11.1.mjs';
export const desc = 'Três desenhos. Uma esfera que cabe justa em um cilindro: a altura é o diâmetro. Um cilindro que cabe justo em um cubo: a altura e o diâmetro são a aresta. Um cubo dentro de um cilindro: o diâmetro é a diagonal da face do cubo.';
export const alturas = [270, 240];
const arcoP = (P, c, R, z, de, ate, cl) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = de + (ate - de) * i / 60, p = P(c[0] + R * Math.cos(t), c[1] + R * Math.sin(t), z); d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } return cl ? caminho(d, cl) : d; };
export const desenho = (H) => {
  const yb = H - 35 - 30, k = H >= 270 ? 1 : .9; let o = '';
  // o cilindro em perspectiva: onde a lateral encosta nas bases
  const rolo = (P, c, R, h, traco, tinta) => {
    const t = Math.atan(.5 * Math.cos(40 * Math.PI / 180)), D = P(c[0] + R * Math.cos(t), c[1] + R * Math.sin(t), 0), E = P(c[0] - R * Math.cos(t), c[1] - R * Math.sin(t), 0), D2 = P(c[0] + R * Math.cos(t), c[1] + R * Math.sin(t), h), E2 = P(c[0] - R * Math.cos(t), c[1] - R * Math.sin(t), h);
    const fundo = tinta ? areaLivre(arcoP(P, c, R, h, t, t + Math.PI) + 'L' + E.map((x) => x.toFixed(1)).join(' ') + arcoP(P, c, R, 0, t + Math.PI, t + 2 * Math.PI).replace('M', 'L') + 'Z', tinta) : '';
    return { fundo, tras: arcoP(P, c, R, 0, t, t + Math.PI, 'f-pj'), frente: arcoP(P, c, R, 0, t + Math.PI, t + 2 * Math.PI, traco) + arcoP(P, c, R, h, 0, 2 * Math.PI, traco) + lig(D, D2, traco) + lig(E, E2, traco) };
  };
  // 1: esfera no cilindro
  { const R = 66 * k, X = 48 + R, Y = yb - R * .27; o += cilindro(X, Y, R, 2 * R, { cor: '' }) + esfera(X, Y - R, R, { cor: 'f-tri', roda: false }) + cilindro(X, Y, R, 2 * R, { cor: '' }) + seg(X - R, Y - R, X + R, Y - R, 'f-cos') + texto(X, Y - R - 10, '2R', { c: 'm cos semh', solto: true }) + texto(X, yb + 28, 'esfera no cilindro'); }
  // 2: cilindro no cubo
  { const a = 130 * k, P = cav(222, yb, a), c = caixa(P, 1, 1, 1, { cor: '' }), r = rolo(P, [.5, .5], .5, 1, 'f-arco', 'f-tri'), A = P(0, .5, 1), B = P(1, .5, 1); o += r.fundo + c.tras + r.tras + r.frente + c.frente + lig(A, B, 'f-cos') + texto((A[0] + B[0]) / 2, A[1] - 32, '2R = a', { c: 'm cos', solto: true }) + texto(P(.5, 0, 0)[0] + 25, yb + 28, 'cilindro no cubo'); }
  // 3: cubo no cilindro
  { const a = 112 * k, R = Math.SQRT1_2, P = cav(446, yb - 6, a), c = caixa(P, 1, 1, 1, { cor: 'f-tri' }), r = rolo(P, [.5, .5], R, 1, 'f-c', ''), A = P(0, 0, 1), B = P(1, 1, 1); o += c.fundo + r.tras + c.tras + c.frente + r.frente + lig(A, B, 'f-cos') + tx(P(.5, .5, 1)[0], P(.5, 1.5, 1)[1] - 6, ['2R = a', { r: 2 }], { c: 'm cos', solto: true }) + texto(P(.5, .5, 0)[0], yb + 28, 'cubo no cilindro'); }
  return o;
};
