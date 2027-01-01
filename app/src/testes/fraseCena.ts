/**
 * A frase dentro do desenho (dono, 30/12/2026: ao lado do que muda), conferida em todas as folhas de verdade: tamanho na tela, e
 * nada por baixo nem por cima dela. Cada cena diz quais retângulos do desenho a frase não pode tocar (as peças).
 */
import { batem, corta, CHEIOS, leQuadro, tapa, type Imagem, type Nome, type Quadro } from './quadro';

type Valores = Record<string, number>;
export interface Estado { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }
export interface CenaComFrase { linha: { M: { ini: number; fim: number; fala: string }[]; dur: number }; desenho: (H: number, E?: Valores, extra?: number, z?: number) => string; /** o tamanho da 1ª linha na tela (letras.mjs); sem isso, o da prancha antiga */ letra?: number; nota: (H: number, e: Estado, tela: { z: number; extra: number }) => string }
/** o retângulo de uma peça ilustrada */
export const ret = (i: Imagem) => { const x = i.pts.map((p) => p[0]), y = i.pts.map((p) => p[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };

/** tamanho da frase (até 6 palavras, sem contar os sinais da conta nem o x, 26 px ou mais na tela) e tudo o que ela encosta, na folha [altura, escala, largura a mais] */
export function frase(C: CenaComFrase, estado: (t: number) => Estado, [H, z, extra]: number[], pecas: (Q: Quadro) => { nome: string; x0: number; x1: number; y0: number; y1: number }[]): string[] {
  const ruim = new Set<string>(), e0 = 40 - extra / 2, e1 = 636 + extra / 2;
  for (const m of C.linha.M) {
    if (m.fala.split(/\s+/).filter((p) => /[\p{L}\d]/u.test(p) && !/^[xy]$/.test(p)).length > 6) ruim.add(`"${m.fala}" tem mais de 6 palavras`);
    // as linhas da mesma frase são um bloco só: tamanho e entrelinha da prancha de espaços
    const T = [...C.nota(H, estado(m.fim - 0.01), { z, extra }).matchAll(/<text[^>]*font-size:([\d.]+)px" x="[^"]+" y="([\d.]+)"/g)].map((v) => [+v[1], +v[2]]), ys = [...new Set(T.map((v) => v[1]))];
    if (Math.abs(T[0][0] * z - (C.letra ?? 26.2)) > 0.2 || T.some((v) => v[0] / T[0][0] > 1.18)) ruim.add(`"${m.fala}": letra fora do tamanho da prancha`);
    if (ys.length > 2 || (ys.length === 2 && Math.abs((ys[1] - ys[0]) / T.at(-1)![0] - 0.82) > 0.02)) ruim.add(`"${m.fala}": entrelinha fora da prancha`);
    for (const x of C.nota(H, estado(m.fim - 0.01), { z, extra }).matchAll(/<text[^>]*font-size:([\d.]+)px/g)) if (+x[1] * z < (C.letra ?? 26) - 0.1) ruim.add(`"${m.fala}": ${(+x[1] * z).toFixed(1)} px na tela`);
  }
  for (let t = 0; t <= C.linha.dur; t += 1 / 12) {
    const s = estado(t), F = leQuadro(C.nota(H, s, { z, extra })), fr: Nome[] = F.nomes.filter((n) => n.op > 0.3); if (!fr.length) continue;
    const Q = leQuadro(C.desenho(H, s.E, extra, z)), P = pecas(Q);
    for (const n of fr) {
      if (n.x0 < e0 || n.x1 > e1 || n.y0 < 0 || n.y1 > H) ruim.add(`"${n.s}" sai da figura (${[n.x0, n.x1, n.y0, n.y1].map((v) => v.toFixed(0))})`);
      for (const o of Q.nomes) if (o.op > 0.3 && batem(n, o, 1)) ruim.add(`"${n.s}" bate em "${o.s}"${o.c.includes('t-viaja') ? ' (que passa)' : ''}`);
      for (const r of Q.tracos) if (r.op > 0.3 && (CHEIOS.has(r.c) || r.c === 'f-ax') && corta(n, r)) ruim.add(`"${n.s}" cortado por ${r.c}`);
      for (const p of Q.pontos) if (p.op > 0.3 && tapa(n, p)) ruim.add(`"${n.s}" tapado pelo ponto`);
      for (const r of P) if (n.x1 > r.x0 + 1 && n.x0 < r.x1 - 1 && n.y1 > r.y0 + 1 && n.y0 < r.y1 - 1) ruim.add(`"${n.s}" em cima de ${r.nome}`);
    }
  }
  return [...ruim];
}
