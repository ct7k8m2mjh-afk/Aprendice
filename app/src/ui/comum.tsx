import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as TeclaReact, type MouseEvent as CliqueReact, type ReactNode } from 'react';
import { LOGO, RISCO } from './logo-path';
import { MATERIAS, type Tons } from '../dados/materias';

/** Risco de giz embaixo do logo (dono, 03/12/2026): forma desenhada à mão (o giz encosta cheio à esquerda e solta do papel em ponta, à direita), na cor lima,
 *  com a borda irregular e as falhas do giz (filtro). Coordenadas do viewBox do logo. A abertura usa a mesma forma e
 *  a revela seguindo RISCO.guia, como a mão riscando. */
export { RISCO }; // risco de giz do logo refinado (proposta 2 aprovada pelo dono, 07/12/2026)
/** O giz do risco: cheio, com poucas falhas e a borda pouco serrilhada (dono, 30/12/2026, junto com o verde mais aceso) */
export function FiltroGiz({ id }: { id: string }) {
  return (
    <filter id={id} x="-6%" y="-60%" width="112%" height="220%">
      <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves={3} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={28} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.1" numOctaves={2} seed={3} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  8 0 0 0 -1.95" result="falhas" />
      <feComposite in="d" in2="falhas" operator="in" />
    </filter>
  );
}

/** Logo manuscrito do APRENDICE (herda a cor do texto). Com `risco`, leva o risco de giz lima embaixo da palavra. */
export function Logo({ className = 'logo', titulo = 'Aprendice', risco = false }: { className?: string; titulo?: string; risco?: boolean }) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO.W} ${LOGO.H}`} role="img" aria-label={titulo} fill="currentColor" overflow="visible">
      {risco && <defs><FiltroGiz id="giz-logo" /></defs>}
      <path d={LOGO.d} />
      {risco && <path className="logo-risco" d={RISCO.d} fill={RISCO.cor} filter="url(#giz-logo)" />}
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

/** Enter segurado: a repetição da tecla não aciona o botão (onKeyDown dos botões que corrigem ou avançam). O foco fica no botão,
 *  e um toque só não pode passar por várias partes, questões ou cartões (30/12/2026). */
export const seguraEnter = (e: TeclaReact) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); };

/** Clique duplo: o segundo clique só vale no mesmo botão do primeiro. Se o primeiro trocou o que estava ali, o segundo caía no que nasceu no lugar
 *  ("Não lembro: mostrar" virava "Não lembrei", "Confirmar" virava "Próxima questão"). Dois cliques rápidos no mesmo botão continuam valendo. */
export function useCliqueNoMesmoBotao() {
  const antes = useRef<Element | null>(null);
  return (ev: CliqueReact<HTMLElement>) => {
    const b = ev.target instanceof Element ? ev.target.closest('button, a, summary, [role="button"]') : null;
    if (ev.detail > 1 && b !== antes.current) { ev.stopPropagation(); ev.preventDefault(); return; }
    antes.current = b;
  };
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
