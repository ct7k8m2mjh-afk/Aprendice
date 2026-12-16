import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import type { Completar, Flashcard, MateriaId } from '../dados/tipos';
import { confereCompletar, criaCorretor, type Correcao, type Veredito } from '../logica/correcao';
import { corrigeComIA } from '../logica/ia';
import { agendaDe, quandoVolta } from '../logica/revisao';
import { pegaEstado } from '../estado/loja';
import { atualizaMateria, useMateriaEstado } from '../estado/loja';
import { urlFlashImg, EH_PREVIA } from '../dados/conteudo';
import { comFracoes, MateriaDoTexto } from './Fracao';
import { Protecao } from './Protecao';

export type Nota = 'a' | 'q' | 'e';

const corretores = new Map<string, ReturnType<typeof criaCorretor>>();
export function corretorDe(m: MateriaId, cartoes: Flashcard[]) {
  let c = corretores.get(m);
  if (!c) { c = criaCorretor(cartoes); corretores.set(m, c); }
  return c;
}

const TIPO: Record<string, string> = { conceito: 'Conceito', formula: 'Fórmula', identificar: 'Como identificar', comparar: 'Comparação', processo: 'Processo', exemplo: 'Exemplo', imagem: 'Com imagem' };

const HESITA_TXT = 'As ideias essenciais estão aí, mas você escreveu com dúvida. Por isso a sugestão é Quase: confirme se sabia mesmo.';
const HESITA = /\b(acho|talvez|chutei|chute|esqueci|n[aã]o (lembro|sei|tenho certeza))\b/i;
/** fonte do cartão (regra do dono: material de estudo sempre com fonte; protótipo, fonteCartao) */
function linkFonte(f?: string) {
  const mu = String(f || '').match(/https?:\/\/[^\s·]+/); if (!mu) return null;
  return { url: mu[0], dom: mu[0].replace(/^https?:\/\/(www\.)?/, '').split('/')[0] };
}

/** título do veredito do flashcard (Revelação em camadas, aprovada em 16/12: as mesmas palavras das notas — Acertei, Quase,
 *  Errei; "Parece certo" quando a resposta tem dúvida) */
function titVer(v: Veredito, hesita: boolean) { return v === 'certo' ? (hesita ? 'Parece certo' : 'Acertei') : v === 'quase' ? 'Quase' : 'Errei'; }

function rotuloVer(v: Veredito) { return v === 'certo' ? 'Parece certo' : v === 'quase' ? 'Quase' : 'Não bateu'; }

