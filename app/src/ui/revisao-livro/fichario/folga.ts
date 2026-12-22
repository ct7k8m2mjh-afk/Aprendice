/**
 * FICHÁRIO: a distribuição das linhas de uma folha, medida na tela (levada do protótipo aprovado, m2b/app.js, `folga`).
 * A folha tem um número inteiro de pautas (32px). Depois de desenhada, este passo decide o que cabe nela, sempre em
 * pautas inteiras e nesta ordem: a figura do ciclo cresce o que der; o texto aperta se a folha não couber; entram os
 * blocos opcionais (.lv-opc) pela prioridade; fica uma pauta em branco antes do pé; por fim, as pautas em branco
 * (.lv-folga). Nenhuma faixa vazia passa de 5 pautas (regra R3 do caderno).
 * Só mexe em `display`, classes e alturas de elementos que o React não controla por `style`: a cada desenho novo ele
 * começa do zero (`limpa`).
 */
import type { Mov } from '../../../logica/revisaoLivro';
import { criaCiclo, type MotorCiclo, type OpCiclo } from '../figuras/ciclo';

export const PA = 32;

/** As medidas da mesa: a folha tem K pautas inteiras. Janela baixa (até 720px de altura): a 1.ª linha sobe 12px, a mesa
 *  encosta mais no topo e no pé, e o cabeçalho de folha fica numa pauta só. */
export interface Medidas { K: number; H: number; Wf: number; y0: number; baixa: boolean; top: number; estreito: boolean; w: number; h: number }
export function medidas(w: number, h: number): Medidas {
  const mainH = h - 56, baixa = h <= 720, y0 = baixa ? 36 : 48, base = y0 + 18;
  const K = Math.max(11, Math.floor((mainH - (baixa ? 32 : 54) - base) / PA)), H = base + PA * K;
  const Wf = Math.max(430, Math.floor((Math.min(w, 1500) - 44 - 58) / 2));
  return { K, H, Wf, y0, baixa, top: Math.max(baixa ? 14 : 22, Math.floor((mainH - H) / 2) - 2), estreito: Wf < 620, w, h };
}

export const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** seletor com as classes do livro: ".opc.pre" vira ".lv-opc.lv-pre" */
export const sel = (s: string) => s.replace(/\.([a-zA-Z])/g, '.lv-$1');
export const um = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode): T | null => r.querySelector<T>(sel(s));
export const todos = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode): T[] => [...r.querySelectorAll<T>(sel(s))];
const tem = (e: Element, c: string) => e.classList.contains('lv-' + c);
const poe = (e: Element, ...c: string[]) => e.classList.add(...c.map((x) => 'lv-' + x));
const tira = (e: Element, ...c: string[]) => e.classList.remove(...c.map((x) => 'lv-' + x));

/** A figura que a folha da direita mostra e o que ela faz ao chegar. */
export interface InfoFigura {
  cena: string; folhaB: boolean;
  /** muda quando a figura é outra (outra parada, ou a folha do exemplo): aí ela toca do começo */
  chave: string;
  /** na folha do exemplo, o ângulo do passo do exemplo */
  angEx: number | null;
  op: Partial<OpCiclo>;
  /** o movimento do parágrafo da vez */
  mov: Mov | null;
}
/** A figura que está na tela (guardada entre um desenho e outro, para a refeita continuar o que a anterior fazia). */
export interface FiguraViva { atual: MotorCiclo | null; chave: string }

export interface CtxFolga {
  M: Medidas;
  figura?: InfoFigura | null;
  viva?: FiguraViva;
  /** passo a passo: os blocos de apoio desta folha são os do passo mais cheio dela (o texto não pula de um passo para o outro) */
  fixa?: string[] | null;
}

/** A folha passa da altura dela? Enquanto a folha entra (o movimento curto de encaixe desloca o conteúdo alguns px para
 *  baixo), esse deslocamento não conta como texto sobrando. */
export function transborda(rola: HTMLElement): boolean {
  const cont = rola.firstElementChild, t = cont ? getComputedStyle(cont).transform : 'none';
  const dy = t && t !== 'none' ? Math.max(0, Math.ceil(new DOMMatrixReadOnly(t).m42)) : 0;
  return rola.scrollHeight - dy > rola.clientHeight + 1;
}

