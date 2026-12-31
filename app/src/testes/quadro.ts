/**
 * O que se vê em um quadro de uma cena do livro (o SVG de `desenho(H, E)`), sem navegador: nomes com a caixa exata de cada
 * letra, traços, pontos e áreas. Serve aos testes de todas as cenas (cenasLivro.test.ts) e ao de cada uma (cena-<nome>.test.ts).
 * As medidas das letras estão em letras-figura.json: por letra, [largura, altura acima da base, altura abaixo], em em.
 */
import LETRAS from './letras-figura.json';

type Medidas = Record<string, number[]>;
const FONTES = LETRAS as unknown as Record<'n' | 'm' | 'c' | 'cf' | 'f' | 'fn', Medidas>;
export interface Nome { s: string; c: string[]; x: number; y: number; op: number; x0: number; x1: number; y0: number; y1: number; /** a ordem em que foi pintado: o maior fica por cima */ z?: number }
export interface Traco { x1: number; y1: number; x2: number; y2: number; /** meia espessura */ e: number; c: string; op: number }
export interface Ponto { x: number; y: number; r: number; c: string; op: number }
export interface Area { pts: [number, number][]; c: string; op: number }
/** peça ilustrada (ilustra.mjs): os quatro cantos do que aparece, já girados e recortados; `eixo` = onde ela se apoia */
export interface Imagem { src: string; pts: [number, number][]; eixo: [number, number]; op: number; z: number }
export interface Quadro { nomes: Nome[]; tracos: Traco[]; pontos: Ponto[]; areas: Area[]; imagens: Imagem[] }

/** largura de um texto numa das letras da folha: 'n' nome (600), 'm' nome maior (700), 'c' à mão, 'cf' à mão forte, 'f' frase, 'fn' frase em negrito */
export function mede(s: string, fonte: keyof typeof FONTES, tam: number): { w: number; sobe: number; desce: number } {
  let w = 0, sobe = 0, desce = -1;
  for (const q of s) {
    const m = FONTES[fonte][q]; if (!m) throw new Error(`a letra "${q}" (em "${s}") não existe na letra ${fonte[0] === 'c' ? 'à mão' : 'da figura'}`);
    w += m[0]; if (q !== ' ') { sobe = Math.max(sobe, m[1]); desce = Math.max(desce, m[2]); }
  }
  return { w: w * tam, sobe: sobe * tam, desce: desce * tam };
}
const ESPESSURA: Record<string, number> = { 'f-r': 2.4, 'f-c': 2.4, 'f-arco': 3, 'f-cos': 6, 'f-sen': 6, 'f-ax': 1.6, 'f-pj': 1.5 };
/** traço à vista (o eixo e o tracejado podem passar por trás de um nome: o contorno da letra limpa) */
export const CHEIOS = new Set(['f-r', 'f-c', 'f-arco', 'f-cos', 'f-sen']);