export function Gosto({ m, id, tipo, mod, aviso }: { m: MateriaId; id: string; tipo?: string; mod?: string;
  /** aviso do "Não" antes do clique (bolha ao passar o mouse ou focar; flashcard da Revelação em camadas) */ aviso?: string }) {
  const s = useMateriaEstado(m);
  const avisoId = 'gosto-av-' + id;
  const g = s.flg[id]?.g;
  const vota = (v: 1 | -1) => atualizaMateria(m, (x) => ({ ...x, flg: { ...x.flg, [id]: { g: v, tipo, mod, ts: Date.now() } } }));
  return (
    <div className="gosto">
      <span>Curtiu este cartão?</span>
      <button className="chip" aria-pressed={g === 1} onClick={() => vota(1)}>Sim</button>
      <button className={'chip' + (aviso ? ' gosto-nao' : '')} aria-pressed={g === -1} onClick={() => vota(-1)}
        aria-describedby={aviso ? avisoId : undefined} title={aviso}>Não</button>
      {aviso && <span className="gosto-av" id={avisoId}>{aviso}</span>}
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
    // se os botões ficaram abaixo da dobra, sobe a tela o bastante para eles aparecerem, sem esconder o topo da correção atrás
    // da barra. A medida espera o cartão terminar de mudar de altura (frente → correção) e desconta o deslocamento da animação
    // de entrada das notas; antes media no primeiro quadro e rolava sem precisar (revisão 16/12).
    const card = g.closest('.flashcard');
    const cartao = card?.querySelector<HTMLElement>('.fcc-cartao');
    let vivo = true;
    const mede = () => {
      if (!vivo) return;
      let dy = 0;
      for (let el: HTMLElement | null = g; el && el !== card; el = el.parentElement) {
        const t = getComputedStyle(el).transform;
        if (t && t !== 'none') dy += new DOMMatrixReadOnly(t).m42;
      }
      const falta = g.getBoundingClientRect().bottom - dy + 24 - innerHeight;
      const topo = card?.querySelector('.fcc-cab, .fc-veredito');
      if (falta > 0 && topo) {
        const max = topo.getBoundingClientRect().top - 132;
        scrollBy({ top: Math.max(0, Math.min(falta, max)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    const anims = cartao?.getAnimations?.() || [];
    if (anims.length) Promise.allSettled(anims.map((a) => a.finished)).then(mede); else mede();
    return () => { vivo = false; };
  }, [foca]);
  return (
    <div className="notas" role="group" aria-label="Como foi" ref={grupo}>
      <span className="fraco">Como foi?</span>
      {([['e', 'Errei', 1], ['q', 'Quase', 2], ['a', 'Acertei', 3]] as [Nota, string, number][]).map(([n, t, k]) => (
        <button key={n} className={'nota n-' + n + (sugestao === n ? ' sugerida' : '')} onClick={() => aoNotar(n)}>
          <b>{t}</b>{sugestao === n && <i className="nota-sug">sugerida</i>}<small>{quandoVolta(rec, n, Date.now(), agendaDe(pegaEstado()))}</small><kbd>{k}</kbd>
        </button>
      ))}
    </div>
  );
}


type PropsFlash = Parameters<typeof FlashcardCartao>[0];
/** Flashcard com proteção: uma falha de desenho num cartão não derruba a sessão inteira (dados.md, item 1).
 *  A chave pelo id faz cada cartão nascer de novo (estado limpo e a animação de entrada roda a cada cartão). */
export function FlashcardView(p: PropsFlash) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir este cartão."><FlashcardCartao key={p.c.id} {...p} /></Protecao></MateriaDoTexto.Provider>;
}
export function CompletarView(p: Parameters<typeof CompletarCartao>[0]) {
  return <MateriaDoTexto.Provider value={p.m}><Protecao chave={p.c.id} texto="Não foi possível abrir esta frase."><CompletarCartao {...p} /></Protecao></MateriaDoTexto.Provider>;
}

/* ---------- Revelação em camadas (aprovado pelo dono em 16/12/2026, escolha flN3) ----------
   Ilustrações dos cartões (Nano Banana 2, aprovadas com o modelo): só os cartões deste mapa têm a faixa ilustrada.
   Enquadramento por imagem (todas 4:3, fundo de papel): h = altura da imagem em relação à faixa, y = deslocamento
   vertical, bg = cor do papel da própria imagem (a faixa continua o papel), f = esfumado das bordas laterais,
   mini/mz = ponto e zoom da miniatura, rem = remendos de papel [x, y, largura, altura] em % da imagem. */
type Ilustracao = { arquivo: string; alt: string; h: string; y: string; bg: string; f: string; mini: string; mz: number; rem?: [number, number, number, number][] };
const ILUSTRACOES: Record<string, Ilustracao> = {
  'bio-d001': { arquivo: 'bio-d001.webp', alt: 'Hemácia normal, depois inchada com água entrando, depois rompida', h: '228%', y: '-61.6%', bg: '#F3EEE5', f: '4%', mini: '50% 50%', mz: 1 },
  'bio-d002': { arquivo: 'bio-d002.webp', alt: 'Bomba de sódio e potássio na membrana levando sódio para fora e potássio para dentro com gasto de ATP', h: '211%', y: '-49.6%', bg: '#F4ECE0', f: '9%', mini: '50% 44%', mz: 1.12 },
  'bio-d060': { arquivo: 'bio-d060.webp', alt: 'Broto num vaso se curvando em direção a uma lâmpada', h: '128%', y: '-15%', bg: '#F3EADC', f: '10%', mini: '54% 48%', mz: 1.05 },
  'bio-d047': { arquivo: 'bio-d047.webp', alt: 'Corte de um lago coberto de algas, com escoamento de uma lavoura e um peixe morto no fundo', h: '140%', y: '-21.5%', bg: '#F2E9D8', f: '10%', mini: '50% 56%', mz: 1.1, rem: [[0, 3, 30, 22], [55.5, 3, 44.5, 23.5]] },
};
/** endereço da ilustração do cartão (respeita o base do Vite); null quando o cartão não tem ilustração */
export function ilustracaoDe(id: string): (Ilustracao & { url: string }) | null {
  const il = ILUSTRACOES[id];
  return il && !EH_PREVIA ? { ...il, url: import.meta.env.BASE_URL + 'ilustracoes/flash/' + il.arquivo } : null;
}

function Figura({ il, cls, refEl }: { il: Ilustracao & { url: string }; cls: string; refEl?: Ref<HTMLElement> }) {
  const vars = { '--bg': il.bg, '--h': il.h, '--y': il.y, '--f': il.f, '--mini': il.mini, '--mz': il.mz } as CSSProperties;
  return (
    <figure className={cls} style={vars} ref={refEl}>
      <div className="fcc-fx"><div className="fcc-im">
        <img src={il.url} alt={il.alt} decoding="async" />
        {(il.rem || []).map(([x, y, w, h], k) => <i key={k} className="fcc-rem" style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }} />)}
      </div></div>
    </figure>
  );
}

const semAcento = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
type Achado = { t: string; ini: number; fim: number };
/** onde cada termo aparece no texto, sem acento e sem diferença de maiúscula, como palavra inteira (as posições valem
 *  para o texto original). Termos que se sobrepõem a um já achado ficam de fora. */
export function achaTermos(texto: string, termos: string[]): Achado[] {
  let n = '';
  const mapa: number[] = [];
  for (let i = 0; i < texto.length; i++) { const x = semAcento(texto[i]); for (let k = 0; k < x.length; k++) { n += x[k]; mapa.push(i); } }
  const letra = /[a-z0-9]/;
  const achados: Achado[] = [];
  for (const t of termos) {
    const nt = semAcento(t).trim();
    if (!nt) continue;
    let i = n.indexOf(nt);
    while (i >= 0 && ((i > 0 && letra.test(n[i - 1])) || (i + nt.length < n.length && letra.test(n[i + nt.length])))) i = n.indexOf(nt, i + 1);
    if (i < 0) continue;
    const ini = mapa[i], fim = mapa[i + nt.length - 1] + 1;
    if (achados.some((a) => ini < a.fim && fim > a.ini)) continue;
    achados.push({ t, ini, fim });
  }
  return achados.sort((a, b) => a.ini - b.ini);
}

/** texto com os termos essenciais marcados (marca-texto = está na resposta; sublinhado tracejado = faltou) */
function Marcado({ texto, achados, faltou, atraso }: { texto: string; achados: Achado[]; faltou?: (t: string) => boolean; atraso: number }) {
  const out: ReactNode[] = [];
  let pos = 0;
  achados.forEach((a, k) => {
    if (a.ini > pos) out.push(<Fragment key={'t' + k}>{comFracoes(texto.slice(pos, a.ini))}</Fragment>);
    out.push(<mark key={'m' + k} className={faltou?.(a.t) ? 'fcc-mkf' : 'fcc-mk'} style={{ '--d': `${atraso + k * 140}ms` } as CSSProperties}>{comFracoes(texto.slice(a.ini, a.fim))}</mark>);
    pos = a.fim;
  });
  if (pos < texto.length) out.push(<Fragment key="fim">{comFracoes(texto.slice(pos))}</Fragment>);
  return <>{out}</>;
}

const IC_VER: Record<Veredito | 'nao', ReactNode> = {
  certo: <path d="M5.5 12.5l4 4 9-9.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />,
  quase: <path d="M5.5 13.5c2-3 4.2-3 6.5 0s4.5 3 6.5 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />,
  errado: <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />,
  nao: <><path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="12" cy="12" r="2.6" fill="currentColor" /></>,
};
const IC_LIVRO = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h10.5a2 2 0 0 1 2 2V19.5H7a2 2 0 0 1-2-2zM5 17.5a2 2 0 0 1 2-2h10.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>;
const IC_USOU = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l3.6 3.6L18 7.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const EASE = 'cubic-bezier(.2,.7,.2,1)';

/** Flashcard: pergunta curta no estilo das discursivas; o aluno escreve, o app corrige (local ou IA simulada) e ele confirma.
 *  Modelo "Revelação em camadas": a correção se revela de cima para baixo, como um professor explicando — veredito,
 *  resposta-modelo × sua resposta, comentário, cuidado e fonte. A ilustração (quando o cartão tem) é uma faixa no topo da
 *  frente e encolhe até virar a miniatura ao lado do veredito. */
function FlashcardCartao({ m, c, todos, aoNotar, usarIA = true, tema, conteudo }: { m: MateriaId; c: Flashcard; todos: Flashcard[]; aoNotar: (n: Nota, origem: string) => void; usarIA?: boolean;
  /** nome do tema e do conteúdo do cartão: faixa no topo do cartão (sistema do protótipo) */ tema?: string; conteudo?: string }) {
  const s = useMateriaEstado(m);
  const corrige = useMemo(() => corretorDe(m, todos), [m, todos]);
  const [resp, setResp] = useState('');
  const [fase, setFase] = useState<'pergunta' | 'corrigindo' | 'verso'>('pergunta');
  const [cor, setCor] = useState<Correcao | null>(null);
  const [origem, setOrigem] = useState('local');
  const inp = useRef<HTMLTextAreaElement>(null);
  const cartao = useRef<HTMLDivElement>(null);
  const faixa = useRef<HTMLElement>(null);
  const mini = useRef<HTMLElement>(null);
  const artigo = useRef<HTMLElement>(null);
  /** saída para o próximo cartão: a nota escolhida fica marcada, o cartão sai para a esquerda e só então a nota é gravada */
  const saida = useRef<number | null>(null);
  useEffect(() => () => { if (saida.current != null) clearTimeout(saida.current); }, []);
  const nota = (n: Nota) => {
    if (saida.current != null) return;
    const art = artigo.current;
    if (!art || matchMedia('(prefers-reduced-motion: reduce)').matches) { aoNotar(n, origem); return; }
    art.querySelector(`.nota.n-${n}`)?.classList.add('fcc-escolhida');
    art.classList.add('fcc-sai');
    saida.current = window.setTimeout(() => { saida.current = null; aoNotar(n, origem); }, 380);
  };
  /** medidas da frente guardadas na hora de virar, para a faixa encolher até a miniatura */
  const voo = useRef<{ r0: DOMRect; i0: DOMRect | null; h0: number } | null>(null);
  useEffect(() => { setResp(''); setFase('pergunta'); setCor(null); setTimeout(() => inp.current?.focus(), 30); }, [c.id]);

  const vira = () => {
    const el = cartao.current;
    if (el) voo.current = { r0: faixa.current?.getBoundingClientRect() || el.getBoundingClientRect(), i0: faixa.current?.querySelector('.fcc-im')?.getBoundingClientRect() || null, h0: el.getBoundingClientRect().height };
    setFase('verso');
  };
  const corrigir = async (naoSei = false) => {
    if (!naoSei && !resp.trim()) { inp.current?.focus(); return; }
    if (naoSei) { setCor(null); setOrigem('nao-sei'); vira(); return; }
    if (usarIA) {
      setFase('corrigindo');
      const r = await corrigeComIA(c, resp, corrige);
      setCor(r); setOrigem(r.origem);
    } else { setCor(corrige(c, resp)); setOrigem('local'); }
    vira();
  };

  // passagem frente → correção: a própria miniatura nasce com o tamanho, a posição e o recorte da faixa e encolhe até o
  // lugar dela; o cartão cruza a altura antiga e a nova. Com "reduzir movimento", troca direto.
  useLayoutEffect(() => {
    const v0 = voo.current;
    voo.current = null;
    const el = cartao.current;
    if (fase !== 'verso' || !v0 || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const h1 = el.getBoundingClientRect().height;
    el.style.overflow = 'hidden';
    const b = el.animate([{ height: v0.h0 + 'px' }, { height: h1 + 'px' }], { duration: 380, easing: EASE });
    b.onfinish = b.oncancel = () => { el.style.overflow = ''; };
    const mn = mini.current;
    const im1 = mn?.querySelector('.fcc-im');
    if (!mn || !im1 || !v0.i0) return;
    mn.style.animation = 'none';
    const r1 = mn.getBoundingClientRect(), i1 = im1.getBoundingClientRect(), r0 = v0.r0, i0 = v0.i0;
    const sc = i0.width / i1.width;
    const tx = i0.left - r1.left - sc * (i1.left - r1.left);
    const ty = i0.top - r1.top - sc * (i1.top - r1.top);
    // janela da faixa nas coordenadas da miniatura → recorte inicial; o papel fora da imagem vem de uma sombra da cor do papel
    const L = (r0.left - r1.left - tx) / sc, T = (r0.top - r1.top - ty) / sc, W = r0.width / sc, H = r0.height / sc;
    const bg = getComputedStyle(mn).getPropertyValue('--bg').trim();
    const spread = Math.ceil(Math.max(-L, -T, L + W - r1.width, T + H - r1.height, 0)) + 2;
    mn.classList.add('fcc-voa');
    mn.style.transformOrigin = '0 0';
    mn.style.boxShadow = `0 0 0 ${spread}px ${bg}`;
    const a = mn.animate([
      { transform: `translate(${tx}px, ${ty}px) scale(${sc})`, clipPath: `inset(${T}px ${r1.width - L - W}px ${r1.height - T - H}px ${L}px round ${16 / sc}px)` },
      { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 14px)' },
    ], { duration: 460, easing: EASE });
    a.onfinish = a.oncancel = () => { mn.classList.remove('fcc-voa'); mn.style.boxShadow = ''; mn.style.transformOrigin = ''; };
  }, [fase]);

  // resposta com dúvida ("acho que…") não recebe Acertei sugerido: acerto no chute conta como não sabido (Método, pilar 3; protótipo)
  const hesita = !!cor && cor.veredito === 'certo' && HESITA.test(resp);
  const sug: Nota | null = cor ? (cor.veredito === 'certo' ? (hesita ? 'q' : 'a') : cor.veredito === 'quase' ? 'q' : 'e') : origem === 'nao-sei' ? 'e' : null;
  const img = c.img ? (EH_PREVIA ? null : urlFlashImg(m, c.img)) : null;
  const il = img ? null : ilustracaoDe(c.id);

  const tipo = TIPO[c.tipo || (c.img ? 'imagem' : '')] || 'Flashcard';
  const novo = !s.flash[c.id]?.hist?.length;
  const vivo = <p className="sr" aria-live="polite">{fase === 'verso' ? (cor ? `${titVer(cor.veredito, hesita)}. ${cor.faltou.length && cor.veredito !== 'certo' ? `Faltou: ${cor.faltou.join(', ')}. ` : ''}${hesita ? HESITA_TXT : cor.comentario}` : 'Resposta-modelo aberta.') : ''}</p>;

  if (fase !== 'verso') return (
    <article className="flashcard fcc fcc-frente" aria-labelledby={'fcf-' + c.id}>
      <div className="fcc-cartao" ref={cartao}>
        {il && <Figura il={il} cls="fcc-faixa" refEl={faixa} />}
        {img && <figure className="fcc-print" ref={faixa as Ref<HTMLElement>}><img src={img} alt="Figura da pergunta" /></figure>}
        <div className={'fcc-corpo' + (il || img ? '' : ' so')}>
          <div className="fcc-meta">
            {tema ? <span className="fcc-tema"><i className="ponto-sub fcc-ponto" aria-hidden /><b>{tema}</b>{conteudo && <span className="fcc-sub">{conteudo}</span>}</span> : <span />}
            <span className="fcc-selo">{novo ? 'Novo · ' : ''}{tipo}</span>
          </div>
          <h2 className="fcc-perg" id={'fcf-' + c.id}>{comFracoes(c.frente)}</h2>
          <label className="sr" htmlFor={'fc-' + c.id}>Sua resposta, com as suas palavras</label>
          <textarea id={'fc-' + c.id} ref={inp} className="fcc-linha" rows={1} value={resp} readOnly={fase !== 'pergunta'} placeholder="Escreva o que você lembra…"
            aria-describedby={'fcf-' + c.id}
            onChange={(e) => { setResp(e.target.value); const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 112) + 'px'; /* até 3 linhas; acima disso o campo rola por dentro */ }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (fase === 'pergunta') corrigir(); } }} />
          <div className="fcc-acoes">
            {fase === 'pergunta' ? <>
              <button type="button" className="fcc-btn" onClick={() => corrigir()}>Corrigir</button>
              <button type="button" className="fcc-btn fcc-sec" onClick={() => corrigir(true)}>Não sei</button>
            </> : <p className="fcc-corrigindo" role="status"><span className="giro-p" /> Corrigindo…</p>}
            <p className="fcc-dicas"><span><kbd>Enter</kbd> corrige</span><span><kbd>Shift</kbd> + <kbd>Enter</kbd> pula linha</span></p>
          </div>
        </div>
      </div>
      {vivo}
    </article>
  );

  const v: Veredito | 'nao' = cor ? cor.veredito : 'nao';
  const tit = v === 'nao' ? 'Resposta' : titVer(v, hesita);
  const com = v === 'nao' ? 'Sem problema: leia a resposta-modelo com calma. Este cartão volta ainda hoje, para você tentar de novo.'
    : hesita ? HESITA_TXT : cor!.comentario;
  const fonte = linkFonte(c.fonte);
  const ess = c.essencial || [];
  const alu = resp.trim();
  const noAluno = alu ? achaTermos(alu, ess) : [];
  const faltouN = new Set((cor && cor.veredito !== 'certo' ? cor.faltou : []).map(semAcento));
  const naModelo = achaTermos(c.verso, ess);
  const faltouLista = cor && cor.veredito !== 'certo' ? cor.faltou.filter((x) => x !== c.verso) : [];
  const sub = faltouLista.length ? <>Faltou: <b>{faltouLista.map((x, k) => <Fragment key={k}>{k ? ' · ' : ''}{comFracoes(x)}</Fragment>)}</b></>
    : v === 'certo' ? (ess.length > 1 ? 'Os termos essenciais estão na sua resposta.' : ess.length ? 'O termo essencial está na sua resposta.' : null)
      : v === 'nao' ? 'Os termos essenciais estão marcados na resposta-modelo.' : null;
  const errou = v !== 'certo';
  const atrasoFonte = errou && c.erro_comum ? 660 : 500;
  return (
    <article className={'flashcard fcc fcc-correcao fcc-v' + v} aria-labelledby={'fcv-' + c.id} ref={artigo}>
      <div className="fcc-cartao fcc-corr" ref={cartao}>
        <header className={'fcc-cab' + (il ? '' : img ? ' com-print' : ' sem')}>
          {il && <Figura il={il} cls="fcc-mini" refEl={mini} />}
          {img && <figure className="fcc-print-mini"><img src={img} alt="Figura da pergunta" /></figure>}
          <div className="fcc-cab-tx">
            <p className="fcc-perg-p" id={'fcf-' + c.id}>{comFracoes(c.frente)}</p>
            <p className="fcc-ver" id={'fcv-' + c.id}><span className="fcc-ic"><svg viewBox="0 0 24 24" aria-hidden="true">{IC_VER[v]}</svg></span><span>{tit}</span></p>
            {sub && <p className="fcc-falta">{sub}</p>}
          </div>
        </header>
        <div className="fcc-folha">
          <section className="fcc-cam fcc-c2" style={{ '--d': '180ms' } as CSSProperties} aria-label={alu ? 'Resposta-modelo e sua resposta' : 'Resposta-modelo'}>
            <div className={'fcc-cmp' + (alu ? '' : ' so')}>
              <div className="fcc-col">
                <span className="fcc-rot">Resposta-modelo</span>
                <p className="fcc-mod"><Marcado texto={c.verso} achados={naModelo} faltou={(t) => faltouN.has(semAcento(t))} atraso={520} /></p>
              </div>
              {alu && <div className="fcc-col fcc-col-alu">
                <span className="fcc-rot">Sua resposta</span>
                <p className="fcc-alu"><Marcado texto={alu} achados={noAluno} atraso={660} /></p>
                {noAluno.length > 0 && <ul className="fcc-termos" aria-label="Termos essenciais que você usou">
                  {noAluno.map((a, k) => <li key={a.t} className="fcc-tr" style={{ '--d': `${800 + k * 150}ms` } as CSSProperties}>
                    <mark className="fcc-mk" style={{ '--d': `${860 + k * 150}ms` } as CSSProperties}>{comFracoes(a.t)}</mark><span className="fcc-st">{IC_USOU}você usou</span></li>)}
                </ul>}
              </div>}
            </div>
          </section>
          <section className="fcc-cam fcc-c3" style={{ '--d': '340ms' } as CSSProperties}>
            <span className="fcc-rot">Comentário</span>
            <p className="fcc-com">{com}</p>
          </section>
          {c.erro_comum && errou && <section className="fcc-cam fcc-c4" style={{ '--d': '500ms' } as CSSProperties}>
            <p className="fcc-cuid"><span className="fcc-rot">Cuidado: erro comum</span>{comFracoes(c.erro_comum)}</p>
          </section>}
          <footer className="fcc-cam fcc-c5" style={{ '--d': atrasoFonte + 'ms' } as CSSProperties}>
            {(fonte || c.credito) ? <span className="fcc-fonte">{IC_LIVRO}<span>{fonte ? <>Fonte: <a href={fonte.url} target="_blank" rel="noopener noreferrer">{fonte.dom}<span className="sr"> (abre em outra aba)</span></a></> : null}{fonte && c.credito ? ' · ' : ''}{c.credito ? `Imagem: ${c.credito}` : ''}</span></span> : <span />}
            <Gosto m={m} id={c.id} tipo={c.tipo || (c.img ? 'imagem' : 'conceito')} mod={c.mod} aviso="“Não” tira o cartão das próximas sessões." />
          </footer>
        </div>
      </div>
      {vivo}
      <div className="fcc-notas">
        <p className="fcc-notas-rot"><b>Como foi? Você decide.</b> <span>Teclas 1, 2 e 3 escolhem · Enter confirma</span></p>
        <BotoesNota aoNotar={nota} sugestao={sug} rec={s.flash[c.id]} foca />
      </div>
    </article>
  );
}

