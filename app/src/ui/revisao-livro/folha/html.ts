/**
 * O texto da folha organizada em HTML (marcas em logica/folha.ts). Uma função só, usada na folha, no mapa, no Confira e na
 * Folha de véspera. Na conta à mão (`mao`), as letras gregas e os sinais que a Caveat não tem saem desenhados no traço da
 * caneta. O HTML nasce dos nossos dados, com todo texto escapado.
 */
import type { NoMat } from '../../../logica/latex';
import { analisaFolha, puraMat, type NoFolha } from '../../../logica/folha';
import { realca } from '../../../logica/revisaoLivro';
import { GLIFOS_MAO } from '../../maoGlifos';

/** letras e sinais desenhados para esta folha (o mesmo traço do molde aprovado); os outros vêm de ui/maoGlifos.tsx */
const GL: Record<string, [string, string]> = {
  'θ': ['0 0 11 17', 'M5.9 1.3C3.2 1.3 1.5 4.9 1.5 8.8c0 3.8 1.4 6.8 3.7 6.8 2.8 0 4.6-3.8 4.6-7.7 0-3.8-1.3-6.6-3.9-6.6ZM1.9 8.9l7.6-.9'],
  'Δ': ['0 0 14 17', 'M7 2.4 1.7 15.4h10.8Z'],
  'π': ['0 0 15 17', 'M1.5 6.6C2.8 5 4 4.7 5.8 4.7h7.7M5.7 5c.1 4-.4 7.6-2.1 10.2M10.6 5c-.4 4.2-.4 7.8.7 9.5.5.7 1.3.6 2-.1'],
  '≈': ['0 0 13 17', 'M1.5 8.6c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6M1.5 13c1.6-2.2 3.2-2.2 5-.6s3.4 1.6 5-.6'],
  'α': ['0 0 16 17', 'M14 4.2C12.6 9 10.2 14.4 6.2 14.4 3.7 14.4 2 12.5 2 9.8 2 7 4 4.8 6.6 4.8c4.2 0 4.2 8.8 7.6 9.4'],
  '≠': ['0 0 13 17', 'M1.8 8h9.4M1.8 12.4h9.4M9.6 4.2 3.8 16'],
  '∪': ['0 0 14 17', 'M2 4.6v5.6c0 6.4 9.6 6.4 9.6 0V4.6'],
  '∩': ['0 0 14 17', 'M2 15.2V9.6c0-6.4 9.6-6.4 9.6 0v5.6'],
  '∈': ['0 0 13 17', 'M11 5.2H7.4c-7 0-7 9.6 0 9.6H11M2.2 10h8.2'],
  '∉': ['0 0 13 17', 'M11 5.2H7.4c-7 0-7 9.6 0 9.6H11M2.2 10h8.2M9.4 2.8 4.4 17'],
  '⊂': ['0 0 14 17', 'M12 5.2H7.4c-7 0-7 9.6 0 9.6H12'],
  '∅': ['0 0 14 17', 'M7 4.4c-6.6 0-6.6 10.8 0 10.8s6.6-10.8 0-10.8ZM11.6 2.8 2.6 16.6'],
  'ℝ': ['0 0 14 17', 'M2.2 15.2V3h4.4c6 0 6 6.4 0 6.4H2.2M7 9.4l4.8 5.8M4.6 3v12.2'],
  '∠': ['0 0 14 17', 'M11.4 5 2 15h10.4'],
  '⇔': ['0 0 22 17', 'M5.4 5.4 1.8 9.8l3.6 4.4M16.4 5.4 20 9.8l-3.6 4.4M4 8.2h14M4 11.4h14'],
  'ℕ': ['0 0 14 17', 'M2.4 15.4V3.2h1.8l7 10.6V3.2M5 5.2v10.2'], 'ℤ': ['0 0 14 17', 'M2.4 3.2h9.4L4.4 15.4h7.8M9 3.2 1.8 15.4h3'],
  'ℚ': ['0 0 17 17', 'M8 3c-7.6 0-7.6 12.2 0 12.2S15.6 3 8 3ZM5.4 3.9v10.4M9.6 12.6l3.6 3.8'], 'ℂ': ['0 0 14 17', 'M12 4.8C7.6 1 1.6 3.6 1.6 9.2S7.6 17.4 12 13.6M4.8 4v10.4'],
  '𝕀': ['0 0 9 17', 'M2.2 3.2h4.6M2.2 15.4h4.6M3.4 3.2v12.2M5.7 3.2v12.2'],
  '⟂': ['0 0 14 17', 'M7 3.4v11.8M1.8 15.2h10.4'], '⊥': ['0 0 14 17', 'M7 3.4v11.8M1.8 15.2h10.4'],
};
/** no texto corrido, os sinais que a Familjen Grotesk não tem saem desenhados com o traço dela, em vez de vir de outra letra */
const GT: Record<string, [string, string]> = {
  '≤': ['0 0 12 17', 'M10.4 3.4 1.8 7.8l8.6 4.4M1.8 15.6h8.6'], '≥': ['0 0 12 17', 'M1.8 3.4l8.6 4.4-8.6 4.4M1.8 15.6h8.6'],
  '∞': ['0 0 21 17', 'M10.5 10C8.4 6.8 7 6 5.4 6a4 4 0 0 0 0 8c1.6 0 3-.8 5.1-4s3.5-4 5.1-4a4 4 0 0 1 0 8c-1.6 0-3-.8-5.1-4Z'],
  '≈': GL['≈'], '≠': GL['≠'], '∩': GL['∩'], '∪': GL['∪'], '∈': GL['∈'], '∉': GL['∉'], '⇔': GL['⇔'], '∅': GL['∅'], '⊂': GL['⊂'],
  'ℕ': GL['ℕ'], 'ℤ': GL['ℤ'], 'ℚ': GL['ℚ'], '𝕀': GL['𝕀'], 'ℝ': GL['ℝ'], 'ℂ': GL['ℂ'],
};
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** separa o milhar com o espaço fino, sem deixar o número quebrar */
const MILHAR = /\d{1,3}(?:[ \u00A0\u202F\u2009]\d{3})+(?!\d)/g;

