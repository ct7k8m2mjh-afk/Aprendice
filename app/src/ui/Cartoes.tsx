import { Fragment, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Completar, Flashcard, MateriaId } from '../dados/tipos';
import { confereCompletarDet, criaCorretor, type Correcao, type Veredito } from '../logica/correcao';
import type { Grafia } from '../logica/grafia';
import { agendaDe, quandoVolta, quandoVoltaTreino } from '../logica/revisao';
import { atualizaMateria, pegaEstado, useMateriaEstado } from '../estado/loja';
import { EH_PREVIA, urlFlashImg } from '../dados/conteudo';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import { Desenho2D, useDesenho2D } from './Desenho2D';
import { botaoNaFolha, corSuave, principalSuave, type CorCartao } from '../logica/corCartao';
import { pistaFalada } from '../logica/pistaForca';
import { PistaForca, semGiro, type OrigemPista } from './PistaForca';
import { Icone } from './Icone';
import { comFracoes, MateriaDoTexto } from './Fracao';
import { partesFracao } from '../logica/fracao';
import { Protecao } from './Protecao';
import { ESPERA_DO_CLIQUE_DUPLO } from '../logica/teclas';
import { seguraEnter } from './comum';

export type Nota = 'a' | 'q' | 'e';

/** Um corretor por matéria (o peso das palavras depende dos cartões dela), com o dicionário da matéria e o id dela. */
const corretores = new Map<string, ReturnType<typeof criaCorretor>>();
export function corretorDe(m: MateriaId, cartoes: Flashcard[], dic?: { termo?: string; formas?: string[] }[]) {
  let c = corretores.get(m);
  if (!c) { c = criaCorretor(cartoes, dic, m); corretores.set(m, c); }
  return c;
}

function rotuloVer(v: Veredito) { return v === 'certo' ? 'Parece certo' : v === 'quase' ? 'Quase' : 'Não bateu'; }

export function Gosto({ m, id, tipo, mod }: { m: MateriaId; id: string; tipo?: string; mod?: string }) {
  const s = useMateriaEstado(m);
  const g = s.flg[id]?.g;
  const vota = (v: 1 | -1) => atualizaMateria(m, (x) => ({ ...x, flg: { ...x.flg, [id]: { g: v, tipo, mod, ts: Date.now() } } }));
  return (
    <div className="gosto">
      <span>Curtiu este cartão?</span>
      <button className="chip" aria-pressed={g === 1} onClick={() => vota(1)}>Sim</button>
      <button className="chip" aria-pressed={g === -1} onClick={() => vota(-1)}>Não</button>
      {g === -1 && <small className="fraco">Ele sai das próximas sessões.</small>}
    </div>
  );
}

