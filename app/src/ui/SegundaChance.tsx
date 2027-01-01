import { useLayoutEffect, useRef, useState } from 'react';
import type { Letra } from '../dados/tipos';
import { folhaDoErro, type FolhaDoErro } from '../logica/segundaChance';
import { Icone } from './Icone';
import '../estilo/segunda-chance.css';

/** A folha de quem marca aquela letra, a lápis azul, com a marca vermelha embaixo do que está errado. Só o traço aparece: nem mão, nem caneta. */
function Folha({ f }: { f: FolhaDoErro }) {
  const [a, b] = f.pegou, pega = f.fila.slice(a, b + 1);
  return (
    <div className="sc-folha" role="img" aria-label={`Números na ordem do quadro: ${f.fila.join(', ')}. No meio da fila, ${pega.join(' e ')} estão circulados. Conta: ${f.cima}, sobre ${f.baixo}, igual a ${f.da}. ${f.marca}`}>
      <div className="sc-fila">
        {f.fila.slice(0, a).map((n, i) => <span key={i}>{n}</span>)}
        <span className="sc-pega">{pega.map((n, i) => <span key={i}>{n}</span>)}
          <svg viewBox="0 0 70 40" preserveAspectRatio="none" aria-hidden="true"><path d="M24 5C43 .8 66 5 67 19C67.6 34 44 38.6 24 36.4C7 34.4 .8 25 3.6 15C6.6 6 25 2 47 5.4" /></svg>
        </span>
        {f.fila.slice(b + 1).map((n, i) => <span key={i}>{n}</span>)}
        <svg className="sc-onda" viewBox="0 0 360 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 7C10 1 18 1 26 6S42 11.4 50 6.4S66 1 74 6S90 11 98 6S114 1.4 122 6.4S138 11 146 6S162 .8 170 6S186 11.2 194 6.4S210 1 218 6S234 11 242 6S258 1.4 266 6S282 11.4 290 6.2S306 1 314 6S330 11 338 6.2S352 2 358 5" /></svg>
      </div>
      <div className="sc-conta">
        <span className="sc-fr"><i>{f.cima}</i><i>{f.baixo}</i></span><span>=</span><span>{f.da}</span>
      </div>
    </div>
  );
}

/** Entre o primeiro erro e a correção: o que aconteceu, onde costuma estar o engano (quando há folha) e a dica. Nunca a resposta. */
export function SegundaChance({ id, letra, dica }: { id: string; letra: Letra; dica: string }) {
  const f = folhaDoErro(id, letra);
  // dica muito longa em janela baixa: o aviso rola, e aí o Tab para nele, para as setas do teclado rolarem também
  // (e a ponta ganha a mesma sombra das alternativas enquanto há linha escondida embaixo)
  const ref = useRef<HTMLElement>(null), [rola, setRola] = useState(false), [mais, setMais] = useState(false);
  const ponta = () => { const e = ref.current; if (e) setMais(e.scrollHeight - e.scrollTop - e.clientHeight > 6); };
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return;
    let vivo = true;
    const mede = () => { if (vivo) { setRola(e.scrollHeight > e.clientHeight + 1); ponta(); } };
    mede(); document.fonts?.ready.then(mede);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mede) : null; ro?.observe(e);
    return () => { vivo = false; ro?.disconnect(); };
  }, [dica]);
  return (
    <section ref={ref} className={'sc' + (f ? ' com-folha' : '') + (rola ? ' rola' : '') + (mais ? ' tem-mais' : '')} onScroll={ponta} role="status" tabIndex={rola ? 0 : -1}>
      <h2 className="sc-tit">Não é a {letra}. Última tentativa.</h2>
      {f && <><p className="sc-rot">Quem marca {letra} costuma fazer assim</p><Folha f={f} /></>}
      <p className="sc-dica"><Icone nome="lampada" tam={20} /><span>{dica}</span></p>
    </section>
  );
}
