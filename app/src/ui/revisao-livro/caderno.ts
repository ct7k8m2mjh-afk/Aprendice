/**
 * CADERNO da revisão em livro: o exemplo resolvido à mão, uma passagem por clique. Cada pedaço da conta (separado por
 * " = ") é escrito da esquerda para a direita, com a ponta da caneta à frente; o que se simplifica é riscado e o valor
 * novo aparece em cima ou embaixo, na caneta de correção; a resposta ganha o sublinhado no fim.
 * Motor levado do protótipo aprovado (v2.js, criaCaderno). O que é riscado vem dos dados da lição (`passos[].risca`).
 * Com "reduzir movimento" ligado, cada passagem aparece pronta, sem animação.
 */
import { fatiasDaConta, type ExemploLicao, type Mov, type Risca } from '../../logica/revisaoLivro';
import { domLicao } from './TextoLicao';

export interface MotorCaderno {
  el: HTMLElement;
  /** mostra até a passagem i: as anteriores prontas, a i escrita agora (se `anim`), as seguintes em branco; -1 = só o papel */
  ate(i: number, anim: boolean): void;
  /** tudo pronto, sem animação */
  tudo(): void;
  /** escreve o exemplo inteiro de novo, do começo */
  tocaTudo(): void;
  para(): void;
  /** multiplica a duração da escrita ("Rever o exemplo devagar") */
  fator(f: number): void;
}

const esp = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function h(tag: string, cl: string, ...filhos: (Node | string | null | false | undefined)[]): HTMLElement {
  const e = document.createElement(tag);
  if (cl) e.className = cl;
  for (const f of filhos) if (f != null && f !== false) e.append(f);
  return e;
}

/** envolve a n-ésima ocorrência de `texto` (fora do que já foi riscado e do texto só de leitor de tela) num elemento novo */
function envolve(raiz: HTMLElement, texto: string, faz: () => HTMLElement, n = 0): HTMLElement | null {
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  let no: Node | null, k = 0;
  while ((no = w.nextNode())) {
    const t = no as Text;
    if (t.parentElement?.closest('.lv-rk,.lv-rv,.sr')) continue;
    let i = t.nodeValue!.indexOf(texto);
    while (i >= 0) {
      if (k === n) { const alvo = t.splitText(i); alvo.splitText(texto.length); const el = faz(); alvo.parentNode!.replaceChild(el, alvo); el.append(alvo); return el; }
      k++; i = t.nodeValue!.indexOf(texto, i + 1);
    }
  }
  return null;
}

interface Seg { seg: HTMLElement; w: HTMLElement }
interface Linha { li: HTMLElement; segs: Seg[]; spec: Risca; mov?: Mov | null; els: HTMLElement[]; antesEl?: HTMLElement | null }

