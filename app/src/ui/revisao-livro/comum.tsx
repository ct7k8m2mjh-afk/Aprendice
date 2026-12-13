import { createContext, useContext, useEffect, useLayoutEffect, useRef, type MutableRefObject, type ReactNode } from 'react';
import type { MateriaId } from '../../dados/tipos';
import type { Licao, PassoParada, Spread, VistaLicao, EstadoParada } from '../../logica/revisaoLivro';

/** nomes de classe da revisão em livro: todos levam o prefixo lv- (estilo/livro.css) */
export function k(...nomes: (string | false | null | undefined)[]): string {
  return nomes.filter(Boolean).map((n) => (n as string).split(' ').filter(Boolean).map((x) => 'lv-' + x).join(' ')).join(' ');
}

export const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Janela baixa (ex.: 1366x657, 1280x720): a tela liga a classe lv-baixa na raiz (telas/RevisaoLivro.tsx) e o estilo
 *  usa cabeçalhos mais compactos; aqui, as medidas feitas em código (o mapa) seguem a mesma regra. */
export const baixa = () => typeof document !== 'undefined' && !!document.querySelector('.lv.lv-baixa');

/* ---------- desenhos pequenos (traço, sem preenchimento) ---------- */
export const Seta = () => <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 3l6 7-6 7" /></svg>;
export const SetaE = () => <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9 3L3 10l6 7" /></svg>;
export const TeclaDir = () => <svg viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4" /></svg>;
export const Bandeira = () => <svg viewBox="0 0 18 22" aria-hidden="true"><path className="lv-mastro" d="M2 21V1" /><path className="lv-pano" d="M3 1.5l13 4.5-13 4.5z" /></svg>;
export const IcoCuidado = () => <svg viewBox="0 0 16 15" aria-hidden="true"><path d="M8 1.5l6.5 12h-13z" /><path d="M8 6v3.6M8 11.6v.1" /></svg>;
export const IcoDuvida = () => <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><path d="M7.6 7.8a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7M10 14.6v.1" /></svg>;
export const IcoSep = () => <svg className="lv-sep" viewBox="0 0 8 14" aria-hidden="true"><path d="M2 2l4 5-4 5" /></svg>;

/** O que a página dupla aberta sabe fazer com o teclado (a moldura do livro chama). */
export interface Ganchos {
  /** → (1) e ← (-1): um passo dentro da página; false = não há passo, a moldura vira a página */
  avanca?: (d: 1 | -1) => boolean;
  enter?: () => void;
  /** outras teclas (A a D no Confira); true = usou a tecla */
  tecla?: (e: KeyboardEvent) => boolean;
  /** o mapa: tirar o destaque da parada apontada */
  sairFoco?: () => void;
  /** refazer as medidas (a janela mudou de tamanho, as fontes chegaram) */
  mede?: () => void;
}

/** Como abrir uma página dupla: já num passo, com a seção inteira, ou no passo onde a busca achou a palavra. */
export interface OpcAbre { passo?: number; tudo?: boolean; onde?: PassoParada; marca?: string[] }

export interface LivroCtx {
  m: MateriaId;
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
  marca: (bloco: string, e: EstadoParada) => void;
  responde: (i: number, j: number) => void;
  refaz: () => void;
  zera: () => void;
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

/** Papel de uma página dupla na virada: fixa (aberta), entrando ou saindo, e o lado para onde a folha vira. */
export interface Papel { estado: 'fixo' | 'entra' | 'sai'; dir: 1 | -1 }
export const PapelCtx = createContext<Papel>({ estado: 'fixo', dir: 1 });
export const usePapel = () => useContext(PapelCtx);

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

/** A página dupla aberta registra o que sabe fazer com o teclado; a que está saindo não. */
export function useGanchos(g: Ganchos, ref: MutableRefObject<Ganchos | null>) {
  const papel = usePapel();
  useEffect(() => {
    if (papel.estado === 'sai') return;
    ref.current = g;
    return () => { if (ref.current === g) ref.current = null; };
  });
}

/**
 * As duas páginas de uma página dupla, com o rodapé (fólio). Na virada, a folha que sai e a que entra giram juntas em
 * torno da lombada (estilo/livro.css, .lv-vira): a página da frente some pelas costas e o verso aparece.
 */
export function PaginaDupla({ esq, dir, folioE, folioD, classe, refE, refD }: {
  esq: ReactNode; dir: ReactNode; folioE: ReactNode; folioD: ReactNode; classe?: string;
  refE?: (e: HTMLDivElement | null) => void; refD?: (e: HTMLDivElement | null) => void;
}) {
  const { estado, dir: lado } = usePapel();
  // página que não cabe na janela (janela baixa) rola por dentro: ganha o sinal de "tem mais" no pé (data-rola, sem
  // data-fim) e recebe o foco do teclado, para rolar com as setas
  const pe = useRef<HTMLDivElement | null>(null), pd = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (estado === 'sai') return;
    const els = [pe.current, pd.current].filter((x): x is HTMLDivElement => !!x);
    const olha = (x: HTMLDivElement) => {
      const sobra = x.scrollHeight - x.clientHeight;
      if (sobra > 1) {
        x.tabIndex = 0; x.setAttribute('role', 'region');
        x.setAttribute('aria-label', (x === pe.current ? 'Página da esquerda' : 'Página da direita') + ': role para ver o resto');
      } else { x.removeAttribute('tabindex'); x.removeAttribute('role'); x.removeAttribute('aria-label'); }
      // o sinal no pé só aparece quando falta mesmo conteúdo (meia linha ou mais), não por 1 ou 2 px
      if (sobra > 6) { x.dataset.rola = '1'; if (x.scrollTop + x.clientHeight >= x.scrollHeight - 2) x.dataset.fim = '1'; else delete x.dataset.fim; }
      else { delete x.dataset.rola; delete x.dataset.fim; }
    };
    const todas = () => els.forEach(olha);
    todas();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(todas) : null;
    els.forEach((x) => { ro?.observe(x); if (x.firstElementChild) ro?.observe(x.firstElementChild); x.addEventListener('scroll', todas, { passive: true }); });
    return () => { ro?.disconnect(); els.forEach((x) => x.removeEventListener('scroll', todas)); };
  }, [estado]);
  // para a frente: sai a página direita antiga, entra a esquerda nova; para trás, o contrário
  const viraE = estado === 'entra' && lado > 0 ? 'vira entra-vai' : estado === 'sai' && lado < 0 ? 'vira sai-volta' : '';
  const viraD = estado === 'sai' && lado > 0 ? 'vira sai-vai' : estado === 'entra' && lado < 0 ? 'vira entra-volta' : '';
  // a página que sai não recebe foco nem é lida enquanto a folha vira
  const some = estado === 'sai' ? ({ 'aria-hidden': true, inert: '' } as object) : {};
  return (
    <>
      <section className={k('pag esq', classe, viraE, estado === 'sai' && 'velha')} {...some}>
        <div className="lv-pag-in" ref={(e) => { pe.current = e; refE?.(e); }}>{esq}</div>
        <footer className="lv-folio">{folioE}</footer>
      </section>
      <section className={k('pag dir', classe, viraD, estado === 'sai' && 'velha')} {...some}>
        <div className="lv-pag-in" ref={(e) => { pd.current = e; refD?.(e); }}>{dir}</div>
        <footer className="lv-folio">{folioD}</footer>
      </section>
    </>
  );
}
