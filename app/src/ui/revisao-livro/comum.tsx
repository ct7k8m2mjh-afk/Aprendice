import { createContext, useContext, useEffect, type MutableRefObject } from 'react';
import type { MateriaId } from '../../dados/tipos';
import type { Licao, PassoParada, Spread, VistaLicao } from '../../logica/revisaoLivro';
import type { Ferr } from './fichario/pecas';

/** nomes de classe da revisão em livro: todos levam o prefixo lv- (estilo/livro.css e estilo/fichario.css) */
export function k(...nomes: (string | false | null | undefined)[]): string {
  return nomes.filter(Boolean).map((n) => (n as string).split(' ').filter(Boolean).map((x) => 'lv-' + x).join(' ')).join(' ');
}

export const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- desenhos pequenos (traço, sem preenchimento) ---------- */
export const Seta = () => <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 3l6 7-6 7" /></svg>;
export const SetaE = () => <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9 3L3 10l6 7" /></svg>;
export const IcoSep = () => <svg className="lv-sep" viewBox="0 0 8 14" aria-hidden="true"><path d="M2 2l4 5-4 5" /></svg>;

/** O que a folha aberta sabe fazer com o teclado (a moldura do livro chama). */
export interface Ganchos {
  /** → (1) e ← (-1): um passo dentro da folha; false = não há passo */
  avanca?: (d: 1 | -1) => boolean;
  enter?: () => void;
  /** outras teclas (A a D no Confira; M com um trecho selecionado); true = usou a tecla */
  tecla?: (e: KeyboardEvent) => boolean;
}

/** Como abrir uma página dupla: já num passo, com a seção inteira (e a folha dela), ou no passo onde a busca achou a palavra. */
export interface OpcAbre { passo?: number; tudo?: boolean; folha?: string; onde?: PassoParada; marca?: string[] }

export interface LivroCtx {
  m: MateriaId;
  /** nome da matéria no cabeçalho da folha */
  materia: string;
  /** tom da área do capítulo nas abas (1 a 6) */
  area: number;
  licao: Licao;
  spreads: Spread[];
  vista: VistaLicao;
  /** caminho da dúvida ("Errei uma questão"): posição da parada onde ela se resolve */
  rota: number | null;
  /** parada a reler (veio do Confira): id */
  reler: string | null;
  defineRota: (r: number | null) => void;
  defineReler: (id: string | null) => void;
  ir: (spread: string, opc?: OpcAbre) => void;
  abreDuvida: () => void;
  /** R9: o aluno chegou ao fim da parada (nada se pergunta) */
  marcaLida: (bloco: string) => void;
  responde: (i: number, j: number) => void;
  refaz: () => void;
  /** marca-texto do aluno: passa no trecho [s, e) do parágrafo `pi` (texto corrido em `par`) ou apaga a marca `n` */
  marcaTexto: (bloco: string, pi: number, par: string, s: number, e: number) => void;
  apagaMarca: (bloco: string, pi: number, n: number) => void;
  /** o passo onde o aluno está na parada (a contar do zero): fica guardado para ela reabrir ali */
  guardaPasso: (bloco: string, p: number) => void;
  passoDe: (bloco: string) => number;
  /** o palpite que o aluno escreveu na pergunta da parada */
  guardaPalpite: (bloco: string, texto: string) => void;
  /** balão do marca-texto, junto do trecho selecionado ou da marca clicada */
  mostraPop: (p: PopMarca | null | ((atual: PopMarca | null) => PopMarca | null)) => void;
  /** texto para o leitor de tela (região viva) */
  fala: (t: string) => void;
  /** as fichas da véspera e os tópicos de antes */
  ferr: Ferr;
  /** endereço de outro tópico do livro (null se ele não existe) */
  rotaTopico: (id: string) => string | null;
  ganchos: MutableRefObject<Ganchos | null>;
}

/** Balão do marca-texto: onde aparece (meio do trecho, em cima), o que diz e o que faz. */
export interface PopMarca { modo: 'marcar' | 'apagar'; x: number; y: number; rotulo: string; acao: () => void }

export const Livro = createContext<LivroCtx | null>(null);
export function useLivro(): LivroCtx {
  const c = useContext(Livro);
  if (!c) throw new Error('fora do livro');
  return c;
}

/**
 * O livro (e a matéria inteira) cobre a casca do site: enquanto está aberto, o menu e a barra de trás não recebem foco
 * nem são lidos. O logo do menu, coberto, fica escondido: a abertura do site (ao recarregar) some em fade em vez de voar
 * até ele por cima da migalha.
 */
export function useCobreCasca(pronto: boolean) {
  useEffect(() => {
    if (!pronto) return;
    const els = [...document.querySelectorAll<HTMLElement>('.casca > .lado, .casca > a.sr, .casca > .principal > .topo, .casca > .tabs')].filter((e) => !e.hasAttribute('inert'));
    els.forEach((e) => e.setAttribute('inert', ''));
    const logo = document.querySelector<HTMLElement>('.casca > .lado [data-logo-alvo]'), antes = logo?.style.display;
    if (logo) logo.style.display = 'none';
    return () => { els.forEach((e) => e.removeAttribute('inert')); if (logo) logo.style.display = antes || ''; };
  }, [pronto]);
}

/** A folha aberta registra o que sabe fazer com o teclado. */
export function useGanchos(g: Ganchos, ref: MutableRefObject<Ganchos | null>) {
  useEffect(() => {
    ref.current = g;
    return () => { if (ref.current === g) ref.current = null; };
  });
}