export interface OpHtml {
  /** conta à mão */ mao?: boolean;
  /** marca-texto do aluno: trechos [começo, fim) do texto corrido (`textoFolha`) */ faixas?: [number, number][];
  /** palavras da busca */ toks?: string[];
}
interface Pos { p: number; o: OpHtml }

function letras(v: string, d: Pos): string {
  let out = '';
  if (!d.o.mao) {
    for (const ch of v) { const g = GT[ch]; out += g ? `<svg class="fo-gl fo-gt${/[ℕℤℚ𝕀ℝℂ]/u.test(ch) ? ' fo-gc' : ''}" viewBox="${g[0]}" aria-hidden="true"><path d="${g[1]}"/></svg><span class="sr">${ch}</span>` : esc(ch); }
    return out;
  }
  for (const ch of v) {
    const g = GL[ch], h = !g ? GLIFOS_MAO[ch] : undefined;
    if (g) out += `<svg class="fo-gl" viewBox="${g[0]}" aria-hidden="true"><path d="${g[1]}"/></svg><span class="sr">${ch}</span>`;
    else if (h) out += `<svg class="mao-g" viewBox="0 0 ${h.w} 100" aria-hidden="true" style="width:${h.w / 100}em"><path d="${h.d}"/></svg><span class="sr">${ch}</span>`;
    else out += esc(ch);
  }
  return out;
}
function pedaco(v: string, d: Pos): string {
  const poe = (x: string) => (d.o.toks?.length && !d.o.mao ? realca(x, d.o.toks).map((r) => (r.marca ? `<mark>${esc(r.t)}</mark>` : letras(r.t, d))).join('') : letras(x, d));
  let out = '', i = 0;
  for (const m of v.matchAll(MILHAR)) { out += poe(v.slice(i, m.index)) + `<span class="fo-nw">${m[0].replace(/\s/g, '\u2009')}</span>`; i = m.index! + m[0].length; }
  return out + poe(v.slice(i));
}
function texto(v: string, d: Pos): string {
  const ini = d.p; d.p += v.length;
  if (!d.o.faixas?.length) return pedaco(v, d);
  let out = '', p = 0;
  d.o.faixas.forEach(([s, e], n) => {
    const a = Math.max(s - ini, p), b = Math.min(e - ini, v.length);
    if (b <= a) return;
    out += pedaco(v.slice(p, a), d) + `<mark class="lv-mt" data-f="${n}">${pedaco(v.slice(a, b), d)}</mark>`; p = b;
  });
  return out + pedaco(v.slice(p), d);
}
const oculto = (v: string, d: Pos) => { d.p += v.length; return `<span class="sr">${v}</span>`; };
/** a fração e a raiz são inteiras: o marca-texto do aluno pinta a peça toda */
function inteira(n: NoMat, d: Pos, faz: (c: string) => string): string {
  const ini = d.p, tam = puraMat([n]).length, f = d.o.faixas, i = f ? f.findIndex(([s, e]) => s < ini + tam && e > ini) : -1;
  if (i < 0) return faz('');
  d.o = { ...d.o, faixas: undefined };
  const h = faz(` lv-mt" data-f="${i}`);
  d.o = { ...d.o, faixas: f };
  return h;
}
function mat(ns: NoMat[], d: Pos): string {
  return ns.map((n): string => {
    switch (n.t) {
      case 'txt': return texto(n.v, d);
      case 'frac': return inteira(n, d, (c) => `<span class="fo-fr${c}"><i>${mat(n.n, d)}</i>${oculto(' sobre ', d)}<i>${mat(n.d, d)}</i></span>`);
      case 'raiz': return inteira(n, d, (c) => `<span class="fo-rz${c}">${oculto('raiz de ', d)}${mat(n.v, d)}</span>`);
      case 'sup': return `<sup>${mat(n.v, d)}</sup>`;
      case 'sub': return `<sub>${mat(n.v, d)}</sub>`;
      case 'esp': return texto(n.w === 1 ? '\u2009' : ' ', d);
      default: return mat(n.v, d);
    }
  }).join('');
}
/** o parêntese que abre e a pontuação que fecha ficam na mesma linha da conta que não quebra */
type NoColado = NoFolha | { t: 'cola'; f: NoFolha[] };
function cola(ns: NoFolha[]): NoColado[] {
  const inteiro = (n: NoFolha | undefined) => !!n && (n.t === 'mat' || (n.t === 'marca' && n.m === 'n'));
  if (!ns.some(inteiro)) return ns;
  const out: NoColado[] = [];
  for (let i = 0; i < ns.length; i++) {
    const n = ns[i];
    if (!inteiro(n)) { out.push(n); continue; }
    const f: NoFolha[] = [n], ant = out[out.length - 1], dep = ns[i + 1];
    const a = ant?.t === 'txt' ? /[(“"]$/.exec(ant.v) : null, b = dep?.t === 'txt' ? /^[.,;:!?)”"]+/.exec(dep.v) : null;
    if (a && ant?.t === 'txt') { out[out.length - 1] = { t: 'txt', v: ant.v.slice(0, -1) }; f.unshift({ t: 'txt', v: a[0] }); }
    if (b && dep?.t === 'txt') { ns = [...ns.slice(0, i + 1), { t: 'txt', v: dep.v.slice(b[0].length) }, ...ns.slice(i + 2)]; f.push({ t: 'txt', v: b[0] }); }
    out.push(f.length > 1 ? { t: 'cola', f } : n);
  }
  return out;
}
function nos(ns: NoFolha[], d: Pos, colar = true): string {
  return (d.o.mao || !colar ? ns : cola(ns)).map((n): string => {
    switch (n.t) {
      case 'cola': return `<span class="fo-nw">${nos(n.f, d, false)}</span>`;
      case 'txt': return texto(n.v, d);
      case 'mat': return d.o.mao ? mat(n.nos, d) : `<span class="fo-nw">${mat(n.nos, d)}</span>`;
      case 'b': return `<b>${nos(n.f, d)}</b>`;
      case 'br': d.p += 1; return '<br>';
      case 'quadro': {
        const cols = Math.max(...n.lin.map((l) => l.length));
        return `<span class="fo-mz fo-mz-${n.m}" style="--n:${cols}">${n.lin.map((l) => l.map((x) => `<i>${nos(x, d)}</i>`).join('')).join('')}</span>`;
      }
      case 'marca': return n.m === 'r' ? `<u class="fo-r">${nos(n.f, d)}</u>` : n.m === 'n' ? `<span class="fo-nw">${nos(n.f, d)}</span>` : `<b class="fo-${n.m}">${nos(n.f, d)}</b>`;
    }
  }).join('');
}
const memo = new Map<string, string>();
/** O texto da folha em HTML. */
export function htmlFolha(s: string, o: OpHtml = {}): string {
  const k = (o.mao ? 'm' : 't') + (o.faixas ? JSON.stringify(o.faixas) : '') + (o.toks?.join(' ') || '') + '|' + s;
  let h = memo.get(k);
  if (h === undefined) { if (memo.size > 3000) memo.clear(); h = nos(analisaFolha(s), { p: 0, o: { ...o } }); memo.set(k, h); }
  return h;
}
