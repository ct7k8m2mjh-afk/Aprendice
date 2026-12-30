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
  // matriz, determinante, número binomial e expoente com fração andam inteiros: para o motor são um sinal só, que ele escreve
  if (el.matches?.('.fo-mz') || (el.matches?.('sup') && el.querySelector('.fo-fr,.fo-rz'))) { out.push({ ch: '▦', peca: el }); return out; }
  if (el.matches?.('br')) { out.push({ ch: '\n' }); return out; }
  if (el.matches?.('svg')) { out.push({ ch: el.nextElementSibling?.textContent || ' ', peca: el }); return out; }
  if (el.matches?.('.sr')) return out;
  // expoente com letra ("2ᵗ", "3ˣ⁺¹"): o motor o escreve com circunflexo e o leva junto com a base; sem isso o 2 voaria sozinho e a
  // página mostraria, por um instante, uma conta que não existe (28/12/2026)
  if (el.matches?.('sup') && [...(el.textContent || '')].some((c) => c.trim() && !SOBE[c])) {
    const v: Sinal[] = []; el.childNodes.forEach((x) => le(x, v));
    const um = /^[−+-]?[0-9a-zA-Z,]+$/.test(txt(v));
    out.push({ ch: '^' }, ...(um ? v : [{ ch: '(' }, ...v, { ch: ')' }]));
    return out;
  }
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
  // o mesmo com um número colorido que só começa ou só termina a peça: a cor vai inteira dentro dela
  for (const lado of ['start', 'end'] as const) {
    const pai = r.commonAncestorContainer; let n: Node | null = lado === 'start' ? r.startContainer : r.endContainer;
    while (n && n !== pai && n.parentNode !== pai) n = n.parentNode;
    if (!n || n === pai || n.nodeType === Node.TEXT_NODE) continue;
    const fora = document.createRange(); fora.selectNodeContents(n);
    if (lado === 'start') fora.setEnd(r.startContainer, r.startOffset); else fora.setStart(r.endContainer, r.endOffset);
    if (fora.toString()) continue; // há letra do pedaço colorido fora da peça: não dá para levar a cor inteira
    if (lado === 'start') r.setStartBefore(n); else r.setEndAfter(n);
  }
  sp.className = 'fo-tk';
  Object.assign(sp.dataset, dado);
  try { r.surroundContents(sp); } catch { return null; }
  return sp;
}
/** o risco do cancelamento, da largura do que está escrito (a parte de baixo da fração ocupa a fração toda) */
const risca = (el: Element | null) => {
  if (!el) return;
  const r = document.createElement('span'), t = document.createRange(); t.selectNodeContents(el);
  const a = el.getBoundingClientRect(), b = t.getBoundingClientRect?.();
  r.className = 'ra-risco'; r.setAttribute('aria-hidden', 'true');
  if (b && a.width > b.width + 4) { r.style.left = `calc(${((b.left - a.left) / a.width * 100).toFixed(1)}% - 2px)`; r.style.right = `calc(${((a.right - b.right) / a.width * 100).toFixed(1)}% - 2px)`; }
  el.appendChild(r);
};

