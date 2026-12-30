/**
 * Figura que anda no tempo: o desenho pronto da folha também sabe se desenhar no instante `t` (vivas/<página>.mjs, cópia do
 * arquivo que gera a figura em docs/revisao; o teste confere que são iguais).
 * Ao abrir a página ela toca UMA vez, em ritmo constante, termina completa e fica parada. O aluno pode arrastar o ponto do
 * gráfico (ou usar as setas do teclado) para ver o vaso naquele minuto. Com "reduzir movimento", já aparece completa.
 */
import { useEffect, useRef, useState } from 'react';
import { reduz } from '../comum';
// @ts-expect-error desenho em .mjs, o mesmo que gera a figura pronta
import * as vaso from './vivas/M05.3-2.mjs';

const VIVAS: Record<string, { desenho: (H: number, t?: number) => string; FIM: number; X0: number; EX: number; altura: (t: number) => number; medidas: (H: number) => { y0: number; ey: number } }> = { vaso };
export const temViva = (f: unknown): boolean => ((f as { viva?: string }).viva || '') in VIVAS;
const SEG_POR_MIN = 0.62, ESPERA = 500;

export function FiguraViva({ nome, desc, W, H }: { nome: string; desc: string; W: number; H: number }) {
  const v = VIVAS[nome], svg = useRef<SVGSVGElement>(null), id = useRef(0), dx = (W - 668) / 2;
  const [t, setT] = useState(() => (reduz() ? v.FIM : 0));
  useEffect(() => {
    if (reduz()) return;
    let t0 = performance.now() + ESPERA;
    // com a abertura do site na frente, espera ela sair
    const passo = (a: number) => { if (document.querySelector('.abertura:not(.sai)')) { t0 = a + ESPERA; id.current = requestAnimationFrame(passo); return; } const x = Math.max(0, Math.min(v.FIM, (a - t0) / 1000 / SEG_POR_MIN)); setT(x); if (x < v.FIM) id.current = requestAnimationFrame(passo); };
    id.current = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id.current);
  }, [v]);
  const leva = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width - dx;
    cancelAnimationFrame(id.current);
    let n = Math.max(0, Math.min(v.FIM, (x - v.X0) / v.EX));
    const perto = Math.round(n); if (Math.abs(perto - n) < 0.12) n = perto;
    setT(n);
  };
  const { y0, ey } = v.medidas(H), h = v.altura(t), fala = `${t.toFixed(1).replace('.', ',')} minutos: água a ${h.toFixed(1).replace('.', ',')} centímetros`;
  return (
    <svg ref={svg} className="fo-gira" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={desc}
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); if ((e.clientX - r.left) * W / r.width - dx < v.X0 - 20) return; e.currentTarget.setPointerCapture(e.pointerId); leva(e); }}
      onPointerMove={(e) => { if (e.buttons && e.currentTarget.hasPointerCapture(e.pointerId)) leva(e); }}>
      <g transform={`translate(${dx} 0)`}>
        <g dangerouslySetInnerHTML={{ __html: v.desenho(H, t) }} />
        <circle className="f-alvo" cx={v.X0 + v.EX * t} cy={y0 - h * ey} r="16" tabIndex={0} role="slider" aria-label="Minuto" aria-valuemin={0} aria-valuemax={v.FIM} aria-valuenow={+t.toFixed(1)} aria-valuetext={fala}
          onKeyDown={(e) => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -0.5 : 0; if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(id.current); setT((a) => Math.max(0, Math.min(v.FIM, Math.round(a * 2) / 2 + d))); } }} />
      </g>
    </svg>
  );
}
