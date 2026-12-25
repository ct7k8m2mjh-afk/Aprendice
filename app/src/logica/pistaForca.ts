/* A pista do flashcard em tracinhos, como no jogo da forca (pedido do dono, 22/12/2026: "quando o usuário pedir uma dica,
   quero que o texto da pergunta suba um pouco e entre uma pequena lâmpada que se quebra e forma os traços que representam
   a quantidade de letras da palavra"). Aqui só a conta: as letras de cada palavra, o tamanho dos traços e a geometria dos
   cacos da lâmpada. O desenho e o tempo ficam em ui/PistaForca.tsx. */

/** Um pedaço que não se separa na troca de linha: tantas letras e, se for o caso, o hífen que vem depois delas. */
export type Pedaco = { letras: number; hifen: boolean };
/** Uma palavra (o que fica entre espaços), nos pedaços entre os hífens. */
export type PalavraPista = Pedaco[];

const EH_LETRA = /[\p{L}\p{N}]/u;

/** "Bomba de sódio-potássio" → [[5]], [[2]], [[5-],[8]]. Letra e número contam um traço cada; acento não muda a conta. */
export function palavrasDaPista(verso: string): PalavraPista[] {
  return verso.normalize('NFC').trim().split(/\s+/).map((w) => {
    const r: PalavraPista = [];
    let n = 0;
    for (const ch of w) {
      if (EH_LETRA.test(ch)) n++;
      else if (/[-‐‑–]/.test(ch) && n) { r.push({ letras: n, hifen: true }); n = 0; }
    }
    if (n) r.push({ letras: n, hifen: false });
    return r;
  }).filter((p) => p.length);
}

const ARTIGO = /^(o|a|os|as|um|uma)\s+(?=\S)/i;

/** As letras que o aluno já digitou, cada uma no seu traço (aprovado pelo dono em 25/12/2026). Vão em ordem; um espaço ou
 *  hífen digitado pula para o começo do pedaço seguinte. A letra que sobra numa palavra ("romances") não aparece e não
 *  empurra as seguintes; só passa adiante quando o texto vem todo junto ("frequenciadecorte") ou falta só o hífen. O artigo
 *  na frente, que o corretor aceita, também não aparece. Um pedaço por vez, na ordem dos traços, com '' onde não há letra. */
export function letrasNosTracos(verso: string, texto: string): string[][] {
  const ps = palavrasDaPista(verso), pd = ps.flat(), pecas = pd.map((p) => Array<string>(p.letras).fill(''));
  let t = texto.normalize('NFC').trim();
  if (!ARTIGO.test(verso.trim())) t = t.replace(ARTIGO, '');
  const junto = !/[\s\-‐‑–]/.test(t), semHifen = !/[-‐‑–]/.test(t) && t.split(/\s+/).length <= ps.length;
  let k = 0, j = 0;
  for (const ch of t) {
    if (k >= pecas.length) break;
    if (EH_LETRA.test(ch)) {
      if (j >= pecas[k].length) {
        if ((!junto && !(semHifen && pd[k].hifen)) || k + 1 >= pecas.length) continue;
        k++; j = 0;
      }
      pecas[k][j++] = ch;
    } else if (/[\s\-‐‑–]/.test(ch) && j > 0) { k++; j = 0; }
  }
  return pecas;
}

const soma = (p: PalavraPista) => p.reduce((a, x) => a + x.letras, 0);

