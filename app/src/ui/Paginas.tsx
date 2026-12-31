import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Icone } from './Icone';
import { seguraEnter } from './comum';

/**
 * Correção em partes (dono, 02/12/2026): no computador, a resolução cabe inteira no painel da direita, sem rolagem.
 * As peças (Por que eu errei, Resposta correta + pegadinha, cada passo da resolução em texto, Por que as outras...) vão
 * enchendo a parte na ordem; só começa uma parte nova quando a próxima peça não cabe ("dividir só se fizer sentido").
 * A resolução animada (`cheia`) ocupa uma parte sozinha, com a folha do tamanho que sobra. Embaixo, "Anterior" e
 * o botão que diz o que vem na parte seguinte ("Ver a resposta", "Ver a resolução"); na última parte, o botão da próxima questão (`fim`).
 */
export interface Peca {
  id: string;
  no: ReactNode;
  /** ocupa a parte inteira, sozinha (resolução animada) */
  cheia?: boolean;
  /** cola na peça de antes, sem o espaço entre blocos (passo seguinte da mesma lista) */
  junto?: boolean;
  /** só se separa da peça de antes quando as duas não cabem numa parte (a pegadinha, embaixo da resposta). As duas são medidas juntas, num
   *  bloco só; o número é a altura que cada uma ganha separada, com o respiro que falta de um lado */
  comAntes?: number;
}

const VAO = 16;

/** O botão de avançar diz o que vem na parte seguinte (revisão do designer das matérias, 07/12/2026: "Próxima" se
 *  confundia com "Próxima questão", que fica ao lado no cartão da questão). */
export function rotuloParte(id: string | undefined): string {
  if (!id) return 'Continuar';
  if (id === 'resposta') return 'Ver a resposta';
  if (id === 'pegadinha') return 'Ver a pegadinha';
  if (id === 'animada' || id === 'passo-0') return 'Ver a resolução';
  return 'Continuar';
}

export function reparte(pecas: Peca[], alt: Map<string, number>, H: number): number[][] {
  const pags: number[][] = [];
  let cur: number[] = [], h = 0;
  pecas.forEach((p, i) => {
    if (p.cheia) { if (cur.length) pags.push(cur); pags.push([i]); cur = []; h = 0; return; }
    const v = cur.length && !p.junto ? VAO : 0, de = pecas[i + 1]?.comAntes;
    let a = alt.get(p.id) || 0;
    const par = de ? a + (alt.get(pecas[i + 1].id) || 0) : 0;   // com a de baixo
    if (de && par > H) a += de;   // não cabem juntas: esta fecha o bloco sozinha
    if (cur.length && !(p.comAntes && H <= 0) && h + v + (par <= H ? Math.max(a, par) : a) > H) { pags.push(cur); cur = [i]; h = a + (p.comAntes || 0); } else { cur.push(i); h += v + a; }
  });
  if (cur.length) pags.push(cur);
  return pags.length ? pags : [[]];
}

/** Bolinhas à vista: com mais de 5 partes, só 5 em volta da parte atual. Todas não cabem entre "Anterior" e "Próxima questão"
 *  no painel mais estreito (1345 a 1366 px, menu aberto): elas entravam por cima dos botões. Devolve a primeira e a última. */
export const BOLINHAS = 5;
export function janela(total: number, atual: number): [number, number] {
  const ini = Math.max(0, Math.min(atual - (BOLINHAS >> 1), total - BOLINHAS));
  return [ini, Math.min(total, ini + BOLINHAS) - 1];
}

/** O que o botão de avançar faz agora, para o Enter da tela da questão: ir à parte seguinte; null na última parte, quando o
 *  botão já é o da próxima questão (`fim`). */
export type AvancaParte = MutableRefObject<(() => void) | null>;

