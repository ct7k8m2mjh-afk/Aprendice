import { useLayoutEffect, useRef } from 'react';
import { ESCRITA_SIMULADO as E } from './escrita-simulado';
import { FiltroGiz } from './comum';

/**
 * "Faça um simulado" escrito à mão (dono, 05/12/2026): cada letra é traçada em ordem, como a mão escrevendo, e depois a
 * faixa de giz lima é riscada embaixo, da esquerda para a direita. Terminada a escrita, tudo fica parado. A técnica é a
 * da abertura do site: a letra cheia é revelada por um traço grosso que segue o desenho de cada letra (máscara), então
 * nunca aparece contorno oco. Quem pede "reduzir movimento" vê tudo pronto.
 * Tempos: escrita de .25 s a 1,55 s, giz de 1,6 s a 2,05 s e a seta de 2,05 s a 2,65 s.
 */
export function EscritaSimulado() {
  const raiz = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = raiz.current;
    if (!svg) return;
    const letras = Array.from(svg.querySelectorAll<SVGPathElement>('.es-tr path'));
    const guia = svg.querySelector<SVGPathElement>('.es-guia')!;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in Element.prototype);
    const lens = letras.map((p) => p.getTotalLength());
    const lg = guia.getTotalLength();
    if (parado) {
      letras.forEach((p) => { p.style.strokeDasharray = 'none'; });
      svg.querySelector('.es-tr')?.setAttribute('visibility', 'visible');
      guia.style.strokeDasharray = 'none';
      svg.closest('.in2-chamada')?.querySelectorAll<SVGPathElement>('.in2-seta path').forEach((p) => { p.style.strokeDashoffset = '0'; });
      return;
    }
    const vivas: Animation[] = [];
    // com a abertura do site na frente (carregou o site já no Início), a escrita espera ela sair, para o aluno ver
    let obs: MutationObserver | null = null;
    const comeca = () => {
    // a máscara nasce escondida: antes da escrita, os traços de comprimento zero desenhariam pontinhos
    svg.querySelector('.es-tr')?.setAttribute('visibility', 'visible');
    const tot = lens.reduce((a, b) => a + b, 0); const T = 1300; let t = 250;
    letras.forEach((p, i) => {
      const d = (T * lens[i]) / tot;
      p.style.strokeDasharray = `${lens[i]} ${lens[i] + 4}`;
      vivas.push(p.animate([{ strokeDashoffset: lens[i] }, { strokeDashoffset: 0 }], { duration: d, delay: t, easing: 'linear', fill: 'both' }));
      t += d;
    });
    guia.style.strokeDasharray = `${lg} ${lg + 4}`;
    vivas.push(guia.animate([{ strokeDashoffset: lg }, { strokeDashoffset: 0 }], { duration: 450, delay: 1600, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' }));
    const seta = svg.closest('.in2-chamada')?.querySelectorAll<SVGPathElement>('.in2-seta path');
    seta?.forEach((p) => vivas.push(p.animate([{ strokeDashoffset: 120 }, { strokeDashoffset: 0 }], { duration: 600, delay: 2050, easing: 'ease-out', fill: 'both' })));
    };
    if (document.querySelector('.abertura')) {
      obs = new MutationObserver(() => { if (!document.querySelector('.abertura')) { obs?.disconnect(); obs = null; comeca(); } });
      obs.observe(document.body, { childList: true, subtree: true });
    } else comeca();
    return () => { obs?.disconnect(); vivas.forEach((a) => a.cancel()); };
  }, []);
  return (
    <svg ref={raiz} className="es-sim" viewBox={`0 0 ${E.W} ${E.H}`} aria-hidden="true">
      <defs>
        <mask id="es-m" maskUnits="userSpaceOnUse" x={-80} y={-80} width={E.W + 160} height={E.altLetra + 160}>
          <g className="es-tr" visibility="hidden" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth={130} strokeDasharray="0 99999">
            {E.glifos.map((d, i) => <path key={i} d={d} />)}
          </g>
        </mask>
        <mask id="es-giz-m" maskUnits="userSpaceOnUse" x={-80} y={E.altLetra - 80} width={E.W + 200} height={E.H - E.altLetra + 160}>
          <path className="es-guia" d={E.guia} fill="none" stroke="#fff" strokeLinecap="butt" strokeWidth={300} strokeDasharray="0 99999" />
        </mask>
        <FiltroGiz id="es-giz-f" />
      </defs>
      <g mask="url(#es-m)" fill="currentColor">{E.glifos.map((d, i) => <path key={i} d={d} />)}</g>
      <g mask="url(#es-giz-m)"><path d={E.risco} fill="currentColor" filter="url(#es-giz-f)" /></g>
    </svg>
  );
}