export function BotoesNota({ aoNotar, sugestao, rec, foca }: { aoNotar: (n: Nota) => void; sugestao?: Nota | null; rec?: Parameters<typeof quandoVolta>[0]; foca?: boolean }) {
  // teclas 1, 2 e 3 só levam o foco ao botão (Errei, Quase, Acertei); quem confirma é o aluno, com Enter ou clique.
  // Antes a tecla já gravava a nota e pulava o cartão sem o aluno escolher (dono, 01/12).
  const grupo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      // campo já corrigido fica só de leitura: aí 1, 2 e 3 valem (antes o foco preso no campo travava o teclado; revisão 02/12)
      const editavel = (alvo?.tagName === 'INPUT' || alvo?.tagName === 'TEXTAREA') && !(alvo as HTMLInputElement).readOnly;
      if (editavel || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = ({ '1': 'e', '2': 'q', '3': 'a' } as Record<string, Nota>)[e.key];
      if (!n) return;
      e.preventDefault();
      grupo.current?.querySelector<HTMLButtonElement>(`.nota.n-${n}`)?.focus();
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  // depois da correção o foco vai ao botão sugerido: Enter confirma, Tab troca (o campo some e o foco não cai no começo da página)
  useEffect(() => {
    if (!foca || !grupo.current) return;
    const g = grupo.current;
    (g.querySelector<HTMLButtonElement>('.nota.sugerida') || g.querySelector<HTMLButtonElement>('.nota'))?.focus({ preventScroll: true });
    // se os botões ficaram abaixo da dobra, sobe a tela o bastante para eles aparecerem, sem esconder o veredito atrás da barra
    const ver = g.closest('.flashcard')?.querySelector('.fcl-ver, .fc-veredito');
    const falta = g.getBoundingClientRect().bottom + 24 - innerHeight;
    if (falta > 0 && ver) {
      const max = ver.getBoundingClientRect().top - 132;
      scrollBy({ top: Math.max(0, Math.min(falta, max)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }, [foca]);
  // Enter fora de botão (o aluno clicou na frase já corrigida ou no fundo) segue com a nota sugerida, como no flashcard. O
  // Enter que corrigiu não passa daqui: ele chega com o padrão já impedido, e a tecla segurada (repeat) não conta
  useEffect(() => {
    if (!foca) return;
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest?.('button, a, summary, textarea, input:not([readonly]), [role="button"]') || document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      grupo.current?.querySelector<HTMLButtonElement>('.nota.sugerida')?.click();
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [foca]);
  return (
    <div className="notas" role="group" aria-label="Como foi" ref={grupo}>
      <span className="fraco">Como foi?</span>
      {([['e', 'Errei', 1], ['q', 'Quase', 2], ['a', 'Acertei', 3]] as [Nota, string, number][]).map(([n, t, k]) => (
        <button key={n} className={'nota n-' + n + (sugestao === n ? ' sugerida' : '')} onClick={() => aoNotar(n)} onKeyDown={seguraEnter}>
          <b>{t}</b>{sugestao === n && <i className="nota-sug">sugerido</i>}<small>{quandoVolta(rec, n, Date.now(), agendaDe(pegaEstado()))}</small><kbd>{k}</kbd>
        </button>
      ))}
    </div>
  );
}


type PropsFlash = Parameters<typeof FlashcardCartao>[0];
/** Flashcard com proteção: uma falha de desenho num cartão não derruba a sessão inteira (dados.md, item 1). */
export function FlashcardView(p: PropsFlash) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir este cartão."><FlashcardCartao {...p} /></Protecao></MateriaDoTexto.Provider>;
}
export function CompletarView(p: Parameters<typeof CompletarCartao>[0]) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir esta frase."><CompletarCartao {...p} /></Protecao></MateriaDoTexto.Provider>;
}

/* ============================================================================================================
   O cartão do flashcard (cartão novo, aprovado pelo dono em 22/12/2026), num tom forte da matéria dele (logica/corCartao.ts).
   Cartão liso. À esquerda, o quadro do desenho 2D (revelado por uma caneta; ui/Desenho2D.tsx) ou da figura da pergunta. À
   direita, na frente, a pergunta em linhas equilibradas (sem palavra sozinha na última; ajustaPergunta) e a caixa de
   resposta, que não muda de lugar: o campo de uma linha, Enviar resposta, Pedir pista e Ver gabarito. Na correção o
   desenho fica onde está e, no lado direito, entram o resultado com cor (verde, âmbar ou vermelho no anel e no ícone), a
   palavra certa grande com a letra que faltou num tom da matéria, "Revise este conteúdo" (quando não acertou), o botão do
   próximo (círculo com a seta desenhada) com quando o cartão volta, e "Curtiu este cartão?". Atrás, até 3 cartas em leque,
   na cor das próximas matérias. A contagem fica na barra do pé da tela (telas/FlashcardsGeral.tsx). Medidas no DESIGN.md;
   classes com o prefixo fcard- (flashcard.css).
   ============================================================================================================ */

const VEREDITO_TXT: Record<Veredito, string> = { certo: 'Você acertou', quase: 'Foi quase', errado: 'Você errou' };
const NOTA_DO: Record<Veredito, Nota> = { certo: 'a', quase: 'q', errado: 'e' };

/** O próximo cartão (a linha embaixo do cartão): a matéria dele dá a cor do pontinho e o nome. */
export interface ProximoNaPilha { m: MateriaId }

/** A palavra certa, com o trecho de cada marca da grafia [i, i + n) em destaque (--fc-grafia) (n = 0: o que sobrou entrou ali).
 *  Cada palavra vai num <span class="fcard-w"> que não quebra: a resposta de várias palavras só quebra nos espaços,
 *  nunca no meio de uma palavra nem no hífen ("sódio-potássio"). Resposta com fração ("10/3 h") sai inteira, com a
 *  fração empilhada do site (ui/Fracao.tsx). O texto do documento não muda. */
export function PalavraCerta({ texto, grafia }: { texto: string; grafia?: Grafia }) {
  const materia = useContext(MateriaDoTexto);
  const marcas = grafia?.marcas.length ? [...grafia.marcas].sort((x, y) => x.i - y.i || x.n - y.n) : [];
  if (!marcas.length && partesFracao(texto, materia).some((p) => p.t !== 'txt')) return <span className="fcard-w">{comFracoes(texto)}</span>;
  // pedaços do texto: comum, marcado num tom da matéria ou a marca vazia (n = 0)
  const peds: { v: string; t: 'txt' | 'gm' | 'gm0' }[] = [];
  let k = 0;
  marcas.forEach((mc) => {
    if (mc.i < k) return;
    if (mc.i > k) peds.push({ v: texto.slice(k, mc.i), t: 'txt' });
    peds.push(mc.n > 0 ? { v: texto.slice(mc.i, mc.i + mc.n), t: 'gm' } : { v: '', t: 'gm0' });
    k = mc.i + mc.n;
  });
  if (k < texto.length) peds.push({ v: texto.slice(k), t: 'txt' });
  // agrupa os pedaços em palavras (o espaço separa; fica como texto entre as palavras)
  const palavras: ReactNode[][] = [[]];
  const out: ReactNode[] = [];
  let n = 0;
  const fecha = () => { const w = palavras[palavras.length - 1]; if (w.length) out.push(<span key={'w' + n++} className="fcard-w">{w}</span>); palavras.push([]); };
  peds.forEach((pd, j) => {
    if (pd.t === 'gm0') { palavras[palavras.length - 1].push(<span key={'z' + j} className="fcard-gm0" aria-hidden />); return; }
    pd.v.split(/(\s+)/).forEach((pe, q) => {
      if (!pe) return;
      if (/^\s+$/.test(pe)) { fecha(); out.push(pe); return; }
      const cont = pd.t === 'gm' ? <span key={`g${j}-${q}`} className="fcard-gm">{pe}</span> : marcas.length ? pe : <Fragment key={`t${j}-${q}`}>{comFracoes(pe)}</Fragment>;
      palavras[palavras.length - 1].push(typeof cont === 'string' ? <Fragment key={`s${j}-${q}`}>{cont}</Fragment> : cont);
    });
  });
  fecha();
  return <>{out}</>;
}
/** classe de partida da palavra certa pelo comprimento (antes da medida; também sem layout, como nos testes). Na tela o
 *  tamanho vem da LARGURA medida do texto no cartão (ajustaPalavra), sem saltos entre 23 e 25 letras. */
export function tamanhoPalavra(t: string): 'g' | 'm' | 'p' | 'pp' | 'frase' {
  const n = [...t].length;
  return n <= 12 ? 'g' : n <= 18 ? 'm' : n <= 24 ? 'p' : n <= 30 ? 'pp' : 'frase';
}

/* Medidas da palavra certa, em px × --fk (1,2 em 1440; 1,06 em 1280): teto = o tamanho aprovado para palavra curta
   (100 → 120 px em 1440, 106 em 1280); piso legível; em duas linhas, no máximo DUAS_MAX (as duas linhas juntas ficam
   pouco mais altas que uma palavra curta, e a correção inteira cabe em 800 px). */
const PAL_TETO = 100, PAL_PISO = 40, PAL_DUAS_MAX = 56, PAL_DUAS_SE = 44;
/** Ajusta a palavra certa à largura do cartão: mede a largura do texto numa linha (offsetWidth não sofre com a animação
 *  de entrada) e escala a fonte para preencher a largura, até o teto. Várias palavras que numa linha ficariam pequenas
 *  demais (abaixo de PAL_DUAS_SE) vão para no máximo 2 linhas, na melhor divisão entre palavras. */
export function ajustaPalavra(p: HTMLElement) {
  const dentro = p.querySelector<HTMLElement>('.fcard-pal-in');
  const larg = p.clientWidth;
  if (!dentro || !larg) return;
  const fk = parseFloat(getComputedStyle(p).getPropertyValue('--fk')) || 1;
  const REF = 100;
  p.classList.add('fcard-mede');
  p.classList.remove('fcard-pal-2');
  p.style.fontSize = REF + 'px';
  const total = dentro.offsetWidth;
  const ws = [...dentro.querySelectorAll<HTMLElement>(':scope > .fcard-w')].map((w) => w.offsetWidth);
  p.classList.remove('fcard-mede');
  if (!total) { p.style.fontSize = ''; return; }
  const util = larg * 0.985; // folga para o sublinhado da grafia e o arredondamento
  const uma = (util / total) * REF;
  let tam = Math.min(PAL_TETO * fk, uma);
  let duas = false;
  if (ws.length >= 2 && uma < PAL_DUAS_SE * fk) {
    const esp = Math.max(0, (total - ws.reduce((a, b) => a + b, 0)) / (ws.length - 1));
    let melhor = Infinity;
    for (let i = 1; i < ws.length; i++) {
      const a = ws.slice(0, i).reduce((x, y) => x + y, 0) + esp * (i - 1);
      const b = ws.slice(i).reduce((x, y) => x + y, 0) + esp * (ws.length - i - 1);
      melhor = Math.min(melhor, Math.max(a, b));
    }
    const t2 = Math.min(PAL_DUAS_MAX * fk, (util / melhor) * REF);
    if (t2 > uma * 1.08) { tam = t2; duas = true; }
  }
  // uma palavra só nunca quebra: abaixo do piso ela encolhe (raro); várias palavras ficam no piso (e quebram, se preciso)
  if (!duas && ws.length >= 2 && tam < PAL_PISO * fk) { tam = PAL_PISO * fk; duas = true; }
  p.style.fontSize = Math.floor(tam * 10) / 10 + 'px';
  p.classList.toggle('fcard-pal-2', duas);
  p.style.whiteSpace = duas ? 'normal' : 'nowrap';
}

/** O botão do próximo cartão (aprovado pelo dono em 18/12/2026): com o mouse ou o foco, a seta do botão se apaga (sai
 *  pela ponta) e se desenha de novo, a haste e depois a ponta. Só depois que o botão terminou de se desenhar (a entrada) e sem movimento reduzido. */
function redesenhaSeta(b: HTMLElement) {
  if (reduzMovimento()) return;
  const [haste, ponta] = Array.from(b.querySelectorAll<SVGPathElement>('.fcard-px-seta path'));
  if (!haste || !ponta || typeof haste.animate !== 'function') return;
  const correndo = (e: Element) => e.getAnimations().some((a) => a.playState === 'running');
  if (correndo(haste) || correndo(ponta)) return; // ainda entrando, ou já se redesenhando
  const o = { duration: 640, easing: 'linear' };
  haste.animate([
    { strokeDashoffset: 0, offset: 0, easing: 'ease-in' }, { strokeDashoffset: -1, offset: 0.26 },
    { strokeDashoffset: 1, offset: 0.26, easing: 'cubic-bezier(.3,.1,.3,1)' }, { strokeDashoffset: 0, offset: 0.6 }, { strokeDashoffset: 0, offset: 1 },
  ], o);
  ponta.animate([
    { strokeDashoffset: 0, offset: 0, easing: 'ease-in' }, { strokeDashoffset: -1, offset: 0.26 },
    { strokeDashoffset: 1, offset: 0.26 }, { strokeDashoffset: 1, offset: 0.6, easing: 'cubic-bezier(.3,.1,.3,1)' }, { strokeDashoffset: 0, offset: 1 },
  ], o);
}

/** Uma palavra da pergunta medida com o h2 numa linha só, em px do layout a partir da borda esquerda do h2 (sem a escala
 *  da animação de entrada do cartão): l e r são as bordas dela; pedacos, o texto (Range) e os elementos que a formam, para
 *  pôr a quebra antes dela e contar e conferir as linhas na tela. */
export interface PalavraMedida { l: number; r: number; pedacos?: (Range | Element)[]; t?: string }
/** espaço em que a linha pode quebrar (o espaço que não quebra, U+00A0, U+2007 e U+202F, fica dentro da palavra) */
const ESPACO = ' \\t\\n\\r\\f\\u1680\\u2000-\\u2006\\u2008-\\u200a\\u205f\\u3000';
const PEDACOS = new RegExp(`[${ESPACO}]+|[^${ESPACO}]+`, 'g');
const EH_ESPACO = new RegExp(`^[${ESPACO}]`);
/** sinal de conta sozinho entre espaços ("b² − 4ac", "A + B → C"): fica na mesma linha das duas palavras vizinhas
 *  (revisão de 21/12/2026: "b²" numa linha e "− 4ac" na outra parecia um termo negativo) */
const SINAL = /^[−\-+×÷=⇌⇄→←↔·±∓<>≤≥≠≈≅∝]+$/;
/** artigo: a linha que termina nele separa o artigo do nome; entre quebras parecidas, fica a que evita isso */
const ARTIGO = /^(o|a|os|as|um|uma|uns|umas)$/i;

/** As palavras da pergunta, na ordem do texto, medidas com o h2 numa linha só (classe fcard-perg-uma, posta e tirada
 *  aqui). Palavra é o que não tem espaço que quebra no meio ("pré-Estado" e "but-2-eno" são uma palavra só); o que o
 *  navegador não quebra (o que já não quebra na pergunta, como "quadrado = soma" num .nq ou a conta num .mt; fração;
 *  índice; inline-block) é um pedaço só; o texto só para o leitor de tela (.sr) fica de fora. */
export function palavrasDe(h: HTMLElement): PalavraMedida[] {
  // o que não quebra, visto na pergunta como ela é (com a classe de medida tudo herdaria o nowrap)
  const atomos = new Set<Element>();
  const fora = new Set<Element>();
  h.querySelectorAll('*').forEach((e) => {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || e.classList.contains('sr') || cs.position === 'absolute' || cs.position === 'fixed') fora.add(e);
    else if (/nowrap|pre/.test(cs.whiteSpace) || (cs as CSSStyleDeclaration & { textWrapMode?: string }).textWrapMode === 'nowrap'
      || cs.display.startsWith('inline-') || e.tagName === 'SUB' || e.tagName === 'SUP' || e.classList.contains('frac')) atomos.add(e);
  });
  h.classList.add('fcard-perg-uma');
  // a escala da animação do cartão (fcard-entra, fcard-sobepilha) sai da conta: tudo em px do layout
  const hb = h.getBoundingClientRect();
  const k = h.offsetWidth > 0 && hb.width > 0 ? hb.width / h.offsetWidth : 1;
  const x = (v: number) => (v - hb.left) / k;
  const out: Required<PalavraMedida>[] = [];
  let junta = false; // o pedaço seguinte cola no anterior (nenhum espaço entre eles)
  let cola = false; // o pedaço anterior é um sinal de conta: o seguinte cola nele, mesmo com espaço no meio
  let espaco = false; // houve espaço desde o último pedaço (só para o texto da palavra, t)
  const poe = (pd: Range | Element, b: DOMRect, t: string) => {
    const u = out[out.length - 1];
    if (junta && u) { u.r = x(b.right); u.pedacos.push(pd); u.t += (espaco ? ' ' : '') + t; }
    else out.push({ l: x(b.left), r: x(b.right), pedacos: [pd], t });
    junta = true; espaco = false;
  };
  const anda = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = n.nodeValue || '';
      PEDACOS.lastIndex = 0;
      for (let m = PEDACOS.exec(t); m; m = PEDACOS.exec(t)) {
        const rg = document.createRange();
        rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        if (EH_ESPACO.test(m[0])) { espaco = true; if (!cola) junta = false; continue; }
        const b = rg.getBoundingClientRect();
        if (b.width <= 0) continue;
        // o sinal de conta cola nas duas vizinhas; a barra do verso ("… heroico / De um …") cola só na anterior
        const sinal = SINAL.test(m[0]);
        if ((sinal || m[0] === '/') && out.length) junta = true;
        poe(rg, b, m[0]);
        cola = sinal;
      }
      return;
    }
    if (!(n instanceof Element) || fora.has(n)) return;
    if (atomos.has(n)) {
      const b = n.getBoundingClientRect();
      if (b.width > 0) { poe(n, b, n.textContent || ''); cola = false; }
      return;
    }
    n.childNodes.forEach(anda);
  };
  h.childNodes.forEach(anda);
  h.classList.remove('fcard-perg-uma');
  return out;
}

/** As quebras da pergunta em n linhas, da melhor para a pior (no máximo `quantas`): a palavra nunca se parte, cada linha
 *  cabe na largura larg (a conferência na tela pega o que passar por arredondamento) e a última leva pelo menos duas
 *  palavras; melhor = larguras mais parecidas (a diferença entre a linha mais larga e a mais curta, sobre a mais larga;
 *  cada linha que termina em artigo soma 0,03), no empate a mais estreita. Cada quebra é a lista das linhas (os índices
 *  das palavras). Vazio quando nenhuma serve. */
export function quebrasEm(ps: PalavraMedida[], larg: number, n: number, quantas = 3): { linhas: number[][]; dif: number }[] {
  if (n < 2 || ps.length < n + 1) return [];
  const lw = (i: number, j: number) => ps[j].r - ps[i].l;
  const todas: { linhas: number[][]; dif: number; max: number; nota: number }[] = [];
  const cortes: number[] = []; // início de cada linha depois da primeira
  const anda = (ini: number, resta: number) => {
    if (resta === 1) {
      if (ps.length - ini < 2 || lw(ini, ps.length - 1) > larg) return;
      const inis = [0, ...cortes];
      const linhas = inis.map((a, q) => Array.from({ length: (q + 1 < inis.length ? inis[q + 1] : ps.length) - a }, (_, z) => a + z));
      const ws = linhas.map((l) => lw(l[0], l[l.length - 1]));
      const max = Math.max(...ws);
      const dif = (max - Math.min(...ws)) / max;
      // cada linha que termina em artigo pesa como 3 pontos de diferença: só desempata quebras quase iguais (as linhas
      // alinhadas, pedido do dono, vêm antes; em "…se chama o / segmento…" a outra quebra é 8 pontos pior e o artigo fica)
      const artigos = linhas.slice(0, -1).filter((l) => ARTIGO.test(ps[l[l.length - 1]].t || '')).length;
      todas.push({ linhas, dif, max, nota: dif + 0.03 * artigos });
      return;
    }
    for (let j = ini; j < ps.length - resta && lw(ini, j) <= larg; j++) { cortes.push(j + 1); anda(j + 1, resta - 1); cortes.pop(); }
  };
  anda(0, n);
  todas.sort((a, b) => a.nota - b.nota || a.max - b.max);
  return todas.slice(0, quantas).map(({ linhas, dif }) => ({ linhas, dif }));
}

/** O meio da altura de cada pedaço de uma palavra na tela (uma por linha em que ela aparece). */
const meios = (pd: Range | Element) => [...pd.getClientRects()].filter((r) => r.width > 0).map((r) => (r.top + r.bottom) / 2);

/** Quantas linhas a pergunta tem na tela agora. */
function linhasNaTela(ps: PalavraMedida[], lh: number): number {
  const ys = ps.flatMap((p) => (p.pedacos || []).flatMap(meios)).sort((a, b) => a - b);
  let n = 0, ult = -Infinity;
  for (const y of ys) if (y - ult >= lh / 2) { n++; ult = y; }
  return n;
}

/** A quebra na tela é a escolhida? Cada palavra inteira numa linha só, e cada linha nova começa logo embaixo da
 *  anterior (nem na mesma linha, nem com uma linha vazia no meio). */
function quebraConfere(ps: PalavraMedida[], linhas: number[][], lh: number): boolean {
  let antes = -Infinity;
  for (const l of linhas) {
    let ref: number | null = null;
    for (const i of l) for (const pd of ps[i].pedacos || []) for (const y of meios(pd)) {
      if (ref === null) ref = y;
      else if (Math.abs(y - ref) > lh / 2) return false;
    }
    if (ref === null || ref - antes < lh / 2 || (antes > -Infinity && ref - antes > lh * 1.5)) return false;
    antes = ref;
  }
  return true;
}

/** As quebras de linha postas na pergunta (o <br> e, quando ele entrou no meio de um texto, as duas metades). */
const quebrasPostas = new WeakMap<HTMLElement, { br: HTMLBRElement; a?: Text; b?: Text }[]>();
function tiraQuebras(h: HTMLElement) {
  for (const { br, a, b } of (quebrasPostas.get(h) || []).reverse()) {
    br.remove();
    if (a && b) { a.appendData(b.data); b.remove(); }
  }
  quebrasPostas.delete(h);
  // alguma que a lista não conhece (o módulo recarregado no desenvolvimento): sai também; o texto partido fica igual na tela
  h.querySelectorAll('br[data-fcard-quebra]').forEach((br) => br.remove());
  h.classList.remove('fcard-perg-med');
}
/** Põe um <br> logo antes da palavra (no começo do texto ou do elemento dela). */
function quebraAntes(h: HTMLElement, p: PalavraMedida) {
  const pd = p.pedacos?.[0];
  if (!pd) return;
  const br = document.createElement('br');
  br.setAttribute('data-fcard-quebra', '');
  const lista = quebrasPostas.get(h) || [];
  if (pd instanceof Range) {
    const t = pd.startContainer as Text;
    if (pd.startOffset > 0) {
      const b = t.splitText(pd.startOffset);
      t.parentNode!.insertBefore(br, b);
      lista.push({ br, a: t, b });
    } else { t.parentNode!.insertBefore(br, t); lista.push({ br }); }
  } else { pd.parentNode!.insertBefore(br, pd); lista.push({ br }); }
  quebrasPostas.set(h, lista);
}

/** As linhas da pergunta equilibradas (dono, 20/12/2026: "as linhas precisam ficar alinhadas" e "não faça uma nova linha
 *  para por apenas uma palavra"). O CSS já equilibra (text-wrap: balance) e é o que fica quando a medida não serve; aqui,
 *  medindo as palavras, a pergunta de duas ou mais linhas mantém o número de linhas que tem na largura cheia e ganha a
 *  quebra de quebrasEm (larguras mais parecidas, sem partir palavra, pelo menos duas palavras na última), posta com um
 *  <br> entre as linhas (o texto não muda; cada linha centrada; fonte, tamanho e largura do bloco os de sempre). A quebra
 *  é conferida na tela; se não sair como a escolhida, as quebras saem e fica o balance. O h2 tem key = id do cartão, então
 *  o React nunca reaproveita um texto que levou quebra. */
export function ajustaPergunta(h: HTMLElement): boolean {
  tiraQuebras(h);
  // a largura útil do texto: sem o respiro lateral da pergunta (no cartão novo ela tem 22 × --fk de cada lado)
  const cs0 = getComputedStyle(h);
  const larg = h.clientWidth - (parseFloat(cs0.paddingLeft) || 0) - (parseFloat(cs0.paddingRight) || 0);
  if (!(larg > 0) || typeof document.createRange !== 'function') return true;
  let ps = palavrasDe(h);
  const k = h.offsetWidth > 0 ? h.getBoundingClientRect().width / h.offsetWidth || 1 : 1;
  const lh = (parseFloat(getComputedStyle(h).lineHeight) || 40) * k;
  let tentou = false;
  for (const q of quebrasEm(ps, larg, linhasNaTela(ps, lh))) {
    if (tentou) ps = palavrasDe(h); // a tentativa anterior juntou de novo os textos partidos: mede outra vez
    tentou = true;
    // do fim para o começo: as quebras postas não mexem nos pedaços das palavras de antes
    for (let z = q.linhas.length - 1; z > 0; z--) quebraAntes(h, ps[q.linhas[z][0]]);
    h.classList.add('fcard-perg-med');
    if (quebraConfere(ps, q.linhas, lh)) return true;
    tiraQuebras(h);
  }
  // devolve false quando a pergunta tem mais de uma linha e nenhuma quebra boa coube (fica o balance do navegador, que
  // pode deixar uma palavra sozinha na última linha): quem chama pode diminuir a letra e medir de novo
  return !tentou && linhasNaTela(ps, lh) <= 1;
}

/** A faixa da frente (o desenho ou a figura embaixo da pergunta) encolhe quando a pergunta é longa: a frente e a pilha
 *  cabem na altura da janela, sem rolagem (1440 × 900 e 1280 × 800). A faixa ganha um --fk próprio, menor: o desenho e a
 *  figura diminuem junto com ela, sem recorte, centrados; até metade do tamanho aprovado. */
export function ajustaFaixa(art: HTMLElement) {
  const faixa = art.querySelector<HTMLElement>('.fcard-faixa');
  const mesa = art.parentElement;
  if (!faixa || !mesa) return;
  faixa.style.removeProperty('--fk');
  const fk = parseFloat(getComputedStyle(art).getPropertyValue('--fk')) || 1;
  const nat = faixa.offsetHeight;
  const cont = art.closest<HTMLElement>('.conteudo');
  const pe = Math.min(24, cont ? parseFloat(getComputedStyle(cont).paddingBottom) || 0 : 0);
  const falta = Math.ceil(mesa.getBoundingClientRect().bottom + scrollY + pe - innerHeight);
  if (falta <= 0 || nat <= 0) return;
  faixa.style.setProperty('--fk', String(+(fk * Math.max(0.5, (nat - falta) / nat)).toFixed(4)));
}

const varsCm = (cm: CorCartao, s = '', v?: Veredito): Record<string, string> => ({
  ['--fc-bg' + s]: cm.fundo, ['--fc-tx' + s]: cm.texto, ['--fc-fraco' + s]: cm.fraco,
  ['--fc-faixa' + s]: cm.faixa, ['--fc-faixa-tx' + s]: cm.faixaTx, ['--fc-faixa-fraco' + s]: cm.faixaFraco, ['--fc-campo' + s]: cm.campo, ['--fc-campo-ph' + s]: cm.campoPh,
  ['--fc-acao' + s]: cm.acao, ['--fc-acao-tx' + s]: cm.acaoTx,
  // a letra que faltou e o aviso num tom da própria matéria (uma cor só no cartão: dono, 18/12/2026)
  ['--fc-grafia' + s]: cm.letra,
  ...(cm.nome ? { ['--fc-nome' + s]: cm.nome } : {}),
  ...(cm.traco ? { ['--fc-traco' + s]: cm.traco } : {}),
  ...(v ? { ['--vk' + s]: cm.texto, ['--vf' + s]: cm.res[v].f, ['--vr' + s]: cm.res[v].f, ['--fc-ic' + s]: cm.res[v].ic, ['--fc-icg' + s]: cm.res[v].icg } : {}),
});
/** As cores do cartão de uma matéria (v = o resultado, só na correção), nos dois temas. O cartão num tom suave da cor da
 *  matéria, um para cada tema (aprovado pelo dono em 21/12/2026; logica/corCartao.ts, corSuave); o CSS (.fcard-tom)
 *  escolhe o do tema aberto. No cartão novo (22/12/2026, flash-cartao-foco), o tom forte e a caixa de resposta. */
export function coresCartao(m: MateriaId, v?: Veredito): CSSProperties {
  const p = (infoMateria(m) || MATERIAS[0]).paleta, principal = principalSuave(m, p.principal), bt = botaoNaFolha(principal);
  return { ...varsCm(corSuave(principal, p.fundoClaro, p.fundoEscuro, 'forte', 'claro', m), '-c', v), ...varsCm(corSuave(principal, p.fundoClaro, p.fundoEscuro, 'forte', 'escuro', m), '-e', v),
    '--fc-cx-bg-c': bt.c.bg, '--fc-cx-tx-c': bt.c.tx, '--fc-cx-bg-e': bt.e.bg, '--fc-cx-tx-e': bt.e.tx } as CSSProperties;
}
/** As cartas em leque atrás do cartão (aprovado pelo dono em 22/12/2026, flash-leque): cada uma no tom forte da matéria de
 *  um dos próximos 3 cartões. */
export function Leque({ ms, anda = false }: { ms: MateriaId[]; anda?: boolean }) {
  return (
    <div className={'fcard-leque' + (anda ? ' fcard-leque-anda' : '')} aria-hidden>
      {ms.slice(0, 3).map((m, k) => {
        const p = (infoMateria(m) || MATERIAS[0]).paleta, pp = principalSuave(m, p.principal);
        return <i key={k} className={'fcard-lq fcard-lq-' + (k + 1)} style={{ '--k-c': corSuave(pp, p.fundoClaro, p.fundoEscuro, 'forte', 'claro', m).fundo, '--k-e': corSuave(pp, p.fundoClaro, p.fundoEscuro, 'forte', 'escuro', m).fundo } as CSSProperties} />;
      })}
    </div>
  );
}

/** A pergunta em linhas equilibradas (ajustaPergunta). A de 5 linhas ou mais, e a que nenhuma quebra boa serve (sobraria uma
 *  palavra sozinha na última linha), desce um degrau de tamanho (fcard-perg-longa) e é medida de novo. Com o cartão reto:
 *  medida no giro da chegada, nenhuma quebra conferia e a pergunta saía sempre no degrau menor. */
export function acertaPergunta(cartao: HTMLElement, perg: HTMLElement) {
  semGiro(cartao, () => {
    perg.classList.remove('fcard-perg-longa');
    const boa = ajustaPergunta(perg);
    const cs = getComputedStyle(perg), lh = parseFloat(cs.lineHeight) || 0;
    if (lh && (!boa || (perg.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0)) / lh >= 4.5)) { perg.classList.add('fcard-perg-longa'); ajustaPergunta(perg); }
  });
}

