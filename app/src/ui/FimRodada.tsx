import { useEffect, useRef, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { EH_PREVIA, urlFlashImg } from '../dados/conteudo';
import { DESENHOS_2D, urlDesenho2D } from '../dados/ilustracoesFlash';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { corSuave, principalSuave } from '../logica/corCartao';

/* O fim da rodada de flashcards (aprovado pelo dono em 25/12/2026, flash-fim-rodada; pedido dele de 24/12/2026: "Deixe 1000x melhor tudo"): no lugar da caixa com
   três números, um cartão com a mesma anatomia do flashcard. No quadro da esquerda, onde fica o desenho, os cartões que o
   aluno errou ou quase acertou, em miniatura, com o desenho e a resposta de cada um (cada miniatura leva ao "Revise este
   conteúdo" daquele cartão); à direita, quantos ele acertou, a barra com as três notas e os botões, no lugar da caixa de
   resposta (Enter começa outra rodada). Sem erro nenhum, o quadro mostra os últimos cartões em leque. */

export type NotaFim = 'a' | 'q' | 'e';
export type ItemFim = { m: MateriaId; c: Flashcard; nota: NotaFim };

/** no quadro cabem 9 miniaturas; com mais que isso, 8 e "+N cartões" */
const MAX = 9;

function estilo(m: MateriaId): CSSProperties {
  const p = (infoMateria(m) || MATERIAS[0]).paleta, pr = principalSuave(m, p.principal);
  const c = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'claro', m), e = corSuave(pr, p.fundoClaro, p.fundoEscuro, 'forte', 'escuro', m);
  return { '--k-c': c.fundo, '--kt-c': c.texto, '--k-e': e.fundo, '--kt-e': e.texto } as CSSProperties;
}
function desenho(m: MateriaId, c: Flashcard): string | null {
  if (c.img) return EH_PREVIA ? null : urlFlashImg(m, c.img);
  return DESENHOS_2D[c.id] ? urlDesenho2D(c.id) : null;
}
/** a resposta na miniatura: --mw é o tamanho da palavra mais comprida, para a letra diminuir até ela caber inteira */
function Pal({ v }: { v: string }) {
  const mw = Math.max(...v.split(/[\s-]+/).map((w) => w.length));
  return <span lang="pt-BR" className={'ffim-pal' + (v.length > 26 ? ' ffim-longa' : '') + (mw >= 17 ? ' ffim-quebra' : '')} style={{ '--mw': mw } as CSSProperties}>{v}</span>;
}
function Des({ x }: { x: ItemFim }) {
  const src = desenho(x.m, x.c);
  return <span className="ffim-des">{src && <img src={src} alt="" decoding="async" draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; }} />}</span>;
}

