import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { LOGO, RISCO } from './logo-path';
import { MATERIAS, type Tons } from '../dados/materias';

/** Risco de giz embaixo do logo (dono, 03/12/2026): forma desenhada à mão (começa cheia, afina no fim), na cor lima,
 *  com a borda irregular e as falhas do giz (filtro). Coordenadas do viewBox do logo. A abertura usa a mesma forma e
 *  a revela seguindo RISCO.guia, como a mão riscando. */
export { RISCO }; // risco de giz do logo refinado (proposta 2 aprovada pelo dono, 07/12/2026)
/** AMOSTRA (data-verde): o giz mais cheio, com menos falhas e a borda menos serrilhada */
export const gizCheio = () => typeof document !== 'undefined' && !!document.documentElement.dataset.verde;
export function FiltroGiz({ id }: { id: string }) {
  const cheio = gizCheio();
  return (
    <filter id={id} x="-6%" y="-60%" width="112%" height="220%">
      <feTurbulence type="fractalNoise" baseFrequency={cheio ? '0.014' : '0.03'} numOctaves={cheio ? 3 : 2} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={cheio ? 28 : 24} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.1" numOctaves={2} seed={3} result="g" />
      <feColorMatrix in="g" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${cheio ? '8 0 0 0 -1.95' : '8 0 0 0 -2.5'}`} result="falhas" />
      <feComposite in="d" in2="falhas" operator="in" />
    </filter>
  );
}

/** o risco do gesto: o giz encosta cheio à esquerda e solta do papel em ponta, à direita (viewBox do logo: 24,6 unidades = 1 px no menu) */
export const riscoCheio = () => (gizCheio() ? { d: 'M986 966Q968 902 1038 892C1660 882 2560 840 3440 846Q3606 850 3654 868Q3610 902 3440 926C2600 944 1700 1008 1100 1050Q1004 1054 986 966Z' } : {});

/** Logo manuscrito do APRENDICE (herda a cor do texto). Com `risco`, leva o risco de giz lima embaixo da palavra. */
export function Logo({ className = 'logo', titulo = 'Aprendice', risco = false }: { className?: string; titulo?: string; risco?: boolean }) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO.W} ${LOGO.H}`} role="img" aria-label={titulo} fill="currentColor" overflow="visible">
      {risco && <defs><FiltroGiz id="giz-logo" /></defs>}
      <path d={LOGO.d} />
      {risco && <path className="logo-risco" d={RISCO.d} fill={RISCO.cor} {...riscoCheio()} filter="url(#giz-logo)" />}
    </svg>
  );
}

/** Variáveis de cor da matéria para os dois temas (uma fonte de verdade: dados/materias.ts). */
export function EstiloMaterias() {
  // Tons da paleta aprovada (dados/materias.ts). Variáveis derivadas (--sv, --sv2) são recalculadas em cada .m-*,
  // porque uma variável derivada não acompanha a herança. --sv = fundo suave exato; --sv2 = o fundo suave mais leve, sobre a folha.
  const tons = (x: Tons) =>
    `--c:${x.c};--ink:${x.ink};--t:${x.t};--p:${x.p};--p-ink:${x.pInk};--s:${x.s};--sv:${x.s};--sv2:color-mix(in srgb,${x.s} 55%,var(--folha))`;
  // --t-texto: a cor da matéria quando é letra (decisão do dono, 19/11/2026: ≥ 4,5:1 em todo fundo onde aparece)
  const css = MATERIAS.map((m) =>
    `.m-${m.id},[data-theme='light'] .m-${m.id}{${tons(m.claro)};--t-texto:${m.letra.claro}}` +
    `[data-theme='dark'] .m-${m.id}{${tons(m.escuro)};--t-texto:${m.letra.escuro}}`).join('\n');
  return <style>{css}</style>;
}

export function Carregando({ texto = 'Carregando' }: { texto?: string }) {
  return <div className="carregando" role="status"><div className="giro" /><span className="sr">{texto}</span></div>;
}

export function Barra({ valor, rotulo }: { valor: number; rotulo?: string }) {
  const v = Math.max(0, Math.min(1, valor || 0));
  return (
    <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={rotulo}>
      <i style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function Toast({ texto, aoFechar }: { texto: string | null; aoFechar: () => void }) {
  useEffect(() => {
    if (!texto) return;
    const t = setTimeout(aoFechar, 3200);
    return () => clearTimeout(t);
  }, [texto, aoFechar]);
  if (!texto) return null;
  return <div className="toast" role="status">{texto}</div>;
}

export function useTitulo(t: string) {
  useEffect(() => { document.title = t ? `${t} · Aprendice` : 'Aprendice'; }, [t]);
}

export function Bloco({ titulo, children, className, acao }: { titulo?: ReactNode; children: ReactNode; className?: string; acao?: ReactNode }) {
  return (
    <section className={'bloco' + (className ? ' ' + className : '')}>
      {titulo && <div className="cab-sec" style={{ marginBottom: 12 }}><h2>{titulo}</h2>{acao}</div>}
      {children}
    </section>
  );
}

export function Anel({ valor, tam = 44, espessura = 5, children }: { valor: number; tam?: number; espessura?: number; children?: ReactNode }) {
  const r = (tam - espessura) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, valor));
  return (
    <span style={{ position: 'relative', width: tam, height: tam, display: 'inline-grid', placeItems: 'center', flex: 'none' } as CSSProperties}>
      <svg width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke="var(--malha)" strokeWidth={espessura} />
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke="var(--c)" strokeWidth={espessura} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset .5s var(--curva)' }} />
      </svg>
      <span style={{ position: 'relative', fontSize: tam >= 44 ? 13 : 12, fontWeight: 600 }} className="num">{children}</span>
    </span>
  );
}

export function plural(n: number, um: string, varios: string) { return `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`; }

export function formataTempo(seg: number): string {
  seg = Math.max(0, Math.round(seg));
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), s = seg % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function horasMin(seg: number): string {
  const h = Math.floor(seg / 3600), m = Math.round((seg % 3600) / 60);
  // menos de 1 minuto não vira "0 min" (revisão 02/12)
  return h ? `${h} h ${m} min` : seg > 0 && m === 0 ? 'menos de 1 min' : `${m} min`;
}

/** Primeira letra maiúscula, menos quando a primeira palavra já tem a grafia própria com minúscula na frente ("pH", "pOH",
 *  "mRNA", "tRNA", "pKa", "eV"; revisão de 19/11/2026, item 17: "PH, pOH e hidrólise de sais"). */
export function cap(s: string) {
  if (!s) return s;
  if (/^[a-zα-ω][A-Z]/.test(s)) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** tela de celular (até 640px, o mesmo corte do CSS): muda a ORDEM do conteúdo quando o CSS sozinho deixaria a
 *  ordem de leitura diferente da visual */
export function useCelular(): boolean {
  const q = '(max-width: 640px)';
  const [cel, setCel] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const mq = matchMedia(q);
    const f = () => setCel(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return cel;
}
