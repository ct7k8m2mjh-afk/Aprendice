import { Link } from 'react-router-dom';
import { paragrafosDaFolha, textoFolha, type RegraFolha } from '../../logica/folha';
import { trechosMarcados, type BlocoLicao } from '../../logica/revisaoLivro';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { Tabela } from './folha/Aula';
import { Caderno, kf, T, useMesa } from './folha/Caderno';

/** a regra de uma parada, em uma ou duas linhas (a tabela para decorar vem inteira) */
export function RegraCurta({ r }: { r: RegraFolha }) {
  return <>{r.conta && <div className="fo-vc"><T c="conta" t={r.conta} mao />{r.lembrete && <T c="vl" t={r.lembrete} />}</div>}{r.txt && <T tag="div" c="vt" t={r.txt} />}{r.tabela && <div className={'fo-tab' + (r.tabela.txt ? ' fo-txt' : '')}><Tabela t={r.tabela} /></div>}</>;
}

/**
 * FOLHA DE VÉSPERA: a regra de cada parada, nas duas folhas, para a última leitura antes da prova. O número e o nome abrem a
 * parada. Se o aluno passou o marca-texto em algum trecho, ele vem junto da parada de onde saiu.
 */
export function Vespera() {
  const Lv = useLivro(), M = useMesa(), { licao, vista } = Lv, B = licao.blocos;
  useGanchos({ avanca: (d) => { if (d < 0) Lv.ir('confira'); return true; } }, Lv.ganchos);
  // quantas pautas cada parada ocupa; com uma linha em branco entre elas, se couber nas duas folhas
  const pautas = (b: BlocoLicao) => { const r = b.regra; return 1 + (r.conta ? (r.alta ? 2 : 1) : 0) + (r.txt ? r.txt.split('\n').length : 0) + (r.tabela ? (r.tabela.cab?.length ? 1 : 0) + r.tabela.lin.reduce((a, l) => a + (l.some((x) => x.includes('\\frac')) ? 2 : 1), 0) : 0) + trechosMarcados(vista, b).length; };
  const alt = B.map(pautas), total = Math.floor((M.Hf - 46) / 30), soma = (a: number, b: number, v: number) => alt.slice(a, b).reduce((x, y) => x + y + v, 0) - v;
  const divide = (v: number) => { let m = -1, dif = Infinity; for (let c = 1; c < B.length; c++) { const e = soma(0, c, v), d = soma(c, B.length, v); if (e <= total - 2 && d <= total && Math.abs(e + 2 - d) < dif) { m = c; dif = Math.abs(e + 2 - d); } } return m; };
  const solto = divide(1), corte = solto > 0 ? solto : Math.max(1, divide(0));
  const item = (b: BlocoLicao) => {
    const i = B.indexOf(b), pars = paragrafosDaFolha(b);
    return (
      <li key={b.id}>
        <Link to={Lv.rotaParada(i)}><i>{i + 1}</i><span>{textoFolha(b.titulo)}</span></Link>
        <RegraCurta r={b.regra} />
        {trechosMarcados(vista, b).map((x) => <div className="fo-vm" key={`${x.pi}:${x.s}`}><mark>{textoFolha(pars[x.pi]).slice(x.s, x.e)}</mark></div>)}
      </li>
    );
  };
  const esq = <><h1><span>Folha de véspera</span></h1><ol className={kf('vesp', solto > 0 && 'solto')}>{B.slice(0, corte).map(item)}</ol></>;
  const dir = <ol className={kf('vesp', solto > 0 && 'solto')}>{B.slice(corte).map(item)}</ol>;
  return <Caderno M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abasDaLicao(Lv, 'vespera')} troca="vespera" esq={esq} dir={dir} />;
}
