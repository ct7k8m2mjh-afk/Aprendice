import { useEffect, useRef, useState } from 'react';
import { reduz, SetaDeNovo } from './comum';
import { CAIXA, type Cena as CenaDef } from './cenas/motor';

/**
 * O quadro da carta do tabuleiro em que a ideia do capítulo acontece (ui/revisao-livro/cenas). Toca uma vez, termina com
 * a figura completa e fica parada. O único botão é o "Assistir de novo" (dono, 29/12/2026: não tem pausa), sempre à vista, com a
 * mesma seta da figura do livro (folha/FiguraCena.tsx). Com "reduzir movimento", mostra direto a figura completa, sem botão.
 * `espera`: segundos antes de começar (na abertura do tabuleiro, espera as casas e o peão chegarem). Com a abertura do
 * site (ui/Abertura.tsx) na frente, o relógio só começa quando ela sai, junto com as casas (estilo/tabuleiro.css).
 */
export function Cena({ cena, espera = 0.2 }: { cena: CenaDef; espera?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [vez, setVez] = useState(0), parado = reduz();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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
      if (s < cena.dur) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [cena, vez, espera, parado]);
  return (
    <div className="lv-cn">
      <div className="lv-cn-q">
        <svg ref={ref} viewBox={`0 0 ${CAIXA.w} ${CAIXA.h}`} role="img" aria-label={cena.desc} />
      </div>
      <div className="lv-cn-pe">
        <p>{cena.legenda}</p>
        {!parado && <button type="button" className="lv-cn-de" onClick={() => setVez((v) => v + 1)}><SetaDeNovo voltas={vez} />Assistir de novo</button>}
      </div>
    </div>
  );
}
