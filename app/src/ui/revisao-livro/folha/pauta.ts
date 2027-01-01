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
  const fr = es.map((e) => (e.matches('.fo-conta,.fo-g,.fo-cel') ? barra(e) : null));
  // a conta com matriz assenta pela primeira linha dela
  const s = es.map((e, i) => { const x = document.createElement('span'); x.style.cssText = 'display:inline-block;width:0;height:0'; ((!fr[i] && e.matches('.fo-conta,.fo-g,.fo-cel') && e.querySelector('.fo-mz>i')) || e).prepend(x); return x; });
  const o = es.map((_, i) => { const t = fr[i]?.lastElementChild; return { y: ((t ? t.getBoundingClientRect().top : s[i].getBoundingClientRect().bottom) - y0) / k, fr: !!t }; });
  s.forEach((x) => x.remove());
  return o;
}
export function assenta(f: HTMLElement, k: number): void {
  const es = [...f.querySelectorAll<HTMLElement>(ESCRITO)].filter((e) => e.offsetParent), y0 = f.getBoundingClientRect().top;
  es.forEach((e) => { e.style.top = '0px'; });
  const bs = bases(es, y0, k), chao = new Map<Element, number>(); // a linha em que assenta a primeira letra de cada passo e de cada linha de tabela
  es.forEach((e, i) => {
    const { y, fr } = bs[i], par = e.closest('li,tr'), junto = par && chao.get(par);
    // o motivo e a conta do mesmo passo, e as células da mesma linha, na mesma altura
    const d = junto !== undefined && junto !== null && !fr ? junto - y : perto(y, fr ? LINHA : CHAO);
    if (par && !chao.has(par) && !fr) chao.set(par, y + d);
    e.style.top = d.toFixed(1) + 'px';
  });
}

/** cada linha da conta: onde começa, o primeiro igual e o nó de quebra antes dela */
function linhasDaConta(c: HTMLElement, k: number) {
  const o: { ini: number; x: number; br: Node | null }[] = [], r = document.createRange(), x0 = c.getBoundingClientRect().left; let br: Node | null = null, x = NaN, ini = NaN;
  const fecha = () => { o.push({ ini, x, br }); x = ini = NaN; };
  const marca = (e: number) => { if (Number.isNaN(ini)) ini = (e - x0) / k; };
  const anda = (n: Node, dentro: boolean) => {
    if (n.nodeType === 3) {
      const t = n.nodeValue!, p = t.search(/\S/); if (p < 0) return;
      r.setStart(n, p); r.setEnd(n, p + 1); marca(r.getBoundingClientRect().left);
      const i = dentro ? -1 : t.indexOf('='); if (i >= 0 && Number.isNaN(x)) { r.setStart(n, i); r.setEnd(n, i + 1); x = (r.getBoundingClientRect().left - x0) / k; }
      return;
    }
    if (!(n instanceof Element) || n.classList.contains('sr')) return;
    if (n.tagName === 'BR') { fecha(); br = n; return; }
    if (n.tagName === 'svg') { marca(n.getBoundingClientRect().left); return; }
    n.childNodes.forEach((m) => anda(m, dentro || n.matches('.fo-fr,sup,sub,.fo-mz')));
  };
  c.childNodes.forEach((n) => anda(n, false)); fecha();
  return o;
}
/** o mais longe da margem que uma linha de conta começa */
const RECUO = 48;
/** igual embaixo de igual, dentro do passo: a linha de baixo entra até o igual dela cair no da de cima; sem igual em cima, ou longe demais, fica na margem */
export function alinhaIguais(ol: HTMLElement, k: number): void {
  for (const c of ol.querySelectorAll<HTMLElement>('.fo-conta')) {
    c.querySelectorAll('.fo-rec').forEach((x) => x.remove());
    let cima = NaN;
    for (const l of linhasDaConta(c, k)) {
      const d = l.br && !Number.isNaN(cima) && !Number.isNaN(l.x) ? cima - l.x : 0, anda = d > 0.5 && l.ini + d <= RECUO ? d : 0;
      if (anda) { const s = document.createElement('span'); s.className = 'fo-rec'; s.style.cssText = `display:inline-block;width:${anda.toFixed(1)}px`; l.br!.parentNode!.insertBefore(s, l.br!.nextSibling); }
      cima = l.x + anda;
    }
  }
}

