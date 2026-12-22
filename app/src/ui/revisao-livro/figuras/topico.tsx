/**
 * Figuras dos tópicos sem lição, desenhadas na pauta (1 unidade do SVG = 1px; os rótulos sentam nas linhas). Cada uma é a
 * figura que o tópico descreve em docs/revisao/<m>/geral.json (`imagem.descricao`); a imagem do dono, quando existe, vale
 * primeiro. Um tópico novo ganha a sua acrescentando uma linha em FIGURAS_TOPICO.
 */
import { useLayoutEffect, useRef, useState, type ComponentType } from 'react';

const PA = 32;

/** M01.1, Frações e decimais: barra de 1 inteiro em 12 partes; 1/2, 1/3 e 1/4 pintadas e a soma 1/2 + 1/3 = 5/6. */
function BarraFracoes({ descricao }: { descricao: string }) {
  const cx = useRef<HTMLDivElement>(null), ult = useRef<SVGTextElement>(null);
  const [W, setW] = useState(0), [dx, setDx] = useState(0);
  useLayoutEffect(() => {
    const w = cx.current?.clientWidth || 0;
    if (w && w !== W) setW(w);
    // "que é 5/6": a fração fica logo depois do texto, medido na letra de verdade
    const t = ult.current;
    if (t) { const d = Math.round(t.getComputedTextLength() + 12 - 124); if (d !== dx) setDx(d); }
  });
  const Y = (j: number) => 22 + PA * j, xb = 86, wr = 150, wb = Math.floor((Math.max(W, 400) - xb - wr) / 12) * 12, cw = wb / 12, xr = xb + wb + 16, alt = 20;
  const linha = (j: number, cores: string[]) => cores.map((c, q) => (
    <g key={q}>
      <rect className={`lv-fb-cel lv-${c || 'vz'}`} x={xb + q * cw + 1} y={Y(j) - alt} width={cw - 2} height={alt} rx="2" />
      {c === 'c2' && <path className="lv-fb-ris" d={`M${xb + q * cw + 5} ${Y(j) - 4} l${Math.min(cw - 10, 12)} -12`} />}
    </g>
  ));
  const fra = (x: number, j: number, a: number, b: number) => (
    <g><text className="lv-fb-n" x={x} y={Y(j) - 13}>{a}</text><path className="lv-fb-bar" d={`M${x - 8} ${Y(j) - 9.5}h16`} /><text className="lv-fb-n" x={x} y={Y(j) + 2}>{b}</text></g>
  );
  const enche = (n: number, c: string) => Array.from({ length: 12 }, (_, q) => (q < n ? c : ''));
  const soma = Array.from({ length: 12 }, (_, q) => (q < 6 ? 'c1' : q < 10 ? 'c2' : ''));
  return (
    <>
      <div className="lv-opc" data-pri={0}><div className="lv-l"><span className="lv-t-rot lv-cor">Figura</span> <span className="lv-t-peq">{descricao.split(':')[0]}</span></div></div>
      <div className="lv-figura" ref={cx} style={{ height: PA * 6, marginTop: -PA }}>
        {W > 0 && (
          <svg width={W} height={PA * 6} viewBox={`0 0 ${W} ${PA * 6}`} role="img" aria-label={descricao}>
            <text className="lv-fb-t" x={xb - 14} y={Y(1)} textAnchor="end">1 inteiro</text>{linha(1, enche(0, ''))}<text className="lv-fb-t" x={xr} y={Y(1)}>12 partes iguais</text>
            {fra(xb - 34, 2, 1, 2)}{linha(2, enche(6, 'c1'))}<text className="lv-fb-t" x={xr} y={Y(2)}><tspan className="lv-fb-tb">6</tspan> partes</text>
            {fra(xb - 34, 3, 1, 3)}{linha(3, enche(4, 'c2'))}<text className="lv-fb-t" x={xr} y={Y(3)}><tspan className="lv-fb-tb">4</tspan> partes</text>
            {fra(xb - 34, 4, 1, 4)}{linha(4, enche(3, 'c3'))}<text className="lv-fb-t" x={xr} y={Y(4)}><tspan className="lv-fb-tb">3</tspan> partes</text>
            {fra(xb - 62, 5, 1, 2)}<text className="lv-fb-sinal" x={xb - 48} y={Y(5) - 4}>+</text>{fra(xb - 34, 5, 1, 3)}{linha(5, soma)}
            <text className="lv-fb-t" x={xr} y={Y(5)} ref={ult}><tspan className="lv-fb-tb">10</tspan> partes, que é</text>
            <g transform={`translate(${dx} 0)`}>{fra(xr + 124, 5, 5, 6)}</g>
          </svg>
        )}
      </div>
    </>
  );
}

export const FIGURAS_TOPICO: Record<string, ComponentType<{ descricao: string }>> = {
  'M01.1': BarraFracoes,
};
