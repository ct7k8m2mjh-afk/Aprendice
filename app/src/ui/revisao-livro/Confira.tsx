import { useLayoutEffect, useRef, useState } from 'react';
import { miniOnda, ondaD, textoPuro, type PerguntaConfira } from '../../logica/revisaoLivro';
import { k, PaginaDupla, Seta, useGanchos, useLivro } from './comum';
import { TextoLicao } from './TextoLicao';

const LETRAS = 'ABCD';

/** De qual parada a pergunta vem: o caminho do capítulo com a parada acesa e o botão "Reler esta parte". */
function OndeVem({ x, aoReler }: { x: PerguntaConfira; aoReler: () => void }) {
  const B = useLivro().licao.blocos, i = B.findIndex((b) => b.id === x.bloco), W = 520, H = 76, P = miniOnda(B.length, W, H, 18);
  return (
    <div className="lv-cf-onde">
      <span className="lv-rt">Esta pergunta vem da parada {i + 1}: {B[i].titulo}</span>
      <div className="lv-cf-mapa" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"><path d={ondaD(P)} /></svg>
        {B.map((b, j) => <span key={b.id} className={k(j === i && 'luz')} style={{ left: `${(P[j].x / W) * 100}%`, top: P[j].y }}>{j + 1}</span>)}
      </div>
      <button className="lv-bt-2" type="button" onClick={aoReler}>Reler esta parte</button>
    </div>
  );
}

/**
 * CONFIRA SE ENTENDEU: uma pergunta por tela, com a resposta e o porquê na hora (página direita) e, no fim, o placar
 * e as partes a reler. Teclas A a D respondem; → e Enter seguem.
 */
