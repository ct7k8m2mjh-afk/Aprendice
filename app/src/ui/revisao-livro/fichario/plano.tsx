/**
 * FICHÁRIO: o plano das folhas de uma parada, medido fora da tela (levado do protótipo aprovado, m2b/app.js: `corteDe`,
 * `vistos`, `fixosDe`, `vistosNaA`). A página esquerda é montada numa folha escondida, do mesmo tamanho da de verdade, e
 * as linhas são distribuídas (folga.ts). Daí saem:
 * - o corte: quantos parágrafos ficam na folha A quando a explicação não cabe inteira nela (o resto vai para a folha C);
 * - os blocos de apoio de cada folha ("Da parada anterior", "Antes você precisa saber"): são escolhidos pela parada, um
 *   bloco aparece numa folha só e, no passo a passo, são os do passo mais cheio de cada folha (o texto não pula de um
 *   passo para o outro).
 * Tudo é guardado por parada, tamanho da janela e palpite.
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { folhasDaParada, roteiroDaParada, type BlocoLicao, type FolhaParada } from '../../../logica/revisaoLivro';
import { folga, PA, um, todos, transborda, type Medidas } from './folga';
import { Folha } from './pecas';

/** Uma folha da parada a montar: o passo (ou a seção inteira e a folha dela), o corte e os blocos que não entram. */
export interface RefFolha { passo: number; tudo: boolean; folha: FolhaParada; corte: number; excl: string[] }
export interface PlanoFolha { corte: number; excl: string[]; fixa: string[] | null }

const memo = new Map<string, unknown>();
const guarda = <T,>(k: string, faz: () => T): T => { if (!memo.has(k)) { if (memo.size > 600) memo.clear(); memo.set(k, faz()); } return memo.get(k) as T; };

export interface Planejador {
  corte(): number;
  plano(passo: number, tudo: boolean, folha: FolhaParada): PlanoFolha;
}

/**
 * `host`: onde a folha escondida é pendurada (dentro da raiz do livro, para valerem as cores e as medidas dele);
 * `chave`: o que muda o resultado além da folha (lição, parada, janela, tamanho do palpite);
 * `monta`: a página esquerda da parada para uma folha dada.
 */
export function criaPlanejador(host: HTMLElement, M: Medidas, b: BlocoLicao, chave: string, monta: (r: RefFolha) => ReactNode): Planejador {
  let caixa: HTMLDivElement | null = null;
  const abre = () => {
    if (caixa) return caixa;
    caixa = document.createElement('div');
    caixa.className = `lv-fich${M.estreito ? ' lv-estreito' : ''}${M.baixa ? ' lv-baixa' : ''}`;
    caixa.style.cssText = `--H:${M.H}px;--Wf:${M.Wf}px;--top:${M.top}px;--y0:${M.y0}px;visibility:hidden;pointer-events:none`;
    caixa.setAttribute('aria-hidden', 'true'); caixa.setAttribute('inert', '');
    host.appendChild(caixa);
    return caixa;
  };
  const fecha = () => { caixa?.remove(); caixa = null; };
  /** monta a folha escondida, distribui as linhas e devolve a folha medida */
  const mede = (r: RefFolha): HTMLElement => {
    const cx = abre();
    cx.innerHTML = renderToStaticMarkup(<Folha lado="esq">{monta(r)}</Folha>);
    const f = cx.firstElementChild as HTMLElement;
    folga(f, { M });
    return f;
  };
  const nT = b.texto.length;

  /** onde a explicação se divide entre a folha A e a folha C. Se a seção inteira cabe na folha A (com o texto apertado, se
   *  preciso), não se divide. Senão, cada divisão é montada e as duas folhas são medidas: fica a que não aperta o texto,
   *  não deixa mais de 4 pautas vazias no fim, não deixa uma faixa em branco no alto da folha C e põe mais texto na A. */
  const corte = (): number => guarda(chave + '|corte', () => {
    const prova = (folha: FolhaParada, k: number) => {
      const f = mede({ passo: 0, tudo: true, folha, corte: k, excl: [] }), rola = um('.rola', f)!, cont = um('.cont', f)!, sc = um('.sep-c', cont);
      return {
        cabe: !transborda(rola),
        aperta: [1, 2, 3].filter((x) => cont.classList.contains('lv-aperta' + x)).length + (cont.classList.contains('lv-guarde-junto') ? 1 : 0),
        sobra: Math.floor((um('.enche', cont)!.getBoundingClientRect().height + .5) / PA), topo: sc ? Math.round(sc.offsetHeight / PA) : 0,
      };
    };
    let k = nT;
    if (!prova('A', nT).cabe) {
      let melhor: { j: number; nota: number } | null = null;
      for (let j = nT - 1; j >= 1; j--) {
        const a = prova('A', j), c = prova('C', j);
        if (!a.cabe || !c.cabe) continue;
        const nota = (a.aperta + c.aperta) * 100 + (Math.max(a.sobra, c.sobra) > 4 ? 50 : 0) + Math.max(0, c.topo - 1) * 5 + (nT - j);
        if (!melhor || nota < melhor.nota) melhor = { j, nota };
      }
      if (melhor) k = melhor.j;
    }
    return k;
  });
  /** os blocos de apoio (e a pauta em branco acima do exemplo) que ficaram à vista numa folha */
  const vistos = (r: Omit<RefFolha, 'corte'>): string[] => guarda(chave + '|v|' + JSON.stringify(r), () => {
    const f = mede({ ...r, corte: corte() });
    const vis = (x: HTMLElement) => { for (let e: HTMLElement | null = x; e && e !== f; e = e.parentElement) if (e.style.display === 'none') return false; return true; };
    return [...todos('.opc', f).filter((x) => x.dataset.bloco && vis(x)).map((x) => x.dataset.bloco!), ...todos('.folga', f).filter((x) => x.dataset.fixo && x.style.display !== 'none').map((x) => x.dataset.fixo!)];
  });
  /** o último passo de uma folha, o mais cheio: o fim da parada, quando ele cai nesta folha */
  const ultPasso = (fol: FolhaParada) => { let u = -1; roteiroDaParada(b, corte()).forEach((x, k) => { if (x.f === fol && k > 0) u = k; }); return u; };
  /** no passo a passo, os blocos de uma folha são os mesmos em todos os passos dela; na folha do exemplo, só os que a
   *  parada ainda não mostrou */
  const fixosDe = (fol: FolhaParada): string[] => { const u = ultPasso(fol); return u < 0 ? [] : vistos({ passo: u, tudo: false, folha: fol, excl: fol === 'B' ? vistosNaA(false) : [] }); };
  /** o que a parada já mostrou na folha A, e por isso não volta na folha do exemplo */
  const vistosNaA = (tudo: boolean): string[] => (tudo ? vistos({ passo: 0, tudo: true, folha: 'A', excl: [] }) : fixosDe('A'));

  return {
    corte: () => { try { return corte(); } finally { fecha(); } },
    plano(passo, tudo, pedida) {
      try {
        const k = corte(), rot = roteiroDaParada(b, k);
        const folha = tudo ? (folhasDaParada(b, k).includes(pedida) ? pedida : 'A') : rot[Math.max(0, Math.min(rot.length - 1, passo))].f;
        const excl = folha === 'B' ? vistosNaA(tudo) : !tudo && passo === 0 && b.exemplo ? fixosDe('B') : [];
        return { corte: k, excl, fixa: !tudo && passo > 0 ? fixosDe(folha) : null };
      } finally { fecha(); }
    },
  };
}
