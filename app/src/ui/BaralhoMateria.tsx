import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Icone, type NomeIcone } from './Icone';
import { plural } from './comum';
import { reduzMovimento } from './Cartoes';
import { Desenho2D, useDesenho2D } from './Desenho2D';
import { EH_PREVIA, urlFlashImg } from '../dados/conteudo';
import { DESENHOS_2D, urlDesenho2D } from '../dados/ilustracoesFlash';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import type { Flashcard, MateriaId } from '../dados/tipos';
import type { FlashRec } from '../estado/tipos';
import { corSuave, principalSuave } from '../logica/corCartao';
import { emDias } from '../logica/revisao';
import { montaTreinoFlash, resumoBaralho, type ResumoBaralho } from '../logica/sessaoFlash';

/* A tela Flashcards de uma matéria (aprovada pelo dono em 30/12/2026, flash-baralho): em vez do
   painel com números e duas listas de filtro, o baralho da matéria. Em cima, a capa: o flashcard aprovado, com as cartas
   em leque, o desenho do primeiro cartão de hoje no quadro e, no lugar da pergunta, quantos esperam o aluno e o botão.
   Embaixo, cada tema é um montinho de cartas (mais cartas, montinho mais alto) com o desenho do primeiro cartão dele;
   clicar já começa. Ao começar, a carta clicada cresce e vira o primeiro cartão da sessão. */

type Tema = { id: string; nome: string };
type So = '' | 'venc' | 'treino';

function cores(m: MateriaId): CSSProperties {
  const p = (infoMateria(m) || MATERIAS[0]).paleta, pr = principalSuave(m, p.principal);
  const c = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'claro', m), e = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'escuro', m);
  return { '--k-c': c.fundo, '--kt-c': c.texto, '--k-e': e.fundo, '--kt-e': e.texto, '--bt-c': c.acao, '--btx-c': c.acaoTx, '--bt-e': e.acao, '--btx-e': e.acaoTx } as CSSProperties;
}
function desenho(m: MateriaId, c?: Flashcard): string | null {
  if (!c) return null;
  if (c.img) return EH_PREVIA ? null : urlFlashImg(m, c.img);
  return DESENHOS_2D[c.id] ? urlDesenho2D(c.id) : null;
}
function Des({ m, c, cedo = false }: { m: MateriaId; c?: Flashcard; cedo?: boolean }) {
  const src = desenho(m, c);
  return <span className={'bar-des' + (c?.img ? ' bar-fig' : '')} aria-hidden>{src
    ? <img src={src} alt="" decoding={cedo ? 'sync' : 'async'} loading={cedo ? 'eager' : 'lazy'} draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
    : <Icone nome={`m_${m}` as NomeIcone} tam={48} />}</span>;
}

/** o desenho da capa: o mesmo do cartão, com o contorno na medida dele no tema escuro */
function DesCapa({ m, c }: { m: MateriaId; c?: Flashcard }) {
  const d2 = c && !c.img && DESENHOS_2D[c.id] ? c.id : null, dados = useDesenho2D(d2);
  return d2 && dados !== null ? <span className="bar-des" aria-hidden>{dados && <Desenho2D dados={dados} anima={false} semente={d2} />}</span> : <Des m={m} c={c} cedo />;
}

/** quantas colunas: a que deixa menos fileiras e menos lugar vazio na última (12 temas: 6 e 6; 11: 6 e 5; 4: uma fileira) */
export function colunasBaralho(n: number): number {
  const custo = (c: number) => Math.ceil(n / c) + (Math.ceil(n / c) * c - n) * 0.5;
  return [6, 5, 4].reduce((a, b) => (custo(b) < custo(a) ? b : a));
}

/** A carta clicada cresce até o lugar do primeiro cartão da sessão (View Transitions; sem ela, ou com movimento reduzido,
 *  a tela só troca). O CSS (.bar-vai) dá o mesmo nome à carta daqui e ao cartão de lá. */
