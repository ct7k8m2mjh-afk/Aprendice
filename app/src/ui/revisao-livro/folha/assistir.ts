/**
 * "ASSISTIR" NO EXEMPLO DA PÁGINA: os passos entram um de cada vez e os números andam de uma linha para a outra, com o
 * mesmo motor da resolução animada das questões (logica/motorConta.ts diz de onde cada termo vem; ui/motorAnima.ts move).
 *
 * A conta da página já está desenhada (html.ts). Aqui cada linha é lida do próprio desenho, quebrada nos termos do motor
 * e cada termo ganha uma peça que se move. No fim (ou se o aluno parar) o desenho de antes volta inteiro: a página nunca
 * fica num estado diferente do que os dados dizem. O que o motor não reconhece entra escrito à mão, sem voo.
 */
import { montaRoteiro, tokeniza, type LinhaRot, type Roteiro, type Tok } from '../../../logica/motorConta';
import { animaPasso, type Controle } from '../../motorAnima';

/** um sinal da conta e onde ele está no desenho (letra de um texto ou peça inteira: raiz, letra desenhada) */
interface Sinal { ch: string; no?: Text; de?: number; peca?: Element }
const SOBE: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻', '-': '⁻' };
const txt = (s: Sinal[]) => s.map((x) => x.ch).join('');

/** lê a conta desenhada como o motor a escreve: fração "a/b", raiz "√a", expoente "²" */
function le(no: Node, out: Sinal[] = [], sup = false): Sinal[] {
  if (no.nodeType === Node.TEXT_NODE) {
    [...(no as Text).data].reduce((p, ch) => { out.push({ ch: sup ? SOBE[ch] || ch : ch === '\u2009' ? ' ' : ch, no: no as Text, de: p }); return p + ch.length; }, 0);
    return out;
  }
  const el = no as Element;
  if (el.matches?.('.fo-fr')) {
    const [n, d] = [...el.querySelectorAll(':scope > i')].map((x) => le1(x));
    const par = (s: Sinal[]) => (/[ +−·:]/.test(txt(s).trim()) ? [{ ch: '(' }, ...s, { ch: ')' }] : s);
    out.push(...par(n), { ch: '/', peca: el }, ...par(d));
    return out;
  }
  if (el.matches?.('.fo-rz')) { const v = le1(el, true); out.push({ ch: '√', peca: el }, ...(v.length > 1 && /[ +−·]/.test(txt(v)) ? [{ ch: '(' }, ...v, { ch: ')' }] : v)); return out; }
  if (el.matches?.('br')) { out.push({ ch: '\n' }); return out; }
  if (el.matches?.('svg')) { out.push({ ch: el.nextElementSibling?.textContent || ' ', peca: el }); return out; }
  if (el.matches?.('.sr')) return out;
  el.childNodes.forEach((x) => le(x, out, sup || !!el.matches?.('sup')));
  return out;
}
/** o que está dentro de uma peça (numerador, raiz); `solto`: sem lugar próprio, porque a peça anda inteira */
function le1(el: Element, solto = false): Sinal[] {
  const s: Sinal[] = []; el.childNodes.forEach((x) => le(x, s));
  return solto ? s.map((x) => ({ ch: x.ch })) : s;
}

/** põe as letras [a, b) dentro de uma peça com os atributos do motor */
function embrulha(s: Sinal[], a: number, b: number, dado: Record<string, string>): HTMLElement | null {
  const v = s.slice(a, b).filter((x) => x.no || x.peca);
  if (!v.length) return null;
  const r = document.createRange(), i = v[0], f = v[v.length - 1], sp = document.createElement('span');
  if (i.no) r.setStart(i.no, i.de!); else r.setStartBefore(i.peca!);
  if (f.no) r.setEnd(f.no, f.de! + f.ch.length); else r.setEndAfter(f.peca!);
  // o expoente vai inteiro com a base: a peça não pode cortar o <sup> no meio
  for (const lado of ['start', 'end'] as const) {
    const n = lado === 'start' ? r.startContainer : r.endContainer, sup = (n.nodeType === Node.TEXT_NODE ? n.parentElement : n as Element)?.closest('sup,sub,.fo-nw');
    if (sup && !sup.contains(lado === 'start' ? r.endContainer : r.startContainer)) { if (lado === 'start') r.setStartBefore(sup); else r.setEndAfter(sup); }
  }
  sp.className = 'fo-tk';
  Object.assign(sp.dataset, dado);
  try { r.surroundContents(sp); } catch { return null; }
  return sp;
}
const risca = (el: Element | null) => { if (!el) return; const r = document.createElement('span'); r.className = 'ra-risco'; r.setAttribute('aria-hidden', 'true'); el.appendChild(r); };