export function FimRodada({ titulo = 'Rodada concluída', itens, children }: { titulo?: string; itens: ItemFim[]; /** os botões */ children?: ReactNode }) {
  const n = (k: NotaFim) => itens.filter((x) => x.nota === k).length;
  const a = n('a'), q = n('q'), e = n('e'), total = itens.length;
  const rever = [...itens.filter((x) => x.nota === 'e'), ...itens.filter((x) => x.nota === 'q')];
  const mostra = rever.length > MAX ? rever.slice(0, MAX - 1) : rever;
  const mais = rever.length - mostra.length;
  const casas = mostra.length + (mais ? 1 : 0);
  const grade = casas <= 1 ? 1 : casas <= 4 ? 2 : casas <= 6 ? 3 : 4;
  // o foco vai ao primeiro botão: Enter segue adiante, sem pegar no mouse
  const acoes = useRef<HTMLDivElement>(null);
  const nasceu = useRef(0);
  useEffect(() => { nasceu.current = performance.now(); acoes.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true }); }, []);
  // o Enter que ainda é do último cartão (segurado, ou o segundo toque de quem tem pressa) não pode apertar o botão e pular
  // esta tela; nem o Enter apertado por baixo da abertura do logo, ao recarregar a página
  const segura = (ev: ReactKeyboardEvent) => { if (ev.key === 'Enter' && (ev.repeat || performance.now() - nasceu.current < 800 || document.querySelector('.abertura'))) ev.preventDefault(); };
  const volta = e === total ? (total === 1 ? 'Ele volta ainda hoje.' : 'Todos voltam ainda hoje.')
    : e ? 'Os que você errou voltam ainda hoje; os demais, na data marcada.'
    : q === total ? (total === 1 ? 'Ele volta amanhã.' : 'Todos voltam amanhã.')
    : q ? 'Os de quase voltam amanhã; os demais, na data marcada.' : 'Nenhum erro. Os cartões voltam na data marcada.';
  return (
    <div className="fcard-area">
      <div className="fcard-mesa fcard-sem-pilha ffim-mesa">
        <section className="fcard fcard-n ffim" aria-labelledby="ffim-t">
          {/* o fio creme em volta dos desenhos no tema escuro (o CSS liga só no escuro), cerca de 1,2 px na tela */}
          <svg className="ffim-fio" aria-hidden focusable="false">
            <filter id="ffim-fio" x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceAlpha" stdDeviation={0.7} result="s" />
              <feComponentTransfer in="s" result="a"><feFuncA type="discrete" tableValues="0 1 1 1 1 1" /></feComponentTransfer>
              <feMorphology in="a" operator="dilate" radius={1.2} result="d" />
              <feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1 1 1" /></feComponentTransfer>
              <feComposite in="d" in2="t" operator="out" result="anel" />
              <feFlood floodColor="#FCFAF5" floodOpacity={0.82} result="cor" />
              <feComposite in="cor" in2="anel" operator="in" result="fio" />
              <feMerge><feMergeNode in="fio" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </svg>
          <div className="ffim-lado">
            <h2 id="ffim-t" className="ffim-tit">{titulo}</h2>
            <p className="ffim-num num" role="img" aria-label={`${a} de ${total} acertos`}><b>{a}</b><span>de {total}</span></p>
            <div className="ffim-barra" aria-hidden>
              {a > 0 && <i className="ffim-a" style={{ flexGrow: a }} />}
              {q > 0 && <i className="ffim-q" style={{ flexGrow: q }} />}
              {e > 0 && <i className="ffim-e" style={{ flexGrow: e }} />}
            </div>
            <ul className="ffim-leg num">
              {a > 0 && <li className="ffim-a"><b>{a}</b> acertei</li>}
              {q > 0 && <li className="ffim-q"><b>{q}</b> quase</li>}
              {e > 0 && <li className="ffim-e"><b>{e}</b> errei</li>}
            </ul>
            <p className="ffim-txt">{volta}</p>
          </div>
          <div className="ffim-quadro">
            {rever.length ? (<>
              <h3 className="ffim-rot">Para rever</h3>
              <ul className={'ffim-grade ffim-g' + grade + (casas === 2 ? ' ffim-uma' : '')}>
                {mostra.map((x, i) => (
                  <li key={x.c.id} style={{ '--i': i } as CSSProperties}>
                    <Link className={'ffim-mini ffim-' + x.nota} style={estilo(x.m)} to={`/m/${x.m}/tema/${x.c.mod}?aba=revisao`} aria-label={`${x.c.verso}: ${x.nota === 'e' ? 'você errou' : 'foi quase'}. Revise este conteúdo`}>
                      <Des x={x} />
                      <Pal v={x.c.verso} />
                    </Link>
                  </li>
                ))}
                {mais > 0 && <li className="ffim-mais" style={{ '--i': mostra.length } as CSSProperties}><b className="num">+{mais}</b><span>{mais === 1 ? 'cartão' : 'cartões'}</span></li>}
              </ul>
            </>) : (
              <div className="ffim-leque" aria-hidden>
                {itens.slice(-5).map((x, i, l) => <span key={x.c.id} className="ffim-mini" style={{ ...estilo(x.m), '--i': i, '--g': i - (l.length - 1) / 2 } as CSSProperties}><Des x={x} /></span>)}
              </div>
            )}
          </div>
          <div className="ffim-acoes" ref={acoes} onKeyDown={segura} role="group" aria-label={`${titulo}: ${a} de ${total} acertos`}>{children}</div>
        </section>
      </div>
    </div>
  );
}
