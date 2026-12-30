/**
 * O BOTE DO CAMALEÃO: em que ponto está cada coisa quando ele tira uma bola da caixa com a língua e quando a devolve. A ordem é a do bicho
 * (OBJETOS-2.md): o olho vira, a cabeça acompanha, o olho fecha (sorteio é sem olhar), a língua sai num estalo e volta mais devagar com a bola
 * grudada na ponta, a bola balança com o peso, ele abaixa a cabeça e solta, a bola cai na bandeja, quica, rola e para; ele abre o olho e vê a cor.
 * Referência do tempo da língua: cerca de 20 ms para lançar e 330 ms para recolher (https://pmc.ncbi.nlm.nih.gov/articles/PMC4900812).
 * Aqui tudo é função do tempo `s`, em segundos; quem desenha é camaleao.mjs.
 */
import { boca } from './camaleao.mjs';
export const TIRA = 2.4, UMA = 1.12, DEVOLVE = 2 * UMA;
const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, m2 = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p)], suave = (p) => p * p * (3 - 2 * p);
/** o valor de uma lista [segundo, valor] no tempo s, com saída e chegada macias */
const linha = (L, s) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mix(L[i - 1][1], L[i][1], suave(fase(s, L[i - 1][0], L[i][0]))); return L.at(-1)[1]; };
/** curva de quatro pontos com o passo igual no caminho todo, saindo e chegando devagar */
const caminho = (a, b, c, d, q) => {
  const em = (t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * t * (1 - t) ** 2 * b[i] + 3 * t * t * (1 - t) * c[i] + t ** 3 * d[i]), P = Array.from({ length: 31 }, (_, i) => em(i / 30)), L = [0]; for (let i = 1; i < 31; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const K = 0.22, m = (q < K ? q * q / (2 * K) : q > 1 - K ? 1 - K - (1 - q) ** 2 / (2 * K) : q - K / 2) / (1 - K), f = m * L[30]; let i = 1; while (i < 30 && L[i] < f) i++; return m2(P[i - 1], P[i], lim((f - L[i - 1]) / (L[i] - L[i - 1] || 1)));
};
/** a ponta da língua gruda na beira da bola, do lado da boca */
const gruda = (bola, b, R) => { const D = Math.hypot(b[0] - bola[0], b[1] - bola[1]) || 1; return [bola[0] + (b[0] - bola[0]) / D * R * 0.86, bola[1] + (b[1] - bola[1]) / D * R * 0.86]; };
const VERGA = 0.045; // com a bola na ponta, a língua verga um pouco com o peso
const PENDE = 17; // da boca ao meio da bola pendurada

/** TIRAR. `de` = a bola na caixa; `para` = o lugar dela na bandeja; `cai` = o x em que ela bate. Devolve { bola, dentro, cabeca, boca, fecha, ponta, alvo } */
const L0 = 0.56, L1 = 0.63, R0 = 0.69, R1 = 1.13, SOLTA = 1.66, BATE = 1.95;
export const SAIU = [0.8, 1]; // quando a bola passa da borda da caixa: é aí que as contagens trocam
export const tira = (q, bicho, de, para, R) => {
  const s = q * TIRA, cabeca = linha([[0.08, 0], [0.42, 13], [1.0, 13], [1.3, -3], [1.62, 21], [1.98, 21], [2.36, 0]], s), ab = linha([[0.44, 0], [0.54, 1], [SOLTA + 0.02, 1], [SOLTA + 0.2, 0]], s), fecha = linha([[0.3, 0], [0.41, 1], [1.84, 1], [1.96, 0]], s);
  const o = { ...bicho, cabeca, boca: ab }, b = boca(o), balanco = s < R1 ? 0 : 30 * Math.exp(-3.1 * (s - R1)) * Math.sin((s - R1) * 11.5), pende = (B, g) => [B[0] + 6 + PENDE * Math.sin(g * Math.PI / 180), B[1] + PENDE * Math.cos(g * Math.PI / 180)];
  const chega = pende(boca({ ...bicho, cabeca: linha([[1.0, 13], [1.3, -3]], R1), boca: 1 }), 0);
  let bola, ponta = null, peso = 0;
  if (s < R0) { bola = de; if (s > L0) ponta = m2(b, gruda(de, b, R), fase(s, L0, L1)); }
  else if (s < R1) { bola = caminho(de, [de[0] - 8, de[1] - 52], [chega[0] + 58, chega[1] - 16], chega, fase(s, R0, R1)); ponta = gruda(bola, b, R); peso = VERGA; }
  else if (s < SOLTA) { bola = pende(b, balanco); ponta = gruda(bola, b, R); }
  else {
    const p0 = pende(boca({ ...bicho, cabeca: 21, boca: 1 }), 30 * Math.exp(-3.1 * (SOLTA - R1)) * Math.sin((SOLTA - R1) * 11.5)), f = fase(s, SOLTA, BATE), x1 = mix(p0[0], para[0], 0.25), quica = fase(s, BATE, 2.15), rola = 1 - (1 - fase(s, BATE, 2.36)) ** 2;
    bola = f < 1 ? [mix(p0[0], x1, f), mix(p0[1], para[1], f * f)] : [mix(x1, para[0], rola), para[1] - 20 * quica * (1 - quica)];
    const v = fase(s, SOLTA, SOLTA + 0.12); if (v < 1) ponta = m2(gruda(p0, b, R), b, v);
  }
  return { bola, ponta, peso, cabeca, boca: ab, fecha, alvo: s > 1.6 ? bola : de };
};
/** DEVOLVER as duas, a última que saiu primeiro. `vai` = [{ de (na bandeja), para (na caixa) }, …] nessa ordem. `bolas` = onde está cada uma */
export const CAIU = 0.89; // em que segundo de cada uma a bola pousa na caixa
export const devolve = (q, bicho, vai, R) => {
  const t = q * DEVOLVE, k = Math.min(1, Math.floor(t / UMA)), s = t - k * UMA, ini = k ? 9 : 0, fim = k ? 0 : 9;
  const cabeca = linha([[0, ini], [0.17, 22], [0.32, 22], [0.62, 4], [0.86, 6], [UMA, fim]], s), ab = linha([[0.06, 0], [0.16, 1], [0.84, 1], [0.98, 0]], s), b = boca({ ...bicho, cabeca, boca: ab }), { de, para } = vai[k], alto = [para[0], para[1] - 24];
  let bola = de, ponta = null, peso = 0;
  if (s < 0.23) { if (s > 0.15) ponta = m2(b, gruda(de, b, R), fase(s, 0.15, 0.2)); }
  else if (s < 0.69) { bola = caminho(de, [de[0] + 14, de[1] - 84], [para[0] - 36, para[1] - 78], alto, fase(s, 0.23, 0.69)); ponta = gruda(bola, b, R); peso = VERGA; }
  else { const c = fase(s, 0.69, CAIU); bola = m2(alto, para, c * c); const v = fase(s, 0.69, 0.86); if (v < 1) ponta = m2(gruda(alto, b, R), b, suave(v)); }
  return { bolas: vai.map((v, i) => (i < k ? v.para : i > k ? v.de : bola)), ponta, peso, cabeca, boca: ab, fecha: 0, alvo: bola };
};
