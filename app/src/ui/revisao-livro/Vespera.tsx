import { Link } from 'react-router-dom';
import { contaParadas, rotaLivro, totalMarcas, trechosMarcados, type BlocoLicao } from '../../logica/revisaoLivro';
import { Bandeira, k, PaginaDupla, useGanchos, useLivro } from './comum';
import { TextoLicao } from './TextoLicao';

/**
 * FOLHA DE VÉSPERA: o "Guarde" de cada parada em uma página dupla. O que o aluno marcou para voltar depois vem primeiro,
 * com marca-texto. À direita, quanto o conteúdo cai na prova e os capítulos de antes e de depois (abrem no livro).
 */
export function Vespera({ n: nSpread, existe }: { n: number; existe: (id: string) => boolean }) {
  const L = useLivro();
  const { licao, vista } = L, B = licao.blocos;
  const { dep } = contaParadas(vista, licao);
  const nMarcas = totalMarcas(vista);
  const ordem = [...B.filter((b) => vista.est[b.id] === 'dep'), ...B.filter((b) => vista.est[b.id] !== 'dep')];
  useGanchos({ avanca: () => false }, L.ganchos);
  const item = (b: BlocoLicao) => {
    const i = B.indexOf(b), d = vista.est[b.id] === 'dep';
    return (
      <li key={b.id} className={k('vp-item', d && 'dep')}>
        <span className="lv-vp-n" aria-hidden="true">{i + 1}</span>
        <div>
          <div className="lv-vp-tit">
            <button type="button" onClick={() => L.ir('s' + (i + 1))} aria-label={`Parada ${i + 1}, ${b.titulo}: abrir`}>{b.titulo}</button>
            {d && <span className="lv-dep"><span className="lv-band"><Bandeira /></span>voltar depois</span>}
          </div>
          <p className="lv-vp-g"><span><TextoLicao t={b.guarde} fortes={b.guarde_forte} /></span></p>
          {(() => {
            // o que o aluno marcou com marca-texto nesta parada
            const ms = trechosMarcados(vista, b);
            return ms.length > 0 && (
              <div className="lv-vp-m"><span className="lv-rot">Você marcou</span>{ms.map((x) => <q key={`${x.pi}:${x.s}`}><TextoLicao t={b.texto[x.pi]} recorte={[x.s, x.e]} /></q>)}</div>
            );
          })()}
        </div>
      </li>
    );
  };
  const outro = (x: { id: string; titulo: string }) => (existe(x.id)
    ? <Link key={x.id} to={rotaLivro(licao.materia, x.id, { menu: L.menu })}>{x.titulo}</Link>
    : <span key={x.id}>{x.titulo}</span>);
  const np = licao.na_prova;
  return (
    <PaginaDupla
      esq={
        <article className="lv-vp">
          <header className="lv-vp-cab">
            <h2>Folha de véspera</h2>
            <p>{dep ? (dep === 1 ? 'A parada que você marcou para voltar depois vem primeiro, com marca-texto.' : `As ${dep} paradas que você marcou para voltar depois vêm primeiro, com marca-texto.`) : 'O que guardar de cada parada, em uma página.'}</p>
            {nMarcas === 0 && <p className="lv-vp-dica">Para trazer um trecho do texto para cá, selecione-o na parada e passe o marca-texto.</p>}
          </header>
          <ol className="lv-vp-lista">{ordem.slice(0, 6).map(item)}</ol>
        </article>
      }
      dir={
        <div className="lv-vp">
          <ol className="lv-vp-lista">{ordem.slice(6).map(item)}</ol>
          {np && (
            <div className="lv-vp-bloco">
              <div className="lv-vp-prova"><span className="lv-num">{np.total}</span><span className="lv-rt">Na prova</span><p>{np.texto}</p></div>
              <ul className="lv-provas">{np.provas.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          )}
          {((licao.antes?.length || 0) > 0 || (licao.depois?.length || 0) > 0) && (
            <div className="lv-vp-bloco lv-vp-duas">
              <div><span className="lv-rt">Antes deste capítulo</span>{(licao.antes || []).map(outro)}</div>
              <div><span className="lv-rt">Depois deste capítulo</span>{(licao.depois || []).map(outro)}</div>
            </div>
          )}
        </div>
      }
      folioE={<><b>{2 * nSpread + 1}</b><span>{licao.capitulo}</span></>}
      folioD={<><span>{licao.titulo}</span><b>{2 * nSpread + 2}</b></>}
    />
  );
}