const ORDEM = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta'];
const lista = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`);

/** A pista em palavras, para o leitor de tela: "Pista: 3 palavras, com 10, 2 e 5 letras."; com hífen, também as partes, que
 *  os tracinhos mostram: "Pista: a palavra tem 13 letras, com hífen: 7 e 6." */
export function pistaFalada(verso: string): string {
  const ps = palavrasDaPista(verso), ns = ps.map(soma);
  const letras = (n: number) => `${n} ${n === 1 ? 'letra' : 'letras'}`;
  const partes = (p: PalavraPista) => `com hífen: ${lista(p.map((x) => x.letras))}`;
  if (ns.length <= 1) return `Pista: a palavra tem ${letras(ns[0] || 0)}${ps[0]?.length > 1 ? ', ' + partes(ps[0]) : ''}.`;
  const comHifen = ps.flatMap((p, i) => (p.length > 1 ? [`; a ${ORDEM[i] ?? i + 1 + 'ª'} ${partes(p)}`] : []));
  return `Pista: ${ns.length} palavras, com ${ns.slice(0, -1).join(', ')} e ${letras(ns[ns.length - 1])}${comHifen.join('')}.`;
}

/** Medidas dos traços, em px: largura do traço, espaço entre letras, entre palavras e o lugar do hífen. */
export type MedidaTraco = { traco: number; vao: number; palavra: number; hifen: number };
/** Um pedaço já no lugar: `junto` = continua a palavra do pedaço de antes, na mesma linha (depois do hífen). */
export type PedacoNaLinha = Pedaco & { junto: boolean };
export type Tracos = MedidaTraco & { linhas: PedacoNaLinha[][] };

/** As linhas que saem com esta medida; null se um pedaço sozinho não cabe na largura. */
function emLinhas(ps: PalavraPista[], larg: number, m: MedidaTraco): PedacoNaLinha[][] | null {
  const r: PedacoNaLinha[][] = [[]];
  let x = 0;
  for (const p of ps) for (let j = 0; j < p.length; j++) {
    const q = p[j], w = q.letras * m.traco + (q.letras - 1) * m.vao + (q.hifen ? m.vao + m.hifen : 0);
    if (w > larg) return null;
    const antes = x === 0 ? 0 : j === 0 ? m.palavra : m.vao;
    if (x > 0 && x + antes + w > larg) { r.push([{ ...q, junto: false }]); x = w; }
    else { r[r.length - 1].push({ ...q, junto: j > 0 && x > 0 }); x += antes + w; }
  }
  return r;
}

/** O maior traço que cabe: de preferência uma linha só; se o traço ficaria pequeno demais, duas linhas. */
export function tracosDaPista(verso: string, larg: number, fk: number): Tracos {
  const ps = palavrasDaPista(verso);
  const com = (t: number): MedidaTraco => ({ traco: t * fk, vao: Math.max(3.5, t * 0.27) * fk, palavra: Math.max(13, t * 0.95) * fk, hifen: Math.max(9, t * 0.42) * fk });
  for (const [de, ate, max] of [[24, 15, 1], [21, 11, 2], [16, 6, 3]] as const) {
    for (let t = de; t >= ate; t -= 0.5) {
      const m = com(t), l = emLinhas(ps, larg, m);
      if (l && l.length <= max) return { ...m, linhas: l };
    }
  }
  const m = com(6);
  return { ...m, linhas: emLinhas(ps, Infinity, m) || [] };
}

/* ---------- os cacos ---------- */
export type Ponto = [number, number];

/** sorteio sempre igual para a mesma semente (o mesmo cartão quebra sempre do mesmo jeito) */
export function sorteio(semente: string): () => number {
  let h = 2166136261;
  for (const ch of semente) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/** Corta o polígono pelo lado de `a` na mediatriz entre `a` e `b`. */
function meio(pol: Ponto[], a: Ponto, b: Ponto): Ponto[] {
  const nx = b[0] - a[0], ny = b[1] - a[1], c = nx * (a[0] + b[0]) / 2 + ny * (a[1] + b[1]) / 2;
  const d = (p: Ponto) => nx * p[0] + ny * p[1] - c;
  const r: Ponto[] = [];
  pol.forEach((p, i) => {
    const q = pol[(i + 1) % pol.length], dp = d(p), dq = d(q);
    if (dp <= 0) r.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); r.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return r;
}

export const areaDe = (p: Ponto[]) => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
export const centroDe = (p: Ponto[]): Ponto => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];

/** Parte o contorno do vidro em n cacos (cada um, os pontos mais perto de uma semente espalhada em espiral). */
export function cacosDe(contorno: Ponto[], n: number, sorte: () => number): Ponto[][] {
  const xs = contorno.map((p) => p[0]), ys = contorno.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cx = (x0 + x1) / 2, cy = y0 + (y1 - y0) * 0.47, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
  const s: Ponto[] = Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n) * 0.9, a = i * 2.39996 + (sorte() - 0.5) * 0.7;
    return [cx + r * rx * Math.cos(a) * (0.94 + sorte() * 0.12), cy + r * ry * Math.sin(a) * (0.94 + sorte() * 0.12)];
  });
  return s.map((a, i) => s.reduce((pol, b, j) => (j === i || pol.length < 3 ? pol : meio(pol, a, b)), contorno));
}

/** 16 pontos igualmente espaçados no contorno, sempre no mesmo sentido, começando pelo de cima à esquerda. */
export function dezesseis(pol: Ponto[]): Ponto[] {
  const N = 16;
  const giro = pol.reduce((a, [x, y], i) => { const [u, v] = pol[(i + 1) % pol.length]; return a + x * v - u * y; }, 0);
  const p = giro < 0 ? [...pol].reverse() : pol;
  const lados = p.map((q, i) => { const r = p[(i + 1) % p.length]; return Math.hypot(r[0] - q[0], r[1] - q[1]); });
  const tot = lados.reduce((a, b) => a + b, 0) || 1;
  const pts: Ponto[] = [];
  let i = 0, ac = 0;
  for (let k = 0; k < N; k++) {
    const alvo = (k / N) * tot;
    while (i < p.length - 1 && ac + lados[i] < alvo) ac += lados[i++];
    const t = lados[i] ? Math.min(1, (alvo - ac) / lados[i]) : 0, q = p[i], r = p[(i + 1) % p.length];
    pts.push([q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])]);
  }
  const [cx, cy] = centroDe(pts);
  // o começo: o ponto mais perto da diagonal de cima à esquerda (o canto em que começa o retângulo do traço)
  let ini = 0, melhor = Infinity;
  pts.forEach((q, k) => { const a = Math.abs(Math.atan2(q[1] - cy, q[0] - cx) + 2.356); if (a < melhor) { melhor = a; ini = k; } });
  return pts.map((_, k) => pts[(k + ini) % N]);
}

/** O traço (retângulo w × h centrado em 0,0) nos mesmos 16 pontos, quatro por lado, a partir do canto de cima à esquerda. */
export function tracoEm16(w: number, h: number): Ponto[] {
  const c: Ponto[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  return c.flatMap((a, i) => { const b = c[(i + 1) % 4]; return [0, 1, 2, 3].map((k) => [a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4] as Ponto); });
}
