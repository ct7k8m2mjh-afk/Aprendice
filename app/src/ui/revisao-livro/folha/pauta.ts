/**
 * A PAUTA MANDA: num caderno a linha é o chão da letra (docs/revisao/mat/referencias-caderno/LEIA.md, partes 1 e 2). Todo texto, passo, conta e tabela
 * ocupa linhas inteiras de 30 (folha.css) e aqui cada um desce ou sobe até assentar: a base da letra um fio acima da linha, e o traço da fração em cima
 * dela. Nenhuma letra muda de tamanho.
 */
const PAUTA = 30;
/** na folha a pauta passa em 57 + 30n; a letra assenta 3 acima */
const LINHA = 57 % PAUTA, CHAO = LINHA - 3;
const perto = (y: number, alvo: number) => { const d = (((alvo - y) % PAUTA) + PAUTA) % PAUTA; return d > PAUTA / 2 ? d - PAUTA : d; };
/** o que é escrito na folha, um por bloco */
export const ESCRITO = '.fo-ex .fo-q,.fo-ex li>span,.fo-ex .fo-conta,.fo-linha-conta,.fo-regra .fo-t,.fo-regra .fo-g,.fo-regra .fo-n,.fo-cel,.fo-cuid,.fo-ideia p,.fo-sec p,.fo-folha h2';
/** a fração da primeira linha do bloco, se houver (a conta que tem fração assenta pelo traço dela) */
function barra(e: HTMLElement): HTMLElement | null {
  const acha = (n: Node): HTMLElement | null | 'fim' => {
    if (n instanceof HTMLElement) { if (n.tagName === 'BR') return 'fim'; if (n.classList.contains('fo-fr')) return n; for (const c of n.childNodes) { const r = acha(c); if (r) return r; } }
    return null;
  };
  for (const c of e.childNodes) { const r = acha(c); if (r === 'fim') return null; if (r) return r; }
  return null;
}
/** de onde parte cada bloco: a base da primeira linha, ou o traço da fração na conta à mão */
function bases(es: HTMLElement[], y0: number, k: number): { y: number; fr: boolean }[] {
  const s = es.map((e) => { const x = document.createElement('span'); x.style.cssText = 'display:inline-block;width:0;height:0'; e.prepend(x); return x; });
  const o = es.map((e, i) => {
    const b = e.matches('.fo-conta,.fo-g,.fo-cel') ? barra(e) : null, t = b?.lastElementChild;
    const mz = b ? null : e.matches('.fo-conta') ? e.querySelector(':scope>.fo-mz>i') : null; // matriz: a primeira linha dela
    if (mz) { const m = mz.getBoundingClientRect(); return { y: (m.top - y0) / k + 21, fr: false }; }
    return { y: ((t ? t.getBoundingClientRect().top : s[i].getBoundingClientRect().bottom) - y0) / k, fr: !!t };
  });
  s.forEach((x) => x.remove());
  return o;
}
export function assenta(f: HTMLElement, k: number): void {
  const es = [...f.querySelectorAll<HTMLElement>(ESCRITO)].filter((e) => e.offsetParent), y0 = f.getBoundingClientRect().top;
  es.forEach((e) => { e.style.top = ''; });
  const bs = bases(es, y0, k), chao = new Map<Element, number>(); // a linha em que assenta a primeira letra de cada passo e de cada linha de tabela
  es.forEach((e, i) => {
    const { y, fr } = bs[i], par = e.closest('li,tr'), junto = par && chao.get(par);
    // o motivo e a conta do mesmo passo, e as células da mesma linha, na mesma altura
    const d = junto !== undefined && junto !== null && !fr ? junto - y : perto(y, fr ? LINHA : CHAO);
    if (par && !chao.has(par) && !fr) chao.set(par, y + d);
    e.style.top = d.toFixed(1) + 'px';
  });
}