export function Paginas({ pecas, fim, inicio, chave, avanca }: { pecas: Peca[]; fim: ReactNode; avanca?: AvancaParte;
  /** botão à esquerda na última parte quando só há uma (questão anterior) */ inicio?: ReactNode;
  /** muda a cada questão: volta à primeira parte */ chave: string }) {
  const corpo = useRef<HTMLDivElement>(null);
  const mede = useRef<HTMLDivElement>(null);
  const [pags, setPags] = useState<number[][] | null>(null);
  // a parte em que o aluno está é a da peça que a abre: quando a divisão muda (a janela mudou de tamanho), ele continua nela, e a animação
  // não recomeça (30/12/2026: guardava o número da parte, e ele caía em outra)
  const [na, setNa] = useState<string | null>(null);

  useEffect(() => { setNa(null); }, [chave]);

  useLayoutEffect(() => {
    const c = corpo.current, m = mede.current;
    if (!c || !m) return;
    const calcula = () => {
      if (c.closest('[hidden]')) return;   // escondida (o aluno abriu a Teoria): as partes ficam como estavam
      const alt = new Map<string, number>();
      m.querySelectorAll<HTMLElement>(':scope > [data-peca]').forEach((e) => alt.set(e.dataset.peca!, e.getBoundingClientRect().height));
      const v = reparte(pecas, alt, c.clientHeight - 8); // folga: a peça que abre a parte recupera a borda de cima
      setPags((x) => (x && JSON.stringify(x) === JSON.stringify(v) ? x : v));
    };
    calcula();
    let w = c.clientWidth, h = c.clientHeight;
    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => { if (c.clientWidth !== w || c.clientHeight !== h) { w = c.clientWidth; h = c.clientHeight; calcula(); } })
      : null;
    ro?.observe(c);
    let vivo = true;
    document.fonts?.ready.then(() => { if (vivo) calcula(); });
    return () => { vivo = false; ro?.disconnect(); };
  }, [pecas]);

  const total = pags?.length || 1;
  const atual = na && pags ? Math.max(0, pags.findIndex((l) => l.some((i) => pecas[i]?.id === na))) : 0;
  const vai = (k: number) => { setNa(pecas[pags?.[k]?.[0] ?? 0]?.id ?? null); const lc = corpo.current?.closest('.q-lado-corpo'); if (lc) { lc.scrollTop = 0; lc.scrollLeft = 0; } corpo.current?.querySelector<HTMLElement>('.pg-pagina')?.scrollTo?.({ top: 0 }); };
  useLayoutEffect(() => {
    if (!avanca) return;
    avanca.current = atual < total - 1 ? () => vai(atual + 1) : null;
    return () => { avanca.current = null; };
  });
  // ao trocar de questão, `pags` ainda é o da questão anterior até o próximo cálculo: ignora índices que não existem mais
  const daPagina = pags ? (pags[atual] || []).map((i) => pecas[i]).filter(Boolean) : [];
  const [de, ate] = janela(total, atual);
  const soCheia = daPagina.length === 1 && daPagina[0].cheia;

  return (
    <div className="pg">
      <div className="pg-corpo" ref={corpo}>
        {/* medida: as peças na largura do painel, invisíveis (a animada não entra: ela usa a altura que sobra) */}
        <div className="pg-mede" ref={mede} aria-hidden="true" {...{ inert: '' }}>
          {pecas.filter((p) => !p.cheia).map((p) => <div key={p.id} data-peca={p.id} className={'pg-peca' + (p.comAntes ? ' junto' : '')}>{p.no}</div>)}
        </div>
        {pags && (
          <div className={'pg-pagina' + (soCheia ? ' cheia' : '')} key={daPagina[0]?.id ?? atual}>
            {daPagina.map((p) => <div key={p.id} className={'pg-peca' + (p.junto ? ' junto' : '')}>{p.no}</div>)}
          </div>
        )}
      </div>
      <nav className="pg-pe" aria-label="Partes da resolução">
        {atual > 0
          ? <button type="button" className="btn sec" onClick={() => vai(atual - 1)} onKeyDown={seguraEnter}><Icone nome="esquerda" /> Anterior</button>
          : inicio ?? <span />}
        {total > 1 ? (
          <span className="pg-pontos">
            {/* só este texto é anunciado: as bolinhas entram e saem da fila, e o leitor de tela leria o nome delas */}
            <span className="sr" aria-live="polite">Parte {atual + 1} de {total}</span>
            {/* a faixa inteira é um controle só: entre os dois botões cada bolinha tinha de 10 a 16 px, pequena demais para acertar
                (mínimo de 24 px; 31/12/2026). O clique vai para a bolinha mais perto; no teclado, as setas passam as partes */}
            <span className="pg-fila" role="slider" tabIndex={0} aria-label="Parte da correção" aria-valuemin={1} aria-valuemax={total} aria-valuenow={atual + 1} aria-valuetext={`Parte ${atual + 1} de ${total}`}
              onClick={(e) => { const x = [...e.currentTarget.children].map((c) => { const r = c.getBoundingClientRect(); return Math.abs(e.clientX - (r.left + r.right) / 2); }); vai(de + x.indexOf(Math.min(...x))); }}
              onKeyDown={(e) => { const k = { ArrowRight: atual + 1, ArrowUp: atual + 1, ArrowLeft: atual - 1, ArrowDown: atual - 1, Home: 0, End: total - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); e.stopPropagation(); if (k >= 0 && k < total) vai(k); }}>
              {Array.from({ length: ate - de + 1 }, (_, i) => de + i).map((k) => (
                // a bolinha menor na ponta avisa que há mais partes daquele lado
                <i key={k} className={'pg-ponto' + (k === atual ? ' atual' : (k === de && de > 0) || (k === ate && ate < total - 1) ? ' ponta' : '')} />
              ))}
            </span>
          </span>
        ) : <span />}
        {atual < total - 1
          ? <button type="button" className="btn" onClick={() => vai(atual + 1)} onKeyDown={seguraEnter}>{rotuloParte(pecas[pags?.[atual + 1]?.[0] ?? -1]?.id)} <Icone nome="direita" /></button>
          : fim}
      </nav>
    </div>
  );
}