/** prepara a conta de um passo: cada termo do motor vira uma peça. Devolve os cortes na ordem (de trás para a frente) */
function prepara(L: LinhaRot, l: number, s: Sinal[], riscos: Set<string>) {
  let p = 0;
  const lugar = L.toks.map((t) => { const a = p; p += t.v.length; return [a, p] as [number, number]; });
  for (let i = L.toks.length - 1; i >= 0; i--) {
    const t = L.toks[i], [a, b] = lugar[i];
    if (t.k === 'esp') continue;
    if (t.k === 'frac') {
      // a fração desta conta é a de fora: a do numerador vem antes no texto
      const frs = s.slice(a, b).filter((x) => x.ch === '/' && x.peca).map((x) => x.peca as HTMLElement);
      const fr = frs.find((x) => frs.every((y) => x === y || x.contains(y)));
      // duas frações numa peça só do motor ("1/2 ÷ √3/2"): vão juntas, da primeira à última
      if (!fr) { if (frs.length) embrulha(frs.map((peca) => ({ ch: '', peca })), 0, frs.length, { i: String(i) }); else embrulha(s, a, b, { i: String(i) }); continue; }
      const barra = s.findIndex((x, k) => k >= a && x.peca === fr);
      const partes = [...fr.querySelectorAll<HTMLElement>(':scope > i')];
      ([['n', t.nt, a, barra], ['d', t.dt, barra + 1, b]] as [string, Tok[] | undefined, number, number][]).forEach(([q, ts, de, ate], k) => {
        // os parênteses que a leitura põe em volta da parte não existem no desenho
        let dentro = s.slice(de, ate);
        const posto = (x: Sinal | undefined, ch: string) => !!x && x.ch === ch && !x.no && !x.peca;
        if (posto(dentro[0], '(') && posto(dentro[dentro.length - 1], ')')) dentro = dentro.slice(1, -1);
        let c = 0;
        const pos = (ts || []).map((x) => { const u = c; c += x.v.length; return [u, c] as [number, number]; });
        if (ts && ts.map((x) => x.v).join('') === txt(dentro)) for (let j = pos.length - 1; j >= 0; j--) if (ts[j].k !== 'esp') { const e = embrulha(dentro, pos[j][0], pos[j][1], { s: String(j) }); if (riscos.has(`${l}:${i}:${q}:${j}`)) risca(e); }
        partes[k].dataset.p = q; if (riscos.has(`${l}:${i}:${q}:`)) risca(partes[k]);
      });
      fr.dataset.i = String(i); fr.classList.add('fo-tk', 'frac'); if (riscos.has(`${l}:${i}::`)) risca(fr);
      continue;
    }
    const e = embrulha(s, a, b, { i: String(i) });
    if (riscos.has(`${l}:${i}::`)) risca(e);
  }
}

const VIRA: Record<string, string> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };

/** o exemplo desenhado, lido como conta, e o roteiro do motor já sem os voos que enganariam. `tirados` = o que saiu (para os testes) */
export function leExemplo(contas: HTMLElement[], passos: { faz: string }[]): { sinais: Sinal[][]; rt: Roteiro; linhas: LinhaRot[]; tirados: string[] } {
  const tirados: string[] = [];
  // o que está desenhado, lido como conta; o motor monta o roteiro a partir disso
  const sinais = contas.map((c) => { const s: Sinal[] = []; c.childNodes.forEach((x) => le(x, s)); return s; });
  const rt: Roteiro = montaRoteiro({ passos: passos.map((p, i) => ({ faz: p.faz, conta: txt(sinais[i]), porque: '' })) } as unknown as Parameters<typeof montaRoteiro>[0], 'mat');
  // Voos que mostrariam uma conta que não existe ficam de fora (a linha é escrita):
  // - duas linhas só de números no mesmo passo são contas separadas (o teste de cada lado, duas medidas): uma não nasce da outra;
  // - trocar de lado ou multiplicar em cruz, vindo de uma linha só de números: não é uma equação, é outra conta com os mesmos números;
  // - resultado entre duas linhas só de números que não continuam uma à outra: são valores iguais por acaso.
  rt.passos.forEach((p) => p.linhas.forEach((l) => {
    const L = rt.linhas[l];
    L.planos = L.planos.filter((q) => {
      const de = [...Object.values(q.entradas).flatMap((e) => e.de), ...q.riscos], fora = [...new Set(de.map((r) => r.l))].filter((x) => x !== l);
      const tira = (porque: string) => { tirados.push(`${porque}: ${fora.map((x) => rt.linhas[x].texto).join(' ; ')} => ${L.toks.slice(q.ini, q.fim).map((t) => t.v).join('')}`); return false; };
      const soNumeros = (t: string) => !/[A-Za-zÀ-ÿα-ωΔ]/.test(t.replace(/\b(cm|km|mm|kg|mg|mL|min|reais)(?![A-Za-z])/g, '')), semLetra = (x: number) => soNumeros(rt.linhas[x].texto);
      if (fora.some((x) => p.linhas.includes(x) && semLetra(x))) return tira('mesmo passo');
      if ((q.tipo === 'troca-lado' || q.tipo === 'cruzada') && fora.some(semLetra)) return tira('sem letra');
      // dividir leva um número de um lado para o outro; com números trocando de lado nos dois sentidos, são duas contas (S · 2² = S · 4 e S/2² = S/4)
      const igual = L.toks.findIndex((t, i) => i >= q.ini && t.k === 'rel'), cruzam = Object.entries(q.entradas).filter(([, e]) => e.atravessa).map(([c]) => parseInt(c, 10));
      if (q.tipo === 'divide' && cruzam.some((i) => i < igual) && cruzam.some((i) => i > igual)) return tira('dois sentidos');
      // só números dos dois lados: a linha nova tem de começar por algo que a de antes já dizia (√(3 · 12) = √36 vem de √3 · √12 = √(3 · 12))
      const texto = L.toks.slice(q.ini, q.fim).map((t) => t.v).join('');
      if (q.tipo === 'resultado' && soNumeros(texto) && fora.some((x) => semLetra(x) && !rt.linhas[x].texto.includes(texto.split('=')[0].trim()))) return tira('outra conta');
      return true;
    });
  }));
  const linhas: LinhaRot[] = rt.linhas.map((L) => ({ ...L, conta: true, diagrama: undefined, pre: undefined, cruza: undefined, reacao: undefined, nota: undefined, marca: undefined }));
  return { sinais, rt, linhas, tirados };
}