/** o caminho do SVG em pontos; cada pedaço (M…) é uma lista */
export function pontosDoCaminho(d: string): [number, number][][] {
  const o: [number, number][][] = []; let x = 0, y = 0, at: [number, number][] = [];
  const poe = (a: number, b: number) => { x = a; y = b; at.push([a, b]); };
  for (const m of d.matchAll(/([MLHVACQZmlhvacqz])([^MLHVACQZmlhvacqz]*)/g)) {
    const r = m[1] !== m[1].toUpperCase(), C = m[1].toUpperCase(), v = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number), X = (a: number) => (r ? x + a : a), Y = (a: number) => (r ? y + a : a);
    if (C === 'Z') { if (at.length) poe(...at[0]); continue; }
    const n = { M: 2, L: 2, H: 1, V: 1, A: 7, C: 6, Q: 4 }[C]!;
    for (let i = 0; i + n <= v.length; i += n) {
      const a = v.slice(i, i + n);
      if (C === 'M' && !i) { at = []; o.push(at); poe(X(a[0]), Y(a[1])); }
      else if (C === 'M' || C === 'L') poe(X(a[0]), Y(a[1]));
      else if (C === 'H') poe(X(a[0]), y);
      else if (C === 'V') poe(x, Y(a[0]));
      else if (C === 'C' || C === 'Q') { const p = [[x, y], ...Array.from({ length: n / 2 }, (_, k) => [X(a[2 * k]), Y(a[2 * k + 1])])]; for (let k = 1; k <= 16; k++) { let q = p; const t = k / 16; while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * t, q[j][1] + (b[1] - q[j][1]) * t]); poe(q[0][0], q[0][1]); } }
      else { // arco de elipse sem giro (SVG 1.1, F.6.5)
        let [rx, ry] = a; const x1 = x, y1 = y, x2 = X(a[5]), y2 = Y(a[6]), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, l = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
        const k = (a[3] !== a[4] ? 1 : -1) * Math.sqrt(Math.max(0, (rx * ry) ** 2 / ((rx * dy) ** 2 + (ry * dx) ** 2 || 1) - 1)), cx = k * rx * dy / ry, cy = -k * ry * dx / rx, mx = (x1 + x2) / 2 + cx, my = (y1 + y2) / 2 + cy;
        const g0 = Math.atan2((dy - cy) / ry, (dx - cx) / rx); let g = Math.atan2((-dy - cy) / ry, (-dx - cx) / rx) - g0; if (a[4] && g < 0) g += 2 * Math.PI; if (!a[4] && g > 0) g -= 2 * Math.PI;
        const N = Math.max(4, Math.ceil(Math.abs(g) * 14)); for (let j = 1; j <= N; j++) poe(mx + rx * Math.cos(g0 + g * j / N), my + ry * Math.sin(g0 + g * j / N));
      }
    }
  }
  return o;
}
/** lê o SVG do quadro. Peça desconhecida, número quebrado ou letra sem medida: erro */
export function leQuadro(svg: string): Quadro {
  if (/NaN|Infinity|undefined|null/.test(svg)) throw new Error('número quebrado no desenho: ' + /.{0,40}(?:NaN|Infinity|undefined|null).{0,20}/.exec(svg)![0]);
  const q: Quadro = { nomes: [], tracos: [], pontos: [], areas: [], imagens: [] }; let z = 0;
  /** giro e tamanho (só imagem pode girar) e a janelinha do recorte */ type Vira = { g: number; sx: number; sy: number }; type Janela = { x: number; y: number; w: number; h: number };
  type G = { op: number; dx: number; dy: number; esp?: number; vira?: Vira; janela?: Janela; /** a janela da cena inteira (class f-corte): do que passa dela, só conta o que se vê */ corte?: Janela }; const pilha: G[] = [{ op: 1, dx: 0, dy: 0 }];
  let texto: { a: Record<string, string>; g: G; ped: { s: string; k: number }[]; k: number } | null = null;
  /** o que se vê pela janela da cena: as pontas de fora ficam na beirada; o que está todo fora não conta */
  const preso = (P: [number, number][], V?: Janela): [number, number][] | null => (!V ? P : P.every(([u]) => u <= V.x) || P.every(([u]) => u >= V.x + V.w) ? null : P.map(([u, v]) => [Math.max(V.x, Math.min(V.x + V.w, u)), v]));
  const attrs = (s: string) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const css = (a: Record<string, string>, p: string) => { const m = new RegExp(`(?:^|;)\\s*${p}:\\s*([-\\d.]+)`).exec(a.style || ''); return m ? +m[1] : undefined; };
  for (const m of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>|([^<]+)/g)) {
    const G = pilha[pilha.length - 1];
    if (m[5] !== undefined) { if (texto) texto.ped.push({ s: m[5].replace(/&lt;/g, '<').replace(/&amp;/g, '&'), k: texto.k }); continue; }
    const [, fim, tag, resto] = m, a = attrs(resto), n = (k: string) => { const v = +a[k]; if (!Number.isFinite(v)) throw new Error(`<${tag}> sem ${k}`); return v; };
    if (tag === 'g') {
      if (fim) { pilha.pop(); continue; }
      if (/^matrix\(1 -?[\d.]+ 0 [\d.]+ 0 -?[\d.]+\)$/.test(a.transform || '')) { pilha.push({ ...G }); continue; } // a cauda do camaleão dobra até 3 px (bicho.mjs): conta como parada
      const t = a.transform ? /^translate\(([-\d.]+)[ ,]+([-\d.]+)\)(?: rotate\(([-\d.]+)\))?(?: scale\(([-\d.]+)[ ,]+([-\d.]+)\))?$/.exec(a.transform) : null; if (a.transform && !t) throw new Error('só translate(x y), com rotate e scale na imagem: ' + a.transform);
      if (t && G.vira) throw new Error('grupo com posição dentro de imagem girada');
      const vira = t && (t[3] || t[4]) ? { g: +(t[3] || 0), sx: +(t[4] || 1), sy: +(t[5] || 1) } : G.vira;
      pilha.push({ op: G.op * (css(a, 'opacity') ?? 1), dx: G.dx + (t ? +t[1] : 0), dy: G.dy + (t ? +t[2] : 0), esp: css(a, 'stroke-width') ?? G.esp, vira, corte: G.corte }); continue;
    }
    if (tag === 'svg') { if (fim) pilha.pop(); else if (a.class === 'f-corte') { const c = { x: n('x'), y: n('y'), w: n('width'), h: n('height') }; pilha.push({ ...G, dx: G.dx + c.x, dy: G.dy + c.y, corte: c }); } else { if (a.overflow !== 'hidden' || G.janela) throw new Error('<svg> dentro do desenho é só a janelinha do recorte (ilustra.mjs)'); pilha.push({ ...G, janela: { x: n('x'), y: n('y'), w: n('width'), h: n('height') } }); } continue; }
    if (tag === 'image') {
      const J = G.janela, X = (J?.x ?? 0) + n('x'), Y = (J?.y ?? 0) + n('y'); let [x0, y0, x1, y1] = [X, Y, X + n('width'), Y + n('height')];
      if (J) { x0 = Math.max(x0, J.x); y0 = Math.max(y0, J.y); x1 = Math.min(x1, J.x + J.w); y1 = Math.min(y1, J.y + J.h); }
      const { g, sx, sy } = G.vira || { g: 0, sx: 1, sy: 1 }, co = Math.cos(g * Math.PI / 180), se = Math.sin(g * Math.PI / 180);
      const pts = preso(([[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as [number, number][]).map(([u, v]): [number, number] => [G.dx + u * sx * co - v * sy * se, G.dy + u * sx * se + v * sy * co]), G.corte);
      if (pts) q.imagens.push({ src: a.href, eixo: [G.dx, G.dy], op: G.op * (css(a, 'opacity') ?? 1), z: ++z, pts }); continue;
    }
    if (G.vira && !fim) throw new Error(`<${tag}> dentro de grupo girado: só imagem gira`);
    if (tag === 'tspan') { if (texto) texto.k = fim ? 1 : /font-size:([.\d]+)em/.test(a.style || '') ? +/font-size:([.\d]+)em/.exec(a.style)![1] : 1; continue; }
    if (tag === 'text') {
      if (!fim) { texto = { a, g: G, ped: [], k: 1 }; continue; }
      const t = texto!, c = (t.a.class || '').split(' '); texto = null;
      const mao = c.includes('f-mao'), grande = c.includes('t-m'), fonte = mao ? (c.includes('t-f') ? 'cf' : 'c') : grande ? 'm' : 'n', tam = css(t.a, 'font-size') ?? (mao ? 28 : grande ? 21 : 18);
      const ms = t.ped.map((p) => mede(p.s, fonte, tam * p.k)), w = ms.reduce((s, x) => s + x.w, 0), s = t.ped.map((p) => p.s).join('');
      if (!s.trim()) continue;
      const x = +t.a.x + t.g.dx, y = +t.a.y + t.g.dy, x0 = t.a['text-anchor'] === 'middle' ? x - w / 2 : t.a['text-anchor'] === 'end' ? x - w : x;
      q.nomes.push({ z: ++z, s, c, x, y, op: t.g.op * (css(t.a, 'opacity') ?? 1), x0, x1: x0 + w, y0: y - Math.max(...ms.map((v) => v.sobe)), y1: y + Math.max(...ms.map((v) => v.desce)) });
      continue;
    }
    const c = a.class || '', op = G.op * (css(a, 'opacity') ?? 1), e = (css(a, 'stroke-width') ?? G.esp ?? ESPESSURA[c] ?? 0) / 2, { dx, dy } = G;
    const risca = (P: [number, number][]) => { for (let i = 1; i < P.length; i++) q.tracos.push({ x1: P[i - 1][0] + dx, y1: P[i - 1][1] + dy, x2: P[i][0] + dx, y2: P[i][1] + dy, e, c, op }); };
    if (tag === 'line') risca([[n('x1'), n('y1')], [n('x2'), n('y2')]]);
    else if (tag === 'circle') { if (ESPESSURA[c]) risca(pontosDoCaminho(`M${n('cx') - n('r')} ${n('cy')}a${n('r')} ${n('r')} 0 1 1 ${2 * n('r')} 0a${n('r')} ${n('r')} 0 1 1 ${-2 * n('r')} 0`)[0]); else if (c !== 'f-alvo') q.pontos.push({ x: n('cx') + dx, y: n('cy') + dy, r: n('r'), c, op }); }
    else if (tag === 'ellipse') risca(pontosDoCaminho(`M${n('cx') - n('rx')} ${n('cy')}a${n('rx')} ${n('ry')} 0 1 1 ${2 * n('rx')} 0a${n('rx')} ${n('ry')} 0 1 1 ${-2 * n('rx')} 0`)[0]);
    else if (tag === 'rect') q.areas.push({ pts: [[n('x'), n('y')], [n('x') + n('width'), n('y')], [n('x') + n('width'), n('y') + n('height')], [n('x'), n('y') + n('height')]].map(([u, v]) => [u + dx, v + dy]), c, op });
    else if (tag === 'polygon' || tag === 'polyline') q.areas.push({ pts: a.points.trim().split(/\s+/).map((p) => { const [u, v] = p.split(',').map(Number); return [u + dx, v + dy]; }), c, op });
    else if (tag === 'path') { const P = pontosDoCaminho(a.d || ''); if (ESPESSURA[c]) P.forEach(risca); else P.forEach((p) => { const pts = preso(p.map(([u, v]): [number, number] => [u + dx, v + dy]), G.corte); if (pts) q.areas.push({ pts, c, op }); }); }
    else if (!fim) throw new Error(`<${tag}> não é peça de desenho`);
  }
  return q;
}

/* ---------- quem encosta em quem */
export const batem = (a: Nome, b: Nome, folga = 1) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > folga && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > folga;
/** o traço passa por dentro da caixa do nome (Liang-Barsky, com meia espessura) */
export function corta(n: Nome, { x1, y1, x2, y2, e }: Traco): boolean {
  let a = 0, z = 1;
  for (const [p, q] of [[x1 - x2, x1 - n.x0 + e], [x2 - x1, n.x1 + e - x1], [y1 - y2, y1 - n.y0 + e], [y2 - y1, n.y1 + e - y1]]) { if (p === 0) { if (q <= 0) return false; continue; } const r = q / p; if (p < 0) a = Math.max(a, r); else z = Math.min(z, r); }
  return a < z;
}
export const tapa = (n: Nome, p: Ponto) => Math.hypot(p.x - Math.max(n.x0, Math.min(n.x1, p.x)), p.y - Math.max(n.y0, Math.min(n.y1, p.y))) < p.r + 1;

/** o ponto está dentro da área? */
export const dentro = ({ pts }: Area, x: number, y: number) => pts.reduce((s, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return (y1 > y) !== (y2 > y) && x < x1 + (x2 - x1) * (y - y1) / (y2 - y1) ? !s : s; }, false);

/* ---------- números e contas escritos */
const js = (s: string) => s.replace(/[\u2009\u00a0\u202f]/g, '').replace(/·|×/g, '*').replace(/−/g, '-').replace(/,/g, '.').replace(/²/g, '**2').replace(/³/g, '**3');
const NUM = '\\d+(?:[\\u2009\\u00a0\\u202f]\\d{3})*(?:,\\d+)?';
/**
 * Toda igualdade só com números: [o texto, o que está escrito, o que a conta dá]. Do outro lado do = pode vir outra conta, e aí
 * cada passagem é conferida: "6 · 3² = 6 · 9 = 54" são duas igualdades.
 */
const CONTA = `\\(?−?${NUM}[²³]?\\)?(?:\\s*[·×+−]\\s*\\(?−?${NUM}[²³]?\\)?)`, faz = (s: string) => Function(`return ${js(s).replace(/-(\d+(?:\.\d+)?)\*\*/g, '-1*$1**')}`)() as number;
export const igualdades = (s: string): [string, number, number][] => [...s.matchAll(new RegExp(`(${CONTA}+)(?=(\\s*=\\s*)(${CONTA}*))`, 'g'))].map((m) => [m[1] + m[2] + m[3], faz(m[3]), faz(m[1])]);
/** os números escritos; "− 6" (com espaço) vale 6 ou −6 */
export const numerosDe = (s: string): number[][] => [...s.matchAll(new RegExp(`(−\\s?)?(${NUM})`, 'g'))].map((m) => { const v = +js(m[2]); return m[1] === '−' ? [-v] : m[1] ? [v, -v] : [v]; });
/** as linhas de texto do quadro: nomes na mesma base, lado a lado, lidos juntos ("S = 6 · 9 =" e "54 cm²") */
export function linhasDe(N: Nome[]): string[] {
  const o: string[] = [], r = [...N].sort((a, b) => Math.round(a.y) - Math.round(b.y) || a.x0 - b.x0); let u: Nome | null = null;
  for (const n of r) { if (u && Math.abs(u.y - n.y) <= 1 && n.x0 - u.x1 < 24 && n.x0 > u.x1 - 4) o[o.length - 1] += ' ' + n.s; else o.push(n.s); u = n; }
  return o;
}

/* ---------- o número que viaja (viaja, de ferramentas.mjs) */
export interface Viagem { s: string; t0: number; t1: number; de: [number, number]; ate: [number, number]; /** px andados */ len: number }
export const voa = (n: Nome) => n.c.includes('t-viaja');
/**
 * As viagens de uma cena, lidas só do desenho, 60 quadros por segundo: um número que viaja num quadro é o mesmo do quadro anterior
 * se tem o mesmo texto e está a menos de 10 px (na troca de letra há dois textos, a 3 px um do outro: contam como um).
 */
export function viagens(q: (t: number) => Quadro, dur: number): Viagem[] {
  const o: Viagem[] = []; let vivas: Viagem[] = [];
  for (let i = 0; i <= Math.floor(dur * 60); i++) {
    const t = i / 60, pos: [string, number, number][] = []; for (const n of q(t).nomes.filter(voa)) if (!pos.some(([s, x, y]) => s === n.s && Math.hypot(x - n.x, y - n.y) < 4)) pos.push([n.s, n.x, n.y]);
    const segue: Viagem[] = [], livres = [...vivas];
    for (const [s, x, y] of pos) { let j = -1, m = 10; livres.forEach((v, k) => { const d = Math.hypot(v.ate[0] - x, v.ate[1] - y); if (v.s === s && d < m) { m = d; j = k; } }); if (j >= 0) { const v = livres.splice(j, 1)[0]; v.len += m; v.ate = [x, y]; v.t1 = t; segue.push(v); } else { const v: Viagem = { s, t0: t, t1: t, de: [x, y], ate: [x, y], len: 0 }; o.push(v); segue.push(v); } }
    vivas = segue;
  }
  return o;
}
/** quanto um lugar dista do número igual mais perto que está escrito (parado) num quadro */
export const atePar = (Q: Quadro, [x, y]: [number, number], s: string) => {
  const N = Q.nomes.filter((n) => !voa(n) && n.op > 0.9), junto = N.flatMap((n) => { const m = N.find((k) => k.s === '−' && Math.abs(k.y - n.y) < 1 && n.x0 - k.x1 > -4 && n.x0 - k.x1 < 5); return /^\d/.test(n.s) && m ? [{ ...n, s: '−' + n.s, x0: m.x0 }] : []; }); // o − e o 2 escritos juntos são um −2
  return Math.min(Infinity, ...[...N, ...junto].filter((n) => numerosDe(n.s).length > 0 && n.s.includes(s)).map((n) => Math.hypot(Math.max(n.x0 - x, 0, x - n.x1), y - n.y)));
};

/* ---------- nada pula */
/** todo ponto do quadro `b` (à vista) tem algum risco a menos de `max` px no quadro `a`? Devolve o pior: [distância, onde]. Primeiro olha o risco que
 * serviu ao ponto anterior (as peças vêm na mesma ordem); depois só os riscos da vizinhança, numa grade de 16 px; o quadro inteiro, só se ali não
 * houver nada (a média com livros, de 2 mil riscos por quadro, levava mais de 10 minutos) */
export function salto(a: Quadro, b: Quadro): { d: number; onde: string } {
  const S: number[][] = [...a.tracos.map((t) => [t.x1, t.y1, t.x2, t.y2]), ...a.areas.flatMap((x) => x.pts.map((p, i) => [...p, ...x.pts[(i + 1) % x.pts.length]]))], N = S.length;
  const L = 16, casa = (v: number) => Math.floor(v / L), grade = new Map<number, number[]>(), chave = (i: number, j: number) => i * 4096 + j;
  S.forEach(([x1, y1, x2, y2], n) => { for (let i = casa(Math.min(x1, x2)); i <= casa(Math.max(x1, x2)); i++) for (let j = casa(Math.min(y1, y2)); j <= casa(Math.max(y1, y2)); j++) { const k = chave(i, j), v = grade.get(k); if (v) v.push(n); else grade.set(k, [n]); } });
  const q2 = (x: number, y: number, [x1, y1, x2, y2]: number[]) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l)) : 0, u = x - x1 - t * dx, v = y - y1 - t * dy; return u * u + v * v; };
  let d = 0, onde = '', ini = 0;
  const olha = (x: number, y: number, c: string) => {
    let m = Infinity; const serve = (n: number) => { const q = q2(x, y, S[n]); if (q < m) { m = q; if (m < 0.25) ini = n; } return m < 0.25; };
    if (N && !serve(ini) && !serve((ini + 1) % N)) {
      const i = casa(x), j = casa(y); perto: for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const n of grade.get(chave(u, v)) || []) if (serve(n)) break perto;
      if (m > L * L) for (let n = 0; n < N; n++) if (serve(n)) break;
    }
    m = Math.sqrt(m); if (m > d) { d = m; onde = `${c} em (${x.toFixed(0)}, ${y.toFixed(0)})`; }
  };
  for (const t of b.tracos) if (t.op >= 0.5) { olha(t.x1, t.y1, t.c); olha(t.x2, t.y2, t.c); }
  for (const s of b.areas) if (s.op >= 0.5) for (const [x, y] of s.pts) olha(x, y, s.c);
  for (const p of b.pontos) if (p.op >= 0.5) { const m = Math.min(...a.pontos.map((q) => Math.hypot(p.x - q.x, p.y - q.y)), Infinity); if (m > d && p.r > 2) { d = m; onde = `ponto ${p.c} em (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`; } }
  return { d, onde };
}