/* ---------- a tinta: o que está escrito de verdade, letra a letra (a caixa da letra é maior que ela) ---------- */
const TELA = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
const METRICA = new Map<string, { fa: number; fd: number; a: number; d: number }>();
function metrica(c: string, fonte: string) {
  const ch = fonte + c; let m = METRICA.get(ch);
  if (!m) { TELA!.font = fonte; const t = TELA!.measureText(c); m = { fa: t.fontBoundingBoxAscent, fd: t.fontBoundingBoxDescent, a: t.actualBoundingBoxAscent, d: t.actualBoundingBoxDescent }; if (document.fonts.status === 'loaded') METRICA.set(ch, m); }
  return m;
}
/** o alto e o baixo da tinta de um bloco, em px da tela; com `risco`, conta o risco verde da resposta */
export function tintaDe(e: Element, k: number, risco = true): { cima: number; baixo: number } {
  let cima = Infinity, baixo = -Infinity; const r = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  const soma = (a: number, b: number) => { cima = Math.min(cima, a); baixo = Math.max(baixo, b); };
  if (TELA) for (let n: Node | null; (n = w.nextNode());) {
    const p = n.parentElement!; if (p.closest('.sr,.fo-toc')) continue;
    const s = getComputedStyle(p), fonte = `${s.fontStyle} ${s.fontWeight} 100px ${s.fontFamily}`, t = n.nodeValue!;
    for (let i = 0; i < t.length; i++) { if (!t[i].trim()) continue; r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(), m = metrica(t[i], fonte), z = b.height / (m.fa + m.fd); if (b.height) soma(b.top + (m.fa - m.a) * z, b.top + (m.fa + m.d) * z); }
  }
  e.querySelectorAll('svg,.fo-mz').forEach((x) => { const b = x.getBoundingClientRect(); if (b.height && !x.closest('.fo-toc,button')) soma(b.top, b.bottom); });
  if (risco) e.querySelectorAll<HTMLElement>('u.fo-r').forEach((u) => { const s = getComputedStyle(u, '::after'), b = u.getBoundingClientRect(); soma(b.bottom, b.bottom - (parseFloat(s.bottom) || 0) * k); });
  return { cima, baixo };
}
/** respiro da tinta até a borda das caixas */
const BORDA = 10;
/** a caixa fecha em volta da tinta: o mesmo respiro em cima e embaixo, sem mexer no texto */
export function fecha(f: HTMLElement, k: number): void {
  for (const c of f.querySelectorAll<HTMLElement>('.fo-regra,.fo-ex,.fo-tab,.fo-cuid')) {
    const t = tintaDe(c, k), b = c.getBoundingClientRect(); if (!Number.isFinite(t.cima)) continue;
    c.style.setProperty('--cima', ((t.cima - b.top) / k - BORDA).toFixed(1) + 'px'); c.style.setProperty('--baixo', ((b.bottom - t.baixo) / k - BORDA).toFixed(1) + 'px');
  }
}
/** as linhas da tabela se tocam? (o destaque grande passa da linha dele) */
export function tocaNaTabela(t: HTMLElement, k: number): boolean {
  const ls = [...t.querySelectorAll('tbody tr')].map((l) => tintaDe(l, k)); return ls.some((l, i) => i > 0 && l.cima - ls[i - 1].baixo < 5 * k);
}

/**
 * Quantas linhas vazias: entre os passos, uma; entre blocos, uma, ou duas quando sobra folha, nunca três; e uma entre "Exemplo" e a caixa dele. Folha
 * cheia se aperta nesta ordem, só até caber: a linha do subtítulo para a tabela, a do enunciado para o primeiro passo, a do pé e, por último, a dos
 * passos, e aí um risco fino separa um do outro. A conta não diminui; só se nem assim couber (fo-cheia).
 */
export function reparte(d: HTMLElement, k: number): void {
  const ol = d.querySelector<HTMLElement>('.fo-ex ol'), pe = d.querySelector<HTMLElement>('.fo-pe'), blocos = [...d.querySelectorAll<HTMLElement>('.fo-sec~.fo-sec,.fo-cuid')], ult = blocos[blocos.length - 1];
  blocos.forEach((b) => { b.style.marginTop = ''; });
  d.classList.remove('fo-cheia', 'fo-sem-tab', 'fo-sem-enun', 'fo-junto');
  if (!ol || !pe || !ult) return;
  const lis = [...ol.children] as HTMLElement[]; lis.forEach((l) => { l.style.marginTop = ''; });
  const sobra = () => Math.floor((pe.offsetTop - ult.offsetTop - ult.offsetHeight) / PAUTA + 0.02), cabe = (pe2: number) => sobra() >= pe2 && d.scrollHeight <= d.clientHeight + 1;
  if (!cabe(1) && d.querySelector('.fo-sec>h2+.fo-tab')) d.classList.add('fo-sem-tab');
  if (!cabe(1)) d.classList.add('fo-sem-enun');
  if (!cabe(0)) {
    d.classList.add('fo-junto');
    // o passo que encostaria no de cima continua com a linha dele: motivo com motivo, conta com conta
    const perto = (i: number) => [1, 2].some((c) => tintaDe(lis[i].children[c], k).cima - tintaDe(lis[i - 1].children[c], k).baixo < 2 * k);
    const solta = () => { for (let i = 1; i < lis.length; i++) { lis[i].style.marginTop = ''; if (perto(i)) lis[i].style.marginTop = PAUTA + 'px'; } };
    solta(); if (!cabe(0)) { d.classList.add('fo-cheia'); solta(); }
  } else if (sobra() - 1 >= blocos.length) blocos.forEach((b) => { b.style.marginTop = 2 * PAUTA + 'px'; });
}
