/**
 * O CAMALEÃO CONVERSA (Rodada 7; dono, 31/12/2026: "voce pode melhorar.", "tudo"). O que é igual em toda cena com o camaleão novo (bicho.mjs):
 * a hora de cada fala, a atuação (olho primeiro, depois a cabeça), a troca de cor, o balão e o bote da língua. A cena só informa o lugar, a
 * cor, a fala e o número.
 *   Fala: até 10 palavras, em duas linhas, uma por momento. As palavras entram uma a uma, no ritmo de quem fala, e ficam o tempo de ler.
 *   Ou algo anda, ou se lê o balão, ou a conta escreve: o balão fecha antes de a língua sair.
 * O tempo e a atuação, que servem a qualquer corpo, estão em atuacao.mjs; aqui fica só o desenho 2D: as formas da boca, o balão e a língua.
 * ELE FALA DE VERDADE (dono, 31/12/2026: "Quero que o movimento da boca seja como se estivesse realmente falando cada palavra. E quero que ele olhe
 * mais para o usuario e mexa mais a cabeca. Quero ele mais animado."): tudo isto sai do texto e do relógio, sem a cena pedir nada:
 *   boca: `fala(texto)` lê a fala som por som (os números por extenso) e dá uma forma de boca a cada um; ela fecha entre as palavras;
 *   cabeça: acena na palavra que tem número (sem número, na mais comprida) e inclina na pergunta;
 *   corpo: a trilha `vida` (os segundos da cena) faz respirar, piscar, balançar a cauda e trocar o peso; parado nunca fica.
 */
import { largura } from './nota.mjs';
import { fala, vivo, aceno, noBalao, sobe } from './atuacao.mjs';
import { SORRI } from './bicho.mjs';
export * from './atuacao.mjs';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (v) => (Math.round(v * 10) / 10).toString(), suave = (p) => p * p * (3 - 2 * p);
/* ---- DO TEXTO PARA A BOCA ---- */
/** as formas (medidas em bicho.mjs), a partir da tabela clássica de bocas de Preston Blair, no desenho dele e nos sons do português */
export const FORMA = {
  fim: SORRI,
  fecha: { w: 80, a: 0, b: 0, r: 0, l: 0, c: 8, p: 17 }, // entre uma palavra e outra
  M: { w: 66, a: 0, b: 0, r: 0, l: 0, c: 0, p: 21 }, // m, b, p: lábios apertados
  A: { w: 84, a: 16, b: 74, r: 0.45, l: 1, c: 4, p: 17 },
  E: { w: 96, a: 10, b: 42, r: 0.2, l: 1, c: 10, p: 17 },
  I: { w: 112, a: 5, b: 20, r: 0, l: 1, c: 16, p: 17 },
  O: { w: 48, a: 20, b: 56, r: 1, l: 0, c: 0, p: 20 },
  U: { w: 25, a: 12, b: 24, r: 1, l: 0, c: 0, p: 25 }, // bico
  F: { w: 68, a: 9, b: 1, r: 0.2, l: 0, c: 5, p: 21 }, // f, v: o lábio de baixo sobe até o de cima (ele não tem dente)
  L: { w: 78, a: 12, b: 34, r: 0.35, l: 2, c: 6, p: 17 }, // l, n, t, d: a língua encosta em cima
  S: { w: 90, a: 4, b: 9, r: 0.1, l: 0, c: 8, p: 18 }, // s, z, ch, j
};
/** a boca de alegria e a de quem termina contente */
export const FESTA = { w: 108, a: 16, b: 86, r: 0.12, l: 1, c: 24, p: 18 }, CONTENTE = { w: 104, a: 4, b: 40, r: 0, l: 1, c: 24, p: 17 };
const mistura = (x, y, p) => Object.fromEntries(Object.keys(x).map((k) => [k, mix(x[k], y[k], p)]));
/** a forma da boca no segundo s da fala: ela chega um pouco antes do som e se mistura com a seguinte, como quem fala */
export const bocaEm = (F, s, depois = SORRI) => {
  const x = s + 0.035, i = F.sons.findIndex((q) => x < q.b); if (x <= 0) return depois; if (i < 0) return mistura(FORMA[F.sons.at(-1).f], depois, suave(lim((x - F.dur) / 0.14)));
  const q = F.sons[i], de = i ? FORMA[F.sons[i - 1].f] : depois, em = Math.min(0.065, (q.b - q.a) * 0.6); return mistura(de, FORMA[q.f], suave(lim((x - q.a) / em)));
};
/**
 * O que E diz do bicho, no formato de bicho.mjs. `cores` = a lista por que ele passa: 'verde', 'azul', 'laranja' ou 'meio' (cabeça laranja, cauda azul).
 * `M` = os momentos: a fala que está no balão dá a forma da boca e o movimento da cabeça
 */
