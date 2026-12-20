import { useEffect, useId, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { urlDesenho2D } from '../dados/ilustracoesFlash';
import { lePropostaDe, type Proposta } from '../logica/proposta';

/* ============================================================================================================
   PROPOSTA (chave temporária "des=2d"): o desenho do flashcard direto sobre a cor do cartão, como se fosse desenhado no
   próprio cartão. O dono recusou o SVG vetorial sobre a mancha creme (18/12/2026: "o desenho precisa ser sem fundo em PNG.
   Como se fosse desenhado direto no card"): agora é o WebP com transparência de dados/ilustracoesFlash.ts (DESENHOS_2D),
   sem mancha, papel, painel, brilho ou caixa. Ao entrar, uma "caneta" larga e irregular varre o desenho em zigue-zague, de
   cima para baixo (uma máscara SVG: o traço da máscara é desenhado por stroke-dashoffset, ~1,6 s) e o desenho aparece
   por onde ela passa. Sem movimento reduzido, na miniatura da correção e depois da entrada: o desenho pronto, sem máscara.
   Estilo: flashcard.css.
   ============================================================================================================ */

export interface Desenho2DDados { src: string; w: number; h: number }

export const PENA_INICIO = 0.15; // s: o cartão termina de entrar
export const PENA_DUR = 1.6; // s: a caneta passa pelo desenho inteiro

/** O traço da caneta que revela o desenho: passadas em zigue-zague, de cima para baixo, cada uma levemente inclinada e
 *  ondulada (sempre a mesma para o mesmo desenho), largas o bastante para se sobreporem e cobrirem tudo no fim.
 *  w e h são o tamanho do desenho (as unidades da máscara). */
export function caminhoPena(w: number, h: number, semente: string): { d: string; largura: number; passadas: number } {
  let x = 0;
  for (const ch of semente) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296 - 0.5; }; // -0,5 a 0,5
  const n = Math.max(4, Math.min(8, Math.round((8 * h) / w)));
  const passo = h / n;
  const f = (v: number) => v.toFixed(1);
  const ini = -0.05 * w, fim = 1.05 * w;
  let d = '';
  for (let i = 0; i < n; i++) {
    const y = passo * (i + 0.5);
    const ida = i % 2 === 0;
    const xa = ida ? ini : fim, xb = ida ? fim : ini;
    const ya = y - 0.1 * passo + rnd() * 0.12 * passo, yb = y + 0.1 * passo + rnd() * 0.12 * passo;
    const c1 = [xa + (xb - xa) / 3, ya + rnd() * 0.24 * passo], c2 = [xa + (2 * (xb - xa)) / 3, yb + rnd() * 0.24 * passo];
    d += (i ? `L${f(xa)},${f(ya)}` : `M${f(xa)},${f(ya)}`) + `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(xb)},${f(yb)}`;
  }
  return { d, largura: +(1.8 * passo).toFixed(1), passadas: n };
}

const pedidos = new Map<string, Promise<Desenho2DDados | null>>();
const prontos = new Map<string, Desenho2DDados | null>();

/** Carrega e decodifica a imagem antes de mostrar (a caneta nunca passa por um desenho ainda vazio). */
function busca(id: string): Promise<Desenho2DDados | null> {
  let p = pedidos.get(id);
  if (!p) {
    const src = urlDesenho2D(id);
    p = new Promise<Desenho2DDados | null>((ok) => {
      if (typeof Image === 'undefined') { ok(null); return; }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const fim = () => ok(img.naturalWidth && img.naturalHeight ? { src, w: img.naturalWidth, h: img.naturalHeight } : null);
        (img.decode ? img.decode() : Promise.resolve()).then(fim, fim);
      };
      img.onerror = () => ok(null);
      img.src = src;
    }).then((d) => { prontos.set(id, d); return d; });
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

/** O desenho: revelado pela caneta ao entrar (faixa da frente) ou pronto e parado (miniatura, movimento reduzido).
 *  aDireita: na miniatura da correção o desenho encosta na direita (na linha da grade, como a palavra e o botão), em vez de
 *  ficar centrado na caixa. noCanto: encosta na direita e no alto da caixa (proposta lay=c: o desenho pequeno no canto de
 *  cima do cartão, logica/proposta.ts). */
export function Desenho2D({ dados, alt, anima, semente = '', aDireita = false, noCanto = false }: { dados: Desenho2DDados; alt?: string; anima: boolean; semente?: string; aDireita?: boolean; noCanto?: boolean }) {
  const id = 'fcard-pena-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  // com a abertura do site (ui/Abertura.tsx) na frente, a caneta espera ela sair para começar (senão desenharia escondida)
  const [espera, setEspera] = useState(() => anima && typeof document !== 'undefined' && !!document.querySelector('.abertura'));
  useEffect(() => {
    if (!espera) return;
    const solta = () => { if (!document.querySelector('.abertura')) setEspera(false); };
    const mo = new MutationObserver(solta);
    mo.observe(document.body, { childList: true, subtree: true });
    const t = setTimeout(() => setEspera(false), 5000);
    return () => { mo.disconnect(); clearTimeout(t); };
  }, [espera]);
  // terminada a passada da caneta, a máscara sai: fica a imagem inteira, sem nenhum filtro por cima
  const [pronto, setPronto] = useState(!anima);
  useEffect(() => {
    if (!anima || espera || pronto) return;
    const t = setTimeout(() => setPronto(true), (PENA_INICIO + PENA_DUR) * 1000 + 120);
    return () => clearTimeout(t);
  }, [anima, espera, pronto]);
  const { w, h } = dados;
  const pena = useMemo(() => caminhoPena(w, h, semente), [w, h, semente]);
  const mascara = anima && !pronto;
  const passo = h / pena.passadas;
  return (
    <svg className={'fcard-d2' + (mascara ? ' fcard-d2-anima' : '') + (mascara && espera ? ' fcard-d2-espera' : '')} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={noCanto ? 'xMaxYMin meet' : aDireita ? 'xMaxYMid meet' : 'xMidYMid meet'}
      role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} focusable="false">
      {mascara && (
        <defs>
          {/* a borda do traço, irregular como a de um pincel seco */}
          <filter id={id + '-f'} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency={+(2.2 / passo).toFixed(4)} numOctaves={2} seed={semente.length + 3} />
            <feDisplacementMap in="SourceGraphic" scale={+(0.34 * passo).toFixed(1)} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <path className="fcard-d2-pena" d={pena.d} pathLength={1} fill="none" stroke="#fff" strokeWidth={pena.largura} strokeLinecap="round" strokeLinejoin="round"
              filter={`url(#${id}-f)`} style={{ '--pena-a': PENA_INICIO + 's', '--pena-t': PENA_DUR + 's' } as CSSProperties} />
          </mask>
        </defs>
      )}
      <image href={dados.src} x={0} y={0} width={w} height={h} preserveAspectRatio="none" mask={mascara ? `url(#${id})` : undefined} />
    </svg>
  );
}