function comecaCom(carta: HTMLElement | null, vai: () => void) {
  const d = document as Document & { startViewTransition?: (f: () => Promise<void>) => { finished: Promise<void> } };
  if (!carta || !d.startViewTransition || reduzMovimento()) { vai(); return; }
  const raiz = document.documentElement;
  carta.style.setProperty('view-transition-name', 'baralho');
  raiz.classList.add('bar-vai');
  const t = d.startViewTransition(async () => {
    carta.style.removeProperty('view-transition-name');
    flushSync(vai);
    window.scrollTo(0, 0);
    // a sessão abre os cartões da memória num instante; espera o primeiro (e o desenho dele) para a carta ter onde pousar
    for (let k = 0; k < 60 && !document.querySelector('.fcard-frente .fcard-faixa svg, .fcard-frente .fcard-fig'); k++) await new Promise((ok) => setTimeout(ok, 8));
  });
  t.finished.catch(() => { /* a troca foi pulada: a tela já mudou */ }).finally(() => raiz.classList.remove('bar-vai'));
}

/** o nome do tema sem quebra feia: nem linha começando por travessão, nem palavra com hífen partida */
function nomeInteiro(nome: string): ReactNode[] {
  return nome.replace(/ ([—–])/g, '\u00a0$1').split(/( )/).map((p, k) => (p.includes('-') ? <span key={k} className="bar-junto">{p}</span> : p));
}

/** de onde o aluno começou a sessão (o tema e a rolagem): ao voltar dela, a tela e o foco ficam ali; visita nova abre no alto */
const CHAVE_VOLTA = 'ap-baralho-volta';
type Onde = MateriaId | 'todas';
function guardaVolta(m: Onde, mod: string) { try { sessionStorage.setItem(CHAVE_VOLTA, JSON.stringify({ m, mod, y: Math.round(scrollY) })); } catch { /* sem armazenamento */ } }
function leVolta(m: Onde): { mod: string; y: number } | null {
  try { const x = JSON.parse(sessionStorage.getItem(CHAVE_VOLTA) || 'null'); return x && x.m === m && typeof x.mod === 'string' ? { mod: x.mod, y: +x.y || 0 } : null; } catch { return null; }
}
/** só a desta tela: abrir a matéria não apaga de onde o aluno saiu na capa de todas */
function esqueceVolta(m: Onde) { if (leVolta(m)) try { sessionStorage.removeItem(CHAVE_VOLTA); } catch { /* sem armazenamento */ } }

/** quantas cartas aparecem atrás da primeira no montinho do tema */
const atras = (n: number) => (n <= 1 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3);

/** as duas cores do baralho e a cor do texto da matéria (na aba Flashcards a tela não é da matéria) */
const daCor = (m: MateriaId) => ({ className: `bar-cor m-${m}`, style: cores(m) });

/** o fio creme em volta dos desenhos no tema escuro */
function Fio() {
  return (
    <svg className="ffim-fio" aria-hidden focusable="false">
      <filter id="bar-fio" x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation={0.5} result="s" />
        <feComponentTransfer in="s" result="a"><feFuncA type="table" tableValues="0 .75 1 1 1" /></feComponentTransfer>
        <feMorphology in="a" operator="dilate" radius={0.9} result="d" />
        <feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1 1 1" /></feComponentTransfer>
        {/* alisado por fora: sem isso o fio sai picotado neste tamanho */}
        <feGaussianBlur in="d" stdDeviation={0.3} result="d2" />
        <feComposite in="d2" in2="t" operator="out" result="anel" />
        <feFlood floodColor="#FCFAF5" floodOpacity={0.82} result="cor" />
        <feComposite in="cor" in2="anel" operator="in" result="fio" />
        <feMerge><feMergeNode in="fio" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </svg>
  );
}