export function Confira({ n: nSpread }: { n: number }) {
  const L = useLivro();
  const Q = L.licao.confira, quiz = L.vista.quiz, B = L.licao.blocos;
  const [pos, setPos] = useState(() => { const i = quiz.findIndex((x) => x == null); return i < 0 ? { qi: Q.length - 1, fim: true } : { qi: i, fim: false }; });
  const { qi, fim } = pos;
  const peRef = useRef<HTMLDivElement>(null), focaPe = useRef(false);
  const iB = (id: string) => B.findIndex((b) => b.id === id);
  const acertos = Q.filter((x, i) => quiz[i] === x.certa).length;
  const relerDe = (x: PerguntaConfira) => { L.defineReler(x.bloco); L.defineRota(null); L.ir('mapa'); };
  const refaz = () => { L.refaz(); setPos({ qi: 0, fim: false }); };
  const x = Q[qi], r = quiz[qi], resp = r != null;

  const responde = (j: number): boolean => {
    if (fim || quiz[qi] != null || j < 0 || j >= Q[qi].alts.length) return false;
    L.responde(qi, j); focaPe.current = true;
    const ok = j === Q[qi].certa;
    L.fala((ok ? 'Certo. ' : `Errado. A resposta é a ${LETRAS[Q[qi].certa]}. `) + textoPuro(Q[qi].porque));
    return true;
  };
  const avanca = (d: 1 | -1): boolean => {
    if (fim) { if (d < 0) { setPos({ qi: Q.length - 1, fim: false }); return true; } return false; }
    if (d > 0) {
      if (quiz[qi] == null) return true;
      if (qi < Q.length - 1) setPos({ qi: qi + 1, fim: false }); else { setPos({ qi, fim: true }); focaPe.current = true; }
      return true;
    }
    if (qi > 0) { setPos({ qi: qi - 1, fim: false }); return true; }
    return false;
  };
  useLayoutEffect(() => {
    if (!focaPe.current) return;
    const bt = peRef.current?.querySelector<HTMLButtonElement>('.lv-bt-ir');
    if (bt) { focaPe.current = false; bt.focus({ preventScroll: true }); }
  });
  useGanchos({
    avanca,
    enter: () => { if (fim) peRef.current?.querySelector<HTMLButtonElement>('.lv-bt-ir')?.click(); else avanca(1); },
    tecla: (e) => { const j = 'abcd'.indexOf(e.key.toLowerCase()); return e.key.length === 1 && j >= 0 ? responde(j) : false; },
  }, L.ganchos);

  const cab = (
    <header className="lv-cf-cab">
      <h2>Confira se entendeu</h2>
      <div className="lv-cf-pts" aria-hidden="true">{Q.map((q, j) => <i key={j} className={k(quiz[j] == null ? (j === qi && !fim ? 'atual' : '') : quiz[j] === q.certa ? 'ok' : 'er')} />)}</div>
    </header>
  );
  const folioE = <><b>{2 * nSpread + 1}</b><span>{L.licao.capitulo}</span></>;
  const folioD = <><span>{L.licao.titulo}</span><b>{2 * nSpread + 2}</b></>;

  if (fim) {
    const errada = Q.find((q, i) => quiz[i] !== q.certa);
    return (
      <PaginaDupla folioE={folioE} folioD={folioD}
        esq={
          <article className="lv-cf">
            {cab}
            <div className="lv-cf-placar">{acertos}<small>de {Q.length}</small></div>
            <p className="lv-cf-res">{errada ? 'Releia as partes indicadas e refaça.' : 'Tudo certo.'}</p>
            <p className="lv-cf-sub">A Folha de véspera junta o que guardar de cada parada em uma página.</p>
            {/* com erro, o botão principal leva de volta à primeira parada errada; a Folha de véspera fica como segunda opção */}
            <div className="lv-cf-pe" ref={peRef}>
              {errada ? (
                <>
                  <button className="lv-bt-ir" type="button" onClick={() => relerDe(errada)}>Reler a parada {iB(errada.bloco) + 1}<Seta /></button>
                  <button className="lv-bt-2 lv-alto" type="button" onClick={() => L.ir('vespera')}>Abrir a Folha de véspera</button>
                  <button className="lv-lk" type="button" onClick={refaz}>Refazer</button>
                </>
              ) : (
                <>
                  <button className="lv-bt-ir" type="button" onClick={() => L.ir('vespera')}>Abrir a Folha de véspera<Seta /></button>
                  <button className="lv-bt-2 lv-alto" type="button" onClick={refaz}>Refazer</button>
                </>
              )}
            </div>
          </article>
        }
        dir={
          <div className="lv-cf-d">
            <ol className="lv-cf-lista">
              {Q.map((q, j) => {
                const ok = quiz[j] === q.certa;
                return (
                  <li key={j}>
                    <span className={k('m', ok ? 'ok' : 'er')} role="img" aria-label={ok ? 'Certa' : 'Errada'}>
                      {ok ? <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" /></svg> : <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" /></svg>}
                    </span>
                    <span><TextoLicao t={q.p} /></span>
                    {ok ? <span /> : <button className="lv-lk" type="button" onClick={() => relerDe(q)}>Reler a parada {iB(q.bloco) + 1}</button>}
                  </li>
                );
              })}
            </ol>
          </div>
        }
      />
    );
  }
  const ok = r === x.certa;
  return (
    <PaginaDupla folioE={folioE} folioD={folioD}
      esq={
        <article className="lv-cf">
          {cab}
          <div className="lv-cf-n" aria-hidden="true">{qi + 1}<small>de {Q.length}</small></div>
          <p className="lv-cf-p"><TextoLicao t={x.p} /></p>
          <div className="lv-alts" role="group" aria-label={`Alternativas da pergunta ${qi + 1}`}>
            {x.alts.map((a, j) => (
              <button key={j} type="button" className={k('alt', resp && (j === x.certa ? 'certa' : j === r ? 'errada' : 'apagada'))} disabled={resp} aria-keyshortcuts={LETRAS[j]} onClick={() => responde(j)}>
                <span className="lv-l">{LETRAS[j]}</span><span><TextoLicao t={a} /></span>
                {resp && j === x.certa && <span className="sr"> (resposta certa)</span>}{resp && j === r && j !== x.certa && <span className="sr"> (sua resposta)</span>}
              </button>
            ))}
          </div>
          <div className="lv-cf-pe" ref={peRef}>
            {resp
              ? <button className="lv-bt-ir" type="button" onClick={() => avanca(1)}>{qi < Q.length - 1 ? 'Próxima pergunta' : 'Ver o resultado'}<Seta /></button>
              : `Clique na resposta ou use as teclas ${x.alts.map((_, j) => LETRAS[j]).join(', ').replace(/, ([A-D])$/, ' e $1')}.`}
          </div>
        </article>
      }
      dir={
        <div className="lv-cf-d">
          {!resp ? <p className="lv-cf-espera">Responda ao lado. A resposta e o porquê aparecem aqui, na hora.</p> : (
            <>
              <p className={k('cf-v', ok ? 'ok' : 'er')}>{ok ? 'Certo.' : `Não é a ${LETRAS[r!]}. É a ${LETRAS[x.certa]}.`}</p>
              <p className="lv-cf-porque"><TextoLicao t={x.porque} /></p>
              <OndeVem x={x} aoReler={() => relerDe(x)} />
            </>
          )}
        </div>
      }
    />
  );
}
