import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { urlRevisao } from '../../dados/revisao';
import type { MateriaId } from '../../dados/tipos';
import { escolheImagem, type TopicoGeral } from '../../logica/revisaoGeral';
import { divideResumo, rotaLivro } from '../../logica/revisaoLivro';
import { TextoMat } from '../Formula';
import { IcoCuidado, k, PaginaDupla, Seta, SetaE } from './comum';

/** aperto máximo do texto quando o tópico não cabe nas duas páginas (0 = medidas normais) */
const APERTO_MAX = 3;

/**
 * TÓPICO SEM LIÇÃO ESCRITA: abre no mesmo livro, numa página dupla simples, só com o que já existe na revisão geral
 * (docs/revisao/<m>/geral.json: pontos e pegadinha, desenhados pelo mesmo componente da revisão geral; a imagem do dono,
 * quando há). Sem passos e sem conteúdo novo. "Lido" e "marcado para rever" são os mesmos da revisão geral
 * (EstadoMateria.geral): o que o aluno já marcou continua valendo.
 * Os pontos se dividem pelas duas páginas, como na Folha de véspera (metade e o resto; a divisão é medida, para nenhum
 * ponto ficar cortado); "Cuidado" e os botões vêm depois deles. Se ainda assim não couber, o texto aperta um pouco; em
 * janela muito baixa, a página rola por dentro.
 * Sem link para questões: a revisão é só conteúdo (dono, 11/11 e 07/12/2026).
 */
export function Resumo({ m, t, ant, prox, lido, marc, onLido, onMarc, menu = false }: {
  m: MateriaId; t: TopicoGeral; ant: TopicoGeral | null; prox: TopicoGeral | null; menu?: boolean;
  lido: boolean; marc: boolean; onLido: () => void; onMarc: () => void;
}) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { setFalhou(false); }, [t.imagem.img]);
  const img = escolheImagem(t.imagem, falhou);

  const N = t.pontos.length;
  const [div, setDiv] = useState({ corte: Math.ceil(N / 2), aperto: 0, vez: 0 });
  const corte = Math.max(1, Math.min(N, div.corte));
  const pe = useRef<HTMLDivElement | null>(null), pd = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const E = pe.current, D = pd.current;
    if (!E || !D || !E.clientHeight) return;
    const alt = (x: Element | null | undefined) => (x ? x.getBoundingClientRect().height : 0);
    const px = (x: Element, p: string) => parseFloat(getComputedStyle(x).getPropertyValue(p)) || 0;
    const rsE = E.firstElementChild as HTMLElement, rsD = D.firstElementChild as HTMLElement;
    const itens = [...E.querySelectorAll('.lv-rs-pontos > li'), ...D.querySelectorAll('.lv-rs-pontos > li')].map(alt);
    const listaE = rsE.querySelector('.lv-rs-pontos');
    // o que ocupa lugar além dos pontos: à esquerda, o cabeçalho; à direita, "Cuidado", a imagem e os botões
    const fixoE = (listaE ? listaE.getBoundingClientRect().top - rsE.getBoundingClientRect().top : alt(rsE)) + px(rsE, 'padding-bottom');
    const outros = [...rsD.children].filter((x) => !x.classList.contains('lv-rs-pontos'));
    const vao = px(rsD, 'row-gap');
    const fixoD = px(rsD, 'padding-top') + px(rsD, 'padding-bottom') + outros.reduce((a, x) => a + alt(x), 0) + vao * Math.max(0, outros.length - 1);
    const r = divideResumo(itens, { cabeE: fixoE, cabeD: fixoD, vao, altE: E.clientHeight - px(E, 'padding-top'), altD: D.clientHeight - px(D, 'padding-top') });
    if (!r.cabe && div.aperto < APERTO_MAX) setDiv((a) => ({ ...a, aperto: a.aperto + 1 }));
    else if (r.corte !== corte) setDiv((a) => ({ ...a, corte: r.corte }));
  }, [div, corte, t, img]);
  // a janela mudou de tamanho (ou as fontes chegaram): a divisão é refeita a partir das medidas normais
  useEffect(() => {
    const E = pe.current;
    if (!E) return;
    let w = E.clientWidth, h = E.clientHeight;
    const refaz = () => setDiv((a) => ({ corte: a.corte, aperto: 0, vez: a.vez + 1 }));
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (E.clientWidth !== w || E.clientHeight !== h) { w = E.clientWidth; h = E.clientHeight; refaz(); } }) : null;
    ro?.observe(E);
    document.fonts?.ready?.then(refaz).catch(() => {});
    return () => ro?.disconnect();
  }, []);

  const ponto = (p: string, i: number) => <li key={i}><span className="lv-vp-n" aria-hidden="true">{i + 1}</span><p><TextoMat t={p} /></p></li>;
  const ap = div.aperto > 0 && 'ap' + div.aperto;
  return (
    <PaginaDupla classe="resumo" refE={(e) => { pe.current = e; }} refD={(e) => { pd.current = e; }}
      esq={
        <article className={k('rs', ap)}>
          <header className="lv-rs-cab">
            {t.capitulo && <span className="etq cor">{t.capitulo}</span>}
            <h1>{t.titulo}</h1>
            <p>O resumo deste tópico. A lição em passos ainda está sendo escrita.</p>
          </header>
          <ol className="lv-rs-pontos">{t.pontos.slice(0, corte).map(ponto)}</ol>
        </article>
      }
      dir={
        <div className={k('rs rs-d', ap)}>
          {corte < N && <ol className="lv-rs-pontos" start={corte + 1}>{t.pontos.slice(corte).map((p, i) => ponto(p, corte + i))}</ol>}
          {t.pegadinha && <div className="lv-cuidado lv-rs-cuidado"><IcoCuidado /><p><b>Cuidado</b><TextoMat t={t.pegadinha} /></p></div>}
          {img && <figure className="lv-rs-fig"><img src={urlRevisao(m, img)} alt={t.imagem.descricao} loading="lazy" onLoad={() => setDiv((a) => ({ ...a, vez: a.vez + 1 }))} onError={() => setFalhou(true)} /></figure>}
          <div className="lv-rs-acoes">
            <button type="button" className={lido ? 'lv-bt-2 lv-alto' : 'lv-bt-ir'} aria-pressed={lido} onClick={onLido}>{lido ? 'Lido' : 'Marcar como lido'}</button>
            <button type="button" className={k('bt-2 alto', marc && 'ligado')} aria-pressed={marc} onClick={onMarc}>{marc ? 'Marcado para rever' : 'Marcar para rever'}</button>
          </div>
        </div>
      }
      folioE={<><b>1</b>{ant ? <Link className="lv-volta-mapa" to={rotaLivro(m, ant.id, { menu })} title={ant.titulo}><SetaE />{ant.titulo}</Link> : <span>{t.capitulo}</span>}</>}
      folioD={<>{prox ? <Link className="lv-volta-mapa lv-vai" to={rotaLivro(m, prox.id, { menu })} title={prox.titulo}>{prox.titulo}<Seta /></Link> : <span>{t.titulo}</span>}<b>2</b></>}
    />
  );
}
