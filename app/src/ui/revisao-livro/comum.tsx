import { createContext, useContext, useEffect, type MutableRefObject } from 'react';
import type { MateriaId } from '../../dados/tipos';
import { textoFolha } from '../../logica/folha';
import type { Licao, Spread, VistaLicao } from '../../logica/revisaoLivro';
import type { Aba } from './folha/Caderno';

/** nomes de classe da revisão em livro: todos levam o prefixo lv- (estilo/livro.css); os das folhas, fo- (estilo/folha.css) */
export function k(...nomes: (string | false | null | undefined)[]): string {
  return nomes.filter(Boolean).map((n) => (n as string).split(' ').filter(Boolean).map((x) => 'lv-' + x).join(' ')).join(' ');
}

export const reduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- desenhos pequenos (traço, sem preenchimento) ---------- */
export const Seta = () => <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 3l6 7-6 7" /></svg>;
export const SetaE = () => <svg viewBox="0 0 7 12" aria-hidden="true"><path d="M5.5 1.5L1.5 6l4 4.5" /></svg>;
export const IcoSep = () => <svg className="lv-sep" viewBox="0 0 7 12" aria-hidden="true"><path d="M1.5 1.5l4 4.5-4 4.5" /></svg>;

/** a seta do "Assistir de novo", de um traço só, como se faz à mão; dá uma volta a cada clique (`voltas`). A mesma na figura do livro e
 *  na carta do tabuleiro. Traço próprio; referências: folha de setas do Nano Banana 2, para o gesto, e o Refresh Button do 21st.dev
 *  (https://21st.dev/@starc007/components/beui-refresh-button), para a volta */
export const SetaDeNovo = ({ voltas }: { voltas: number }) => <svg key={voltas} className={voltas ? 'gira' : undefined} viewBox="0 0 20 20" aria-hidden="true"><path d="M15.1 5.7C17.4 8 17.3 12.3 14.9 14.9C12.5 17.5 8.3 18.1 5.5 16.2C2.5 14.1 2.2 9.9 4.2 7.1C5.9 4.8 8.7 3.9 12.4 4.2M9.2 1.5L12.8 4.2L9.9 7.3" /></svg>;

/** O que a folha aberta sabe fazer com o teclado (a moldura do livro chama). */
export interface Ganchos {
  /** → (1) e ← (-1): a página de depois ou a de antes; false = não há */
  avanca?: (d: 1 | -1) => boolean;
  enter?: () => void;
  /** outras teclas (A a D no Confira; M com um trecho selecionado); true = usou a tecla */
  tecla?: (e: KeyboardEvent) => boolean;
}

/** "Levar para a véspera": as regras que o aluno escolheu para a última leitura */
export interface Ferr { vesp: ReadonlySet<string>; levar: (chave: string) => void }

export interface LivroCtx {
  m: MateriaId;
  /** tom da área do capítulo nas abas (1 a 6) */
  area: number;
  licao: Licao;
  spreads: Spread[];
  vista: VistaLicao;
  ir: (spread: string) => void;
  /** endereço da parada na posição `i` (a contar do zero) */
  rotaParada: (i: number) => string;
  abreDuvida: () => void;
  /** R9: o aluno seguiu adiante (nada se pergunta) */
  marcaLida: (bloco: string) => void;
  responde: (i: number, j: number) => void;
  refaz: () => void;
  /** marca-texto do aluno: passa no trecho [s, e) do parágrafo `pi` (texto corrido em `par`) ou apaga a marca `n` */
  marcaTexto: (bloco: string, pi: number, par: string, s: number, e: number) => void;
  apagaMarca: (bloco: string, pi: number, n: number) => void;
  /** balão do marca-texto, junto do trecho selecionado ou da marca clicada */
  mostraPop: (p: PopMarca | null | ((atual: PopMarca | null) => PopMarca | null)) => void;
  /** texto para o leitor de tela (região viva) */
  fala: (t: string) => void;
  ferr: Ferr;
  /** para onde a lição leva quando acaba: o próximo tópico do livro (ou o sumário) */
  adiante: { rot: string; ir: () => void };
  /** endereço de outro tópico do livro (null se ele não existe) */
  rotaTopico: (id: string) => string | null;
  ganchos: MutableRefObject<Ganchos | null>;
}

/** as abas de uma lição: mapa, uma por parada, Confira e Véspera */
export function abasDaLicao(Lv: LivroCtx, atual: string): Aba[] {
  return Lv.spreads.map((sp, j) => ({
    rot: sp.aba, dica: sp.bloco ? textoFolha(sp.titulo) : undefined, txt: !sp.bloco, atual: sp.id === atual, lida: !!sp.bloco && !!Lv.vista.lida[sp.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => Lv.ir(sp.id),
  }));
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