/** Embaixo da pergunta, na frente: a figura do cartão com imagem (faz parte da pergunta, inteira, sem recorte) ou o
 *  desenho 2D do cartão (sem fundo, direto sobre a cor do cartão; na entrada, revelado por uma caneta). Cartão sem
 *  nenhum dos dois (ou a imagem do desenho falhou): nada, e a pergunta fica sozinha (nunca uma faixa vazia nem a arte
 *  da matéria). Na correção, nada (a resposta é o foco). */
export function Palco({ m, c, parado, escala }: { m: MateriaId; c: Flashcard; /** na correção: o desenho já pronto, sem a caneta */ parado?: boolean; /** no cartão encolhido dos botões */ escala?: number }) {
  const fig = c.img && !EH_PREVIA ? urlFlashImg(m, c.img) : null;
  const d2 = fig ? undefined : DESENHOS_2D[c.id];
  const dados2 = useDesenho2D(d2 ? c.id : null);
  if (fig) {
    return (
      <figure className="fcard-faixa fcard-comfig">
        <img className="fcard-fig" src={fig} alt={'Figura da pergunta' + (c.credito ? ` (${c.credito})` : '')} decoding="async" draggable={false} />
      </figure>
    );
  }
  if (!d2 || dados2 === null) return null;
  return (
    <figure className="fcard-faixa fcard-2d" aria-hidden={!dados2 || undefined}>
      {dados2 && <Desenho2D key={dados2.src} dados={dados2} alt={d2.alt} anima={!parado && !reduzMovimento() && !document.documentElement.classList.contains('bar-vai')} semente={c.id} escala={escala} />}
    </figure>
  );
}

