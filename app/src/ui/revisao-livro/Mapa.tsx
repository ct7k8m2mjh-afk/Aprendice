import { Link } from 'react-router-dom';
import { textoFolha } from '../../logica/folha';
import { proximaParada, temProgresso } from '../../logica/revisaoLivro';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { Caderno, Figura, IcSeta, kf, useMesa } from './folha/Caderno';

const FIG = { tipo: 'mapa', ang: 60, proj: true, tri: true, rotAng: 'θ', um: true, gira: true };

/**
 * MAPA DO CAPÍTULO (folha organizada, dono, 22/12/2026). À esquerda, o que se aprende aqui e as paradas em grupos, na ordem
 * de estudo: a lida fica com a bola cheia e a próxima, com o anel lima. À direita, a figura do capítulo, o que é preciso
 * saber antes e, no pé, continuar de onde parou ou "Errei uma questão: o que rever?".
 */
export function Mapa() {
  const Lv = useLivro(), M = useMesa(), { licao, vista } = Lv, B = licao.blocos, N = B.length;
  const prox = proximaParada(vista, licao), feito = vista.quiz.length > 0 && vista.quiz.every((x) => x != null);
  const abre = (i: number) => Lv.ir(i >= N ? 'confira' : 's' + (i + 1));
  useGanchos({ avanca: (d) => { if (d > 0) abre(0); return true; }, enter: () => abre(prox) }, Lv.ganchos);
  const rotulo = prox >= N ? (feito ? 'Ver o resultado do Confira' : 'Confira o que aprendeu') : temProgresso(vista) ? `Continuar na parada ${prox + 1}` : 'Começar pela parada 1';
  const esq = (
    <>
      <h1><span>{licao.titulo}</span></h1>
      <p>{licao.resumo}</p>
      {licao.grupos.map((g) => (
        <div className="fo-grupo" key={g.titulo}><h2>{g.titulo}</h2>
          {g.paradas.map((id) => {
            const i = B.findIndex((b) => b.id === id), ok = !!vista.lida[id];
            return (
              <Link key={id} className={kf(i === prox ? 'vez' : ok && 'ok')} to={Lv.rotaParada(i)}>
                <i>{i + 1}</i><span>{textoFolha(B[i].titulo)}{ok && <span className="sr">, lida</span>}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
  const antes = (licao.antes || []).map((x) => ({ ...x, r: Lv.rotaTopico(x.id) }));
  const dir = (
    <>
      <Figura f={FIG} M={M} c="topo0" />
      {antes.length > 0 && <section className="fo-sec"><h2>Antes, você precisa saber</h2><div className="fo-duas">{antes.map((x) => (x.r ? <Link className="fo-lk" key={x.id} to={x.r}>{x.titulo}</Link> : <span key={x.id}>{x.titulo}</span>))}</div></section>}
      <div className="fo-pe">
        <button className="fo-bt-ir" type="button" onClick={() => abre(prox)}>{rotulo}<IcSeta /></button>
        <button className="fo-bt-2" type="button" aria-haspopup="dialog" onClick={Lv.abreDuvida}>Errei uma questão: o que rever?</button>
      </div>
    </>
  );
  return <Caderno M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abasDaLicao(Lv, 'mapa')} troca="mapa" esq={esq} dir={dir} />;
}