export function BaralhoMateria({ m, cartoes, flash, temas, volta, ocultos, voltando, treinar = false, aba = false, soCapa = false, titulo, aoComecar }: {
  m: MateriaId; /** o nome na capa: o da matéria, ou o do tema escolhido */ titulo?: string; /** na aba Flashcards: a capa leva o nome da matéria, porque o título da tela já é Flashcards */ aba?: boolean; /** só a capa "Tudo em dia", no lugar do cartão (os temas ficam no seletor) */ soCapa?: boolean; /** os cartões que o aluno não tirou */ cartoes: Flashcard[]; flash: Record<string, FlashRec | undefined>; temas: Tema[];
  /** "O próximo cartão que você já viu volta amanhã." */ volta: string; ocultos: number; /** o aluno está saindo de uma sessão (Voltar da tela ou do navegador) */ voltando: boolean;
  /** começa a sessão (do tema, ou da matéria toda); so: só os que estão para rever, ou o treino extra */ aoComecar: (mod: string, so: So) => void;
  /** com tudo em dia, a capa e os temas oferecem o treino extra (proposta de 30/12/2026) */ treinar?: boolean;
}) {
  const tudo = useMemo(() => resumoBaralho(cartoes, flash, undefined, undefined, treinar), [cartoes, flash, treinar]);
  const montes = useMemo(() => temas.map((t) => ({ t, r: resumoBaralho(cartoes.filter((c) => c.mod === t.id), flash, undefined, undefined, treinar) })).filter((x) => x.r.total), [cartoes, flash, temas, treinar]);
  const estilo = useMemo(() => cores(m), [m]);
  const novato = tudo.novos === tudo.total;
  const n = tudo.sessao, espera = tudo.venc || tudo.novos;
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const de = voltando ? leVolta(m) : null;
    if (!de) {
      esqueceVolta(m);
      // escolheu a matéria no seletor, ou abriu um montinho: o foco do teclado vem para o baralho novo
      if (aba && !voltando && document.activeElement === document.body) raiz.current?.querySelector<HTMLElement>('#bar-tit')?.focus({ preventScroll: true });
      return;
    }
    // depois de a tela se acomodar (gradeTexto.ts alinha os blocos no quadro seguinte)
    const t = setTimeout(() => {
      esqueceVolta(m);
      window.scrollTo({ top: de.y, behavior: 'instant' });
      const montes = [...(raiz.current?.querySelectorAll<HTMLButtonElement>('.bar-monte') || [])];
      const k = montes.findIndex((x) => x.dataset.mod === de.mod);
      // o tema que ficou em dia não recebe foco: vai para o próximo que tem cartão; sem nenhum, para o título
      const alvo = de.mod ? [...montes.slice(k), ...montes.slice(0, Math.max(0, k))].find((x) => !x.disabled) : raiz.current?.querySelector<HTMLElement>('.bar-comecar');
      (alvo || raiz.current?.querySelector<HTMLElement>('#bar-tit'))?.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(t);
  }, [m]); // eslint-disable-line react-hooks/exhaustive-deps
  const comeca = (carta: HTMLElement | null, mod: string, so: So) => { guardaVolta(m, mod); comecaCom(carta, () => aoComecar(mod, so)); };
  const soDe = (r: ResumoBaralho<Flashcard>): So => (r.venc ? 'venc' : r.novos ? '' : 'treino');
  const extra = treinar && !n && tudo.total > 0;
  const abre = n > 0 || extra;
  const comecaTudo = () => { if (abre) comeca(raiz.current?.querySelector<HTMLElement>('.bar-capa') || null, '', soDe(tudo)); };
  return (
    <div className={'bar' + (aba ? ` bar-aba m-${m}` : '')} style={estilo} ref={raiz}>
      <Fio />

      <section className="bar-mesa" aria-labelledby="bar-tit">
        {[3, 2, 1].map((k) => <i key={k} className={`bar-lq bar-lq-${k}`} aria-hidden />)}
        {/* o cartão inteiro começa, com o mouse; no teclado e no leitor de tela, o botão */}
        <div className={'bar-capa' + (abre ? ' bar-viva' : '')} onClick={comecaTudo}>
          <DesCapa m={m} c={tudo.primeiro} />
          <div className="bar-lado">
            {aba ? <h2 id="bar-tit" className="bar-nome" tabIndex={-1}>{titulo || (infoMateria(m) || MATERIAS[0]).nome}</h2> : <h1 id="bar-tit" tabIndex={-1}>Flashcards</h1>}
            {n ? (
              <p className="bar-num"><b className="num">{tudo.venc || tudo.novos}</b><span>{tudo.venc
                ? <>{tudo.venc === 1 ? 'cartão' : 'cartões'} para<br />rever hoje</>
                : <>{tudo.novos === 1 ? 'cartão novo' : 'cartões novos'}<br />para começar</>}</span></p>
            ) : <p className="bar-dia">Tudo em dia</p>}
            <div className="bar-acoes">
              {n > 0 && (
                <button type="button" className="btn bar-comecar" onClick={(e) => { e.stopPropagation(); comecaTudo(); }}>
                  <Icone nome="cartas" />{tudo.venc ? 'Revisar agora' : 'Começar'}
                </button>
              )}
              {extra && <button type="button" className="btn bar-comecar bar-treinar" onClick={(e) => { e.stopPropagation(); comecaTudo(); }}><Icone nome="cartas" />Treinar mesmo assim</button>}
              <p className="bar-det num">{!n ? (extra && tudo.volta ? <>O próximo cartão volta {emDias(tudo.volta)}.<br />Só o que você não acertar volta antes.</> : volta)
                : novato ? <>{espera > n ? `${n} por vez. ` : ''}Você escreve a resposta em uma palavra.</>
                : [espera > n && `${n} por vez`, tudo.venc > 0 && tudo.novos > 0 && `Depois, ${plural(tudo.novos, 'novo', 'novos')}`].filter(Boolean).join('. ')}</p>
            </div>
          </div>
        </div>
      </section>

      {!soCapa && montes.length > 1 && (
        <section className="bar-temas" aria-labelledby="bar-tem">
          <div className="bar-cab"><h2 id="bar-tem">{n ? 'Escolha um tema' : 'Temas'}</h2><span className="bar-legenda num"><i className="bar-fios" aria-hidden><i style={{ width: `${(tudo.firmes / tudo.total) * 100}%` }} /></i>{tudo.firmes} de {tudo.total} na memória</span></div>
          <ul style={{ '--cols': colunasBaralho(montes.length) } as CSSProperties}>
            {montes.map(({ t, r }, i) => <li key={t.id}><Monte m={m} nome={t.nome} r={r} i={i} mod={t.id} volta={r.volta} treinar={treinar} aoComecar={(el) => comeca(el, t.id, soDe(r))} /></li>)}
          </ul>
        </section>
      )}
      <p className="fraco bar-nota">Errou, o cartão volta hoje. Quase acertou, volta amanhã. Acertou, volta cada vez mais tarde: em 1, 3, 7, 16, 35 e 80 dias, ou antes, se a prova estiver perto.{treinar && montes.some((x) => !x.r.sessao) ? ' No treino extra, acertar não muda a data.' : ''} Acento ou letra errada não tira o acerto: o site só avisa.{ocultos ? ` ${plural(ocultos, 'cartão marcado', 'cartões marcados')} com “Não” ${ocultos === 1 ? 'sai' : 'saem'} das próximas sessões.` : ''}</p>
    </div>
  );
}