/** o link cabe ao lado dos botões? (nada cortado: o botão e o link inteiros, na mesma linha) */
function cabeJunto(pe: HTMLElement): boolean {
  const cx = um('.pe-cx', pe), b = cx && um('.acoes', cx), i = cx && um('.pe-lk', cx), lk = i && (i.firstElementChild as HTMLElement | null);
  if (!cx || !b || !i || !lk) return true;
  return b.scrollWidth <= b.clientWidth + .5 && lk.scrollWidth <= i.clientWidth + .5 && i.clientWidth > 0;
}
/** pé "junto": o link ao lado dos botões, nas mesmas duas pautas; só fica assim se couber inteiro */
function tentaJunto(f: HTMLElement): boolean {
  const pe = um('.pe', f), cx = pe && um('.pe-cx', pe);
  if (!pe || !cx) return false;
  poe(cx, 'junto');
  if (cabeJunto(pe)) { f.dataset.pe = 'junto'; return true; }
  tira(cx, 'junto'); f.dataset.pe = 'separado';
  return false;
}

/** desfaz o que a medida anterior deixou na folha */
function limpa(f: HTMLElement, cont: HTMLElement) {
  delete f.dataset.pe;
  tira(cont, 'aperta1', 'aperta2', 'aperta3', 'guarde-junto');
  todos('.pe-cx', cont).forEach((e) => tira(e, 'junto'));
  // (o React reaproveita a linha: uma pauta que era opcional e ficou de fora pode voltar como fixa, e precisa aparecer)
  todos('.v1', cont).forEach((e) => { e.style.height = ''; e.style.display = ''; });
  todos('.folga,.opc,.sep-pre', cont).forEach((e) => { e.style.display = ''; tira(e, 'v1-fim'); });
  todos('.pts', cont).forEach((e) => tira(e, 'n1', 'n2'));
  todos('.txt', cont).forEach((e) => { tira(e, 'txt-solto', 'n2'); poe(e, 'txt-rec'); });
  todos<HTMLTextAreaElement>('.palp', cont).forEach((p) => { const n0 = p.dataset.n0 || '2'; p.style.setProperty('--n', n0); p.rows = +n0; });
  todos('.fig-c', cont).forEach((e) => { e.style.display = ''; const d = e.nextElementSibling as HTMLElement | null; if (d && d.dataset.eraFolga) { poe(d, 'folga'); delete d.dataset.eraFolga; } });
  todos('.f-form', cont).forEach((e) => { e.style.paddingRight = ''; e.style.textAlign = ''; });
  todos('.pt', cont).forEach((e) => { e.style.marginTop = ''; });
}

/** pontos do tópico: o que termina numa linha só de denominador já tem o seu respiro (M5) */
function pontosDen(cont: HTMLElement) {
  const pts = um('.pts', cont);
  if (!pts) return;
  const itens = todos('.pt', pts);
  itens.forEach((li) => {
    const r = li.getBoundingClientRect(); let fim = r.top;
    const tw = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); let no: Node | null;
    while ((no = tw.nextNode())) {
      const pai = (no as Text).parentElement;
      if (!(no as Text).nodeValue!.trim() || !pai || pai.closest('.frac,.sr,' + sel('.t-ptn'))) continue;
      const rg = document.createRange(); rg.selectNodeContents(no);
      for (const q of rg.getClientRects()) if (q.width) fim = Math.max(fim, q.bottom);
    }
    li.classList.toggle('lv-den', Math.ceil((fim - r.top - 1) / PA) < Math.round(r.height / PA));
  });
  const ant = itens.slice(0, -1), nd = ant.filter((li) => !tem(li, 'den')).length;
  pts.dataset.folga1 = String(nd); pts.dataset.folga2 = String(2 * nd + (ant.length - nd));
}

/** Os vãos de um tópico sem lição que podem crescer: entre um ponto e o outro, e as pautas em branco dos blocos. A pauta em
 *  branco que ficou por último não conta: ela já faz parte do vazio do fim da folha. */