/** ícone do resultado, no círculo da cor do resultado */
function IconeResultado({ v }: { v: Veredito }) {
  const d = v === 'certo' ? 'M5.5 12.5l4 4 9-9.5' : v === 'quase' ? 'M5.5 13.5c2-3 4.2-3 6.5 0s4.5 3 6.5 0' : 'M7 7l10 10M17 7L7 17';
  return <span className="fcard-ic" aria-hidden><svg viewBox="0 0 24 24"><path d={d} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
}

export const reduzMovimento = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** O centro do ícone da lâmpada no botão "Pedir pista", a partir do canto do cartão: é dali que ela sobe. */
function origemDaPista(b: HTMLElement): OrigemPista | null {
  const ic = b.querySelector('.ic'), art = b.closest<HTMLElement>('.fcard');
  if (!ic || !art) return null;
  const [r, a] = semGiro(art, () => [ic.getBoundingClientRect(), art.getBoundingClientRect()]);
  return r.width ? { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, alt: r.height } : null;
}

/** Flashcard: pergunta curta, resposta de uma palavra; o site corrige na hora (aceita acento ou letra trocada, com aviso)
 *  e o aluno pode discordar da nota. */
function FlashcardCartao({ m, c, todos, dic, aoNotar, proximos: lista, resto = 0, rotuloProximo = 'Próximo cartão', semLinha = false, treino = false }: {
  m: MateriaId; c: Flashcard; todos: Flashcard[];
  /** dicionário da matéria (sinônimos e formas): entra no corretor */ dic?: { termo?: string; formas?: string[] }[];
  aoNotar: (n: Nota, origem: string) => void;
  /** a linha embaixo do cartão: a matéria do próximo cartão (só o primeiro da lista conta) e quantos vêm depois dele */
  /** sem a lista = Treino geral; lista vazia = o último cartão da rodada */
  proximos?: ProximoNaPilha[]; resto?: number;
  /** a aba Flashcards mostra o próximo e a quantidade na barra do pé da tela: aqui a linha embaixo do cartão não aparece */
  semLinha?: boolean;
  /** treino extra, com tudo em dia: acertar antes da hora não muda a data (logica/revisao.ts) */
  treino?: boolean;
  /** o nome (aria-label) do botão da seta depois de responder: "Próximo cartão" na aba Flashcards; no Treino geral o que
   *  vem pode não ser cartão */
  rotuloProximo?: string;
}) {
  const proximos = lista || [];
  const s = useMateriaEstado(m);
  const corrige = useMemo(() => corretorDe(m, todos, dic), [m, todos, dic]);
  const [visto, setVisto] = useState(c.id);
  const [resp, setResp] = useState('');
  const [fase, setFase] = useState<'pergunta' | 'verso'>('pergunta');
  const [cor, setCor] = useState<Correcao | null>(null);
  const [naoSei, setNaoSei] = useState(false);
  /** a pista (um traço por letra, ui/PistaForca.tsx) já foi pedida neste cartão; guarda de onde a lâmpada sai (o ícone do
   *  botão "Pedir pista") */
  const [pista, setPista] = useState<{ origem: OrigemPista | null } | null>(null);
  const [saindo, setSaindo] = useState(false);
  const [chegada, setChegada] = useState<'entra' | 'sobe'>('entra');
  // cartão novo (o mesmo componente, outro cartão): tudo volta à frente, e ele sobe da pilha
  if (visto !== c.id) {
    setVisto(c.id); setResp(''); setFase('pergunta'); setCor(null); setNaoSei(false); setSaindo(false); setChegada('sobe'); setPista(null);
  }
  const inp = useRef<HTMLInputElement>(null);
  const prox = useRef<HTMLButtonElement>(null);
  const art = useRef<HTMLElement>(null);
  const notou = useRef(false);
  /** a hora em que a correção apareceu: um segundo Enter (ou clique) colado no primeiro não pula a correção */
  const virou = useRef(0);
  const palRef = useRef<HTMLParagraphElement>(null);
  /** o aviso de grafia em cima da letra que faltou, com setinha (aprovado pelo dono em 21/12/2026) */
  const notaRef = useRef<HTMLDivElement>(null);
  /** a altura do cartão na frente, guardada ao corrigir: na correção a altura cruza da antiga para a nova */
  const passagem = useRef<number | null>(null);

  useEffect(() => {
    notou.current = false;
    const t = setTimeout(() => inp.current?.focus({ preventScroll: true }), 30);
    return () => clearTimeout(t);
  }, [c.id]);

  const v: Veredito = naoSei || !cor ? 'errado' : cor.veredito;
  const notaDa = NOTA_DO[v];
  const origem = naoSei ? 'nao-sei' : 'local';
  const grafia = cor?.grafia && cor.grafia.tipos.length ? cor.grafia : undefined;
  const certa = grafia ? grafia.certa : c.verso;
  const rec = s.flash[c.id];
  const volta = (n: Nota) => (treino ? quandoVoltaTreino : quandoVolta)(rec, n, Date.now(), agendaDe(pegaEstado()));
  const g = s.flg[c.id]?.g;
  const vota = (x: 1 | -1) => atualizaMateria(m, (st) => ({ ...st, flg: { ...st.flg, [c.id]: { g: x, tipo: c.tipo || (c.img ? 'imagem' : 'conceito'), mod: c.mod, ts: Date.now() } } }));

  const corrigir = (ns = false) => {
    if (fase !== 'pergunta') return;
    if (!ns && !resp.trim()) { inp.current?.focus(); return; }
    // a altura da frente (cartão com desenho ou figura): na correção o cartão encolhe dela até a nova
    const el = art.current;
    if (el && el.querySelector('.fcard-faixa') && !reduzMovimento()) passagem.current = el.getBoundingClientRect().height;
    if (ns) { setNaoSei(true); setCor(null); } else setCor(corrige(c, resp));
    virou.current = performance.now();
    setFase('verso');
  };

  // a palavra certa preenche a largura do cartão (medida, não pelo número de letras); refaz se a largura ou a fonte mudar
  useLayoutEffect(() => {
    const p = palRef.current;
    if (fase !== 'verso' || !p) return;
    let larg = -1;
    const f = () => { if (p.clientWidth !== larg) { larg = p.clientWidth; ajustaPalavra(p); } };
    f();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null;
    ro?.observe(p);
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) { larg = -1; f(); } });
    return () => { vivo = false; ro?.disconnect(); };
  }, [fase, certa]);
  // o aviso de grafia em cima da letra que faltou (aprovado pelo dono em 21/12/2026, opção A: "coloque o texto que corrige
  // em cima do erro"): o centro do aviso vai para o centro das letras marcadas, sem sair da largura da palavra (quando o
  // aviso é mais largo que ela, fica centrado nela, dentro da linha; o botão do próximo fica de fora); de perto do aviso
  // desce uma setinha à mão para cada letra marcada (letras vizinhas dividem uma) e a ponta para um pouco acima da tinta
  // da letra, acento incluído (medido pela fonte, não pela caixa da linha), sem nunca cobrir o acento que faltou nem a
  // barrinha da letra a mais. Medidas de layout (offset*) e diferenças dentro da palavra: a entrada animada dela
  // (translateY) não muda o resultado.
  useLayoutEffect(() => {
    const nota = notaRef.current, pal = palRef.current;
    const row = pal?.parentElement;
    if (fase !== 'verso' || !nota || !pal || !row) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try { ctx = /jsdom/i.test(navigator.userAgent) ? null : document.createElement('canvas').getContext('2d'); } catch { ctx = null; }
    /** o alto da tinta de uma marca, na tela: letra marcada pela fonte (acento incluído); a barrinha da letra a mais, pela caixa */
    const tintaTop = (e: Element, r: DOMRect) => {
      if (!e.classList.contains('fcard-gm') || !ctx) return r.top;
      ctx.font = getComputedStyle(e).font;
      const mt = ctx.measureText(e.textContent || '');
      const asc = mt.fontBoundingBoxAscent, tinta = mt.actualBoundingBoxAscent;
      return Number.isFinite(asc) && Number.isFinite(tinta) && asc > 0 ? r.top + asc - tinta : r.top;
    };
    const f = () => {
      const av = nota.querySelector<HTMLElement>('.fcard-aviso'), svg = nota.querySelector<SVGSVGElement>('.fcard-nota-seta');
      const pr = pal.getBoundingClientRect();
      const ms = [...pal.querySelectorAll('.fcard-gm, .fcard-gm0')].map((e) => { const r = e.getBoundingClientRect(); return { x: (r.left + r.right) / 2 - pr.left, topo: tintaTop(e, r) - pr.top }; });
      if (!av || !svg || !ms.length) return;
      // a palavra no sistema da nota
      const px = row.offsetLeft + pal.offsetLeft - nota.offsetLeft, py = row.offsetTop + pal.offsetTop - nota.offsetTop;
      const fs = parseFloat(getComputedStyle(pal).fontSize) || 100;
      // letras vizinhas (centros a menos de 3/4 do tamanho da fonte) dividem uma seta, que aponta para o meio delas
      const grupos: { x: number; topo: number }[][] = [];
      [...ms].sort((a, b) => a.x - b.x).forEach((mk) => { const g = grupos[grupos.length - 1]; if (g && mk.x - g[g.length - 1].x < 0.75 * fs) g.push(mk); else grupos.push([mk]); });
      const alvos = grupos.map((g) => ({ x: px + g.reduce((a, b) => a + b.x, 0) / g.length, topo: Math.min(...g.map((mk) => mk.topo)) }));
      // a largura da palavra (a tinta das letras, não a linha reservada)
      const rg = document.createRange(); rg.selectNodeContents(pal);
      const rs = typeof rg.getClientRects === 'function' ? [...rg.getClientRects()].filter((r) => r.width > 0) : [];
      const wl = px + (rs.length ? Math.min(...rs.map((r) => r.left)) : pr.left) - pr.left;
      const wr = px + (rs.length ? Math.max(...rs.map((r) => r.right)) : pr.right) - pr.left;
      // o aviso: centro nas marcas, dentro da largura da palavra; mais largo que ela, centrado nela; sempre dentro da linha
      const cs = getComputedStyle(row), w = av.offsetWidth;
      const cl = row.offsetLeft - nota.offsetLeft + parseFloat(cs.paddingLeft);
      const cr = row.offsetLeft - nota.offsetLeft + row.clientWidth - parseFloat(cs.paddingRight);
      const mx = (alvos[0].x + alvos[alvos.length - 1].x) / 2;
      const noTexto = w <= wr - wl ? Math.min(Math.max(mx, wl + w / 2), wr - w / 2) : (wl + wr) / 2;
      const centro = Math.min(Math.max(noTexto, cl + w / 2), cr - w / 2);
      const nx = Math.round(centro - (av.offsetLeft + w / 2));
      nota.style.setProperty('--nx', nx + 'px');
      // as setas: da borda de baixo do aviso até um pouco acima da tinta da letra marcada
      const aL = av.offsetLeft + nx, aR = aL + w;
      const yTxt = av.offsetTop + av.offsetHeight + 2;
      const folga = Math.max(6, 0.07 * fs);
      const n = (v: number) => v.toFixed(1);
      svg.innerHTML = alvos.map(({ x: xe, topo }) => {
        const x0 = Math.min(Math.max(xe, aL + 10), aR - 10), y0 = yTxt, y1 = Math.max(y0 + 8, py + topo - folga);
        const qx = (x0 + xe) / 2 + (xe >= x0 ? -8 : 8), qy = (y0 + y1) / 2;
        const ang = Math.atan2(y1 - qy, xe - qx), k = 9, a1 = ang + Math.PI - 0.5, a2 = ang + Math.PI + 0.5;
        return `<path d="M${n(x0)} ${n(y0)}Q${n(qx)} ${n(qy)} ${n(xe)} ${n(y1)}"/><path d="M${n(xe + k * Math.cos(a1))} ${n(y1 + k * Math.sin(a1))}L${n(xe)} ${n(y1)}L${n(xe + k * Math.cos(a2))} ${n(y1 + k * Math.sin(a2))}"/>`;
      }).join('');
    };
    f();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null;
    ro?.observe(pal);
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) f(); });
    return () => { vivo = false; ro?.disconnect(); };
  }, [fase, certa]);
  // frente -> correção: o foco vai ao botão do próximo e a altura do cartão cruza da antiga para a nova
  useLayoutEffect(() => {
    if (fase !== 'verso') return;
    prox.current?.focus({ preventScroll: true });
    const h0 = passagem.current, el = art.current;
    passagem.current = null;
    if (h0 === null || !el || typeof el.animate !== 'function') return;
    const h1 = el.getBoundingClientRect().height;
    const alt = el.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    alt.onfinish = () => { el.style.height = ''; };
  }, [fase]);

  // a pergunta em linhas equilibradas (ajustaPergunta) e a faixa do desenho ou da figura, que encolhe quando a pergunta é
  // longa (a frente e a pilha cabem na janela); refaz se a largura do cartão ou a fonte mudar
  useLayoutEffect(() => {
    const el = art.current;
    const perg = el?.querySelector<HTMLElement>('.fcard-perg');
    if (fase !== 'pergunta' || !el || !perg) return;
    const temFaixa = !!el.querySelector('.fcard-faixa');
    let larg = -1;
    const f = (forca = false) => {
      const w = perg.clientWidth;
      if (forca || w !== larg) { larg = w; acertaPergunta(el, perg); }
      if (temFaixa) ajustaFaixa(el);
    };
    f();
    // a altura da pergunta mudou: a faixa refaz a conta (só ela: a pergunta não se mede de novo por causa da própria largura)
    let alt = -1;
    const ro = temFaixa && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { const h = perg.offsetHeight; if (h !== alt) { alt = h; ajustaFaixa(el); } }) : null;
    ro?.observe(perg);
    const rz = () => f();
    addEventListener('resize', rz);
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) f(true); });
    return () => { vivo = false; ro?.disconnect(); removeEventListener('resize', rz); };
  }, [fase, c.id]);

  const nota1 = () => { if (notou.current) return; notou.current = true; aoNotar(notaDa, origem); };
  // "Próximo cartão": o respondido sai e só no fim dele o próximo sobe da pilha (nunca dois textos juntos)
  const proximo = () => {
    if (fase !== 'verso' || saindo || performance.now() - virou.current < ESPERA_DO_CLIQUE_DUPLO) return;
    if (reduzMovimento()) { nota1(); return; }
    setSaindo(true);
  };
  useEffect(() => {
    if (!saindo) return;
    const t = setTimeout(nota1, 700); // garantia, se o fim da animação não vier
    return () => clearTimeout(t);
  }, [saindo]); // eslint-disable-line react-hooks/exhaustive-deps

  // teclado na correção: Enter fora de botão vai ao próximo
  useEffect(() => {
    if (fase !== 'verso') return;
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)) return;
      if (e.key === 'Enter' && !e.repeat && (!alvo || !alvo.closest('button, a, [role="button"]'))) { e.preventDefault(); proximo(); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  const lido = fase === 'verso'
    ? `${VEREDITO_TXT[v]}.${grafia ? ' ' + grafia.aviso : ''} Resposta certa: ${certa}.${resp.trim() ? ` Você escreveu: ${resp.trim()}.` : ''}`
    : '';
  const tam = tamanhoPalavra(certa);
  const info = infoMateria(m) || MATERIAS[0];
  const estiloCm = coresCartao(m, fase === 'verso' ? v : undefined);
  const palavra = <p ref={palRef} className={'fcard-pal fcard-pal-' + tam} lang="pt-BR"><span className="fcard-pal-in"><PalavraCerta texto={certa} grafia={grafia} /></span></p>;
  const prox0 = proximos.length ? infoMateria(proximos[0].m) : undefined;

  return (
    <div className={'fcard-area' + (saindo ? ' fcard-saindo' : '')}>
      <div className={'fcard-mesa' + (proximos.length ? ' fcard-mesa-leque' : ' fcard-sem-pilha' + (lista ? ' fcard-ultimo' : ''))}>
        {proximos.length > 0 && <Leque key={'lq-' + c.id} ms={proximos.map((x) => x.m)} anda={chegada === 'sobe'} />}
        <article ref={art} aria-labelledby={'fcard-p-' + c.id}
          className={'fcard fcard-tom fcard-com-nome fcard-n' + (fase === 'verso' ? ' fcard-corr fcard-v' + v : ' fcard-frente' + (pista ? ' fcard-com-pista' : '')) + (saindo ? ' fcard-sai' : chegada === 'sobe' ? ' fcard-sobe' : '')}
          style={estiloCm}
          onAnimationEnd={(e) => { if (saindo && e.target === e.currentTarget) nota1(); }}>
          <i className="fcard-fio" aria-hidden />
          {/* o nome da matéria apagado no canto de cima, pequeno e inteiro, na cor da matéria (aprovado pelo dono em 21/12/2026:
              "o A porém menor ainda"); o texto do cartão desce o bastante para nunca passar por cima dele */}
          <span className="fcard-nome" aria-hidden>{info.nome}</span>
          {fase === 'pergunta' ? (<>
            {/* a pergunta vem antes do desenho ou da figura (também para o leitor de tela): o desenho é o apoio dela */}
            <div className="fcard-topo">
              {/* key: um cartão novo ganha um h2 novo (ajustaPergunta põe <br> no texto deste) */}
              <h2 key={c.id} className="fcard-perg" id={'fcard-p-' + c.id}>{comFracoes(c.frente)}</h2>
              <Palco m={m} c={c} />
            </div>
            {pista && <PistaForca key={'pt-' + c.id} verso={c.verso} semente={c.id} origem={pista.origem} anima={!!pista.origem && !reduzMovimento()} texto={resp} />}
            {/* a caixa de resposta do modelo do dono (aprovada em 22/12/2026): "Sua resposta", o campo, "Enviar resposta" na cor
                da matéria, "Pedir pista" (um traço por letra, embaixo da pergunta) e "Ver gabarito" à direita */}
            <div className="fcard-baixo fcard-caixa">
              <label className="fcard-cx-rot" htmlFor={'fcard-r-' + c.id}>Sua resposta</label>
              <span className="sr" id={'fcard-dk-' + c.id}>Em uma palavra. Enter envia.</span>
              <input id={'fcard-r-' + c.id} ref={inp} className="fcard-linha fcard-cx-campo" type="text" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                placeholder="Digite a palavra…" value={resp} aria-describedby={'fcard-dk-' + c.id}
                onChange={(e) => setResp(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); corrigir(); } }} />
              <div className="fcard-cx-acoes">
                <button type="button" className={'fcard-cx-enviar' + (resp.trim() ? '' : ' fcard-cx-vazio')} aria-disabled={!resp.trim()} aria-keyshortcuts="Enter" onClick={() => corrigir()}>Enviar resposta</button>
                {/* aria-disabled, e não disabled: no duplo clique, o botão desligado tirava o cursor da caixa e o aluno digitava no vazio */}
                <button type="button" className="fcard-cx-pista" aria-disabled={!!pista} tabIndex={pista ? -1 : undefined}
                  onClick={(e) => { if (!pista) setPista({ origem: origemDaPista(e.currentTarget) }); inp.current?.focus({ preventScroll: true }); }}>
                  <Icone nome="lampada" tam={16} />{pista ? 'Pista usada' : 'Pedir pista'}
                </button>
                <span className="sr" role="status">{pista ? pistaFalada(c.verso) : ''}</span>
                <button type="button" className="fcard-cx-gab" onClick={() => corrigir(true)}>Ver gabarito</button>
              </div>
            </div>
          </>) : (<>
            {/* o desenho continua no quadro, já pronto, ao lado do resultado (dono, 22/12/2026: "poderia aparecer o
                lisossomo desenhado na resposta") */}
            <Palco m={m} c={c} parado />
            <section className="fcard-res">
              <h2 className="sr" id={'fcard-p-' + c.id}>{c.frente}</h2>
              <div className="fcard-reslin">
                <p className="fcard-ver"><IconeResultado v={v} /><span>{VEREDITO_TXT[v]}</span></p>
              </div>
              {grafia && (
                <div ref={notaRef} className="fcard-nota">
                  <svg className="fcard-nota-seta" aria-hidden focusable="false" />
                  <p className="fcard-aviso">{grafia.aviso}</p>
                </div>
              )}
              {/* o botão do próximo cartão dentro do cartão, à direita da palavra certa, e "Volta …" embaixo dele (aprovado
                  pelo dono em 18/12/2026): só o contorno do círculo e a seta, na cor do texto do cartão; o círculo se
                  desenha, depois a seta */}
              <div className="fcard-palrow">
                {palavra}
                <div className="fcard-pxw">
                  <button type="button" ref={prox} className="fcard-px" aria-keyshortcuts="Enter" aria-label={rotuloProximo} onClick={proximo} onKeyDown={seguraEnter}
                    onMouseEnter={(e) => redesenhaSeta(e.currentTarget)} onFocus={(e) => redesenhaSeta(e.currentTarget)}>
                    <svg viewBox="0 0 64 64" aria-hidden focusable="false">
                      <circle className="fcard-px-anel" cx={32} cy={32} r={31} pathLength={1} />
                      <g className="fcard-px-seta"><path className="fcard-px-haste" d="M20.5 32H43" pathLength={1} /><path className="fcard-px-ponta" d="M34 23l9 9-9 9" pathLength={1} /></g>
                    </svg>
                  </button>
                  <p className="fcard-pxv">{g === -1 ? 'Sai das sessões' : maiuscula(volta(notaDa))}</p>
                </div>
              </div>
              {v !== 'certo' && (
                <div className="fcard-avisos">
                  <Link className="fcard-revise" to={`/m/${m}/tema/${c.mod}?aba=revisao`}>Revise este conteúdo<Icone nome="seta" tam={16} /></Link>
                </div>
              )}
            </section>
            <div className="fcard-curt" role="group" aria-label="Curtiu este cartão?">
              <span className="fcard-curt-t" aria-hidden>Curtiu este cartão?</span>
              <button type="button" className={'fcard-sim' + (g === 1 ? ' fcard-on' : '')} aria-pressed={g === 1} onClick={() => vota(1)}>
                <Icone nome="check" tam={14} className="fcard-ok" />Sim
              </button>
              <button type="button" className={'fcard-nao' + (g === -1 ? ' fcard-on' : '')} aria-pressed={g === -1} onClick={() => vota(-1)} title="“Não” tira o cartão das próximas sessões">Não</button>
              {g === -1 && <span className="sr" role="status">Este cartão sai das próximas sessões.</span>}
            </div>
          </>)}
          <p className="sr" aria-live="polite">{lido}</p>
        </article>
        {prox0 && !semLinha && (
          // a linha embaixo do cartão (sem as bordas da pilha; aprovado pelo dono em 18/12/2026): o pontinho e o nome da
          // matéria do próximo cartão à esquerda, "+N cartões" escrito à mão à direita
          <div className={'fcard-pilha' + (chegada === 'sobe' ? ' fcard-anda' : '')} aria-hidden>
            <p className="fcard-prox" style={{ '--k': prox0.paleta.principal } as CSSProperties}>
              <span><i />Próximo: <b>{prox0.nome}</b></span>{resto > 0 && <span className="num">+{resto} {resto === 1 ? 'cartão' : 'cartões'}</span>}
            </p>
          </div>
        )}
        {prox0 && <p className="sr">Próximo cartão: {prox0.nome}{resto > 0 ? `, e mais ${resto}` : ''}.</p>}
      </div>
    </div>
  );
}

