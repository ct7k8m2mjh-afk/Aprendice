/** Peças comuns dos cartões do Início (Aaron, 24/12/2026): endereço das imagens, entrada na tela, número que sobe e ícones. */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { MateriaId } from '../../dados/tipos';

/** pasta das imagens do Início (app/public/inicio) */
export const BASE_INICIO = import.meta.env.BASE_URL + 'inicio/';

export function movimentoReduzido(): boolean {
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

/** Fica verdadeiro quando o elemento aparece na tela (uma vez só); com movimento reduzido, já começa verdadeiro. */
export function useAoVer<T extends Element>(limiar = 0.3): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(() => movimentoReduzido() || typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const alvo = ref.current;
    if (visto || !alvo) return;
    let relogio = 0;
    const o = new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting)) { o.disconnect(); relogio = window.setTimeout(() => setVisto(true), 120); }
    }, { threshold: limiar });
    o.observe(alvo);
    return () => { o.disconnect(); window.clearTimeout(relogio); };
  }, [visto, limiar]);
  return [ref, visto];
}

/** Número que sobe de onde está até `ate` quando `ativo` (com movimento reduzido, mostra o valor direto). */
export function useSobe(ate: number, ativo: boolean, ms = 900): number {
  const [n, setN] = useState(() => (movimentoReduzido() ? ate : 0));
  const atual = useRef(n);
  atual.current = n;
  useEffect(() => {
    if (!ativo) return;
    if (movimentoReduzido()) { setN(ate); return; }
    const de = atual.current, t0 = performance.now();
    let q = 0;
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setN(Math.round(de + (ate - de) * e));
      if (k < 1) q = requestAnimationFrame(passo);
    };
    q = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(q);
  }, [ate, ativo, ms]);
  return n;
}

/* ---------- ícones de traço (16 px), os mesmos da proposta aprovada ---------- */
type P = { className?: string };
export const IcCerto = ({ className }: P) => <svg className={className} viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.4 8.4l3 3 6.2-6.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const IcMais = () => <svg className="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.4v9.2M3.4 8h9.2" /></svg>;
export const IcX = () => <svg className="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" /></svg>;
export const IcLupa = () => <svg className="i8" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6" /><path d="M13.2 13.2l3.6 3.6" /></svg>;
export const IcVolta = () => <svg className="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5" /></svg>;
export const IcQuestoes = () => <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="1.8" width="10" height="12.4" rx="1.8" /><path d="M5.6 5.4h4.8M5.6 8h4.8M5.6 10.6h2.6" /></svg>;
export const IcTempo = () => <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8.6" r="5.4" /><path d="M8 5.8v3l1.9 1.2M6.4 1.6h3.2" /></svg>;
export const IcSeta = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>;
export const IcLapis = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2.5l2.5 2.5L5.5 13H3v-2.5z" /></svg>;
export const IcFora = () => <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 3H3v10h10V9.5M9.5 3H13v3.5M13 3 7.5 8.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/* ---------- os objetos 3D de cada matéria e de alguns temas (imagens em public/inicio/pro) ---------- */
/** nome do arquivo: [largura, altura] */
const MEDIDAS: Record<string, [number, number]> = {
  fichas: [341, 360], abaco: [420, 420], piramide: [420, 418], compasso: [410, 420], livros: [420, 406], tubos: [384, 420], molecula: [414, 420],
  frasco: [410, 420], microscopio: [401, 420], celula: [420, 420], tomada: [420, 383], ima: [399, 420], telescopio: [392, 420], pendulo: [420, 334],
  lampada: [406, 420], ampulheta: [420, 414], globo: [407, 420], balao: [420, 401], justica: [420, 414], bonecos: [420, 414],
};
const DA_MATERIA: Record<MateriaId, string> = { mat: 'abaco', por: 'livros', qui: 'tubos', bio: 'microscopio', fis: 'pendulo', his: 'ampulheta', geo: 'globo', ing: 'balao', fs: 'justica' };
const DO_TEMA: Record<string, string> = {
  M08: 'compasso', M09: 'compasso', M10: 'compasso', M12: 'compasso', M11: 'piramide', Q01: 'molecula', Q02: 'molecula', Q11: 'molecula',
  Q05: 'frasco', Q08: 'frasco', Q10: 'frasco', B01: 'celula', B02: 'celula', B03: 'celula', B04: 'celula', F11: 'tomada', F12: 'ima', F06: 'telescopio', F09: 'lampada',
};
/** o objeto da Revisão do dia */
export const OBJETO_REVISAO = 'fichas';

/** O objeto de um tema (alguns temas têm o seu; os outros usam o da matéria; Sociologia tem o dela). */
export function objetoDe(m: MateriaId, tema?: string): string {
  if (tema && DO_TEMA[tema]) return DO_TEMA[tema];
  if (m === 'fs' && tema && tema[0] === 'S') return 'bonecos';
  return DA_MATERIA[m] || 'livros';
}

export const urlObjeto = (nome: string) => `${BASE_INICIO}pro/${nome}.webp`;
/** O mesmo endereço, inteiro, para a máscara do CSS: um url(./…) guardado em variável é resolvido a partir da folha de
 *  estilo (/assets/), e no site montado a imagem não era achada (30/12/2026: a tarefa feita não ficava verde). */
export const urlObjetoCss = (nome: string) => (typeof document === 'undefined' ? urlObjeto(nome) : new URL(urlObjeto(nome), document.baseURI).href);
export const medidasObjeto = (nome: string): [number, number] => MEDIDAS[nome] || [420, 420];

/** O objeto 3D com a sombra por baixo e o sinal de certo, que aparece quando a tarefa é feita. */
export function Objeto({ nome }: { nome: string }) {
  const [w, h] = medidasObjeto(nome);
  return (
    <span className="bp-obj" style={{ '--obj': `url("${urlObjetoCss(nome)}")` } as CSSProperties}>
      <img className="bp-so" src={`${BASE_INICIO}pro/s-${nome}.webp`} alt="" draggable={false} />
      <span className="bp-ob"><img src={urlObjeto(nome)} alt="" width={w} height={h} draggable={false} /></span>
      <i className="bp-certo" aria-hidden="true"><IcCerto /></i>
    </span>
  );
}

/** Nome da matéria como aparece num tema de Filosofia e Sociologia (os temas de Sociologia começam por S). */
export function nomeMateriaDoTema(m: MateriaId, nome: string, tema?: string): string {
  if (m !== 'fs' || !tema) return nome;
  return tema[0] === 'S' ? 'Sociologia' : 'Filosofia';
}