interface Vao { n: () => number; cresce: () => void }
function vaosDoTopico(cont: HTMLElement): Vao[] {
  let ult = um('.enche', cont)?.previousElementSibling as HTMLElement | null;
  while (ult && !ult.offsetHeight) ult = ult.previousElementSibling as HTMLElement | null;
  const v1 = todos('.v1', cont).filter((e) => e !== ult && !!e.offsetParent && !!e.offsetHeight && !e.closest(sel('.ficha')));
  const pt = todos('.pt', cont).filter((e) => !!e.previousElementSibling);
  return [
    ...v1.map((e) => ({ n: () => Math.round(e.offsetHeight / PA), cresce: () => { e.style.height = (e.offsetHeight + PA) + 'px'; } })),
    ...pt.map((e) => { const n = () => Math.round(parseFloat(getComputedStyle(e).marginTop) / PA); return { n, cresce: () => { e.style.marginTop = (n() + 1) * PA + 'px'; } }; }),
  ];
}

export function folga(f: HTMLElement, c: CtxFolga, rec = false): void {
  const cont = um('.cont', f), enche = cont && um('.enche', cont), rola = cont?.parentElement;
  if (!cont || !enche || !rola) return;
  if (!rec) { limpa(f, cont); pontosDen(cont); if (c.M.baixa && um('.pe-cx', cont)) tentaJunto(f); }
  const passa = () => transborda(rola);
  const sobra = () => (passa() ? -1 : Math.floor((enche.getBoundingClientRect().height + .5) / PA));
  const pri = (e: HTMLElement) => +(e.dataset.pri || 5), porPri = (a: HTMLElement, b: HTMLElement) => pri(a) - pri(b);
  const some = (e: HTMLElement) => { e.style.display = 'none'; }, volta = (e: HTMLElement) => { e.style.display = ''; };
  const sumido = (e: HTMLElement) => e.style.display === 'none';
  const figEl = cont.querySelector<HTMLElement>('[data-fig]'), figC = figEl?.closest<HTMLElement>(sel('.fig-c')) || null;
  todos('.folga,.opc,.sep-pre', cont).forEach(some);
  // o bloco de antes que é obrigatório fica sempre, com a pauta em branco que o separa do texto
  const sep = um('.sep-pre', cont);
  if (um('.pre[data-obrig]', cont) && sep) volta(sep);
  // uma ficha nunca termina colada no pé. Se a parte fixa da folha termina numa ficha, a figura e os blocos opcionais só
  // crescem ou entram se ainda sobrar a pauta em branco antes do pé
  const ehCaixa = (e: Element | null) => !!e && (e.matches(sel('.ficha')) || (!!e.lastElementChild && e.lastElementChild.matches(sel('.ficha'))));
  let fixo = enche.previousElementSibling as HTMLElement | null;
  while (fixo && fixo.matches(sel('.opc,.folga'))) fixo = fixo.previousElementSibling as HTMLElement | null;
  const minimo = ehCaixa(fixo) ? 1 : 0;

  if (figEl && figC && !sumido(figC) && c.figura && c.viva) {
    const info = c.figura, viva = c.viva, dica = um('.dica-fig', cont);
    const velho = viva.atual, ang0 = velho ? velho.valor() : null, pend = velho ? velho.pendente() : [];
    if (velho) velho.para();
    const nf = todos('.folga', cont).length;
    // da maior para a menor: grande com a leitura embaixo (n de 6 a 3); pequena com a leitura ao lado (n 3 ou 2); pequena sem a
    // dica (o botão vai para a 1.ª linha da leitura). Cada opção é montada e medida (a leitura pode quebrar em mais linhas)
    type Op = { n: number; lado: boolean; semDica?: boolean };
    const ops: Op[] = [...[6, 5, 4, 3].map((k) => ({ n: k, lado: false })), ...[3, 2].map((k) => ({ n: k, lado: true })), ...[3, 2].map((k) => ({ n: k, lado: true, semDica: true }))];
    const monta = (o: Op, ang?: number) => criaCiclo(figEl, { ...info.op, n: o.n, lado: o.lado, semDica: !!o.semDica, cena: info.cena, ang, largura: figEl.clientWidth });
    const mede = (o: Op) => { if (dica) dica.style.display = o.semDica ? 'none' : ''; monta(o, 0).para(); return sobra(); };
    // primeiro a maior que ainda deixa as linhas em branco da folha; se nenhuma deixar, a maior que ainda deixa uma pauta em
    // branco antes dos botões (a ficha não encosta neles); por fim, a maior que cabe
    let cabe = ops.find((o) => mede(o) >= Math.max(nf, minimo)) || ops.find((o) => mede(o) >= minimo);
    // nem a figura pequena deixa a pauta em branco entre a ficha e os botões: o pé fica junto (o link ao lado dos botões, se
    // couber inteiro) e a figura é escolhida de novo
    if (!cabe && !f.dataset.pe && um('.pe-cx', cont) && tentaJunto(f)) { viva.atual = null; folga(f, c, true); return; }
    // janela baixa, folha do exemplo: se nem a figura pequena cabe junto com a ficha e a pauta em branco antes do pé, a figura
    // sai desta folha (ela está na folha do texto da mesma parada) e o exemplo fica inteiro, longe dos botões
    if (!cabe && c.M.baixa && info.folhaB && um('.ficha', cont)) {
      viva.atual = null; viva.chave = ''; figEl.replaceChildren(); some(figC);
      const depois = figC.nextElementSibling as HTMLElement | null;
      if (depois && tem(depois, 'v1') && tem(depois, 'folga')) { tira(depois, 'folga'); depois.dataset.eraFolga = '1'; volta(depois); }
      folga(f, { ...c, figura: null }, true); return;
    }
    if (!cabe) cabe = ops.find((o) => mede(o) >= 0);
    const esc = cabe || ops[ops.length - 1];
    if (dica) dica.style.display = esc.semDica ? 'none' : '';
    const nova = viva.chave !== info.chave;
    let ang: number | null = nova ? null : ang0;
    if (nova && info.angEx != null) ang = ang0 != null && !reduz() ? ang0 : info.angEx;
    const fig = monta(esc, ang != null ? ang : undefined);
    viva.atual = fig;
    // figura nova: toca a cena (na folha do exemplo, vai ao ângulo do exemplo); figura refeita: continua o que faltava
    if (nova) {
      viva.chave = info.chave;
      if (info.angEx != null) { if (ang !== info.angEx) fig.angulo(info.angEx, 900); }
      else if (info.mov) fig.toca(info.mov);
      else if (!reduz()) fig.cena(info.cena);
    } else if (pend.length) fig.toca(pend);
  }
  for (let k = 1; k <= 3 && passa(); k++) { tira(cont, 'aperta' + (k - 1)); poe(cont, 'aperta' + k); }
  if (passa() && um('.gd-rot', cont)) poe(cont, 'guarde-junto');
  const lista = todos('.folga', cont).sort(porPri), grupo = cont.querySelector<HTMLElement>('[data-folga]');
  // a pauta em branco antes do pé fica reservada, a não ser que o último ponto já termine numa linha só de denominador
  const respiroNatural = !!grupo && grupo.nextElementSibling === enche && !!grupo.lastElementChild && tem(grupo.lastElementChild, 'den');
  const caiu = new Set<string>();
  // os blocos de antes da explicação (.lv-pre) trazem junto a pauta em branco que os separa do texto, uma só para todos
  const algumPre = () => todos('.opc.pre, .pre[data-obrig]', cont).some((x) => !sumido(x));
  const fixa = c.fixa || null;
  for (const e of todos('.opc', cont).sort(porPri)) {
    if (e.dataset.cadeia && caiu.has(e.dataset.cadeia)) continue;
    if (fixa && e.closest(sel('.pre')) && e.dataset.bloco && !fixa.includes(e.dataset.bloco)) continue;
    // bloco que só entra se a folha ainda tiver mais de 5 pautas vazias (os tópicos do capítulo seguinte)
    if (e.dataset.seVazio != null && sobra() - vaosDoTopico(cont).reduce((x, v) => x + 4 - v.n(), 0) <= 4) continue;
    // um bloco dentro de outro que ficou de fora não entra
    const pai = e.parentElement?.closest<HTMLElement>(sel('.opc'));
    if (pai && sumido(pai)) continue;
    volta(e);
    const comSep = !!sep && tem(e, 'pre') && sumido(sep);
    if (comSep) volta(sep!);
    if (sobra() < Math.max(+(e.dataset.resp || 0), minimo)) { some(e); if (comSep && !algumPre()) some(sep!); if (e.dataset.cadeia) caiu.add(e.dataset.cadeia); }
  }
  // (depois dos blocos opcionais: na folha direita do tópico, a lista "A seguir neste capítulo" entra antes de os pontos se afastarem)
  if (grupo && tem(grupo, 'pts')) {
    // pontos do tópico: uma pauta em branco depois de cada ponto que não termina em denominador (n1); com mais folha, duas
    // pautas entre os pontos, contando a do denominador (n2). O que ainda sobrar se divide por igual no fim (`vs`, abaixo)
    const livre = sobra() - (respiroNatural ? 0 : 1);
    if (livre >= +(grupo.dataset.folga2 || 0)) poe(grupo, 'n2'); else if (livre >= +(grupo.dataset.folga1 || 0)) poe(grupo, 'n1');
  }
  // a pauta em branco entre os parágrafos só depois dos blocos de apoio; sem lugar, os parágrafos ficam com o recuo de caderno
  if (grupo && !tem(grupo, 'pts') && sobra() - 1 >= +(grupo.dataset.folga || 0)) { tira(grupo, 'txt-rec'); poe(grupo, 'txt-solto', 'n2'); }
  const visivelAntes = (e: Element | null) => { let x = e as HTMLElement | null; while (x && sumido(x)) x = x.previousElementSibling as HTMLElement | null; return x; };
  const antes = visivelAntes(enche.previousElementSibling);
  // sem pauta livre, a pauta em branco que abre o último bloco passa para baixo da caixa; acima dela fica o texto, que a
  // etiqueta da caixa já afasta. Não vale se acima vier outra caixa
  if (antes && ehCaixa(antes) && sobra() < 1 && tem(antes, 'opc') && antes.firstElementChild && tem(antes.firstElementChild, 'v1')) {
    if (!ehCaixa(visivelAntes(antes.previousElementSibling))) poe(antes, 'v1-fim');
  }
  const jaTemRespiro = !!antes && (tem(antes, 'v1') || tem(antes, 'v1-fim') || (!!antes.lastElementChild && tem(antes.lastElementChild, 'v1')) || respiroNatural);
  // mapa: fica mais uma pauta inteira em branco entre a ficha do capítulo e o pé
  let livre = sobra() - (jaTemRespiro ? 0 : 1) - (antes && antes.hasAttribute('data-pe-inteiro') ? 1 : 0);
  // as pautas em branco de um par (as duas da ficha do capítulo) entram juntas, ou nenhuma entra
  for (const e of [...lista.filter((x) => !x.closest(sel('.ficha'))), ...lista.filter((x) => x.closest(sel('.ficha')))]) {
    if (livre <= 0) break;
    // no passo a passo, a pauta em branco acima do exemplo é a do passo mais cheio (o exemplo não sobe no fim)
    if (fixa && e.dataset.fixo && !fixa.includes(e.dataset.fixo)) continue;
    const pai = e.parentElement?.closest<HTMLElement>(sel('.opc'));
    if (pai && sumido(pai)) continue;
    if (e.dataset.par) {
      const par = lista.filter((x) => x.dataset.par === e.dataset.par);
      if (par[0] !== e || livre < par.length) continue;
      par.forEach(volta); livre -= par.length; continue;
    }
    volta(e); livre--;
  }
  // o palpite ganha linhas para escrever: 3 quando sobram duas pautas; na pergunta da parada, até 4
  const palp = um<HTMLTextAreaElement>('.palp', cont);
  const linhasPalp = (n: number) => { palp!.style.setProperty('--n', String(n)); palp!.rows = n; };
  if (palp && livre >= 2 && palp.offsetParent) linhasPalp(livre >= 4 && !palp.closest(sel('.opc')) ? 4 : 3);
  // no passo a passo, os primeiros parágrafos deixam mais folha livre que o último: o palpite, logo abaixo do texto, ganha
  // mais linhas para escrever, até 6, antes de as pautas em branco crescerem
  if (fixa && palp && palp.offsetParent && palp.closest(sel('.opc'))) { let nl = palp.rows; while (sobra() > 4 && nl < 6) linhasPalp(++nl); }
  // página do texto (sem figura nem pé): o que ainda sobra não fica numa faixa vazia só, no fim da folha. As pautas em branco
  // entre os grupos ganham mais uma, uma de cada vez, a menor primeiro, até o fim da folha ter no máximo 4 pautas vazias
  if ((!figEl && !um('.pe', cont)) || cont.querySelector('[data-espalha]')) {
    // no passo a passo, as pautas em branco acima da explicação (ou do começo do exemplo) não crescem: o texto começa
    // sempre na mesma linha, de um passo para o outro
    const inicio = um('.txt', cont) || um('.ex-passo', cont);
    const acima = (e: Element) => !!inicio && !!(inicio.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
    const vis = (e: HTMLElement) => !!e.offsetParent && !!e.offsetHeight && !e.closest(sel('.ficha')) && !(fixa && (e.closest(sel('.opc.pre, .sep-pre, .sep-c')) || acima(e)));
    const grupos = [todos('.v1', cont).filter((e) => e.hasAttribute('data-respiro') && vis(e)), todos('.v1', cont).filter((e) => vis(e) && !e.hasAttribute('data-respiro'))];
// tópico sem lição: o espaço que sobra se divide por igual entre os pontos (e as pautas em branco dos blocos), sempre pelo
    // menor vão, até 4 pautas; se ainda faltar, até 5
    if (um('.pts', cont)) {
      const vs = vaosDoTopico(cont);
      for (const teto of [4, 5]) for (let k = 0; sobra() > 4 && k < 60; k++) {
        const v = vs.filter((x) => x.n() < teto).sort((x, y) => x.n() - y.n())[0];
        if (!v) break;
        v.cresce();
      }
    }
    const menor = (g: HTMLElement[], teto = 4) => g.filter((x) => x.offsetHeight < teto * PA).sort((a, b) => a.offsetHeight - b.offsetHeight)[0];
    for (let k = 0; sobra() > 4 && k < 60; k++) {
      // no passo a passo (o começo da explicação não anda), uma pauta em branco abaixo dele pode chegar a 5, para o fim da
      // folha não ficar com mais vazio que isso (folha C da parada 7, no fim, em 1280)
      const e = grupos.map((g) => menor(g)).find(Boolean) || (fixa && grupos.map((g) => menor(g, 5)).find(Boolean));
      if (!e) break;
      e.style.height = (e.offsetHeight + PA) + 'px';
    }
    // a regra do vazio vale mais: nos passos do exemplo antes do fim da parada, que ainda não têm o "Cuidado" nem o "Guarde",
    // as pautas acima do começo crescem só o que falta para isso. O passo que ainda vai ser explicado guarda o lugar do texto
    // dele, escondido: se ele é o último da folha, as linhas escondidas dele somam ao vazio do fim
    const ocultoFim = () => {
      const u = todos('.ex-passo', cont).filter((x) => x.offsetParent).pop();
      if (!u || !tem(u, 'futuro')) return 0;
      const ub = u.getBoundingClientRect().bottom, tw = document.createTreeWalker(cont, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = tw.nextNode())) {
        const pai = (n as Text).parentElement;
        if (!(n as Text).nodeValue!.trim() || !pai || u.contains(pai) || !pai.offsetParent || getComputedStyle(pai).visibility === 'hidden') continue;
        if (pai.getBoundingClientRect().top > ub - 2) return 0;
      }
      return Math.max(0, Math.round(u.getBoundingClientRect().height / PA) - 1);
    };
    // (só na folha do exemplo; na do texto, o começo da explicação não anda)
    if (fixa && um('.ex-passo', cont) && sobra() + ocultoFim() > 4) {
      // primeiro entra uma pauta em branco que tinha ficado de fora; depois as que estão à vista crescem, uma de cada vez
      for (const e of todos('.v1.folga', cont).filter((x) => sumido(x) && !x.dataset.par && !x.closest(sel('.ficha')) && acima(x) && !(x.parentElement?.closest<HTMLElement>(sel('.opc')) && sumido(x.parentElement.closest<HTMLElement>(sel('.opc'))!)))) {
        if (sobra() + ocultoFim() <= 4) break;
        volta(e); if (sobra() < 0) some(e);
      }
      const g2 = todos('.v1', cont).filter((e) => !!e.offsetParent && !!e.offsetHeight && !e.closest(sel('.ficha')) && acima(e));
      for (let k = 0; sobra() + ocultoFim() > 4 && k < 60; k++) {
        const e = menor(g2);
        if (!e) break;
        e.style.height = (e.offsetHeight + PA) + 'px';
      }
    }
  }
}