/** o raio que sai de p na direção d fura o triângulo? (Möller-Trumbore: outra conta, para conferir a do desenho) */
export function raio(p: number[], d: number[], [a, b, c]: number[][]): { l: number; borda: number } | null {
  const s = (x: number[], y: number[]) => x.map((v, i) => v - y[i]), X = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], D = (x: number[], y: number[]) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const e1 = s(b, a), e2 = s(c, a), h = X(d, e2), k = D(e1, h); if (Math.abs(k) < 1e-9) return null;
  const q = s(p, a), u = D(q, h) / k, r = X(q, e1), v = D(d, r) / k;
  return u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9 ? null : { l: D(e2, r) / k, borda: Math.min(u, v, 1 - u - v) };
}

/* ---------- a peça ilustrada (ilustra.mjs) */
const caixaDe = (P: [number, number][]) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };
/** a imagem e o nome dividem algum pedaço de papel? (o nome é olhado em 5 × 3 pontos, dentro da forma girada) */
const pega = (i: Imagem, n: Nome) => [0.04, 0.27, 0.5, 0.73, 0.96].some((u) => [0.1, 0.5, 0.9].some((v) => dentro({ pts: i.pts, c: '', op: 1 }, n.x0 + (n.x1 - n.x0) * u, n.y0 + (n.y1 - n.y0) * v)));
/**
 * O que toda cena com imagem tem de cumprir, com os quadros em ordem (60 por segundo): a imagem não sai do palco, não cobre número
 * nem nome, não pula (até 9 px por quadro, ou `rapido`, da cena que mostra um trabalho acelerado) e não aparece nem some de uma vez. Trocar de pose no mesmo lugar pode; o recorte que
 * ainda é uma tirinha, também.
 */