/** Frase para completar: uma lacuna, conferida localmente. */
function CompletarCartao({ m, c, aoNotar }: { m: MateriaId; c: Completar; aoNotar: (n: Nota, origem: string) => void }) {
  const s = useMateriaEstado(m);
  const [resp, setResp] = useState('');
  const [ver, setVer] = useState<Veredito | null>(null);
  const [naoSei, setNaoSei] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { setResp(''); setVer(null); setNaoSei(false); setTimeout(() => inp.current?.focus(), 30); }, [c.id]);
  const [a, b] = c.frase.split('___');
  const larg = Math.max(6, Math.min(26, c.resp.length + 3));
  const corrigir = (ns = false) => {
    if (!ns && !resp.trim()) { inp.current?.focus(); return; }
    setNaoSei(ns); setVer(ns ? 'errado' : confereCompletar(c, resp));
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
            <p>A palavra é <b>{c.resp}</b>{(() => { const outras = (c.aceita || []).filter((x) => x.trim().toLowerCase() !== c.resp.trim().toLowerCase()); return outras.length ? ` (também vale: ${outras.join(', ')})` : ''; })()}.</p>
          </div>
          <Gosto m={m} id={c.id} tipo="completar" mod={c.mod} />
          <BotoesNota aoNotar={(n) => aoNotar(n, naoSei ? 'nao-sei' : 'local')} sugestao={ver === 'certo' ? 'a' : ver === 'quase' ? 'q' : 'e'} rec={s.flash[c.id]} />
        </div>
      )}
    </article>
  );
}