/** Depois da distribuição: a fórmula da ficha não passa por baixo de "Levar para a véspera" (se a letra chega a menos de
 *  12px do botão, ela se centra no espaço à esquerda dele; se nem assim couber, encosta à esquerda), e a folha que rola
 *  ganha o aviso "mais abaixo". */
export function arremata(raiz: HTMLElement): void {
  todos('.ficha', raiz).forEach((fi) => {
    const bt = um('.acao', fi), ff = um('.f-form', fi), mm = ff && um('.mao', ff);
    if (!bt || !ff || !mm || !ff.offsetParent) return;
    const B = bt.getBoundingClientRect(), r = mm.getBoundingClientRect();
    if (r.right < B.left - 12) return;
    const F = ff.getBoundingClientRect();
    if (r.width <= B.left - 12 - F.left) ff.style.paddingRight = Math.ceil(F.right - B.left + 12) + 'px'; else ff.style.textAlign = 'left';
  });
  // janela baixa: o cabeçalho de uma pauta só não corta nome. Se o tópico não couber ao lado do capítulo, ele sai (é o título,
  // logo abaixo)
  todos('.cab-1', raiz).forEach((c) => {
    c.classList.remove('lv-so-cap');
    if (todos('.cab-c .l', c).some((x) => x.scrollWidth > x.clientWidth + 1)) c.classList.add('lv-so-cap');
  });
  // no cabeçalho de duas pautas, o nome comprido do capítulo ganha a largura que sobra na coluna da matéria
  todos('.cab:not(.cab-1)', raiz).forEach((c) => {
    c.classList.remove('lv-justo');
    if (todos('.cab-c .l', c).some((x) => x.scrollWidth > x.clientWidth + 1)) c.classList.add('lv-justo');
  });
  // nos pontos do tópico, a fórmula é uma caixa que não quebra; a que não cabe na folha quebra nos respiros do "=" e do "+"
  todos('.pt .l, .ant .l, .ficha .l', raiz).forEach((l) => {
    const fs = [...l.querySelectorAll<HTMLElement>('.fm')];
    fs.forEach((f) => f.classList.remove('lv-quebra'));
    if (fs.length && l.scrollWidth > l.clientWidth + 1) fs.filter((f) => f.offsetWidth > l.clientWidth * .6).forEach((f) => f.classList.add('lv-quebra'));
  });
  // uma conta mais larga que a linha inteira quebra só antes de um "=" (nunca depois dele)
  todos('.xp', raiz).forEach((x) => { const pai = x.closest<HTMLElement>('p,' + sel('.l')); x.classList.remove('lv-longa'); if (pai && x.offsetWidth > pai.clientWidth + .5) x.classList.add('lv-longa'); });
  todos('.rola', raiz).forEach((r) => {
    const f = r.parentElement!, pe = um('.pe', r), rolando = transborda(r);
    f.classList.toggle('lv-rolando', rolando); r.tabIndex = rolando ? 0 : -1;
    if (pe) f.style.setProperty('--pe-h', pe.offsetHeight + 'px');
    f.classList.toggle('lv-tem-mais', r.scrollHeight - r.clientHeight - r.scrollTop > 6);
  });
}