export function queixasDeImagem(Qs: { t: number; Q: Quadro }[], H: number, passo = 9): string[] {
  const o = new Map<string, string>(), diz = (k: string, f: string) => { if (!o.has(k)) o.set(k, f); }, nome = (i: Imagem) => i.src.replace(/^.*cenas\//, '').replace('.webp', '');
  const longe = (a: Imagem, b: Imagem) => Math.hypot(a.eixo[0] - b.eixo[0], a.eixo[1] - b.eixo[1]), fina = (i: Imagem) => { const c = caixaDe(i.pts); return Math.min(c.x1 - c.x0, c.y1 - c.y0) < 9; };
  let ant: { t: number; Q: Quadro } | null = null;
  for (const q of Qs) {
    const s = `${q.t.toFixed(2)} s`;
    for (const i of q.Q.imagens) {
      const c = caixaDe(i.pts); if (i.op < 0.3) continue;
      if (c.x0 < 24 || c.x1 > 640 || c.y0 < -2 || c.y1 > H + 2) diz('fora ' + i.src, `${s}: ${nome(i)} sai do palco (${c.x0.toFixed(0)} a ${c.x1.toFixed(0)}, ${c.y0.toFixed(0)} a ${c.y1.toFixed(0)})`);
      for (const n of q.Q.nomes) if (n.op >= 0.3 && (n.z ?? 0) < i.z && pega(i, n)) diz('cobre ' + i.src + n.s, `${s}: ${nome(i)} cobre "${n.s}"`);
    }
    if (ant) for (const [de, para, que] of [[ant.Q, q.Q, 'aparece de uma vez ou pula'], [q.Q, ant.Q, 'some de uma vez']] as [Quadro, Quadro, string][])
      for (const i of para.imagens) if (i.op > 0.5 && !fina(i) && !(/n-queixo-/.test(i.src) && !de.imagens.some((v) => /n-frente-/.test(v.src))) && /* o queixo entra e sai com a cabeça do camaleão, que vira */ !de.imagens.some((v) => (v.src === i.src && longe(v, i) <= passo && i.op - v.op <= 0.5) || (v.src !== i.src && longe(v, i) <= 2 && v.op > 0.5))) diz(que + i.src, `${s}: ${nome(i)} ${que}`);
    ant = q;
  }
  return [...o.values()];
}
