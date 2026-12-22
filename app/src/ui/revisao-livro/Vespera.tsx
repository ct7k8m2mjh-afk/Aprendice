import { useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { chaveFicha, divideItens, textoPuro, trechosMarcados, type BlocoLicao, type RefTopico } from '../../logica/revisaoLivro';
import { useGanchos, useLivro } from './comum';
import { PA, todos, um } from './fichario/folga';
import { Cab, Fichario, L, useMedidas, V1, type Aba } from './fichario/pecas';
import { Html, htmlLicao, htmlMao } from './fichario/texto';

/**
 * FOLHA DE VÉSPERA: o "Guarde" de cada parada nas duas folhas do fichário, para a última leitura antes da prova. A
 * parada cuja ficha o aluno levou ("Levar para a véspera") mostra também a fórmula, à mão; o que ele marcou com
 * marca-texto vem junto. No fim, os capítulos de antes e de depois (abrem no livro). Sem "Na prova" (R8).
 */
export function Vespera() {
  const Lv = useLivro();
  const M = useMedidas();
  const { licao, vista } = Lv, B = licao.blocos, N = B.length;
  useGanchos({ avanca: () => false }, Lv.ganchos);

  // 1.º desenho: todas as paradas na esquerda, só para medir; depois, a divisão medida (nenhuma parada fica cortada)
  const marcasN = Object.values(vista.marcas).reduce((a, x) => a + x.length, 0);
  const chave = [licao.id, M.w, M.h, M.vez, marcasN, [...Lv.ferr.vesp].join(',')].join('|');
  const [div, setDiv] = useState({ chave: '', corte: N, junto: false });
  const pronto = div.chave === chave, corte = pronto ? div.corte : N, junto = pronto && div.junto;
  useLayoutEffect(() => {
    if (pronto) return;
    const raiz = document.querySelector<HTMLElement>('.lv .lv-fich');
    const [e, d] = raiz ? todos('.folha', raiz) : [];
    const lista = e && um('.vp-lista', e), rolaE = e && um('.rola', e), rolaD = d && um('.rola', d);
    if (!lista || !rolaE || !rolaD) return;
    const alt = todos('.vp-item', lista).map((li) => Math.round(li.getBoundingClientRect().height / PA));
    const livreE = Math.floor((rolaE.clientHeight - 8 - (lista.getBoundingClientRect().top - rolaE.getBoundingClientRect().top)) / PA);
    const livreD = Math.floor((rolaD.clientHeight - parseFloat(getComputedStyle(um('.cont', d)!).paddingTop) - 8) / PA) - 1;
    // a pauta em branco entre as paradas só fica se todas couberem nas duas folhas com ela (janela baixa: ficam juntas)
    const cabe = (a: number[]) => { const c = divideItens(a, livreE, livreD, true); return a.slice(c).reduce((x, y) => x + y, 0) <= livreD ? c : -1; };
    const solto = cabe(alt), justo = alt.map((x) => x - 1);
    setDiv(solto >= 0 ? { chave, corte: solto, junto: false } : { chave, corte: Math.max(0, cabe(justo)) || divideItens(justo, livreE, livreD, true), junto: true });
  });

  const item = (b: BlocoLicao) => {
    const i = B.indexOf(b), levada = Lv.ferr.vesp.has(chaveFicha(licao.id, b.id)), ms = trechosMarcados(vista, b);
    return (
      <li key={b.id} className="lv-vp-item">
        <L><span className="lv-t-ptn">{i + 1}</span></L>
        <div>
          <L c="sem-quebra"><button className="lv-vp-tit" type="button" onClick={() => Lv.ir('s' + (i + 1))} aria-label={`${textoPuro(b.titulo)}: abrir a parada ${i + 1}`}>{textoPuro(b.titulo)}</button></L>
          {levada && b.formula && <Html tag="div" c="lv-l lv-vp-f" h={htmlMao(b.formula)} />}
          <Html tag="p" c="lv-l" h={`<span class="lv-t-ant">${htmlLicao(b.guarde, { fortes: b.guarde_forte })}</span>`} />
          {ms.map((x) => <Html key={`${x.pi}:${x.s}`} tag="p" c="lv-l lv-vp-m" h={`<span class="lv-t-vpm">${htmlLicao(b.texto[x.pi], { recorte: [x.s, x.e] })}</span>`} />)}
          {!junto && <V1 />}
        </div>
      </li>
    );
  };
  const outro = (x: RefTopico) => { const r = Lv.rotaTopico(x.id); return <L c="item" key={x.id}>{r ? <Link to={r}>{x.titulo}</Link> : <span>{x.titulo}</span>}</L>; };
  const esq = (
    <>
      <Cab materia={Lv.materia} cap={licao.capitulo} top={licao.titulo} baixa={M.baixa} />
      <L c="tit"><span className="lv-t-h1">Folha de véspera</span></L>
      <div className="lv-opc" data-pri={0}><L><span className="lv-t-sub">O que guardar de cada parada, para a última leitura antes da prova.</span></L></div>
      <V1 />
      <ol className="lv-vp-lista">{B.slice(0, corte).map(item)}</ol>
      <div className="lv-enche" />
    </>
  );
  const dir = (
    <>
      {corte < N && <ol className="lv-vp-lista">{B.slice(corte).map(item)}</ol>}
      {(licao.antes?.length || 0) > 0 && <div className="lv-opc" data-pri={1}><L><span className="lv-t-rot">Antes deste capítulo</span></L>{licao.antes!.map(outro)}<V1 /></div>}
      {(licao.depois?.length || 0) > 0 && <div className="lv-opc" data-pri={2}><L><span className="lv-t-rot">Depois deste capítulo</span></L>{licao.depois!.map(outro)}</div>}
      <div className="lv-enche" />
    </>
  );
  const abas: Aba[] = Lv.spreads.map((sp, j) => ({
    rot: sp.aba, dica: sp.bloco ? textoPuro(sp.titulo) : undefined, txt: !sp.bloco, atual: sp.id === 'vespera', lida: !!sp.bloco && !!vista.lida[sp.bloco.id],
    sepAntes: j === 1 || j === Lv.spreads.length - 2, ir: () => Lv.ir(sp.id),
  }));
  return <Fichario M={M} pronto={pronto} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abas} troca="vespera" esq={esq} dir={dir} />;
}
