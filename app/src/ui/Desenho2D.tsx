import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { DESENHOS_2D, urlDesenho2D } from '../dados/ilustracoesFlash';

/* ============================================================================================================
   O desenho do flashcard, direto sobre a cor do cartão, como se fosse desenhado no próprio cartão (pedido do dono em
   18/12/2026: "o desenho precisa ser sem fundo em PNG. Como se fosse desenhado direto no card"; lugar aprovado em
   20/12/2026, opção A: embaixo da pergunta, centralizado e menor; na correção ele sai). É o WebP com transparência de
   dados/ilustracoesFlash.ts (DESENHOS_2D), sem mancha, papel, painel, brilho ou caixa. Ao entrar, uma "caneta" larga e
   irregular varre o desenho em zigue-zague, de cima para baixo (uma máscara SVG: o traço da máscara é desenhado por
   stroke-dashoffset, 0,5 s) e o desenho aparece por onde ela passa. Com movimento reduzido e depois da entrada: o
   desenho pronto, sem máscara. Estilo: flashcard.css.
   ============================================================================================================ */

export interface Desenho2DDados { src: string; w: number; h: number }

// tempos aprovados pelo dono em 22/12/2026 ("a animação está muito lenta": antes 0,15 s e 1,6 s)
export const PENA_INICIO = 0.05; // s: o cartão termina de entrar
export const PENA_DUR = 0.5; // s: a caneta passa pelo desenho inteiro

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

/** O desenho deste cartão já pode aparecer inteiro? (sem desenho, ou se ele falhou, também: não há o que esperar) */
export const desenhoPronto = (id: string): boolean => !DESENHOS_2D[id] || prontos.has(id);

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

