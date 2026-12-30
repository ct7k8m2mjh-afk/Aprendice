import { useEffect, useRef, useState } from 'react';
import { CAIXA, type Cena as CenaDef } from './cenas/motor';

/**
 * O quadro da carta do tabuleiro em que a ideia do capítulo acontece (ui/revisao-livro/cenas). Toca uma vez, termina com
 * a figura completa e fica parada; "Ver de novo" repete (o botão aparece no fim da primeira vez e não some mais: o foco do
 * teclado fica nele durante a repetição). Com "reduzir movimento", mostra direto a figura completa.
 * `espera`: segundos antes de começar (na abertura do tabuleiro, espera as casas e o peão chegarem). Com a abertura do
 * site (ui/Abertura.tsx) na frente, o relógio só começa quando ela sai, junto com as casas (estilo/tabuleiro.css).
 */
export function Cena({ cena, espera = 0.2 }: { cena: CenaDef; espera?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [fim, setFim] = useState(false);
  const [vez, setVez] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const parado = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (parado) { el.innerHTML = cena.quadro(cena.dur); return; }
    el.innerHTML = cena.quadro(0);
    let id = 0, t0 = 0;
    const atraso = vez === 0 ? espera : 0;
    const passo = (agora: number) => {
      if (!t0) {
        if (document.querySelector('.abertura:not(.sai)')) { id = requestAnimationFrame(passo); return; }
        t0 = agora;
      }
      const s = Math.min(cena.dur, Math.max(0, (agora - t0) / 1000 - atraso));
      el.innerHTML = cena.quadro(s);
      if (s < cena.dur) id = requestAnimationFrame(passo); else setFim(true);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [cena, vez, espera]);
  return (
    <div className="lv-cn">
      <div className="lv-cn-q">
        <svg ref={ref} viewBox={`0 0 ${CAIXA.w} ${CAIXA.h}`} role="img" aria-label={cena.desc} />
      </div>
      <div className="lv-cn-pe">
        <p>{cena.legenda}</p>
        <button type="button" className={'lv-cn-de' + (fim ? ' lv-on' : '')} tabIndex={fim ? 0 : -1} aria-hidden={!fim} aria-label="Ver a animação de novo" title="Ver de novo" onClick={() => setVez((v) => v + 1)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.6 6.2A6.6 6.6 0 1 0 16.6 10M15.9 2.6v3.9H12" /></svg>
        </button>
      </div>
    </div>
  );
}
