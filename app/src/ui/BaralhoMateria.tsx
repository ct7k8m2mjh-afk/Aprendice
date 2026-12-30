import { useMemo, type CSSProperties } from 'react';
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
import { resumoBaralho, type ResumoBaralho } from '../logica/sessaoFlash';

/* A tela Flashcards de uma matéria (PROPOSTA de 30/12/2026, chave baralho=1; o dono autorizou preparar: "Pode"): em vez do
   painel com números e duas listas de filtro, o baralho da matéria. Em cima, a capa: o flashcard aprovado, com as cartas
   em leque, o desenho do primeiro cartão de hoje no quadro e, no lugar da pergunta, quantos esperam o aluno e o botão.
   Embaixo, cada tema é um montinho de cartas (mais cartas, montinho mais alto) com o desenho do primeiro cartão dele;
   clicar já começa. Ao começar, a carta clicada cresce e vira o primeiro cartão da sessão. */

type Tema = { id: string; nome: string };

function cores(m: MateriaId): CSSProperties {
  const p = (infoMateria(m) || MATERIAS[0]).paleta, pr = principalSuave(m, p.principal);
  const c = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'claro', m), e = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'escuro', m);
  return { '--k-c': c.fundo, '--kt-c': c.texto, '--k-e': e.fundo, '--kt-e': e.texto } as CSSProperties;
}
function desenho(m: MateriaId, c?: Flashcard): string | null {
  if (!c) return null;
  if (c.img) return EH_PREVIA ? null : urlFlashImg(m, c.img);
  return DESENHOS_2D[c.id] ? urlDesenho2D(c.id) : null;
}
function Des({ m, c, cedo = false }: { m: MateriaId; c?: Flashcard; cedo?: boolean }) {
  const src = desenho(m, c);
  return <span className="bar-des" aria-hidden>{src
    ? <img src={src} alt="" decoding="async" loading={cedo ? 'eager' : 'lazy'} draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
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

/** quantas cartas aparecem atrás da primeira no montinho do tema */
const atras = (n: number) => (n <= 1 ? 0 : n <= 3 ? 1 : n <= 7 ? 2 : 3);

export function BaralhoMateria({ m, cartoes, flash, temas, volta, ocultos, aoComecar }: {
  m: MateriaId; /** os cartões que o aluno não tirou */ cartoes: Flashcard[]; flash: Record<string, FlashRec | undefined>; temas: Tema[];
  /** "O próximo cartão que você já viu volta amanhã." */ volta: string; ocultos: number;
  /** começa a sessão (do tema, ou da matéria toda); soVenc: só os que estão para rever */ aoComecar: (mod: string, soVenc: boolean) => void;
}) {
  const info = infoMateria(m)!;
  const tudo = useMemo(() => resumoBaralho(cartoes, flash), [cartoes, flash]);
  const montes = useMemo(() => temas.map((t) => ({ t, r: resumoBaralho(cartoes.filter((c) => c.mod === t.id), flash) })).filter((x) => x.r.total), [cartoes, flash, temas]);
  const estilo = useMemo(() => cores(m), [m]);
  const novato = tudo.novos === tudo.total;
  const n = tudo.sessao;
  return (
    <div className="bar" style={estilo}>
      <svg className="ffim-fio" aria-hidden focusable="false">
        <filter id="bar-fio" x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={0.7} result="s" />
          <feComponentTransfer in="s" result="a"><feFuncA type="discrete" tableValues="0 1 1 1 1 1" /></feComponentTransfer>
          <feMorphology in="a" operator="dilate" radius={1.1} result="d" />
          <feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1 1 1" /></feComponentTransfer>
          {/* alisado por fora: sem isso o fio sai picotado neste tamanho */}
          <feGaussianBlur in="d" stdDeviation={0.3} result="d2" />
          <feComposite in="d2" in2="t" operator="out" result="anel" />
          <feFlood floodColor="#FCFAF5" floodOpacity={0.82} result="cor" />
          <feComposite in="cor" in2="anel" operator="in" result="fio" />
          <feMerge><feMergeNode in="fio" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </svg>

      <section className="bar-mesa" aria-labelledby="bar-tit">
        {[3, 2, 1].map((k) => <i key={k} className={`bar-lq bar-lq-${k}`} aria-hidden />)}
        <div className="bar-capa">
          <DesCapa m={m} c={tudo.primeiro} />
          <div className="bar-lado">
            <h1 id="bar-tit">Flashcards</h1>
            {n ? (
              <p className="bar-num"><b className="num">{tudo.venc || tudo.novos}</b><span>{tudo.venc
                ? <>{tudo.venc === 1 ? 'cartão' : 'cartões'} para<br />rever hoje</>
                : <>{tudo.novos === 1 ? 'cartão novo' : 'cartões novos'}<br />para começar</>}</span></p>
            ) : <p className="bar-dia">Tudo em dia</p>}
            <div className="bar-acoes">
              {n > 0 && (
                <button type="button" className="btn bar-comecar" onClick={(e) => comecaCom(e.currentTarget.closest<HTMLElement>('.bar-capa'), () => aoComecar('', tudo.venc > 0))}>
                  <Icone nome="cartas" />{tudo.venc ? 'Revisar agora' : 'Começar'}
                </button>
              )}
              <p className="bar-det num">{!n ? volta
                : novato ? `${plural(n, 'cartão', 'cartões')} por vez, com resposta de uma palavra`
                : [tudo.venc > n && `${n} por vez`, tudo.venc > 0 && tudo.novos > 0 && plural(tudo.novos, 'novo', 'novos'), tudo.firmes > 0 && `${tudo.firmes} de ${tudo.total} na memória`].filter(Boolean).join(' · ')}</p>
            </div>
          </div>
        </div>
      </section>

      {montes.length > 1 && (
        <section className="bar-temas" aria-labelledby="bar-tem">
          <div className="bar-cab"><h2 id="bar-tem">{n ? 'Escolha um tema' : 'Temas'}</h2><span className="bar-legenda" aria-hidden><i className="bar-fios"><i style={{ width: '60%' }} /></i>na memória</span></div>
          <ul style={{ '--cols': colunasBaralho(montes.length) } as CSSProperties}>
            {montes.map(({ t, r }, i) => <li key={t.id}><Monte m={m} nome={t.nome} r={r} i={i} capa={tudo.primeiro?.id} aoComecar={(el) => comecaCom(el, () => aoComecar(t.id, r.venc > 0))} /></li>)}
          </ul>
        </section>
      )}
      <p className="fraco fl-nota bar-nota">Acento faltando ou letra trocada contam como certos, com aviso. Acertou, o cartão volta em 1, 3, 7, 16, 35 e 80 dias, mais cedo se a prova estiver perto; quase, amanhã; errou, hoje.{ocultos ? ` ${plural(ocultos, 'cartão marcado', 'cartões marcados')} com “Não” ${ocultos === 1 ? 'sai' : 'saem'} das próximas sessões.` : ''}</p>
      <span className="sr">{info.nome}</span>
    </div>
  );
}

function Monte({ m, nome, r, i, capa, aoComecar }: { m: MateriaId; nome: string; r: ResumoBaralho<Flashcard>; i: number; /** o cartão da capa: o montinho do tema dele mostra o seguinte (e prefere um desenho a uma figura de fundo branco) */ capa?: string; aoComecar: (carta: HTMLElement | null) => void }) {
  const estado = r.venc ? `${r.venc} para rever` : r.novos ? plural(r.novos, 'novo', 'novos') : 'em dia';
  return (
    <button type="button" className={'bar-monte' + (r.venc ? ' bar-venc' : r.novos ? '' : ' bar-emdia')} disabled={!r.sessao} style={{ '--i': i } as CSSProperties}
      aria-label={`${nome}: ${plural(r.total, 'cartão', 'cartões')}, ${estado}, ${r.firmes} na memória`} onClick={(e) => aoComecar(e.currentTarget.querySelector<HTMLElement>('.bar-carta'))}>
      <span className="bar-pilha" aria-hidden>
        {Array.from({ length: atras(r.total) }, (_, k) => <i key={k} className={`bar-tras bar-tras-${k + 1}`} />)}
        <span className="bar-carta"><Des m={m} c={r.ordem.find((c) => c.id !== capa && !c.img) || r.primeiro} cedo={i < 8} /></span>
      </span>
      <b>{nome}</b>
      <small className="num"><span>{plural(r.total, 'cartão', 'cartões')}</span><span className="bar-est">{r.sessao ? null : <Icone nome="check" tam={14} />}{estado}</span></small>
      <i className="bar-fios" aria-hidden><i style={{ width: `${(r.firmes / r.total) * 100}%` }} /></i>
    </button>
  );
}