/** corta a conta de cada passo nas peças do motor (muda o desenho: quem chama devolve o HTML de antes no fim) */
export function cortaExemplo(contas: HTMLElement[], passos: { faz: string }[]) {
  const { sinais, rt, linhas } = leExemplo(contas, passos);
  const riscos = new Set<string>();
  rt.linhas.forEach((L) => L.planos.forEach((p) => p.riscos.forEach((r) => riscos.add(`${r.l}:${r.i}:${r.p || ''}:${r.s ?? ''}`))));
  const roteiro: Roteiro = { ...rt, linhas, passos: rt.passos.map((p) => ({ ...p })) };
  const dono = new Map<number, { conta: HTMLElement; termos: HTMLElement[] }>(), pecas = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-i]')];
  contas.forEach((_, k) => {
    const s = sinais[k], todo = txt(s), ls = rt.passos[k]?.linhas || [];
    // onde cada linha do motor está no texto desenhado
    let de = 0; const onde: [number, number, number][] = [];
    for (const l of ls) { const p = todo.indexOf(linhas[l].texto, de); if (p < 0) break; onde.push([l, p, p + linhas[l].texto.length]); de = p + linhas[l].texto.length; }
    if (onde.length !== ls.length || ls.some((l) => linhas[l].toks.map((t) => t.v).join('') !== linhas[l].texto)) {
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
  return { roteiro, dono };
}

/* ---------- o tocador: a solução continua na tela, cada passo para sozinho e o que ainda não tocou fica em tom claro ---------- */
export interface EstadoToca { /** passo em cena; passos.length = acabou */ k: number; /** os números estão andando */ anda: boolean }
export interface Tocador { vai(k: number): void; para(): void }
export function abreTocador(caixa: HTMLElement, passos: { faz: string }[], muda: (e: EstadoToca) => void): Tocador {
  const lista = caixa.querySelector<HTMLElement>('ol')!, lis = [...lista.querySelectorAll<HTMLElement>(':scope > li')], contas = lis.map((li) => li.children[2] as HTMLElement);
  const antes = contas.map((c) => c.innerHTML), n = lis.length;
  let gira: Animation | null = null, vez = 0, ctl: Controle | null = null, montado: ReturnType<typeof cortaExemplo> | null = null, fantasmas: HTMLElement | null = null, z = 1;
  const monta = () => {
    if (montado) return montado;
    lista.style.gridTemplateColumns = getComputedStyle(lista).gridTemplateColumns;
    fantasmas = document.createElement('div'); fantasmas.className = 'ra-fantasmas'; caixa.appendChild(fantasmas);
    montado = cortaExemplo(contas, passos);
    caixa.classList.add('fo-tocando');
    z = caixa.getBoundingClientRect().width / parseFloat(getComputedStyle(caixa).width) || 1;
    return montado;
  };
  const solta = () => { vez++; ctl?.cancela(); ctl = null; gira?.cancel(); gira = null; };
  const volta = () => {
    solta();
    contas.forEach((c, i) => { c.innerHTML = antes[i]; });
    lis.forEach((li) => li.classList.remove('fo-vem'));
    lista.style.gridTemplateColumns = ''; fantasmas?.remove(); fantasmas = null; montado = null; caixa.classList.remove('fo-tocando');
  };
  const vai = (k: number) => {
    solta();
    const { roteiro, dono } = monta(), minha = vez;
    lis.forEach((li, i) => { li.classList.toggle('fo-vem', i > k); li.querySelectorAll('u.fo-r').forEach((r) => r.classList.toggle('fo-acesa', i < k)); });
    const leitura = 250; // a frase já estava na tela: quem clicou em Próximo já leu
    const mudo = document.createElement('i');
    ctl = animaPasso(mudo, caixa, roteiro, k, 1, { zoom: z, livro: true, leitura, linha: (l) => dono.get(l)?.conta || null, termos: (l) => dono.get(l)?.termos || [] });
    // o sinal que vira gira antes de o resto ser escrito: em nenhum momento a linha inteira aparece com o sinal errado
    const l0 = roteiro.passos[k].linhas[0], relDe = (l: number) => roteiro.linhas[l]?.toks.find((t) => t.k === 'rel')?.v || '';
    if (k > 0 && /vire o sinal|o sinal vira/.test(passos[k].faz) && VIRA[relDe(l0 - 1)] === relDe(l0)) {
      const i = roteiro.linhas[l0].toks.findIndex((t) => t.k === 'rel'), ts = dono.get(l0)?.termos || [], el = ts.find((e) => e.dataset.i === String(i)), GIRO = 1000;
      if (el) {
        if (!el.querySelector('.fo-gira-s')) { const g = document.createElement('span'); g.className = 'fo-gira-s'; g.style.display = 'inline-block'; g.append(...el.childNodes); el.append(g); }
        const cor = 'var(--cad-caneta, #C0392B)', de = Number(el.getAnimations()[0]?.effect?.getComputedTiming().delay || leitura) + 250;
        [...ts.filter((e) => Number(e.dataset.i) > i).flatMap((e) => e.getAnimations({ subtree: true })), ...mudo.getAnimations()].forEach((a) => { const t = a.effect!.getTiming(); if ((a.effect as KeyframeEffect).getKeyframes().length) a.effect!.updateTiming({ delay: (t.delay || 0) + GIRO }); else a.effect!.updateTiming({ duration: Number(t.duration) + GIRO }); });
        gira = el.firstElementChild!.animate([{ transform: 'scaleX(-1)', color: cor }, { transform: 'scaleX(-1)', color: cor, offset: .35 }, { transform: 'none', color: cor, offset: .8 }, { transform: 'none', color: cor }], { duration: GIRO - 150, delay: de, fill: 'backwards' });
      }
    }
    muda({ k, anda: true });
    ctl.fim.then((ok) => {
      if (!ok || minha !== vez) return;
      contas[k].querySelectorAll('u.fo-r').forEach((r) => r.classList.add('fo-acesa'));
      // o traço verde da última resposta é riscado (0,35 s) antes de a página voltar ao normal
      if (k === n - 1) { setTimeout(() => { if (minha !== vez) return; volta(); muda({ k: n, anda: false }); }, contas[k].querySelector('u.fo-r') ? 380 : 0); return; }
      muda({ k, anda: false });
    });
  };
  return { vai, para: volta };
}

/** a página tem o que mostrar? Só quando um termo muda de lugar (atravessa o igual, multiplica em cruz, divide), é cortado, ou o sinal vira.
 *  Resultado que aparece no fim da linha não conta: a página parada já mostra isso */
export function temMovimento(contas: HTMLElement[], passos: { faz: string }[]): boolean {
  return passos.some((p, i) => i > 0 && /vire o sinal|o sinal vira/.test(p.faz)) || leExemplo(contas, passos).linhas.some((L) => L.planos.some((q) => q.tipo !== 'resultado'));
}
