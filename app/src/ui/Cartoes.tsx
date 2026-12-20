import { Fragment, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Completar, Flashcard, MateriaId } from '../dados/tipos';
import { confereCompletarDet, criaCorretor, type Correcao, type Veredito } from '../logica/correcao';
import type { Grafia } from '../logica/grafia';
import { agendaDe, quandoVolta } from '../logica/revisao';
import { atualizaMateria, pegaEstado, useMateriaEstado } from '../estado/loja';
import { EH_PREVIA, urlArteMateria, urlFlashImg } from '../dados/conteudo';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { ARTE_NO_LUGAR, DESENHOS_2D, DESENHOS_FLASH, urlDesenhoFlash, type FundoDesenho as FundoDesenhoTipo } from '../dados/ilustracoesFlash';
import { Desenho2D, useDesenho2D, useProposta } from './Desenho2D';
import { corDoCartao } from '../logica/corCartao';
import type { LugarDesenho } from '../logica/proposta';
import { Icone } from './Icone';
import { comFracoes, MateriaDoTexto } from './Fracao';
import { partesFracao } from '../logica/fracao';
import { Protecao } from './Protecao';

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
  return (
    <div className="notas" role="group" aria-label="Como foi" ref={grupo}>
      <span className="fraco">Como foi?</span>
      {([['e', 'Errei', 1], ['q', 'Quase', 2], ['a', 'Acertei', 3]] as [Nota, string, number][]).map(([n, t, k]) => (
        <button key={n} className={'nota n-' + n + (sugestao === n ? ' sugerida' : '')} onClick={() => aoNotar(n)}>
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
   O cartão do flashcard (modelo "Camadas", aprovado pelo dono em 16/12/2026), na cor da matéria dele, em tons dela
   (18/12/2026; logica/corCartao.ts). Cartão liso: na frente, o desenho, a pergunta e, na faixa de baixo (um tom mais
   fundo da matéria), o campo de uma linha, Corrigir e Não sei; na correção, o resultado com cor (verde, âmbar ou
   vermelho: faixa do alto, anel e círculo do ícone), a palavra certa grande, "Revise este conteúdo" (quando não acertou)
   e "Curtiu este cartão?" na faixa de baixo; à direita da palavra certa, dentro do cartão, o botão do próximo (círculo
   com a seta desenhada, aprovado em 18/12/2026) com "Volta …" embaixo. Fora do cartão: a linha "Próximo: <matéria>" e
   "+N cartões". Classes com o prefixo fcard- (flashcard.css).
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
   pouco mais altas que uma palavra curta, e "Discordo da correção" aberto ainda cabe em 800 px). */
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

/** A faixa da frente encolhe quando a pergunta é longa: a frente e a pilha cabem na altura da janela, sem rolagem
 *  (1440 × 900 e 1280 × 800). A faixa ganha um --fk próprio, menor: a figura da pergunta (cartão com imagem) e o desenho
 *  diminuem juntos com ela, sem recorte, centrados; até metade do tamanho aprovado.
 *  Proposta lay (logica/proposta.ts): em "b" (desenho ao lado da pergunta) encolher o desenho só ganha o que ele tem a mais
 *  de altura que a pergunta; em "c" (desenho no canto, fora do fluxo) quem ocupa altura é a reserva em cima e embaixo da
 *  pergunta, do tamanho do desenho: as duas e o desenho encolhem juntos (--fcd no topo do cartão), até a metade. */
export function ajustaFaixa(art: HTMLElement) {
  const faixa = art.querySelector<HTMLElement>('.fcard-faixa');
  const mesa = art.parentElement;
  if (!faixa || !mesa) return;
  const topo = faixa.parentElement;
  faixa.style.removeProperty('--fk');
  topo?.style.removeProperty('--fcd');
  const fk = parseFloat(getComputedStyle(art).getPropertyValue('--fk')) || 1;
  const nat = faixa.offsetHeight;
  const cont = art.closest<HTMLElement>('.conteudo');
  const pe = Math.min(24, cont ? parseFloat(getComputedStyle(cont).paddingBottom) || 0 : 0);
  let falta = Math.ceil(mesa.getBoundingClientRect().bottom + scrollY + pe - innerHeight);
  if (falta <= 0 || nat <= 0) return;
  if (art.classList.contains('fcard-lay-c') && topo) {
    const cs = getComputedStyle(topo);
    const res = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    if (res > 0) topo.style.setProperty('--fcd', String(+Math.max(0.5, (res - falta) / res).toFixed(4)));
    return;
  }
  if (art.classList.contains('fcard-lay-b')) {
    const sobra = nat - (art.querySelector<HTMLElement>('.fcard-perg')?.offsetHeight ?? 0);
    if (sobra <= 0) return;
    falta = Math.min(falta, sobra);
  }
  faixa.style.setProperty('--fk', String(+(fk * Math.max(0.5, (nat - falta) / nat)).toFixed(4)));
}

/** padrão fino atrás do desenho (na cor do texto do cartão, bem apagado): água, íons, lago, ou os raios da luz */
function FundoDesenho({ tipo }: { tipo: FundoDesenhoTipo }) {
  const id = 'fcard-pt-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  let corpo: ReactNode;
  if (tipo === 'luz') {
    let d = '';
    for (let i = 0; i < 15; i++) {
      const a = ((150 + i * 9) * Math.PI) / 180;
      d += `M${(560 + Math.cos(a) * 90).toFixed(1)} ${(64 + Math.sin(a) * 90).toFixed(1)}L${(560 + Math.cos(a) * 640).toFixed(1)} ${(64 + Math.sin(a) * 640).toFixed(1)}`;
    }
    corpo = <path d={d} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />;
  } else {
    const p = tipo === 'agua'
      ? <pattern id={id} width={56} height={22} patternUnits="userSpaceOnUse"><path d="M0 11c7-6 21-6 28 0s21 6 28 0" fill="none" stroke="currentColor" strokeWidth={1.4} /></pattern>
      : tipo === 'ions'
        ? <pattern id={id} width={34} height={34} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={2.6} fill="currentColor" /><circle cx={25} cy={25} r={1.6} fill="currentColor" /></pattern>
        : <pattern id={id} width={64} height={30} patternUnits="userSpaceOnUse"><path d="M6 20q12-9 24 0M38 8q10-7 20 0" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" /></pattern>;
    corpo = <><defs>{p}</defs><rect width="100%" height="100%" fill={`url(#${id})`} /></>;
  }
  return <svg className="fcard-motivo" viewBox="0 0 848 196" preserveAspectRatio="xMidYMid slice" aria-hidden>{corpo}</svg>;
}

/** O desenho do cartão sobre o fundo discreto: na faixa da frente ou na miniatura da correção. Sem desenho, a arte da
 *  matéria no mesmo lugar, com o mesmo fundo (nunca uma faixa vazia). */
function Palco({ m, c, modo, lay }: { m: MateriaId; c: Flashcard; modo: 'faixa' | 'mini'; lay?: LugarDesenho }) {
  // PROPOSTA "des=2d" (logica/proposta.ts): o desenho (WebP sem fundo) direto sobre a cor do cartão, sem painel, brilho,
  // mancha ou papel; na frente, revelado por uma caneta ao entrar; na miniatura da correção, parado.
  // Cartão ainda sem desenho 2D (ou a imagem falhou): nada no lugar (a pergunta sobe), nunca o ícone 3D sobre o cartão.
  // Com lay (o lugar do desenho): "a" embaixo da pergunta e, na correção, some (a resposta é o foco); "b" ao lado da
  // pergunta e, na correção, a miniatura ao lado do resultado; "c" pequeno no canto de cima, onde fica também na correção.
  const com2d = useProposta().des === '2d';
  const d2 = com2d ? DESENHOS_2D[c.id] : undefined;
  const dados2 = useDesenho2D(d2 ? c.id : null);
  if (com2d && (!d2 || dados2 === null)) return null;
  if (d2) {
    if (modo === 'mini' && lay === 'a') return null;
    return (
      <figure className={'fcard-palco fcard-' + modo + ' fcard-2d'} aria-hidden={modo === 'mini' || !dados2 || undefined}>
        {dados2 && <Desenho2D key={dados2.src} dados={dados2} alt={modo === 'faixa' ? d2.alt : undefined} anima={modo === 'faixa' && !reduzMovimento()} semente={c.id} aDireita={modo !== 'faixa'} noCanto={lay === 'c'} />}
      </figure>
    );
  }
  const d = DESENHOS_FLASH[c.id];
  // cartão "com imagem" (flash_img): a figura faz parte da pergunta e ocupa a faixa inteira, sem recorte
  const fig = !d && c.img && !EH_PREVIA ? urlFlashImg(m, c.img) : null;
  if (fig) {
    return (
      <figure className={'fcard-palco fcard-' + modo + ' fcard-comfig'} aria-hidden={modo === 'mini' || undefined}>
        <i className="fcard-brilho" />
        <img className="fcard-fig" src={fig} alt={modo === 'mini' ? '' : 'Figura da pergunta' + (c.credito ? ` (${c.credito})` : '')} decoding="async" draggable={false} />
      </figure>
    );
  }
  const q = d || ARTE_NO_LUGAR;
  const src = d ? urlDesenhoFlash(d.arquivo) : urlArteMateria(m);
  const [l, t, w] = modo === 'mini' ? q.m : q.f;
  const k = (v: number) => `calc(${v}px * var(--fk))`;
  const x = (v: number) => (modo === 'mini' ? k(v) : `calc(50% - ${424 - v}px * var(--fk))`);
  const s = modo === 'faixa' ? d?.s : undefined;
  const mudo = modo === 'mini' || !d;
  return (
    <figure className={'fcard-palco fcard-' + modo + (d ? '' : ' fcard-arte')} aria-hidden={mudo || undefined}>
      <i className="fcard-brilho" /><i className="fcard-mancha fcard-m1" /><i className="fcard-mancha fcard-m2" />
      {modo === 'faixa' && d?.fundo && <FundoDesenho tipo={d.fundo} />}
      {s && <i className="fcard-sombra" style={{ left: x(s[0] - s[2] / 2), top: k(s[1] - 7), width: k(s[2]) }} />}
      {src && <img className="fcard-des" src={src} alt={mudo ? '' : d!.alt} style={{ left: x(l), top: k(t), width: k(w) }} decoding="async" draggable={false} />}
    </figure>
  );
}

/** ícone do resultado, no círculo da cor do resultado */
function IconeResultado({ v }: { v: Veredito }) {
  const d = v === 'certo' ? 'M5.5 12.5l4 4 9-9.5' : v === 'quase' ? 'M5.5 13.5c2-3 4.2-3 6.5 0s4.5 3 6.5 0' : 'M7 7l10 10M17 7L7 17';
  return <span className="fcard-ic" aria-hidden><svg viewBox="0 0 24 24"><path d={d} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
}

const reduzMovimento = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Flashcard: pergunta curta, resposta de uma palavra; o site corrige na hora (aceita acento ou letra trocada, com aviso)
 *  e o aluno pode discordar da nota. */
function FlashcardCartao({ m, c, todos, dic, aoNotar, proximos = [], resto = 0, rotuloProximo = 'Próximo cartão' }: {
  m: MateriaId; c: Flashcard; todos: Flashcard[];
  /** dicionário da matéria (sinônimos e formas): entra no corretor */ dic?: { termo?: string; formas?: string[] }[];
  aoNotar: (n: Nota, origem: string) => void;
  /** a linha embaixo do cartão: a matéria do próximo cartão (só o primeiro da lista conta) e quantos vêm depois dele */
  proximos?: ProximoNaPilha[]; resto?: number;
  /** o nome (aria-label) do botão da seta depois de responder: "Próximo cartão" na aba Flashcards; no Treino geral o que
   *  vem pode não ser cartão */
  rotuloProximo?: string;
}) {
  const s = useMateriaEstado(m);
  // PROPOSTA "lay" (só com des=2d; logica/proposta.ts): o texto do cartão centralizado e o lugar do desenho (a, b ou c)
  const lay = useProposta().lay;
  const corrige = useMemo(() => corretorDe(m, todos, dic), [m, todos, dic]);
  const [visto, setVisto] = useState(c.id);
  const [resp, setResp] = useState('');
  const [fase, setFase] = useState<'pergunta' | 'verso'>('pergunta');
  const [cor, setCor] = useState<Correcao | null>(null);
  const [naoSei, setNaoSei] = useState(false);
  const [nota, setNota] = useState<Nota | null>(null);
  const [saindo, setSaindo] = useState(false);
  const [chegada, setChegada] = useState<'entra' | 'sobe'>('entra');
  // cartão novo (o mesmo componente, outro cartão): tudo volta à frente, e ele sobe da pilha
  if (visto !== c.id) {
    setVisto(c.id); setResp(''); setFase('pergunta'); setCor(null); setNaoSei(false); setNota(null); setSaindo(false); setChegada('sobe');
  }
  const inp = useRef<HTMLInputElement>(null);
  const prox = useRef<HTMLButtonElement>(null);
  const art = useRef<HTMLElement>(null);
  const notou = useRef(false);
  const palRef = useRef<HTMLParagraphElement>(null);
  const passagem = useRef<{ h: number; faixa: HTMLElement; r: DOMRect; d: DOMRect | null } | null>(null);

  useEffect(() => {
    notou.current = false;
    const t = setTimeout(() => inp.current?.focus({ preventScroll: true }), 30);
    return () => clearTimeout(t);
  }, [c.id]);

  const v: Veredito = naoSei || !cor ? 'errado' : cor.veredito;
  const notaDa = NOTA_DO[v];
  const notaFinal = nota || notaDa;
  const origem = nota && nota !== notaDa ? 'discordo' : naoSei ? 'nao-sei' : 'local';
  const grafia = cor?.grafia && cor.grafia.tipos.length ? cor.grafia : undefined;
  const certa = grafia ? grafia.certa : c.verso;
  const rec = s.flash[c.id];
  const volta = (n: Nota) => quandoVolta(rec, n, Date.now(), agendaDe(pegaEstado()));
  const g = s.flg[c.id]?.g;
  const vota = (x: 1 | -1) => atualizaMateria(m, (st) => ({ ...st, flg: { ...st.flg, [c.id]: { g: x, tipo: c.tipo || (c.img ? 'imagem' : 'conceito'), mod: c.mod, ts: Date.now() } } }));

  const corrigir = (ns = false) => {
    if (fase !== 'pergunta') return;
    if (!ns && !resp.trim()) { inp.current?.focus(); return; }
    // guarda onde estavam o cartão e o desenho: a faixa encolhe até a miniatura da correção
    const el = art.current, faixa = el?.querySelector<HTMLElement>('.fcard-faixa');
    if (el && faixa && !reduzMovimento()) {
      const img = faixa.querySelector('img');
      const fant = faixa.cloneNode(true) as HTMLElement;
      // o desenho 2D voa pronto: sem a caneta e sem a máscara
      fant.querySelectorAll('.fcard-d2-anima').forEach((x) => x.classList.remove('fcard-d2-anima'));
      fant.querySelectorAll('[mask]').forEach((x) => x.removeAttribute('mask'));
      passagem.current = { h: el.getBoundingClientRect().height, faixa: fant, r: faixa.getBoundingClientRect(), d: img ? img.getBoundingClientRect() : null };
    }
    if (ns) { setNaoSei(true); setCor(null); } else setCor(corrige(c, resp));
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
  // frente -> correção: a altura do cartão cruza da antiga para a nova e o desenho voa até a miniatura
  useLayoutEffect(() => {
    if (fase !== 'verso') return;
    prox.current?.focus({ preventScroll: true });
    const p = passagem.current, el = art.current;
    passagem.current = null;
    if (!p || !el || typeof el.animate !== 'function') return;
    const ease = 'cubic-bezier(.2,.7,.2,1)';
    const h1 = el.getBoundingClientRect().height;
    const alt = el.animate([{ height: p.h + 'px' }, { height: h1 + 'px' }], { duration: 420, easing: ease });
    alt.onfinish = () => { el.style.height = ''; };
    const mini = el.querySelector<HTMLElement>('.fcard-mini');
    if (!mini) return;
    const r1 = mini.getBoundingClientRect(), i1 = mini.querySelector('img')?.getBoundingClientRect();
    const fant = p.faixa;
    const fk = getComputedStyle(el).getPropertyValue('--fk');
    Object.assign(fant.style, { position: 'fixed', left: p.r.left + 'px', top: p.r.top + 'px', width: p.r.width + 'px', height: p.r.height + 'px', margin: '0', zIndex: '60', background: getComputedStyle(el).backgroundColor, pointerEvents: 'none' });
    if (!fant.style.getPropertyValue('--fk')) fant.style.setProperty('--fk', fk); // a faixa encolhida guarda o --fk dela
    fant.setAttribute('aria-hidden', 'true');
    mini.style.visibility = 'hidden';
    document.body.appendChild(fant);
    const dur = 480;
    fant.animate([
      { left: p.r.left + 'px', top: p.r.top + 'px', width: p.r.width + 'px', height: p.r.height + 'px', opacity: 1 },
      { left: r1.left + 'px', top: r1.top + 'px', width: r1.width + 'px', height: r1.height + 'px', borderRadius: getComputedStyle(mini).borderRadius, opacity: 0.9 },
    ], { duration: dur, easing: ease, fill: 'forwards' });
    const des = fant.querySelector<HTMLElement>('.fcard-des');
    if (des && p.d && i1) {
      des.style.animation = 'none';
      des.animate([
        { left: p.d.left - p.r.left + 'px', top: p.d.top - p.r.top + 'px', width: p.d.width + 'px' },
        { left: i1.left - r1.left + 'px', top: i1.top - r1.top + 'px', width: i1.width + 'px' },
      ], { duration: dur, easing: ease, fill: 'forwards' });
    }
    fant.querySelector('.fcard-motivo')?.animate([{ opacity: 0.12 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    fant.querySelector('.fcard-sombra')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    const fim = setTimeout(() => { mini.style.visibility = ''; fant.remove(); }, dur + 10);
    return () => { clearTimeout(fim); mini.style.visibility = ''; fant.remove(); };
  }, [fase]);

  // a faixa do desenho ou da figura encolhe quando a pergunta é longa (a frente e a pilha cabem na janela)
  useLayoutEffect(() => {
    const el = art.current;
    if (fase !== 'pergunta' || !el || !el.querySelector('.fcard-faixa')) return;
    const f = () => ajustaFaixa(el);
    f();
    const perg = el.querySelector('.fcard-perg');
    let alt = -1;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { const h = (perg as HTMLElement | null)?.offsetHeight ?? 0; if (h !== alt) { alt = h; f(); } }) : null;
    if (perg) ro?.observe(perg);
    addEventListener('resize', f);
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) f(); });
    return () => { vivo = false; ro?.disconnect(); removeEventListener('resize', f); };
  }, [fase, c.id]);

  const nota1 = () => { if (notou.current) return; notou.current = true; aoNotar(notaFinal, origem); };
  // "Próximo cartão": o respondido sai e só no fim dele o próximo sobe da pilha (nunca dois textos juntos)
  const proximo = () => {
    if (fase !== 'verso' || saindo) return;
    if (reduzMovimento()) { nota1(); return; }
    setSaindo(true);
  };
  useEffect(() => {
    if (!saindo) return;
    const t = setTimeout(nota1, 700); // garantia, se o fim da animação não vier
    return () => clearTimeout(t);
  }, [saindo]); // eslint-disable-line react-hooks/exhaustive-deps

  // teclado na correção: Enter fora de botão vai ao próximo (o "Discordo da correção" saiu, pedido do dono em 17/12/2026)
  useEffect(() => {
    if (fase !== 'verso') return;
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)) return;
      if (e.key === 'Enter' && (!alvo || !alvo.closest('button, a, [role="button"]'))) { e.preventDefault(); proximo(); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  const lido = fase === 'verso'
    ? `${VEREDITO_TXT[v]}.${grafia ? ' ' + grafia.aviso : ''} Resposta certa: ${certa}.${resp.trim() ? ` Você escreveu: ${resp.trim()}.` : ''}`
    : '';
  const tam = tamanhoPalavra(certa);
  const info = infoMateria(m) || MATERIAS[0];
  // o cartão na cor principal da matéria, em tons dela (logica/corCartao.ts; aprovado pelo dono em 18/12/2026)
  const cm = corDoCartao(info.paleta.principal, info.paleta.fundoClaro, info.paleta.fundoEscuro);
  const avisos = grafia ? grafia.aviso.split(/(?<=\.)\s+/).filter(Boolean) : [];
  const estiloCm = {
    '--fc-bg': cm.fundo, '--fc-tx': cm.texto, '--fc-fraco': cm.fraco,
    '--fc-faixa': cm.faixa, '--fc-faixa-tx': cm.faixaTx, '--fc-faixa-fraco': cm.faixaFraco, '--fc-campo': cm.campo, '--fc-campo-ph': cm.campoPh,
    '--fc-acao': cm.acao, '--fc-acao-tx': cm.acaoTx,
    // a letra que faltou e o aviso num tom da própria matéria (uma cor só no cartão: dono, 18/12/2026)
    '--fc-grafia': cm.letra,
    ...(fase === 'verso' ? { '--vk': cm.texto, '--vf': cm.res[v].f, '--vr': cm.res[v].f, '--fc-ic': cm.res[v].ic, '--fc-icg': cm.res[v].icg } : {}),
  } as CSSProperties;
  const palavra = <p ref={palRef} className={'fcard-pal fcard-pal-' + tam} lang="pt-BR"><span className="fcard-pal-in"><PalavraCerta texto={certa} grafia={grafia} /></span></p>;
  const prox0 = proximos.length ? infoMateria(proximos[0].m) : undefined;

  return (
    <div className={'fcard-area' + (saindo ? ' fcard-saindo' : '')}>
      <div className={'fcard-mesa' + (proximos.length ? '' : ' fcard-sem-pilha')}>
        <article ref={art} aria-labelledby={'fcard-p-' + c.id}
          className={'fcard' + (lay ? ' fcard-lay fcard-lay-' + lay : '') + (fase === 'verso' ? ' fcard-corr fcard-v' + v : ' fcard-frente') + (saindo ? ' fcard-sai' : chegada === 'sobe' ? ' fcard-sobe' : '')}
          style={estiloCm}
          onAnimationEnd={(e) => { if (saindo && e.target === e.currentTarget) nota1(); }}>
          <i className="fcard-fio" aria-hidden />
          {fase === 'pergunta' ? (<>
            {/* com lay, a pergunta vem antes do desenho (também para o leitor de tela): o desenho é o apoio dela */}
            <div className="fcard-topo">
              {!lay && <Palco m={m} c={c} modo="faixa" />}
              <h2 className="fcard-perg" id={'fcard-p-' + c.id}>{comFracoes(c.frente)}</h2>
              {lay && <Palco m={m} c={c} modo="faixa" lay={lay} />}
            </div>
            <div className="fcard-baixo">
              <label className="sr" htmlFor={'fcard-r-' + c.id}>Sua resposta, em uma palavra</label>
              <span className="sr" id={'fcard-dk-' + c.id}>Enter corrige</span>
              <input id={'fcard-r-' + c.id} ref={inp} className="fcard-linha" type="text" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                placeholder="Digite a palavra…" value={resp} aria-describedby={'fcard-dk-' + c.id}
                onChange={(e) => setResp(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); corrigir(); } }} />
              <button type="button" className="fcard-btn" aria-keyshortcuts="Enter" onClick={() => corrigir()}>Corrigir<kbd aria-hidden>Enter</kbd></button>
              <button type="button" className="fcard-btn fcard-sec" onClick={() => corrigir(true)}>Não sei</button>
            </div>
          </>) : (<>
            <section className="fcard-res">
              <h2 className="sr" id={'fcard-p-' + c.id}>{c.frente}</h2>
              <div className="fcard-reslin">
                <p className="fcard-ver"><IconeResultado v={v} /><span>{VEREDITO_TXT[v]}</span></p>
                <Palco m={m} c={c} modo="mini" lay={lay} />
              </div>
              {/* o botão do próximo cartão dentro do cartão, à direita da palavra certa, e "Volta …" embaixo dele (aprovado
                  pelo dono em 18/12/2026): só o contorno do círculo e a seta, na cor do texto do cartão; o círculo se
                  desenha, depois a seta */}
              <div className="fcard-palrow">
                {palavra}
                <div className="fcard-pxw">
                  <button type="button" ref={prox} className="fcard-px" aria-keyshortcuts="Enter" aria-label={rotuloProximo} onClick={proximo}
                    onMouseEnter={(e) => redesenhaSeta(e.currentTarget)} onFocus={(e) => redesenhaSeta(e.currentTarget)}>
                    <svg viewBox="0 0 64 64" aria-hidden focusable="false">
                      <circle className="fcard-px-anel" cx={32} cy={32} r={31} pathLength={1} />
                      <g className="fcard-px-seta"><path className="fcard-px-haste" d="M20.5 32H43" pathLength={1} /><path className="fcard-px-ponta" d="M34 23l9 9-9 9" pathLength={1} /></g>
                    </svg>
                  </button>
                  <p className="fcard-pxv">{maiuscula(volta(notaFinal))}</p>
                </div>
              </div>
              {(grafia || v !== 'certo') && (
                <div className="fcard-avisos">
                  {/* um aviso por linha ("Faltou o acento." e "Erro de digitação." juntos viram dois) */}
                  {avisos.map((a, i) => <p key={i} className="fcard-aviso">{a}</p>)}
                  {v !== 'certo' && <Link className="fcard-revise" to={`/m/${m}/tema/${c.mod}?aba=revisao`}>Revise este conteúdo<Icone nome="seta" tam={16} /></Link>}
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
        {prox0 && (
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
  const [a, b] = c.frase.split('___');
  const larg = Math.max(6, Math.min(26, c.resp.length + 3));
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
        <input ref={inp} className={'cz-in' + (ver ? (ver === 'certo' ? ' ok' : ver === 'quase' ? ' qs' : ' er') : '')} style={{ width: `${larg}ch` }}
          value={resp} readOnly={!!ver} onChange={(e) => setResp(e.target.value)} aria-label="Palavra que falta"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!ver) corrigir(); } }} />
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
          <BotoesNota aoNotar={(n) => aoNotar(n, naoSei ? 'nao-sei' : 'local')} sugestao={ver === 'certo' ? 'a' : ver === 'quase' ? 'q' : 'e'} rec={s.flash[c.id]} />
        </div>
      )}
    </article>
  );
}