function maiuscula(t: string) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

/** Frase para completar: uma lacuna, conferida localmente, com a grafia tolerada (acento ou letra trocada contam como
 *  certo, com o aviso e o trecho em vermelho; logica/correcao.ts, confereCompletarDet). */
function CompletarCartao({ m, c, aoNotar }: { m: MateriaId; c: Completar; aoNotar: (n: Nota, origem: string) => void }) {
  const s = useMateriaEstado(m);
  const [resp, setResp] = useState('');
  const [ver, setVer] = useState<Veredito | null>(null);
  const [grafia, setGrafia] = useState<Grafia | undefined>(undefined);
  const [naoSei, setNaoSei] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { setResp(''); setVer(null); setGrafia(undefined); setNaoSei(false); setTimeout(() => inp.current?.focus(), 30); }, [c.id]);
  const [a, depois] = c.frase.split('___');
  // a pontuação logo depois da caixa não cai sozinha na linha de baixo
  const ponto = /^[)”"’]*[,.;:!?)”"’]*/.exec(depois || '')![0], b = depois?.slice(ponto.length);
  // a caixa começa igual em todas as frases e cresce com o que o aluno escreve; antes tinha o tamanho da resposta ("artéria" ou "veia"?)
  const larg = Math.max(16, Math.min(26, resp.length + 3));
  const corrigir = (ns = false) => {
    if (!ns && !resp.trim()) { inp.current?.focus(); return; }
    const d = ns ? null : confereCompletarDet(c, resp);
    setNaoSei(ns); setVer(d ? d.veredito : 'errado'); setGrafia(d?.grafia && d.grafia.tipos.length ? d.grafia : undefined);
  };
  return (
    <article className="flashcard folha completar">
      <div className="fc-topo"><span className="etq cor">Complete a frase</span></div>
      <p className="cz-frase">
        {comFracoes(a)}
        <span className="cz-caixa">
          <input ref={inp} className={'cz-in' + (ver ? (ver === 'certo' ? ' ok' : ver === 'quase' ? ' qs' : ' er') : '')} style={{ width: `${larg}ch` }}
            value={resp} readOnly={!!ver} onChange={(e) => setResp(e.target.value)} aria-label="Palavra que falta" autoComplete="off" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Enter' && !ver) { e.preventDefault(); corrigir(); } }} />{ponto}
        </span>
        {b !== undefined && comFracoes(b)}
      </p>
      {!ver && (
        <div className="fc-acoes">
          <button className="btn sec" onClick={() => corrigir(true)}>Não sei: ver a resposta</button>
          <button className="btn" onClick={() => corrigir()}>Corrigir</button>
        </div>
      )}
      {ver && (
        <div className="fc-verso">
          <div className={'fc-veredito v-' + ver}>
            <b>{naoSei ? 'Resposta' : rotuloVer(ver)}</b>
            {grafia && <p className="cz-aviso">{grafia.aviso}</p>}
            <p>A palavra é <b>{grafia ? <PalavraCerta texto={grafia.certa} grafia={grafia} /> : c.resp}</b>{(() => { const outras = (c.aceita || []).filter((x) => x.trim().toLowerCase() !== c.resp.trim().toLowerCase()); return outras.length ? ` (também vale: ${outras.join(', ')})` : ''; })()}.</p>
          </div>
          <Gosto m={m} id={c.id} tipo="completar" mod={c.mod} />
          {/* foca: o foco vai à nota sugerida, e Enter confirma e avança (30/12/2026: sem isso, o Enter não fazia nada) */}
          <BotoesNota foca aoNotar={(n) => aoNotar(n, naoSei ? 'nao-sei' : 'local')} sugestao={ver === 'certo' ? 'a' : ver === 'quase' ? 'q' : 'e'} rec={s.flash[c.id]} />
        </div>
      )}
    </article>
  );
}