/** prepara a conta de um passo: cada termo do motor vira uma peça. Devolve os cortes na ordem (de trás para a frente) */
function prepara(L: LinhaRot, l: number, s: Sinal[], riscos: Set<string>) {
  let p = 0;
  const lugar = L.toks.map((t) => { const a = p; p += t.v.length; return [a, p] as [number, number]; });
  for (let i = L.toks.length - 1; i >= 0; i--) {
    const t = L.toks[i], [a, b] = lugar[i];
    if (t.k === 'esp') continue;
    if (t.k === 'frac') {
      const fr = s.slice(a, b).find((x) => x.ch === '/' && x.peca)?.peca as HTMLElement | undefined;
      if (!fr) { embrulha(s, a, b, { i: String(i) }); continue; }
      const barra = s.findIndex((x, k) => k >= a && x.peca === fr);
      const partes = [...fr.querySelectorAll<HTMLElement>(':scope > i')];
      ([['n', t.nt, a, barra], ['d', t.dt, barra + 1, b]] as [string, Tok[] | undefined, number, number][]).forEach(([q, ts, de, ate], k) => {
        const dentro = s.slice(de, ate).filter((x) => x.no || x.peca); let c = 0;
        const pos = (ts || []).map((x) => { const u = c; c += x.v.length; return [u, c] as [number, number]; });
        if (c === dentro.length) for (let j = pos.length - 1; j >= 0; j--) if (ts![j].k !== 'esp') { const e = embrulha(dentro, pos[j][0], pos[j][1], { s: String(j) }); if (riscos.has(`${l}:${i}:${q}:${j}`)) risca(e); }
        partes[k].dataset.p = q; if (riscos.has(`${l}:${i}:${q}:`)) risca(partes[k]);
      });
      fr.dataset.i = String(i); fr.classList.add('fo-tk', 'frac'); if (riscos.has(`${l}:${i}::`)) risca(fr);
      continue;
    }
    const e = embrulha(s, a, b, { i: String(i) });
    if (riscos.has(`${l}:${i}::`)) risca(e);
  }
}

export interface Sessao { para(): void }
const espera = (ms: number, vivo: () => boolean) => new Promise<boolean>((r) => { setTimeout(() => r(vivo()), ms); });