export const corpo = (E, cores, M = []) => {
  const i = Math.floor(E.cor + 1e-9), p = E.cor - i, a = cores[i], b = cores[i + 1], V = vivo(E.vida || 0, M), virando = E.vira > 0 && E.vira < 1 ? Math.sin(Math.PI * E.vira) * 0.9 : 0;
  const pele = a === 'meio' ? { pele: 'laranja', nova: 'azul', meio: 1 - p } : p <= 0 ? { pele: a } : b === 'meio' ? { pele: a, nova: 'azul', meio: p } : { pele: a, nova: b, tinge: p };
  const D = noBalao(M, E), alegre = E.festa >= 0.5, forma = alegre ? FESTA : D ? bocaEm(D.F, D.s, D.ultima ? CONTENTE : SORRI) : SORRI, gesto = D ? aceno(D.F, D.s) * D.solta : 0;
  // o pulo: abaixa, sobe, cai e quica uma vez
  const u = E.pulo % 1, forca = Math.ceil(E.pulo) === 2 ? 0.6 : 1, alto = u < 0.12 ? 0 : u < 0.55 ? Math.sin(Math.PI * (u - 0.12) / 0.43) * 11 : u < 0.85 ? Math.sin(Math.PI * (u - 0.55) / 0.3) * 5 : 0, junta = 4 * (sobe(u, 0, 0.1, 0.06) + 0.6 * sobe(u, 0.5, 0.06, 0.08));
  return {
    ...pele, forma, vira: E.vira, fecha: alegre ? 0 : Math.max(V.pisca, virando), olhar: [E.ox, E.oy], longe: [E.lx, E.ly], osso: E.osso + 0.8 * E.festa + (D ? 0.9 * lim(gesto / 6) : 0), riso: alegre ? 1 : 0,
    cabeca: mix(E.cabeca, -10, suave(lim(E.festa))) + V.cabeca + gesto - 7 * E.recuo + (alto ? 4 * Math.sin(u * 14) : 0), baixa: E.baixa + junta * forca + lim(gesto / 7, -0.5, 1) * 1.6, sopro: V.sopro, cauda: V.cauda + (alto ? 13 * Math.sin(u * 22) * forca : 0), dx: V.dx * (1 - Math.abs(E.recuo)) - 2 * E.recuo, alto: alto * forca,
    boca: alegre ? 3 : forma.a + forma.b > 45 ? 2 : forma.a + forma.b > 12 ? 1 : 0, // de lado, enquanto a cabeça vira
  };
};
/* ---- O BALÃO ---- */
/** um traço só, com o rabinho aberto apontando para a boca. Já nasce do tamanho final e com a primeira palavra; (x, y) = o canto de cima, à direita da boca. `linhas` = duas listas de { t, cor, op } */
export const balao = (linhas, { x, y, boca, tam, abre = 1, ar = 9, lado = 14, salta = tam * 0.94 }) => {
  if (abre <= 0.02) return '';
  const w = Math.max(...linhas.map((l) => largura(l.map((p) => p.t).join(''), tam))), W = w + 2 * lado, H = 0.7 * tam + (linhas.length - 1) * salta + 0.2 * tam + 2 * ar, r = 17, P = (a, b) => `${n1(x + a)} ${n1(y + b)}`;
  const px = boca[0] + (x - boca[0]) * 0.34, py = mix(y + H * 0.62, boca[1], 0.72), d = `M${P(1, H * 0.74)}C${P(1.5, H - 4)} ${P(6, H)} ${P(r + 2, H + 0.4)}C${P(W * 0.4, H + 1.2)} ${P(W * 0.7, H - 0.4)} ${P(W - r, H)}C${P(W - 4, H - 0.4)} ${P(W + 0.4, H - 5)} ${P(W, H - r)}L${P(W - 0.6, r)}C${P(W - 0.8, 4)} ${P(W - 6, 0.2)} ${P(W - r, 0)}C${P(W * 0.66, -1)} ${P(W * 0.3, 0.8)} ${P(r, 0)}C${P(5, 0)} ${P(0, 5)} ${P(0, r)}L${P(0.4, H * 0.46)}Q${n1(mix(x, px, 0.45))} ${n1(y + H * 0.56)} ${n1(px)} ${n1(py)}Q${n1(mix(x, px, 0.35))} ${n1(mix(y + H * 0.74, py, 0.5) + 2)} ${P(1, H * 0.74)}`;
  let t = ''; linhas.forEach((l, i) => { let u = x + lado; l.forEach((p) => { const s = p.t.trimStart(), a = u + largura(p.t.slice(0, p.t.length - s.length), tam); u += largura(p.t, tam); if (p.op > 0 && s.trim()) t += `<text class="f-mao f-nota${p.cor ? ' t-' + p.cor : ''}" style="stroke:none;font-size:${n1(tam)}px${p.cor ? `;fill:var(--lv-${p.cor})` : ''}" x="${n1(a)}" y="${n1(y + ar + 0.7 * tam + i * salta)}">${s.trimEnd()}</text>`; }); });
  const s = `<path d="${d}" style="fill:var(--folha);stroke:var(--tinta);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round"/>` + t;
  return abre >= 1 ? s : `<g style="opacity:${abre.toFixed(2)}">${s}</g>`;
};
/** a fala do instante: as palavras já ditas, e quanto o balão está aberto. `M` = os momentos; o texto vem do roteiro ([sen:60] sai azul, [cos:90], laranja) */
export const falaDe = (M, E) => {
  const v = E.voz || 0, k = Math.floor(v / 2 + 1e-9), f = v - 2 * k, m = M[k]; if (f <= 0 || !m) return null;
  const partes = m.partes.filter((p) => p.t.trim()), F = (com) => fala(partes.filter((p) => (p.com === 'voz') === com).map((p) => p.t.trim()).join(' ')), conta = { true: 0, false: 0 };
  const linhas = partes.map((p) => {
    const com = p.com === 'voz', G = F(com), s = com ? lim(f) * G.dur : (E[p.com] || 0) * G.dur, comeca = com ? f > 0 : E[p.com] > 0, pal = [];
    for (const [, c, a, b] of p.t.trim().matchAll(/\[(sen|cos):([^\]]*)\]|([^\[]+)/g)) for (const q of (a || b).match(/\s*\S+|\s+$/g) || []) {
      if (!q.trim() || /^[.,?!;]+$/.test(q)) { pal.push({ t: q, cor: c, op: pal.at(-1)?.op ?? 0 }); continue; }
      const w = G.pal[conta[com]++]; pal.push({ t: q, cor: c, op: comeca && w && s >= w.a - 0.03 ? 1 : 0 });
    }
    return pal;
  });
  return { linhas, abre: f <= 1 ? lim(f * F(true).dur / 0.12 + 0.15) : lim(2 - f), k };
};

/** a língua, sempre reta e para a frente */
export const lingua = (boca, ponta) => (!ponta ? '' : `<path d="M${n1(boca[0] - 5)} ${n1(boca[1])}L${n1(ponta[0])} ${n1(ponta[1])}" style="fill:none;stroke:#3A2C24;stroke-width:4.6;stroke-linecap:round"/><path d="M${n1(boca[0] - 5)} ${n1(boca[1])}L${n1(ponta[0])} ${n1(ponta[1])}" style="fill:none;stroke:#EE8F93;stroke-width:3;stroke-linecap:round"/><path d="M${n1(ponta[0])} ${n1(ponta[1])}h.1" style="fill:none;stroke:#3A2C24;stroke-width:8;stroke-linecap:round"/><path d="M${n1(ponta[0])} ${n1(ponta[1])}h.1" style="fill:none;stroke:#EE8F93;stroke-width:6;stroke-linecap:round"/>`);
