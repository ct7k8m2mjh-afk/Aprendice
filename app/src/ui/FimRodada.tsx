import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Flashcard, MateriaId } from '../dados/tipos';
import { EH_PREVIA, urlFlashImg } from '../dados/conteudo';
import { DESENHOS_2D, urlDesenho2D } from '../dados/ilustracoesFlash';
import { MATERIAS, materia as infoMateria } from '../dados/materias';
import { corSuave, principalSuave } from '../logica/corCartao';

/* O fim da rodada de flashcards (proposta de 24/12/2026, pedido do dono: "Deixe 1000x melhor tudo"): no lugar da caixa com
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
function Des({ x }: { x: ItemFim }) {
  const src = desenho(x.m, x.c);
  return <span className="ffim-des">{src && <img src={src} alt="" decoding="async" draggable={false} onError={(e) => { e.currentTarget.style.display = 'none'; }} />}</span>;
}

export function FimRodada({ titulo = 'Rodada concluída', itens, children }: { titulo?: string; itens: ItemFim[]; /** os botões */ children: ReactNode }) {
  const n = (k: NotaFim) => itens.filter((x) => x.nota === k).length;
  const a = n('a'), q = n('q'), e = n('e'), total = itens.length;
  const rever = [...itens.filter((x) => x.nota === 'e'), ...itens.filter((x) => x.nota === 'q')];
  const mostra = rever.length > MAX ? rever.slice(0, MAX - 1) : rever;
  const mais = rever.length - mostra.length;
  const casas = mostra.length + (mais ? 1 : 0);
  const grade = casas <= 1 ? 1 : casas <= 4 ? 2 : casas <= 6 ? 3 : 4;
  // o foco vai ao primeiro botão: Enter segue adiante, sem pegar no mouse
  const acoes = useRef<HTMLDivElement>(null);
  useEffect(() => { acoes.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true }); }, []);
  const volta = e ? 'Os que você errou voltam ainda hoje; os demais, na data marcada.' : q ? 'Os de quase voltam amanhã; os demais, na data marcada.' : 'Nenhum erro. Os cartões voltam na data marcada.';
  return (
    <div className="fcard-area">
      <div className="fcard-mesa fcard-sem-pilha ffim-mesa">
        <section className="fcard fcard-n ffim" aria-labelledby="ffim-t">
          <div className="ffim-quadro">
            {rever.length ? (<>
              <h3 className="ffim-rot">Para rever</h3>
              <ul className={'ffim-grade ffim-g' + grade + (casas === 2 ? ' ffim-uma' : '')}>
                {mostra.map((x, i) => (
                  <li key={x.c.id} style={{ '--i': i } as CSSProperties}>
                    <Link className={'ffim-mini ffim-' + x.nota} style={estilo(x.m)} to={`/m/${x.m}/tema/${x.c.mod}?aba=revisao`} aria-label={`${x.c.verso}: ${x.nota === 'e' ? 'você errou' : 'foi quase'}. Revise este conteúdo`}>
                      <Des x={x} />
                      <span className="ffim-pal" lang="pt-BR">{x.c.verso}</span>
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
          <div className="ffim-lado">
            <h2 id="ffim-t" className="ffim-tit">{titulo}</h2>
            <p className="ffim-num num"><b>{a}</b><span>de {total}</span></p>
            <div className="ffim-barra" aria-hidden>
              {a > 0 && <i className="ffim-a" style={{ flexGrow: a }} />}
              {q > 0 && <i className="ffim-q" style={{ flexGrow: q }} />}
              {e > 0 && <i className="ffim-e" style={{ flexGrow: e }} />}
            </div>
            <ul className="ffim-leg num">
              <li className="ffim-a"><b>{a}</b> acertei</li>
              <li className="ffim-q"><b>{q}</b> quase</li>
              <li className="ffim-e"><b>{e}</b> errei</li>
            </ul>
            <p className="ffim-txt">{volta}</p>
          </div>
          <div className="ffim-acoes" ref={acoes}>{children}</div>
        </section>
      </div>
    </div>
  );
}
