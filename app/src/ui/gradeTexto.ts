/* TEXTO NA GRADE DO CADERNO (aprovado pelo dono em 27/11/2026, variante compacta; estilo em estilo/grade-texto.css).
   O CSS põe cada título em quadrados inteiros (48 px) e cada texto de apoio em meios quadrados (24 px), com a base
   das letras na linha. O que o CSS não sabe é onde cada bloco começa: depois de um texto de uma linha, de abas ou de um
   cartão de altura qualquer, o próximo bloco começaria fora da linha. Aqui, a cada mudança de tela ou de tamanho, o
   topo de cada título, texto e bloco do conteúdo é levado a uma linha desenhada do quadriculado, guardando uma folga
   mínima do que vem antes (ver abaixo). Títulos e textos vão sempre para a linha do quadro (48 px); cartões e outros
   blocos, para a linha do quadro ou para a meia linha (24 px). Liga a classe `grade-texto` no <html> (o CSS depende dela). */

export const SELETOR_TITULO = '.titulo-pag h1, .tema-cab h1, .in-cab h1, .in-mats > .in-sec-tit, .conteudo > .secao:not(.bloco, .tp-bloco) > .sec-tit, .pag-estreita > .secao:not(.bloco, .tp-bloco) > .sec-tit, .vazio h3, .hj-como h2, .conteudo > .mat-cab .tit-mat';
export const SELETOR_TEXTO = '.titulo-pag .sub, .tema-cab .sub, .conteudo > .migalhas, .pag-estreita > .migalhas, .in-cab p, .fr-frase, .vazio p, .hj-como p, .conteudo > p.fraco';
/** blocos de cada tela: os filhos da coluna de conteúdo (e da coluna estreita da escada, que fica dentro dela) */
const SELETOR_BLOCOS = ':scope > *, :scope > .pag-estreita > *';
const PASSO = 48;
const FOLGA_MIN = 8;

/** Irmão anterior/seguinte que conta para a grade: pula o que está marcado `data-gt-fora` (fica fora do fluxo dos blocos,
 * como o botão da região ao lado do título do conteúdo no celular, proposta 5 de 02/12/2026). */
function irmao(el: Element, antes: boolean): HTMLElement | null {
  let x = antes ? el.previousElementSibling : el.nextElementSibling;
  while (x && x.hasAttribute('data-gt-fora')) x = antes ? x.previousElementSibling : x.nextElementSibling;
  return x as HTMLElement | null;
}

const mexidos = new Map<HTMLElement, [string, string, string]>();
const guarda = (el: HTMLElement) => { if (!mexidos.has(el)) mexidos.set(el, [el.style.marginTop, el.style.marginBottom, el.style.display]); };

/** onde termina o que se vê de um bloco: sem fundo/borda/padding embaixo, é o fim do último filho (não a margem que ele carrega) */
function fundoVisual(el: HTMLElement): number {
  let x: Element = el;
  for (;;) {
    const s = getComputedStyle(x);
    const ult = x.lastElementChild;
    if (!ult || parseFloat(s.paddingBottom) || parseFloat(s.borderBottomWidth) || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.overflow !== 'visible') break;
    x = ult;
  }
  return x.getBoundingClientRect().bottom;
}

/** Navegador sem `text-box` (Firefox, Chrome antigo): o corte da caixa no topo das maiúsculas e na base da última linha é
 * medido aqui. `--gt-a` (o que sobra acima das maiúsculas) desconta do padding-top (grade-texto.css) e `baixoSobra` (o que
 * sobra abaixo da base) é descontado ao medir a folga do bloco seguinte, para o texto ficar onde ficaria com o corte. */
export const SEM_TRIM = typeof CSS === 'undefined' || !CSS.supports?.('text-box', 'trim-both cap alphabetic');
const baixoSobra = new WeakMap<Element, number>();

function marcaSonda(el: HTMLElement, noFim: boolean): number {
  const s = document.createElement('span');
  s.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  if (noFim) el.appendChild(s); else el.insertBefore(s, el.firstChild);
  const y = s.getBoundingClientRect().top;
  s.remove();
  return y;
}

function medeCorte(el: HTMLElement) {
  if (!el.firstChild) return;
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  if (!r.height) return;
  const cap = document.createElement('span');
  cap.style.cssText = 'position:absolute;visibility:hidden;width:0;height:1cap';
  el.appendChild(cap);
  const capH = cap.getBoundingClientRect().height;
  cap.remove();
  const topoConteudo = r.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop);
  const baseConteudo = r.bottom - parseFloat(cs.borderBottomWidth) - parseFloat(cs.paddingBottom);
  const a = marcaSonda(el, false) - topoConteudo - capH;
  const b = baseConteudo - marcaSonda(el, true);
  el.style.setProperty('--gt-a', `${Math.max(0, a).toFixed(2)}px`);
  baixoSobra.set(el, Math.max(0, b));
}