/** o primeiro sinal de igual de cada linha da conta, na medida da folha */
function iguais(c: HTMLElement, k: number) {
  const o: { x: number; fim: number; br: Node | null }[] = [], r = document.createRange(), x0 = c.getBoundingClientRect().left; let br: Node | null = null, x = NaN, fim = 0;
  const fecha = () => { o.push({ x, fim, br }); x = NaN; fim = 0; };
  const anda = (n: Node, dentro: boolean) => {
    if (n.nodeType === 3) { const t = n.nodeValue!; r.selectNodeContents(n); fim = Math.max(fim, (r.getBoundingClientRect().right - x0) / k); const i = dentro ? -1 : t.indexOf('='); if (i >= 0 && Number.isNaN(x)) { r.setStart(n, i); r.setEnd(n, i + 1); x = (r.getBoundingClientRect().left - x0) / k; } return; }
    if (!(n instanceof Element) || n.classList.contains('sr')) return;
    if (n.tagName === 'BR') { fecha(); br = n; return; }
    if (n.tagName === 'svg') { fim = Math.max(fim, (n.getBoundingClientRect().right - x0) / k); return; }
    n.childNodes.forEach((m) => anda(m, dentro || n.matches('.fo-fr,sup,sub,.fo-mz')));
  };
  c.childNodes.forEach((n) => anda(n, false)); fecha();
  return o;
}
/** igual embaixo de igual: as linhas da conta andam para a direita até os iguais ficarem na mesma coluna, sem sair da caixa */
export function alinhaIguais(ol: HTMLElement, k: number): void {
  const cs = [...ol.querySelectorAll<HTMLElement>('.fo-conta')];
  cs.forEach((c) => { c.style.left = ''; c.querySelectorAll('.fo-rec').forEach((x) => x.remove()); });
  const dir = (c: HTMLElement) => (ol.getBoundingClientRect().right - c.getBoundingClientRect().left) / k - 6;
  const ls = cs.flatMap((c) => iguais(c, k).map((l, i) => ({ ...l, c, i, cabe: dir(c) - l.fim }))).filter((l) => !Number.isNaN(l.x));
  // a coluna mais à direita que ainda serve ao maior número de linhas
  let X = 0, n = 0; for (const { x } of ls) { const q = ls.filter((l) => l.x <= x + 0.5 && x - l.x <= l.cabe).length; if (q > n || (q === n && x < X)) { n = q; X = x; } }
  if (n < 2) return;
  const anda = (l: (typeof ls)[number]) => (l.x <= X + 0.5 && X - l.x <= l.cabe ? X - l.x : 0);
  for (const c of cs) {
    const v = ls.filter((l) => l.c === c), p = v.find((l) => !l.i), d0 = p ? anda(p) : 0;
    c.style.left = d0 ? d0.toFixed(1) + 'px' : '';
    for (const l of v) if (l.br) { const e = anda(l) - d0; if (Math.abs(e) > 0.5) { const s = document.createElement('span'); s.className = 'fo-rec'; s.style.cssText = `display:inline-block;width:0;margin-left:${e.toFixed(1)}px`; l.br.parentNode!.insertBefore(s, l.br.nextSibling); } }
  }
}

/**
 * Quantas linhas vazias: entre os passos, uma; entre blocos, uma, ou duas quando sobra folha, nunca três. Folha cheia escreve os passos em linhas
 * seguidas, como no caderno apertado, e a conta desce um ponto (fo-cheia).
 */
export function reparte(d: HTMLElement): void {
  const ex = d.querySelector<HTMLElement>('.fo-ex'), ol = d.querySelector<HTMLElement>('.fo-ex ol'), q = d.querySelector<HTMLElement>('.fo-ex .fo-q'), pe = d.querySelector<HTMLElement>('.fo-pe');
  const blocos = [...d.querySelectorAll<HTMLElement>('.fo-sec~.fo-sec,.fo-cuid')], ult = blocos[blocos.length - 1];
  blocos.forEach((b) => { b.style.marginTop = ''; });
  if (!ex || !ol || !q || !pe || !ult) return;
  ol.style.rowGap = q.style.marginBottom = '0px'; d.classList.remove('fo-cheia'); ex.classList.remove('fo-folga');
  const passos = ol.children.length - 1;
  let n = Math.floor((pe.offsetTop - ult.offsetTop - ult.offsetHeight) / PAUTA + 0.02) - 1;
  if (passos && n >= passos) { ol.style.rowGap = PAUTA + 'px'; n -= passos; } else if (passos) d.classList.add('fo-cheia');
  if (n > 0) { ex.classList.add('fo-folga'); n--; }
  if (n > 0) { q.style.marginBottom = PAUTA + 'px'; n--; }
  if (n >= blocos.length) blocos.forEach((b) => { b.style.marginTop = 2 * PAUTA + 'px'; });
}
