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
/** a linha da tabela arredonda para o ponto da tela: no fim dela a folha volta para a pauta */
export function fechaTabelas(f: HTMLElement, k: number): void {
  f.querySelectorAll<HTMLElement>('.fo-regra.fo-quadro').forEach((q) => soltaFracoes(q, k));
  f.querySelectorAll<HTMLElement>(':not(.fo-justa)>table').forEach((t) => { const h = t.getBoundingClientRect().height / k; t.style.marginBottom = (Math.round(h / PAUTA) * PAUTA - h).toFixed(2) + 'px'; });
}
export function assenta(f: HTMLElement, k: number): void {
  const es = [...f.querySelectorAll<HTMLElement>(ESCRITO)].filter((e) => e.offsetParent && !e.closest('.fo-justa table,.fo-colado .fo-ex')), y0 = f.getBoundingClientRect().top;
  fechaTabelas(f, k);
  // primeiro solta todos, depois mede todos, depois acerta: medir entre um acerto e outro refaz o estilo da página inteira a cada texto
  const texto = es.map((e) => e.matches('.fo-q,p')), cel = es.map((e, i) => !texto[i] && e.matches('.fo-cel'));
  es.forEach((e, i) => { e.style.top = '0px'; if (texto[i] || cel[i]) e.style.height = ''; });
  const hs = es.map((e, i) => (texto[i] ? e.getBoundingClientRect().height / k : cel[i] ? e.offsetHeight : 0));
  es.forEach((e, i) => {
    const h = hs[i];
    if (texto[i]) { const n = Math.round(h / PAUTA) * PAUTA; if (n && Math.abs(h - n) > 0.3 && Math.abs(h - n) < 8) e.style.height = n + 'px'; } // a fração no meio do texto estica a linha 2 ou 3 px
    else if (cel[i] && h > PAUTA + 1) e.style.height = Math.max(1, Math.ceil(h / PAUTA - 0.55)) * PAUTA + 'px'; // a raiz e a fração não dão conta certa
  });
  const bs = bases(es, y0, k), chao = new Map<Element, number>(); // a linha em que assenta a primeira letra de cada passo e de cada linha de tabela
  es.forEach((e, i) => {
    const { y, fr } = bs[i], par = e.closest('li,tr'), junto = par && chao.get(par);
    // o motivo e a conta do mesmo passo, e as células da mesma linha, na mesma altura
    const d = junto !== undefined && junto !== null && !fr ? junto - y : perto(y, fr ? LINHA : CHAO);
    if (par && !chao.has(par) && !fr) chao.set(par, y + d);
    e.style.top = d.toFixed(1) + 'px';
    // no Confira, a bolinha da letra desce junto com o valor dela
    const bola = e.parentElement!.matches('.fo-grade>button') ? (e.previousElementSibling as HTMLElement | null) : null; if (bola) bola.style.top = e.style.top;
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
    let cima = NaN; const lista = /^[^=\d]{3,}:/.test(c.textContent || ''); // "suco: 70", "salgado: 50": é lista, não conta
    for (const l of linhasDaConta(c, k)) {
      const d = l.br && !lista && !Number.isNaN(cima) && !Number.isNaN(l.x) ? cima - l.x : 0, anda = d > 0.5 && l.ini + d <= RECUO ? d : 0;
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
interface Letra { a: number; d: number; cima: number; baixo: number; /** a base dela */ y: number; res: boolean; /** é o traço de uma raiz */ raiz?: boolean; /** é o risco verde da resposta */ risco?: boolean }
/** a tinta de cada letra de um bloco, em px da tela */
function letrasDe(e: Element, /** na tabela da regra, conta também a ponta de baixo da raiz */ pe = false): Letra[] {
  const o: Letra[] = [], r = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  if (TELA) for (let n: Node | null; (n = w.nextNode());) {
    const p = n.parentElement!; if (p.closest('.sr,.fo-toc')) continue;
    const s = getComputedStyle(p), fonte = `${s.fontStyle} ${s.fontWeight} 100px ${s.fontFamily}`, t = n.nodeValue!, res = !!p.closest('u.fo-r');
    for (let i = 0; i < t.length; i++) {
      if (!t[i].trim()) continue;
      r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (!b.height) continue;
      const m = metrica(t[i], fonte), z = b.height / (m.fa + m.fd), y = b.top + m.fa * z;
      o.push({ a: b.left, d: b.right, cima: y - m.a * z, baixo: y + m.d * z, y, res });
    }
  }
  // o traço da raiz também é tinta: cruza o pé do que está em cima
  e.querySelectorAll<HTMLElement>('.fo-rz').forEach((x) => { const b = x.getBoundingClientRect(), s = getComputedStyle(x), z = b.width / (x.offsetWidth || 1), em = parseFloat(s.fontSize) * z, y = b.top + 0.05 * em; if (b.width) o.push({ a: b.left + 0.5 * em, d: b.right, cima: y, baixo: y + 2, y: b.bottom - 0.25 * em, res: !!x.closest('u.fo-r'), raiz: true }); if (b.width && pe) o.push({ a: b.left + 0.1 * em, d: b.left + 0.35 * em, cima: b.bottom - 0.3 * em, baixo: b.bottom - 0.06 * em, y: b.bottom - 0.25 * em, res: false }); });
  e.querySelectorAll<HTMLElement>('u.fo-r').forEach((u) => { const b = u.getBoundingClientRect(), s = getComputedStyle(u, '::after'), z = b.width / (u.offsetWidth || 1), y = b.bottom - (parseFloat(s.bottom) || 0) * z; if (b.width) o.push({ a: b.left, d: b.right, cima: y - 6 * z, baixo: y, y: y - 14 * z, res: true, risco: true }); });
  return o;
}
/** o alto e o baixo da tinta de um bloco, em px da tela, com o risco verde da resposta */
export function tintaDe(e: Element, k: number): { cima: number; baixo: number } {
  let cima = Infinity, baixo = -Infinity; const soma = (a: number, b: number) => { cima = Math.min(cima, a); baixo = Math.max(baixo, b); };
  letrasDe(e).forEach((l) => soma(l.cima, l.baixo));
  e.querySelectorAll('svg,.fo-mz').forEach((x) => { const b = x.getBoundingClientRect(); if (b.height && !x.closest('.fo-toc,button')) soma(b.top, b.bottom); });
  e.querySelectorAll<HTMLElement>('u.fo-r').forEach((u) => { const s = getComputedStyle(u, '::after'), b = u.getBoundingClientRect(); soma(b.bottom, b.bottom - (parseFloat(s.bottom) || 0) * k); });
  return { cima, baixo };
}
/** a fração da tabela da regra: a letra de cima e a de baixo não encostam no traço (a letra grande passa da linha dela). O lugar que ela ocupa não muda */
const LONGE = 4;
function soltaFracoes(q: HTMLElement, k: number): void {
  const como = (q.classList.contains('fo-justa') ? 'j' : '') + q.style.getPropertyValue('--rt'); if (q.dataset.solta === como) return; // só muda com o tamanho da letra
  q.dataset.solta = como;
  const fs = [...q.querySelectorAll<HTMLElement>('td .fo-fr')].filter((f) => !f.parentElement!.closest('.fo-fr,sup,sub')).map((f) => [...f.children].filter((x) => x.tagName === 'I') as HTMLElement[]).filter((x) => x[1]);
  fs.forEach(([a, b]) => { a.style.top = b.style.paddingTop = b.style.marginBottom = ''; });
  // mede todas e só depois mexe: uma medida por página, e não uma por fração
  const ds = fs.map(([a, b]) => { const y = b.getBoundingClientRect().top, la = letrasDe(a, true), lb = letrasDe(b); return { topo: parseFloat(getComputedStyle(a).top) || 0, pad: parseFloat(getComputedStyle(b).paddingTop) || 0, sobe: LONGE - (y - Math.max(...la.map((l) => l.baixo))) / k, desce: LONGE + 1.5 - (Math.min(...lb.map((l) => l.cima)) - y) / k }; });
  fs.forEach(([a, b], i) => {
    const { topo, pad, sobe, desce } = ds[i];
    if (sobe > 0 && sobe < 20) { a.style.position = 'relative'; a.style.top = topo - sobe + 'px'; }
    if (desce > 0 && desce < 20) { b.style.paddingTop = pad + desce + 'px'; b.style.marginBottom = -desce + 'px'; }
  });
}
/** alguma letra de baixo encosta em alguma de cima? */
const tocam = (em: Letra[], de: Letra[], k: number, /** o respiro que precisa haver */ folga = 1) => em.some((x) => de.some((y) => x.a < y.d && y.a < x.d && y.cima - x.baixo < folga * k));
/** as linhas de um texto, pela base das letras (o expoente e o índice ficam com a linha deles) */
function linhas(ls: Letra[], k: number): Letra[][] {
  const o: Letra[][] = []; let y = NaN;
  for (const l of [...ls].sort((a, b) => a.y - b.y)) { if (Number.isNaN(y) || l.y - y > 20 * k) { o.push([]); y = l.y; } o[o.length - 1].push(l); }
  return o;
}
/** a segunda linha da conta pula uma linha quando encostaria na de cima: a resposta grande, ou o expoente embaixo da perna de uma letra */
export function abreConta(c: HTMLElement, k: number): void {
  c.querySelectorAll('.fo-pula').forEach((x) => x.remove());
  c.querySelectorAll('br').forEach((br) => {
    const r = document.createRange(); r.setStart(c, 0); r.setEndBefore(br); const fim = r.getBoundingClientRect().bottom, ls = letrasDe(c);
    const em = ls.filter((l) => l.y < fim), de = ls.filter((l) => l.y > fim - 2 * k && l.y < fim + 32 * k && !em.includes(l));
    if (tocam(em, de, k, de.some((l) => l.res) ? 1 : 0) || tocam(em, de.filter((l) => l.raiz), k, 2) || tocam(em.filter((l) => l.risco), de.filter((l) => !l.risco), k, 3)) { const s = document.createElement('span'); s.className = 'fo-pula'; br.after(s); }
  });
}
/** a regra: o destaque grande precisa de uma linha livre em cima dele (embaixo do cabeçalho, entre as linhas de uma frase, antes da nota) */
export function abreRegra(r: HTMLElement, k: number, /** respiro antes da nota */ nota = 3): void {
  r.classList.remove('fo-cab', 'fo-aberta', 'fo-nota');
  const q = (s: string) => r.querySelector<HTMLElement>(s), cab = q('thead'), um = q('tbody tr'), t = q('.fo-t'), n = q('.fo-n');
  if (cab && um && tintaDe(um, k).cima - tintaDe(cab, k).baixo < 4 * k) r.classList.add('fo-cab');
  if (t) { const ls = linhas(letrasDe(t), k); if (ls.some((l, i) => i > 0 && tocam(ls[i - 1], l, k, 8))) r.classList.add('fo-aberta'); }
  const ant = n?.previousElementSibling; if (n && ant) { const u = ant.querySelector('tbody tr:last-child') || ant; if (tocam(letrasDe(u), letrasDe(n), k, nota)) r.classList.add('fo-nota'); }
}
/** respiro da tinta até a borda das caixas */
const BORDA = 10;
/** a caixa fecha em volta da tinta: o mesmo respiro em cima e embaixo, sem mexer no texto */
export function fecha(f: HTMLElement, k: number): void {
  for (const c of f.querySelectorAll<HTMLElement>('.fo-regra,.fo-ex,.fo-tab,.fo-cuid')) {
    const t = tintaDe(c, k), b = c.getBoundingClientRect(); if (!Number.isFinite(t.cima)) continue;
    if (c.classList.contains('fo-justa')) { // o cartão: a borda é a da tabela, sem chegar perto demais da tinta nem longe demais dela
      const q = c.querySelector('table')!.getBoundingClientRect(), n = c.querySelector('.fo-n'), d = (BORDA - (c.querySelector('thead') ? 2 : 4)) * k; t.cima = Math.max(t.cima - 4 * k, Math.min(t.cima, q.top + d)); if (!n) t.baixo = Math.min(t.baixo + 4 * k, Math.max(t.baixo, q.bottom - d));
    }
    c.style.setProperty('--cima', ((t.cima - b.top) / k - BORDA).toFixed(1) + 'px'); c.style.setProperty('--baixo', ((b.bottom - t.baixo) / k - BORDA).toFixed(1) + 'px');
    const q = c.querySelector(':scope>table') as HTMLElement | null; if (q) { // o fio das colunas acaba na borda da caixa
      const x = q.getBoundingClientRect(); q.style.clipPath = `inset(${((t.cima - x.top) / k - BORDA).toFixed(1)}px 0 ${c.querySelector('.fo-n') ? -14 : ((x.bottom - t.baixo) / k - BORDA).toFixed(1)}px)`;
    }
  }
}
/** as linhas da tabela se tocam? (o destaque grande passa da linha dele) */
export function tocaNaTabela(t: HTMLElement, k: number): boolean {
  const ls = [...t.querySelectorAll('tbody tr')], big = ls.map((l) => letrasDe(l, true)); return big.some((l, i) => i > 0 && (tocam(big[i - 1], l, k) || tintaDe(ls[i], k).cima - tintaDe(ls[i - 1], k).baixo < 5 * k));
}

/**
 * Folha cheia: a tabela que não cabe pulando linha vira um cartão colado na folha, com as linhas dela, todas da mesma altura (`la`), por cima da
 * pauta. Embaixo dele a folha volta para a pauta. Devolve se a tabela tem linha que encosta na de cima.
 */
export function cartao(q: HTMLElement, la: number, k: number, /** o que já se sabe dela nesta altura */ sabe?: boolean): boolean {
  q.classList.remove('fo-folga', 'fo-cab'); q.classList.add('fo-justa'); q.style.setProperty('--la', la + 'px');
  const t = q.querySelector<HTMLElement>('table')!; t.style.marginBottom = '';
  q.querySelectorAll<HTMLElement>('.fo-cel').forEach((c) => { c.style.top = '0px'; c.style.height = ''; });
  soltaFracoes(q, k);
  t.style.marginBottom = (PAUTA - (t.offsetHeight % PAUTA)) % PAUTA + 'px';
  if (sabe !== undefined) return sabe;
  const ls = [...t.querySelectorAll('tr')].map((l) => letrasDe(l, true)); return ls.some((l, i) => i > 0 && tocam(ls[i - 1], l, k, 2));
}
export function tiraCartao(q: HTMLElement): void { q.classList.remove('fo-justa'); const t = q.querySelector('table'); if (t) t.style.marginBottom = ''; }

/**
 * Quantas linhas vazias: uma depois do enunciado e uma entre os passos; entre blocos, uma, ou duas quando sobra folha, nunca três; e uma entre
 * "Exemplo" e a caixa dele. Se nem assim couber, o exemplo vira um cartão colado por cima da pauta, com linhas dele: o mesmo espaço depois do
 * enunciado e entre todos os passos, o maior que couber. Se ainda faltar, as linhas de uma mesma conta se juntam (fo-junto), o subtítulo entra na linha do texto (fo-corrido) e, por último, a resposta
 * grande diminui (fo-cheia) e o cartão sobe para perto de "Exemplo" (fo-rente).
 */
export function reparte(d: HTMLElement, k: number): void {
  const pe = d.querySelector<HTMLElement>('.fo-pe'); if (pe) pe.style.removeProperty('--desce');
  distribui(d, k);
  const u = pe?.previousElementSibling, b = pe?.querySelector('button'); // folha cheia: os botões descem um pouco, para longe da caixa de cima
  if (pe && u && b && (b.getBoundingClientRect().top - tintaDe(u, k).baixo) / k - BORDA < 11) pe.style.setProperty('--desce', '5px');
}
function distribui(d: HTMLElement, k: number): void {
  const ex = d.querySelector<HTMLElement>('.fo-ex'), pe = d.querySelector<HTMLElement>('.fo-pe'), blocos = [...d.querySelectorAll<HTMLElement>('.fo-sec~.fo-sec,.fo-cuid')], ult = blocos[blocos.length - 1];
  d.querySelectorAll<HTMLElement>('.fo-sec,.fo-cuid').forEach((b) => { b.style.marginTop = ''; }); // a página anterior usa os mesmos elementos
  d.classList.remove('fo-cheia', 'fo-corrido', 'fo-colado', 'fo-rente', 'fo-junto');
  if (ex) { ex.style.marginBottom = ''; ex.style.removeProperty('--ge'); }
  assenta(d, k); // só agora, sem nada da página ou da janela anterior
  if (!ex || !pe || !ult) return;
  const sobra = () => (pe.offsetTop - ult.offsetTop - ult.offsetHeight) / PAUTA + 0.02;
  /** quanto falta para a caixa do exemplo ficar longe do bloco de baixo */
  const prox = ex.closest('.fo-sec')?.nextElementSibling as HTMLElement | null, cola = () => (prox && prox !== pe ? Math.max(0, 14 + BORDA + (prox.matches('.fo-cuid') ? BORDA : 0) - (tintaDe(prox, k).cima - tintaDe(ex, k).baixo) / k) : 0);
  if (sobra() >= 0 && d.scrollHeight <= d.clientHeight + 1 && cola() > 0 && prox) prox.style.marginTop = 2 * PAUTA + 'px';
  if (sobra() >= 0 && d.scrollHeight <= d.clientHeight + 1) { if (Math.floor(sobra()) - 1 >= blocos.length) blocos.forEach((b) => { b.style.marginTop = 2 * PAUTA + 'px'; }); return; }
  if (prox) { prox.style.marginTop = ''; [prox, ...prox.querySelectorAll<HTMLElement>('h2,p')].forEach((e) => { e.style.top = '0px'; }); }
  const q = ex.querySelector<HTMLElement>('.fo-q')!, lis = [...ex.querySelectorAll<HTMLElement>('ol>li')], partes = [q, ...lis];
  d.classList.add('fo-colado'); ex.querySelectorAll<HTMLElement>('.fo-q,.fo-conta,li>span').forEach((e) => { e.style.top = '0px'; }); q.style.height = '';
  const MAIOR = 26;
  for (const c of ['', 'fo-junto', 'fo-corrido', 'fo-cheia', 'fo-rente']) {
    if (c) d.classList.add(c);
    const MENOR = c === 'fo-cheia' || c === 'fo-rente' ? 3 : c ? 6 : 8, respiro = !c ? 9 : c === 'fo-junto' ? 7 : 5;
    ex.style.setProperty('--ge', MENOR + 'px'); ex.style.marginBottom = '0px';
    const t = partes.map((e) => tintaDe(e, k)), falta = Math.max(0, ...t.map((x, i) => (i ? respiro - (x.cima - t[i - 1].baixo) / k : 0)));
    // o cartão ocupa linhas inteiras da folha: embaixo dele ela volta para a pauta
    const longe = Math.ceil(cola()), h = ex.offsetHeight + longe - (c === 'fo-rente' ? 20 : 0), tem = h + d.clientHeight - pe.offsetHeight - ult.offsetTop - ult.offsetHeight - 2, H = Math.floor(tem / PAUTA) * PAUTA, g = Math.min(MAIOR, Math.floor((MENOR + (H - 1 - h) / lis.length) * 2) / 2);
    if (c !== 'fo-rente' && g < (c === 'fo-cheia' ? MENOR : MENOR + falta)) continue;
    ex.style.setProperty('--ge', Math.max(MENOR, g) + 'px'); ex.style.marginBottom = longe + (PAUTA - ((ex.offsetHeight + longe + (c === 'fo-rente' ? 10 : 0)) % PAUTA)) % PAUTA + 'px'; if (d.scrollHeight > d.clientHeight + 1) ex.style.marginBottom = '0px'; break;
  }
}
