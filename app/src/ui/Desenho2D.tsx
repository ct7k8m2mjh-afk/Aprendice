import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { urlDesenho2D } from '../dados/ilustracoesFlash';
import { lePropostaDe, type Proposta } from '../logica/proposta';
import { contraste } from '../logica/contraste';

/* ============================================================================================================
   PROPOSTA (chave temporária "des=2d"): o desenho 2D do flashcard, desenhado no próprio cartão (pedido do dono em
   17/12/2026). Lê o SVG do contrato (dados/ilustracoesFlash.ts, DESENHOS_2D), monta cada <path> como elemento React
   (só d, fill e a classe; nada de innerHTML) e anima ao entrar: (1) os contornos (class="c") se desenham como uma caneta,
   do maior para o menor, e a tinta escura entra no fim de cada traço (~1,4 s); (2) a pintura (class="p") entra como quem
   colore, das áreas maiores para as menores (~0,8 s). Sem movimento reduzido: o desenho pronto. Estilo: flashcard.css.
   ============================================================================================================ */

export interface Traco { d: string; fill: string; c: boolean; a: number; t: number; tam: number }
export interface Desenho2DDados { w: number; h: number; tracos: Traco[] }

const INICIO = 0.15; // s: o cartão termina de entrar
const CONTORNO = 1.4; // s: todos os contornos
const PINTURA = 0.8; // s: toda a pintura

const D_OK = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/;
const COR_OK = /^#[0-9a-fA-F]{6}$/;

/** caixa aproximada de um path (pares de números; basta para ordenar do maior para o menor) */
function tamanho(d: string): number {
  const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi)?.map(Number) || [];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  return x1 > x0 && y1 > y0 ? Math.sqrt((x1 - x0) * (y1 - y0)) : 1;
}

/** Lê o texto do SVG do contrato e calcula o tempo de cada traço. Fora do contrato: null. */
export function leDesenho2D(texto: string): Desenho2DDados | null {
  if (typeof DOMParser === 'undefined') return null;
  const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || svg.nodeName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
  const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length !== 4 || vb.some((v) => !Number.isFinite(v)) || vb[2] <= 0 || vb[3] <= 0) return null;
  const lidos: { d: string; fill: string; c: boolean; tam: number }[] = [];
  for (const p of Array.from(doc.getElementsByTagName('path'))) {
    const d = p.getAttribute('d') || '', fill = p.getAttribute('fill') || '';
    if (!d || !D_OK.test(d) || !COR_OK.test(fill)) continue;
    lidos.push({ d, fill, c: (p.getAttribute('class') || '').split(/\s+/).includes('c'), tam: tamanho(d) });
  }
  if (!lidos.length) return null;
  // horário de cada traço: do maior para o menor, um começando antes do outro acabar (mão desenhando)
  const agenda = (grupo: typeof lidos, ini: number, total: number, base: number, extra: number) => {
    const ord = [...grupo].sort((x, y) => y.tam - x.tam);
    const soma = ord.reduce((s, x) => s + x.tam, 0) || 1, max = ord[0]?.tam || 1;
    const janela = Math.max(0, total - base - extra);
    const hora = new Map<(typeof lidos)[number], { a: number; t: number }>();
    let acc = 0;
    for (const x of ord) { hora.set(x, { a: ini + (janela * acc) / soma, t: base + (extra * x.tam) / max }); acc += x.tam; }
    return hora;
  };
  const hc = agenda(lidos.filter((x) => x.c), INICIO, CONTORNO, 0.25, 0.2);
  const hp = agenda(lidos.filter((x) => !x.c), INICIO + CONTORNO - 0.05, PINTURA, 0.36, 0);
  const tracos = lidos.map((x) => { const h = (x.c ? hc : hp).get(x)!; return { d: x.d, fill: x.fill, c: x.c, a: +h.a.toFixed(3), t: +h.t.toFixed(3), tam: x.tam }; });
  return { w: vb[2], h: vb[3], tracos };
}

/** PROPOSTA "cor=materia": o desenho sobre a cor da matéria precisa de um "papel" atrás quando alguma área pintada some
 *  no cartão: as áreas abaixo de 1,5:1 contra a cor do cartão somam mais de 3% do desenho (pela caixa aproximada de cada
 *  uma; nos dados de Matemática, o dado azul no cartão azul), ou o contraste médio da pintura fica abaixo de 2. */
export function precisaPapel(d: Desenho2DDados, fundo: string): boolean {
  let tot = 0, soma = 0, baixa = 0;
  for (const t of d.tracos) {
    if (t.c) continue;
    const a = t.tam * t.tam, k = contraste(t.fill, fundo);
    tot += a; soma += a * k; if (k < 1.5) baixa += a;
  }
  return tot > 0 && (baixa / (d.w * d.h) > 0.03 || soma / tot < 2);
}