/** Retrato do que o alinhamento mexe: largura da coluna e posição/altura de cada bloco e texto marcado. Igual ao da última
 *  vez = nada mudou, e refazer as margens só faria a página "pular" no meio do quadro (cada medida forçada conta no CLS;
 *  auditoria da coordenação, 07/12/2026: CLS 3,3 na página da matéria, com as colunas do "Meu progresso" crescendo). */
let ultimoRetrato = '';
function retrato(cont: HTMLElement): string {
  const r = cont.getBoundingClientRect();
  // a origem da grade (topo da coluna principal) em relação à coluna: se mudar, as linhas mudaram de lugar
  const principal = cont.closest('.principal') ?? cont;
  const partes: (string | number)[] = [Math.round(r.width), Math.round(r.left), location.hash, Math.round(principal.getBoundingClientRect().top - r.top), innerWidth];
  for (const el of Array.from(cont.querySelectorAll<HTMLElement>(`:scope > *, ${SELETOR_TITULO}, ${SELETOR_TEXTO}`))) {
    const b = el.getBoundingClientRect();
    partes.push(Math.round(b.top - r.top), Math.round(b.height), Math.round(b.width));
  }
  return partes.join(',');
}

function alinha() {
  if (!document.documentElement.classList.contains('grade-texto')) return;
  const c0 = document.querySelector<HTMLElement>('.conteudo');
  if (c0 && retrato(c0) === ultimoRetrato) return;
  // volta tudo ao original antes de medir (tela nova, largura nova)
  // faixas que rolam de lado (faixa de temas): refazer as margens muda o layout e o encaixe da rolagem as puxava de volta
  // ao começo; guarda a posição e devolve no fim (revisão funcional, 02/12/2026)
  const rolos = Array.from(document.querySelectorAll<HTMLElement>('.conteudo .ft-rolo')).map((r) => [r, r.scrollLeft] as const);
  // as margens voltam ao original; o `display` (flow-root) só volta se o bloco não precisar mais dele: trocar o tipo da
  // caixa e trocar de novo no mesmo quadro recriava o bloco, e o navegador contava como pulo (CLS, auditoria 07/12/2026)
  const antes = new Map(mexidos);
  for (const [el, [mt, mb]] of antes) { el.style.marginTop = mt; el.style.marginBottom = mb; }
  mexidos.clear();
  const cont = document.querySelector<HTMLElement>('.conteudo');
  // sem ancoragem da rolagem enquanto mede: com a página rolada, o navegador mexia na rolagem a cada margem trocada e as
  // medidas saíam erradas (blocos fora da grade depois de mudar a largura; revisão de design, 07/12/2026)
  const ancoras = [document.documentElement, document.body, cont?.closest<HTMLElement>('.principal')].filter((x): x is HTMLElement => !!x);
  const ancoraAntes = ancoras.map((x) => x.style.overflowAnchor);
  for (const x of ancoras) x.style.overflowAnchor = 'none';
  const devolve = () => {
    for (const [el, [, , di]] of antes) {
      const novo = mexidos.get(el);
      if (novo) novo[2] = di; else el.style.display = di;
    }
  };
  if (!cont) { devolve(); ancoras.forEach((x, i) => { x.style.overflowAnchor = ancoraAntes[i]; }); return; }
  try { alinhaBlocos(cont); devolve(); } finally {
    for (const [r, x] of rolos) if (Math.abs(r.scrollLeft - x) > 0.5) r.scrollTo({ left: x, behavior: 'instant' });
    ultimoRetrato = retrato(cont);
    ancoras.forEach((x, i) => { x.style.overflowAnchor = ancoraAntes[i]; });
  }
}

