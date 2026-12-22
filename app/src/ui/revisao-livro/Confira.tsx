import { useLayoutEffect, useRef, useState } from 'react';
import { textoPuro, type PerguntaConfira } from '../../logica/revisaoLivro';
import { k, useGanchos, useLivro } from './comum';
import { Cab, Fichario, IcCerto, IcErrado, IcSeta, L, LT, useMedidas, V1, type Aba } from './fichario/pecas';

const LETRAS = 'ABCD';

/**
 * CONFIRA: uma pergunta por vez, no mesmo fichário. À esquerda, a pergunta e as alternativas, nas linhas da folha. À
 * direita, depois de responder, a resposta, o porquê e a parada de onde a pergunta vem. No fim, as partes a reler.
 * Sem contadores, sem placar e sem dica de teclado escrita (R8); as teclas A a D respondem e → e Enter seguem.
 */
export function Confira() {
  const Lv = useLivro();
  const M = useMedidas();
  const { licao } = Lv, Q = licao.confira, quiz = Lv.vista.quiz, B = licao.blocos;
  const [pos, setPos] = useState(() => { const i = quiz.findIndex((x) => x == null); return i < 0 ? { qi: Q.length - 1, fim: true } : { qi: i, fim: false }; });
  const { qi, fim } = pos;
  const peRef = useRef<HTMLElement>(null), focaPe = useRef(false);
  const iB = (id: string) => B.findIndex((b) => b.id === id);
  const relerDe = (x: PerguntaConfira) => { Lv.defineReler(x.bloco); Lv.defineRota(null); Lv.ir('mapa'); };
  const refaz = () => { Lv.refaz(); setPos({ qi: 0, fim: false }); };
  const x = Q[qi], r = quiz[qi], resp = r != null;

  const responde = (j: number): boolean => {
    if (fim || quiz[qi] != null || j < 0 || j >= Q[qi].alts.length) return false;
    Lv.responde(qi, j); focaPe.current = true;
    Lv.fala((j === Q[qi].certa ? 'Certo. ' : `Errado. A resposta é a ${LETRAS[Q[qi].certa]}. `) + textoPuro(Q[qi].porque));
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
  }, Lv.ganchos);

  const cab = <><Cab materia={Lv.materia} cap={licao.capitulo} top={licao.titulo} baixa={M.baixa} /><L c="tit"><span className="lv-t-h1">Confira</span></L><V1 /></>;
  const abas: Aba[] = Lv.spreads.map((sp, j) => ({
    rot: sp.aba, dica: sp.bloco ? textoPuro(sp.titulo) : undefined, txt: !sp.bloco, atual: sp.id === 'confira', lida: !!sp.bloco && !!Lv.vista.lida[sp.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => Lv.ir(sp.id),
  }));
  const marca = (ok: boolean) => <span className={k('cf-m', ok ? 'ok' : 'er')} role="img" aria-label={ok ? 'Certa' : 'Errada'}>{ok ? <IcCerto /> : <IcErrado />}</span>;
  let esq, dir;
  if (fim) {
    const errada = Q.find((q, i) => quiz[i] !== q.certa);
    esq = (
      <>
        {cab}
        <L><span className="lv-t-h2">{errada ? 'Releia as partes indicadas e refaça.' : 'Tudo certo.'}</span></L>
        <V1 />
        <p className="lv-l"><span className="lv-t-sub">A Folha de véspera junta o que guardar de cada parada em uma página.</span></p>
        <div className="lv-enche" />
        {/* com erro, o botão principal leva de volta à primeira parada errada; a Folha de véspera fica como segunda opção */}
        <footer className="lv-pe" ref={peRef}><div className="lv-acoes" data-livre="">
          {errada
            ? <><button className="lv-bt-ir" type="button" onClick={() => relerDe(errada)}>Reler a parada {iB(errada.bloco) + 1}<IcSeta /></button><button className="lv-bt-2" type="button" onClick={() => Lv.ir('vespera')}>Folha de véspera</button></>
            : <button className="lv-bt-ir" type="button" onClick={() => Lv.ir('vespera')}>Abrir a Folha de véspera<IcSeta /></button>}
          <button className="lv-lk" type="button" onClick={refaz}>Refazer</button>
        </div></footer>
      </>
    );
    dir = (
      <>
        <ol className="lv-cf-lista">
          {Q.map((q, j) => {
            const ok = quiz[j] === q.certa;
            return (
              <li key={j} className="lv-cf-item">
                <L>{marca(ok)}</L>
                <div><LT tag="p" t={q.p} />{!ok && <L><button className="lv-lk" type="button" data-livre="" onClick={() => relerDe(q)}>Reler a parada {iB(q.bloco) + 1}: {textoPuro(B[iB(q.bloco)].titulo)}</button></L>}</div>
              </li>
            );
          })}
        </ol>
        <div className="lv-enche" />
      </>
    );
  } else {
    const ok = r === x.certa, origem = B[iB(x.bloco)];
    esq = (
      <>
        {cab}
        <LT c="perg-g" t={x.p} span="t-enun" />
        <V1 data-respiro="" />
        <div className="lv-alts" role="group" aria-label="Alternativas da pergunta">
          {x.alts.map((a, j) => (
            <button key={j} type="button" className={k('alt', resp && (j === x.certa ? 'certa' : j === r ? 'errada' : 'apagada'))} disabled={resp} aria-keyshortcuts={LETRAS[j]} onClick={() => responde(j)}>
              <L c="exn"><span className="lv-t-exn">{LETRAS[j]}</span></L>
              <LT tag="p" t={a} />
              {resp && j === x.certa && <span className="sr"> (resposta certa)</span>}{resp && j === r && j !== x.certa && <span className="sr"> (sua resposta)</span>}
            </button>
          ))}
        </div>
        <div className="lv-enche" data-espalha="" />
      </>
    );
    dir = (
      <>
        {!resp ? <p className="lv-l"><span className="lv-t-sub">Responda ao lado. A resposta e o porquê aparecem aqui.</span></p> : (
          <>
            <L><span className={k('t-h2', ok ? 'certo' : 'errado')}>{ok ? 'Certo.' : `Não é a ${LETRAS[r!]}. É a ${LETRAS[x.certa]}.`}</span></L>
            <V1 />
            <LT tag="p" t={x.porque} />
            <V1 data-respiro="" />
            <L><span className="lv-t-rot">Esta pergunta vem da parada {iB(x.bloco) + 1}</span></L>
            <L><button className="lv-lk lv-forte" type="button" data-livre="" onClick={() => relerDe(x)}>Reler: {textoPuro(origem.titulo)}</button></L>
          </>
        )}
        <div className="lv-enche" data-espalha="" />
        <footer className="lv-pe" ref={peRef}><div className="lv-acoes" data-livre="">
          {resp && <button className="lv-bt-ir" type="button" onClick={() => avanca(1)}>{qi < Q.length - 1 ? 'Próxima pergunta' : 'Ver o resultado'}<IcSeta /></button>}
        </div></footer>
      </>
    );
  }
  return <Fichario M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abas} troca={`confira|${qi}|${fim}`} esq={esq} dir={dir} />;
}
