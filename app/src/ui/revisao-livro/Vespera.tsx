import { Link } from 'react-router-dom';
import { paragrafosDaFolha, textoFolha, type RegraFolha } from '../../logica/folha';
import { trechosMarcados, type BlocoLicao } from '../../logica/revisaoLivro';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { Tabela } from './folha/Aula';
import { Caderno, IcSeta, kf, T, useMesa } from './folha/Caderno';

/** a regra de uma parada, em uma ou duas linhas (a tabela para decorar vem inteira) */
export function RegraCurta({ r }: { r: RegraFolha }) {
  return <>{r.conta && <div className={kf('vc', r.alta && 'alta')}><T c="conta" t={r.conta} mao />{r.lembrete && <T c="vl" t={r.lembrete} />}</div>}{r.txt && <T tag="div" c="vt" t={r.txt} />}{r.tabela && <div className={'fo-tab' + (r.tabela.txt ? ' fo-txt' : '')}><Tabela t={r.tabela} /></div>}</>;
}

/**
 * FOLHA DE VÉSPERA: a regra de cada parada, nas duas folhas, para a última leitura antes da prova. O número e o nome abrem a
 * parada. Se o aluno passou o marca-texto em algum trecho, ele vem junto da parada de onde saiu.
 */
export function Vespera() {
  const Lv = useLivro(), M = useMesa(), { licao, vista } = Lv, B = licao.blocos;
  useGanchos({ avanca: (d) => { if (d < 0) Lv.ir('confira'); else Lv.adiante.ir(); return true; }, enter: Lv.adiante.ir }, Lv.ganchos);
  // quantas pautas cada parada ocupa; com uma linha em branco entre elas em cada folha onde couber (o título e o pé ocupam o resto)
  const pautas = (b: BlocoLicao) => { const r = b.regra; return 1 + (r.conta ? (r.alta ? 2 : 1) : 0) + (r.txt ? r.txt.split('\n').length : 0) + (r.tabela ? (r.tabela.cab?.length ? 1 : 0) + r.tabela.lin.reduce((a, l) => a + (l.some((x) => x.includes('\\frac')) ? 2 : 1), 0) : 0) + trechosMarcados(vista, b).length; };
  const alt = B.map(pautas), total = Math.floor((M.Hf - 98) / 30), soma = (a: number, b: number, v: number) => alt.slice(a, b).reduce((x, y) => x + y + v, 0) - v;
  const divide = (ve: number, vd: number) => { let m = 0, dif = Infinity; for (let c = 1; c < B.length; c++) { const e = soma(0, c, ve), d = soma(c, B.length, vd); if (e <= total && d <= total && Math.abs(e - d) < dif) { m = c; dif = Math.abs(e - d); } } return m; };
  const modos: [number, number][] = [[1, 1], [0, 1], [1, 0], [0, 0]], [ve, vd] = modos.find(([e, d]) => divide(e, d) > 0) || [0, 0], corte = divide(ve, vd) || Math.ceil(B.length / 2);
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
  const esq = <><h1><span>Folha de véspera</span></h1><ol className={kf('vesp', ve > 0 && 'solto')}>{B.slice(0, corte).map(item)}</ol></>;
  const dir = (
    <>
      <ol className={kf('vesp', vd > 0 && 'solto')}>{B.slice(corte).map(item)}</ol>
      <div className="fo-pe">
        <button className="fo-bt-ir" type="button" onClick={Lv.adiante.ir}>{Lv.adiante.rot}<IcSeta /></button>
        <button className="fo-bt-2" type="button" onClick={() => Lv.ir('mapa')}>Voltar ao mapa</button>
      </div>
    </>
  );
  return <Caderno M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abasDaLicao(Lv, 'vespera')} troca="vespera" esq={esq} dir={dir} />;
}