function alinhaBlocos(cont: HTMLElement) {
  const marcados = Array.from(cont.querySelectorAll<HTMLElement>(`${SELETOR_TITULO}, ${SELETOR_TEXTO}`));
  if (SEM_TRIM) for (const m of marcados) medeCorte(m);
  const alvos = new Set<HTMLElement>();
  for (const f of Array.from(cont.querySelectorAll<HTMLElement>(SELETOR_BLOCOS))) alvos.add(f);
  for (const m of marcados) {
    alvos.add(m);
    const prox = irmao(m, false);
    if (prox) alvos.add(prox);
  }
  // ordem do documento: cada ajuste só mexe no que vem depois
  const lista = Array.from(alvos).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  // a mesma origem da grade desenhada (grade-texto.css): topo da coluna principal + barra do topo + meia linha
  const principal = cont.closest('.principal') ?? cont;
  const raizCs = getComputedStyle(document.documentElement);
  // medida de novo a cada bloco: com a página rolada, o navegador corrige a rolagem enquanto as margens mudam (ancoragem
  // da rolagem) e uma origem medida só no começo ficava velha (blocos fora da grade ao mudar a largura; revisão 07/12/2026)
  const topoBarra = parseFloat(raizCs.getPropertyValue('--topo')) + PASSO / 2; // --gt-topo = meia linha
  const origemAgora = () => principal.getBoundingClientRect().top + topoBarra;
  const passoBloco = PASSO / 2; // blocos: na linha ou na meia linha (variante compacta aprovada pelo dono)
  for (const el of lista) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.display === 'contents' || cs.position === 'absolute' || cs.position === 'fixed' || cs.position === 'sticky') continue;
    if (el.matches(SELETOR_CENTRADO)) continue; // fica no meio dos vizinhos (centraFaixa), não na linha
    // `data-gt-livre`: o bloco segue a margem do CSS, sem ir para a linha (tela do conteúdo no celular, proposta 5 de
    // 02/12/2026: o "Começar" inteiro na primeira tela; o título continua na linha, e o resto vem em passos de 24 px dele)
    if (el.hasAttribute('data-gt-livre')) continue;
    const pai = el.parentElement!;
    const pcs = getComputedStyle(pai);
    const fluxo = pcs.display === 'block' || pcs.display === 'flow-root' || pcs.display === 'list-item';
    // o topo de tudo vai para uma linha desenhada. Folga mínima até o que se vê do bloco anterior: texto de apoio, 0
    // (entra no quadrado logo abaixo do título); título, cartões e outros blocos, 8 px (um título que vem depois de um
    // apoio de uma linha entra no quadrado seguinte; depois de um apoio de duas linhas, pula um quadrado)
    const ehTexto = el.matches(SELETOR_TEXTO);
    const primeiro = el.firstElementChild;
    const comecaPorTitulo = el.matches(SELETOR_TITULO) || (!!primeiro && primeiro.matches(SELETOR_TITULO));
    const temAnterior = !!irmao(el, true);
    const folgaMin = ehTexto || !temAnterior ? 0 : FOLGA_MIN;
    const passo = ehTexto || comecaPorTitulo ? PASSO : passoBloco;
    for (let volta = 0; volta < 3; volta++) {
      const r = el.getBoundingClientRect();
      if (!r.height) break;
      const origem = origemAgora();
      const resto = (((r.top - origem) % passo) + passo) % passo;
      if (resto < 0.5 || resto > passo - 0.5) break;
      const ant = irmao(el, true);
      const base = ant ? fundoVisual(ant) - (baixoSobra.get(ant) ?? 0) : pai.getBoundingClientRect().top + parseFloat(pcs.paddingTop) + parseFloat(pcs.borderTopWidth);
      const folga = r.top - base;
      const delta = folga - resto >= folgaMin - 0.5 && (ehTexto || comecaPorTitulo || resto < passo - resto) ? -resto : passo - resto;
      guarda(el);
      if (fluxo && ant) {
        // no fluxo de bloco as margens se somam pelo maior (colapso): zera a de baixo do anterior e põe o espaço todo aqui
        guarda(ant);
        ant.style.marginBottom = '0px';
        // a margem do último filho do anterior também "vaza" e se soma pelo maior: o anterior passa a contê-la
        if (getComputedStyle(ant).display === 'block') ant.style.display = 'flow-root';
        el.style.marginTop = `${r.top - ant.getBoundingClientRect().bottom + delta}px`;
      } else {
        el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + delta}px`;
      }
    }
  }
  for (const f of Array.from(cont.querySelectorAll<HTMLElement>(`:scope > ${SELETOR_CENTRADO}`))) centra(f);
}

/** Faixa de temas da matéria (dono, 29/11): os cartões ficam no meio, com o mesmo vão até a capa (em cima) e até o
 * bloco de baixo. O bloco de baixo continua na linha da grade; só a faixa desce ou sobe dentro do vão. */
const SELETOR_CENTRADO = '.faixa-temas';
function centra(f: HTMLElement) {
  const ant = f.previousElementSibling as HTMLElement | null;
  const prox = f.nextElementSibling as HTMLElement | null;
  if (!ant || !prox) return;
  // primeiro fixa o que muda a medida (margens que vazam e se somam), depois mede
  guarda(f); guarda(prox); guarda(ant);
  ant.style.marginBottom = '0px';
  if (getComputedStyle(ant).display === 'block') ant.style.display = 'flow-root';
  // o bloco de baixo pode ser só um invólucro cuja margem de cima se soma pelo maior com a do primeiro filho (tela do
  // conteúdo: .pag-estreita > .migalhas, onde a margem que leva as migalhas à linha fica no filho). Aí mexer na margem do
  // invólucro não move nada e a faixa ficava fora do meio (37 px acima, 56 abaixo). Passa a margem somada para o
  // invólucro e zera a dos filhos: o desenho não muda, e o ajuste abaixo passa a valer.
  let fim: HTMLElement = prox;
  const cadeia: HTMLElement[] = [];
  for (;;) {
    const s = getComputedStyle(fim);
    const filho = fim.firstElementChild as HTMLElement | null;
    if (s.display !== 'block' || parseFloat(s.paddingTop) || parseFloat(s.borderTopWidth) || !filho) break;
    const fs = getComputedStyle(filho);
    if (fs.display === 'none' || fs.display === 'contents' || fs.display.startsWith('inline') || fs.position === 'absolute' || fs.position === 'fixed' || fs.float !== 'none') break;
    cadeia.push(filho);
    fim = filho;
  }
  if (cadeia.length) {
    const margens = [prox, ...cadeia].map((e) => parseFloat(getComputedStyle(e).marginTop));
    if (margens.every((v) => v >= 0)) {
      const soma = Math.max(...margens);
      for (const c of cadeia) { guarda(c); c.style.marginTop = '0px'; }
      prox.style.marginTop = `${soma}px`;
    }
  }
  // a fila dos cartões, sem o levantar de um cartão sob o mouse (transform): a caixa de conteúdo do rolo
  const rolo = f.querySelector<HTMLElement>('.ft-rolo');
  if (!rolo) return;
  const rr = rolo.getBoundingClientRect();
  if (!rr.height) return;
  const rcs = getComputedStyle(rolo);
  const topo = rr.top + parseFloat(rcs.paddingTop) + parseFloat(rcs.borderTopWidth);
  const fundo = rr.bottom - parseFloat(rcs.paddingBottom) - parseFloat(rcs.borderBottomWidth);
  const acima = topo - fundoVisual(ant);
  const abaixo = prox.getBoundingClientRect().top - fundo;
  const d = (abaixo - acima) / 2;
  if (Math.abs(d) < 0.5) return;
  f.style.marginTop = `${parseFloat(getComputedStyle(f).marginTop) + d}px`;
  prox.style.marginTop = `${parseFloat(getComputedStyle(prox).marginTop) - d}px`;
}

export function iniciaGradeTexto() {
  document.documentElement.classList.add('grade-texto');
  if (SEM_TRIM) document.documentElement.classList.add('gt-sem-trim');
  let pedido = 0;
  const agenda = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; alinha(); }); };
  // bloco que entrou ou mudou de tamanho: alinha já, antes de a tela ser pintada (o observador roda antes da pintura),
  // para o bloco nunca aparecer um quadro fora da grade e depois pular (CLS; auditoria da coordenação, 07/12/2026).
  // O retrato em alinha() impede repetição quando nada mudou.
  const ja = () => { if (pedido) { cancelAnimationFrame(pedido); pedido = 0; } alinha(); };
  const raiz = document.getElementById('raiz');
  // mudanças só dentro da faixa de temas (setas que aparecem e somem ao rolar) não mexem na altura de nada: não realinha,
  // para não interromper a rolagem da faixa (revisão 02/12)
  const soNaFaixa = (ms: MutationRecord[]) => ms.every((m) => { const t = m.target instanceof Element ? m.target : m.target.parentElement; return !!t?.closest('.faixa-temas'); });
  if (raiz) new MutationObserver((ms) => { if (!soNaFaixa(ms)) ja(); }).observe(raiz, { childList: true, subtree: true, characterData: true });
  const ro = new ResizeObserver(agenda);
  const observa = () => { const c = document.querySelector('.conteudo'); if (c) ro.observe(c); };
  new MutationObserver(observa).observe(document.body, { childList: true, subtree: true });
  // largura nova: mede tudo de novo, mesmo que o retrato pareça igual (a medida no meio da mudança, com a página rolada,
  // deixava os blocos fora da grade; revisão de design, 07/12/2026)
  addEventListener('resize', () => { ultimoRetrato = ''; agenda(); });
  // entradas animadas (translateY) mudam a medida enquanto rodam: mede de novo quando terminam
  document.addEventListener('animationend', agenda, true);
  // as próprias margens que este alinhamento escreve não contam: com "reduzir movimento" toda mudança vira uma transição
  // curtíssima, e o fim dela pedia outro alinhamento, sem parar (CLS de 1,4 no Perfil, auditoria de 07/12/2026)
  document.addEventListener('transitionend', (e) => { if (!/^(margin|padding)/.test(e.propertyName)) agenda(); }, true);
  document.fonts?.ready.then(agenda);
  agenda();
}