/** toca o exemplo inteiro. `caixa` = a caixa do exemplo; `aoFim` = terminou sozinho */
export function assiste(caixa: HTMLElement, passos: { faz: string }[], aoFim: () => void): Sessao {
  const lis = [...caixa.querySelectorAll<HTMLElement>('ol > li')], contas = lis.map((li) => li.children[2] as HTMLElement);
  const antes = contas.map((c) => c.innerHTML);
  let vivo = true, ctl: Controle | null = null;
  const fantasmas = document.createElement('div'); fantasmas.className = 'ra-fantasmas'; caixa.appendChild(fantasmas);
  const volta = () => {
    vivo = false; ctl?.cancela();
    contas.forEach((c, i) => { c.innerHTML = antes[i]; });
    lis.forEach((li) => { li.style.visibility = ''; });
    fantasmas.remove(); caixa.classList.remove('fo-tocando');
  };
  // o que está desenhado, lido como conta; o motor monta o roteiro a partir disso
  const sinais = contas.map((c) => { const s: Sinal[] = []; c.childNodes.forEach((x) => le(x, s)); return s; });
  const rt: Roteiro = montaRoteiro({ passos: passos.map((p, i) => ({ faz: p.faz, conta: txt(sinais[i]), porque: '' })) } as unknown as Parameters<typeof montaRoteiro>[0], 'mat');
  // duas linhas no mesmo passo são contas separadas (o teste de cada lado, duas medidas): uma não nasce da outra, então a
  // segunda é escrita. Números só viajam de um passo para o seguinte ou dentro da própria linha
  rt.passos.forEach((p) => p.linhas.forEach((l) => {
    const vizinha = (x: number) => x !== l && p.linhas.includes(x);
    rt.linhas[l].planos = rt.linhas[l].planos.filter((q) => ![...Object.values(q.entradas).flatMap((e) => e.de), ...q.riscos].some((r) => vizinha(r.l)));
  }));
  const riscos = new Set<string>();
  rt.linhas.forEach((L) => L.planos.forEach((p) => p.riscos.forEach((r) => riscos.add(`${r.l}:${r.i}:${r.p || ''}:${r.s ?? ''}`))));
  const linhas: LinhaRot[] = rt.linhas.map((L) => ({ ...L, conta: true, diagrama: undefined, pre: undefined, cruza: undefined, reacao: undefined, nota: undefined, marca: undefined }));
  const roteiro: Roteiro = { ...rt, linhas, passos: rt.passos.map((p) => ({ ...p })) };
  const dono = new Map<number, { conta: HTMLElement; termos: HTMLElement[] }>(), pecas = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-i]')];
  lis.forEach((_, k) => {
    const s = sinais[k], todo = txt(s), ls = rt.passos[k]?.linhas || [];
    // onde cada linha do motor está no texto desenhado
    let de = 0; const onde: [number, number, number][] = [];
    for (const l of ls) { const p = todo.indexOf(linhas[l].texto, de); if (p < 0) break; onde.push([l, p, p + linhas[l].texto.length]); de = p + linhas[l].texto.length; }
    if (onde.length !== ls.length || linhas.some((L) => L.toks.map((t) => t.v).join('') !== L.texto)) {
      // o motor leu outra coisa: a conta deste passo entra escrita, linha por linha, sem voo
      const l = linhas.push({ texto: todo, toks: tokeniza(todo, 'mat'), conta: true, planos: [] }) - 1;
      roteiro.passos[k] = { ...roteiro.passos[k], linhas: [l] };
      let a = 0; const ped = todo.split('\n').map((x) => { const u = a; a += x.length + 1; return [u, u + x.length] as [number, number]; });
      for (let i = ped.length - 1; i >= 0; i--) embrulha(s, ped[i][0], ped[i][1], { i: String(i) });
      dono.set(l, { conta: contas[k], termos: pecas(contas[k]) });
      return;
    }
    // de trás para a frente: cortar uma linha não muda o lugar das que vêm antes
    for (let i = onde.length - 1; i >= 0; i--) {
      const ja = new Set(pecas(contas[k])), [l, a, b] = onde[i];
      prepara(linhas[l], l, s.slice(a, b), riscos);
      dono.set(l, { conta: contas[k], termos: pecas(contas[k]).filter((e) => !ja.has(e)) });
    }
  });
  caixa.classList.add('fo-tocando');
  lis.forEach((li) => { li.style.visibility = 'hidden'; });
  const z = caixa.getBoundingClientRect().width / parseFloat(getComputedStyle(caixa).width) || 1;
  (async () => {
    for (let k = 0; k < lis.length; k++) {
      if (!vivo) return;
      lis[k].style.visibility = '';
      ctl = animaPasso(lis[k], caixa, roteiro, k, 1, { zoom: z, contorno: true, leitura: Math.min(1500, 450 + passos[k].faz.length * 13), linha: (l) => dono.get(l)?.conta || null, termos: (l) => dono.get(l)?.termos || [] });
      if (!(await ctl.fim) || !vivo) return;
      contas[k].querySelectorAll('u.fo-r').forEach((r) => r.classList.add('fo-acesa'));
      if (!(await espera(k < lis.length - 1 ? 650 : 900, () => vivo))) return;
    }
    volta(); aoFim();
  })();
  return { para: volta };
}