/** A mancha de papel: uma forma orgânica (quase um retângulo de cantos bem redondos, com a borda irregular de quem
 *  recortou à mão) que cobre o desenho com folga; sempre a mesma para o mesmo desenho. */
export function caminhoPapel(w: number, h: number, folga: number, semente: string): string {
  let x = 0;
  for (const ch of semente) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  const a = w / 2 + folga, b = h / 2 + folga, cx = w / 2, cy = h / 2, N = 30, n = 3.4;
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t);
    const j = 1 + (rnd() - 0.5) * 0.05;
    pts.push([cx + a * j * Math.sign(co) * Math.abs(co) ** (2 / n), cy + b * j * Math.sign(si) * Math.abs(si) ** (2 / n)]);
  }
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

const pedidos = new Map<string, Promise<Desenho2DDados | null>>();
const prontos = new Map<string, Desenho2DDados | null>();

function busca(id: string): Promise<Desenho2DDados | null> {
  let p = pedidos.get(id);
  if (!p) {
    p = fetch(urlDesenho2D(id))
      .then((r) => (r.ok ? r.text() : null))
      .then((t) => (t ? leDesenho2D(t) : null))
      .catch(() => null)
      .then((d) => { prontos.set(id, d); return d; });
    pedidos.set(id, p);
  }
  return p;
}

/** O desenho de um cartão: undefined enquanto carrega, null se não há (ou falhou), os dados quando pronto. */
export function useDesenho2D(id: string | null): Desenho2DDados | null | undefined {
  const [d, setD] = useState<Desenho2DDados | null | undefined>(() => (id ? prontos.get(id) : null));
  useEffect(() => {
    if (!id) { setD(null); return; }
    if (prontos.has(id)) { setD(prontos.get(id)); return; }
    setD(undefined);
    let vivo = true;
    busca(id).then((x) => { if (vivo) setD(x); });
    return () => { vivo = false; };
  }, [id]);
  return id ? d : null;
}

/** As chaves de proposta da página (relê quando o hash muda). */
const assina = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
const hashAgora = () => (typeof location === 'undefined' ? '' : location.hash);
export function useProposta(): Proposta {
  const h = useSyncExternalStore(assina, hashAgora, () => '');
  return lePropostaDe(h);
}

/** O desenho: anima ao entrar (faixa da frente) ou fica pronto e parado (miniatura, movimento reduzido).
 *  PROPOSTA "cor=materia": `contorno` pinta a linha do desenho na cor do texto do cartão (a caneta sobre o cartão) e
 *  `papel` põe a mancha creme atrás (aí a linha volta ao escuro original, que é o que contrasta com o creme). */
export function Desenho2D({ dados, alt, anima, contorno, papel, semente = '' }: { dados: Desenho2DDados; alt?: string; anima: boolean; contorno?: string; papel?: boolean; semente?: string }) {
  // com a abertura do site (ui/Abertura.tsx) na frente, o desenho espera ela sair para começar (senão ele se desenharia escondido)
  const [espera, setEspera] = useState(() => anima && typeof document !== 'undefined' && !!document.querySelector('.abertura'));
  useEffect(() => {
    if (!espera) return;
    const solta = () => { if (!document.querySelector('.abertura')) setEspera(false); };
    const mo = new MutationObserver(solta);
    mo.observe(document.body, { childList: true, subtree: true });
    const t = setTimeout(() => setEspera(false), 5000);
    return () => { mo.disconnect(); clearTimeout(t); };
  }, [espera]);
  const folga = papel ? Math.round(Math.max(dados.w, dados.h) * 0.07) : 0;
  const linha = papel ? undefined : contorno;
  return (
    <svg className={'fcard-d2' + (anima ? ' fcard-d2-anima' : '') + (espera ? ' fcard-d2-espera' : '')} viewBox={`${-folga} ${-folga} ${dados.w + 2 * folga} ${dados.h + 2 * folga}`} preserveAspectRatio="xMidYMid meet"
      role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} focusable="false">
      {papel && <path className="fcard-d2-papel" d={caminhoPapel(dados.w, dados.h, folga, semente)} style={{ fill: 'var(--lima-creme, #FCFAF5)' }} fillOpacity={0.85} />}
      {dados.tracos.map((p, i) => {
        const cor = p.c && linha ? linha : p.fill;
        return p.c
          ? <path key={i} className="c" d={p.d} fill={cor} {...(anima ? { stroke: cor, pathLength: 1, style: { '--a': p.a + 's', '--t': p.t + 's' } as CSSProperties } : {})} />
          : <path key={i} className="p" d={p.d} fill={cor} {...(anima ? { style: { '--a': p.a + 's', '--t': p.t + 's' } as CSSProperties } : {})} />;
      })}
    </svg>
  );
}