function Monte({ m, nome, mod, r, i, volta, treinar, convite = 'Treinar mesmo assim', aoComecar }: { m: MateriaId; nome: string; mod: string; r: ResumoBaralho<Flashcard>; i: number; /** com tudo em dia: quando volta o próximo */ volta?: number; treinar: boolean; /** o que aparece no lugar da data, com o mouse ou o foco */ convite?: string; aoComecar: (carta: HTMLElement | null) => void }) {
  const treino = treinar && !r.sessao;
  const estado = r.venc ? `${r.venc} para rever` : r.novos ? plural(r.novos, 'novo', 'novos') : volta ? `volta ${emDias(volta)}` : 'em dia';
  return (
    <button type="button" className={'bar-monte' + (r.venc ? ' bar-venc' : r.novos ? '' : ' bar-emdia') + (treino ? ' bar-extra' : '')} disabled={!r.sessao && !treinar} data-mod={mod} onClick={(e) => aoComecar(e.currentTarget.querySelector<HTMLElement>('.bar-carta'))}>
      <span className="bar-pilha" aria-hidden>
        {Array.from({ length: atras(r.total) }, (_, k) => <i key={k} className={`bar-tras bar-tras-${k + 1}`} />)}
        <span className="bar-carta"><Des m={m} c={r.primeiro} cedo={i < 8} /></span>
      </span>
      <i className="bar-fios" aria-hidden><i style={{ width: `${(r.firmes / r.total) * 100}%` }} /></i>
      <b>{nomeInteiro(nome)}</b>
      <small className="num"><span className={r.sessao ? undefined : 'sr'}>{plural(r.total, 'cartão', 'cartões')}</span><span className="bar-est">{r.sessao ? null : <Icone nome="check" tam={14} />}{estado}</span>{treino && <span className="bar-est bar-vai-treinar">{convite}</span>}<span className="sr">{r.firmes} na memória</span></small>
    </button>
  );
}