export function criaCaderno(ex: ExemploLicao, aoMover: (m: Mov) => void): MotorCaderno {
  let ficha = 0, fator = 1;
  const fazSeg = (texto: string): Seg => {
    const seg = h('span', 'lv-seg', ...domLicao(texto, true));
    const w = h('span', 'lv-segw', seg, (() => { const p = h('i', 'lv-pena'); p.setAttribute('aria-hidden', 'true'); return p; })());
    return { seg, w };
  };
  const linhas: Linha[] = ex.passos.map((p, i) => {
    const segs = fatiasDaConta(p.conta).map(fazSeg);
    const conta = h('div', 'lv-conta lv-mao', ...segs.map((s) => s.w));
    const n = h('span', 'lv-n', String(i + 1)); n.setAttribute('aria-hidden', 'true');
    const li = h('li', 'lv-passo', h('div', 'lv-faz', n, h('span', 'lv-t', ...domLicao(p.faz))), conta);
    return { li, segs, spec: p.risca || {}, mov: p.mov, els: [] };
  });
  linhas.forEach((l) => {
    const { itens, seg, antes } = l.spec;
    if (itens && l.segs[seg || 0]) {
      l.els = itens.map(([t, v, pos, n]) => {
        const e = envolve(l.segs[seg || 0].seg, t, () => h('span', 'lv-rk'), n || 0);
        if (e && v) { e.append(h('i', 'lv-rv ' + (pos ? 'lv-' + pos : ''), v)); l.li.classList.add('lv-tem-rv'); }
        return e;
      }).filter((e): e is HTMLElement => !!e);
    }
    if (antes) { const alvo = linhas[antes.passo]?.segs[antes.seg]; if (alvo) l.antesEl = envolve(alvo.seg, antes.t, () => h('span', 'lv-rk lv-longo')); }
  });
  const rs = fazSeg(ex.resposta), resp = h('span', 'lv-mao lv-resp', rs.w);
  const respEl = h('div', 'lv-cad-resp', h('span', 'lv-rt', 'Resposta'), resp);
  const btDeNovo = h('button', 'lv-mini', 'Escrever de novo') as HTMLButtonElement; btDeNovo.type = 'button';
  const el = h('div', 'lv-caderno',
    h('div', 'lv-cad-topo', h('span', 'lv-rt', 'Exemplo resolvido'), btDeNovo),
    h('p', 'lv-cad-enun', ...domLicao(ex.enunciado)),
    h('ol', 'lv-cad-passos', ...linhas.map((l) => l.li)), respEl);

  const pronta = (l: Linha) => { l.li.classList.add('lv-on'); l.segs.forEach((s) => { s.seg.classList.add('lv-on', 'lv-feito'); s.w.classList.remove('lv-escrevendo'); }); l.els.forEach((e) => e.classList.add('lv-on')); l.antesEl?.classList.add('lv-on'); };
  const limpa = (l: Linha) => { l.li.classList.remove('lv-on'); l.segs.forEach((s) => { s.seg.classList.remove('lv-on', 'lv-feito'); s.w.classList.remove('lv-escrevendo'); }); l.els.forEach((e) => e.classList.remove('lv-on')); l.antesEl?.classList.remove('lv-on'); };
  const respPronta = () => { respEl.classList.add('lv-on'); rs.seg.classList.add('lv-on', 'lv-feito'); rs.w.classList.remove('lv-escrevendo'); resp.classList.add('lv-sub'); };
  const respLimpa = () => { respEl.classList.remove('lv-on'); rs.seg.classList.remove('lv-on', 'lv-feito'); rs.w.classList.remove('lv-escrevendo'); resp.classList.remove('lv-sub'); };
  const semAnim = (fn: () => void) => { el.classList.add('lv-zerando'); fn(); void el.offsetWidth; el.classList.remove('lv-zerando'); };

  async function escreve(s: Seg) {
    const d = Math.round(Math.min(1100, Math.max(260, s.seg.offsetWidth * 5.2)) * fator);
    s.w.style.setProperty('--d', d + 'ms'); void s.w.offsetWidth;
    s.seg.classList.add('lv-on'); s.w.classList.add('lv-escrevendo');
    await esp(d + 50);
    s.w.classList.remove('lv-escrevendo');
    if (s.seg.classList.contains('lv-on')) s.seg.classList.add('lv-feito');
  }
  async function escreveLinha(l: Linha, eu: number): Promise<boolean> {
    const ok = () => eu === ficha;
    if (l.antesEl) { l.antesEl.classList.add('lv-on'); await esp(520 * fator); if (!ok()) return false; }
    l.li.classList.add('lv-on'); await esp(260); if (!ok()) return false;
    if (l.mov) aoMover(l.mov);
    for (const [k, s] of l.segs.entries()) {
      await escreve(s); if (!ok()) return false;
      if (l.els.length && (l.spec.seg || 0) === k) {
        await esp(260 * fator);
        for (const e of l.els) { if (!ok()) return false; e.classList.add('lv-on'); await esp(520 * fator); }
        await esp(200);
      } else await esp(150 * fator);
      if (!ok()) return false;
    }
    return true;
  }
  async function escreveResp(eu: number) { respEl.classList.add('lv-on'); await esp(300); if (eu !== ficha) return; await escreve(rs); if (eu === ficha) resp.classList.add('lv-sub'); }

  async function ate(i: number, anim: boolean) {
    const eu = ++ficha, ultima = i === linhas.length - 1;
    semAnim(() => { linhas.forEach((l, j) => { if (j < i) pronta(l); else limpa(l); }); respLimpa(); });
    if (i < 0) return;
    if (!anim || reduz()) { semAnim(() => { pronta(linhas[i]); if (ultima) respPronta(); }); if (anim && linhas[i].mov) aoMover(linhas[i].mov!); return; }
    if (!(await escreveLinha(linhas[i], eu))) return;
    if (ultima) { await esp(420 * fator); if (eu === ficha) await escreveResp(eu); }
  }
  function tudo() { ficha++; semAnim(() => { linhas.forEach(pronta); respPronta(); }); }
  async function tocaTudo() {
    const eu = ++ficha;
    semAnim(() => { linhas.forEach(limpa); respLimpa(); });
    if (reduz()) { tudo(); return; }
    for (const l of linhas) { if (!(await escreveLinha(l, eu))) return; await esp(450); if (eu !== ficha) return; }
    await escreveResp(eu);
  }
  btDeNovo.addEventListener('click', () => { void tocaTudo(); });
  return { el, ate: (i, anim) => { void ate(i, anim); }, tudo, tocaTudo: () => { void tocaTudo(); }, para() { ficha++; }, fator(f) { fator = f; } };
}