/** O desenho, centrado na faixa: revelado pela caneta ao entrar, ou pronto e parado (movimento reduzido). */
export function Desenho2D({ dados, alt, anima, semente = '', escala = 1 }: { dados: Desenho2DDados; alt?: string; anima: boolean; semente?: string; /** o cartão encolhido dos botões (ui/CartaoVitrine.tsx): quanto do tamanho real aparece na tela */ escala?: number }) {
  const inicio = PENA_INICIO, dur = PENA_DUR;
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
  // terminada a passada da caneta, a máscara sai: fica a imagem inteira (no tema escuro, com o contorno claro do CSS)
  const [pronto, setPronto] = useState(!anima);
  useEffect(() => {
    if (!anima || espera || pronto) return;
    const t = setTimeout(() => setPronto(true), (inicio + dur) * 1000 + 120);
    return () => clearTimeout(t);
  }, [anima, espera, pronto, inicio, dur]);
  const { w, h } = dados;
  const pena = useMemo(() => caminhoPena(w, h, semente), [w, h, semente]);
  const mascara = anima && !pronto;
  // o contorno claro do tema escuro (aprovado em 21/12/2026; o CSS liga o filtro só no escuro): um fio só do lado de FORA
  // do desenho, com a mesma grossura na tela em todos (cerca de 1,3 px; a medida do filtro é na escala do arquivo, e os
  // arquivos têm tamanhos diferentes). Conta como desenho tudo com mais de 1/6 de opacidade, para o fio não entrar nas
  // partes meio transparentes (pele, cabelo e roupas ficavam cor de creme com a sombra de antes).
  const raio = +(1.3 / Math.min(440 / w, 436 / h)).toFixed(2);
  // no cartão encolhido o fio também encolhe, até um mínimo que ainda se vê, e é alisado: neste tamanho o corte seco de
  // cima sairia picotado. Cada desenho com o seu filtro (há vários na mesma tela, com arquivos de tamanhos diferentes)
  const mini = escala < 1, px = (raio / 1.3) / escala;
  const n = (v: number) => +(v * px).toFixed(2);
  const passo = h / pena.passadas;
  return (
    <svg className={'fcard-d2' + (mascara ? ' fcard-d2-anima' : '') + (mascara && espera ? ' fcard-d2-espera' : '')} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet"
      role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} focusable="false">
      <defs>
        {mini ? (
        <filter id={id + '-fio'} x="-4%" y="-6%" width="108%" height="112%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={n(0.45)} result="s" />
          <feComponentTransfer in="s" result="a"><feFuncA type="table" tableValues="0 .15 .85 1 1 1 1" /></feComponentTransfer>
          {/* o raio passa de meio ponto da tela até no menor botão (1280): abaixo disso o navegador arredonda para zero */}
          <feMorphology in="a" operator="dilate" radius={n(0.65)} result="d" />
          <feGaussianBlur in="d" stdDeviation={n(0.25)} result="d2" />
          {/* e fica fora do miolo do desenho: um brilho meio transparente não vira uma mancha creme */}
          <feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="linear" slope={8} /></feComponentTransfer>
          <feMorphology in="t" operator="erode" radius={n(0.9)} result="miolo" />
          <feComposite in="d2" in2="miolo" operator="out" result="anel" />
          <feFlood className="fcard-d2-fio" result="cor" />
          <feComposite in="cor" in2="anel" operator="in" result="fio" />
          <feMerge><feMergeNode in="fio" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        ) : (
        <filter id="fcard-contorno" x="-4%" y="-6%" width="108%" height="112%" colorInterpolationFilters="sRGB">
          {/* a mancha do desenho, alisada (sombra e brilho suaves têm ruído: sem alisar, o fio saía picotado), com a borda suave em
              vez de corte seco: numa reta que cai no meio de um ponto da tela, o fio não pula de uma linha para a outra */}
          <feGaussianBlur in="SourceAlpha" stdDeviation={+(raio * 0.6).toFixed(2)} result="s" />
          <feComponentTransfer in="s" result="a"><feFuncA type="linear" slope={4.5} intercept={-0.54} /></feComponentTransfer>
          <feMorphology in="a" operator="dilate" radius={raio} result="d" />
          {/* o fio é a mancha engordada menos ela mesma: a mesma mancha dos dois lados, para nunca faltar pedaço (antes o corte era por
              outra, a da tinta, que às vezes ia 1 ponto além e comia o fio de uma reta inteira; 01/01/2027) */}
          <feComposite in="d" in2="a" operator="out" result="anel0" />
          {/* dentro de brilho, sombra e fumaça, que têm tinta (mais de 1/12 de opacidade) bem além da borda, ele não entra */}
          <feComponentTransfer in="SourceAlpha" result="t"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1 1 1" /></feComponentTransfer>
          <feMorphology in="t" operator="erode" radius={raio} result="miolo" />
          <feComposite in="anel0" in2="miolo" operator="out" result="anel" />
          <feFlood className="fcard-d2-fio" result="cor" />
          <feComposite in="cor" in2="anel" operator="in" result="fio" />
          <feMerge><feMergeNode in="fio" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        )}
      </defs>
      {mascara && (
        <defs>
          {/* a borda do traço, irregular como a de um pincel seco */}
          <filter id={id + '-f'} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency={+(2.2 / passo).toFixed(4)} numOctaves={2} seed={semente.length + 3} />
            <feDisplacementMap in="SourceGraphic" scale={+(0.34 * passo).toFixed(1)} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <path className="fcard-d2-pena" d={pena.d} pathLength={1} fill="none" stroke="#fff" strokeWidth={pena.largura} strokeLinecap="round" strokeLinejoin="round"
              filter={`url(#${id}-f)`} style={{ '--pena-a': inicio + 's', '--pena-t': dur + 's' } as CSSProperties} />
          </mask>
        </defs>
      )}
      <image href={dados.src} x={0} y={0} width={w} height={h} preserveAspectRatio="none" mask={mascara ? `url(#${id})` : undefined} style={mini ? { '--fio': `url(#${id}-fio)` } as CSSProperties : undefined} />
    </svg>
  );
}