export type MateriaBaralho = { m: MateriaId; nome: string; cartoes: Flashcard[]; flash: Record<string, FlashRec | undefined> };
/** A aba Flashcards com todas as matérias em dia: a mesma capa, com o treino extra, e um montinho por matéria, cada um na
 *  cor dela; clicar abre o baralho da matéria, com os temas. */
export function BaralhoGeral({ nome, materias, voltando, soCapa = false, aoComecar, aoEscolher }: { voltando: boolean; soCapa?: boolean; /** "Todas as matérias", "Biologia e Química" */ nome: string; materias: MateriaBaralho[]; aoComecar: () => void; aoEscolher: (m: MateriaId) => void }) {
  const montes = useMemo(() => materias.map((x) => ({ x, r: resumoBaralho(x.cartoes, x.flash, undefined, undefined, true) })).filter((y) => y.r.total), [materias]);
  // o cartão que abre o treino, e as matérias dos três seguintes, nas cartas de trás (como no cartão da sessão)
  const abre = useMemo(() => {
    const l = montaTreinoFlash(materias, 4), id = l[0], x = id && materias.find((y) => y.m === id.m);
    return x ? { m: x.m, c: x.cartoes.find((c) => c.id === id.id), leque: l.slice(1).map((y) => y.m) } : null;
  }, [materias]);
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const de = voltando ? leVolta('todas') : null;
    const t = setTimeout(() => {
      esqueceVolta('todas');
      if (de) window.scrollTo({ top: de.y, behavior: 'instant' });
      if (de || document.activeElement === document.body) (de?.mod ? raiz.current?.querySelector<HTMLElement>(`.bar-monte[data-mod="${de.mod}"]`) : raiz.current?.querySelector<HTMLElement>(de ? '.bar-comecar' : '#bar-tit'))?.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!abre) return null;
  const datas = montes.flatMap((y) => (y.r.volta ? [y.r.volta] : []));
  const firmes = montes.reduce((a, y) => a + y.r.firmes, 0), total = montes.reduce((a, y) => a + y.r.total, 0);
  const comeca = () => { guardaVolta('todas', ''); comecaCom(raiz.current?.querySelector<HTMLElement>('.bar-capa') || null, aoComecar); };
  const cor = daCor(abre.m);
  return (
    <div className="bar bar-aba" ref={raiz}>
      <Fio />
      <section className={`bar-mesa ${cor.className}`} style={cor.style} aria-labelledby="bar-tit">
        {[3, 2, 1].map((k) => { const x = daCor(abre.leque[k - 1] || abre.m); return <i key={k} className={`bar-lq bar-lq-${k} ${x.className}`} style={x.style} aria-hidden />; })}
        <div className="bar-capa bar-viva" onClick={comeca}>
          <DesCapa m={abre.m} c={abre.c} />
          <div className="bar-lado">
            <h2 id="bar-tit" className="bar-nome" tabIndex={-1}>{nome}</h2>
            <p className="bar-dia">Tudo em dia</p>
            <div className="bar-acoes">
              <button type="button" className="btn bar-comecar bar-treinar" onClick={(e) => { e.stopPropagation(); comeca(); }}><Icone nome="cartas" />Treinar mesmo assim</button>
              {datas.length > 0 && <p className="bar-det num">O próximo cartão volta {emDias(Math.min(...datas))}.<br />Só o que você não acertar volta antes.</p>}
            </div>
          </div>
        </div>
      </section>
      {!soCapa && montes.length > 1 && (
        <section className="bar-temas" aria-labelledby="bar-tem">
          <div className="bar-cab"><h2 id="bar-tem">Matérias</h2><span className="bar-legenda num"><i className="bar-fios" aria-hidden><i style={{ width: `${(firmes / total) * 100}%` }} /></i>{firmes} de {total} na memória</span></div>
          <ul style={{ '--cols': colunasBaralho(montes.length) } as CSSProperties}>
            {montes.map(({ x, r }, i) => { const k = daCor(x.m); return <li key={x.m} className={k.className} style={k.style}><Monte m={x.m} nome={x.nome} r={r} i={i} mod={x.m} volta={r.volta} treinar convite="Ver os temas" aoComecar={() => { guardaVolta('todas', x.m); aoEscolher(x.m); }} /></li>; })}
          </ul>
        </section>
      )}
    </div>
  );
}
