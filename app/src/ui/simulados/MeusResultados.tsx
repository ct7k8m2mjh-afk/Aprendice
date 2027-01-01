import { useMemo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { SimuladoFeito } from '../../estado/tipos';
import { barrasDoResultado, enderecoDaCorrecao, enderecoDeRefazer, ingressos } from '../../logica/mapaProvas';
import { faltamRefazer, POR_VEZ } from '../../logica/refazer';
import { Icone } from '../Icone';
import { setasDoGrupo } from './setas';

/**
 * "Meus resultados" (pedido do Aaron, 24/12/2026; visual 1, o que ele deixou marcado): os três últimos simulados
 * entregues como ingressos (o nome e o dia no corpo, a nota no canhoto, a melhor em lima). O ingresso escolhido abre
 * embaixo: quantas certas, "Refazer as N erradas", "Ver correção" e os acertos por matéria.
 * Sem simulado entregue, fica uma frase no lugar dos números.
 */
export function MeusResultados({ feitos, aberto, aoAbrir }: { feitos: SimuladoFeito[]; aberto: number | null; aoAbrir: (ts: number) => void }) {
  const { lista, subiu } = useMemo(() => ingressos(feitos), [feitos]);
  const sel = Math.max(0, lista.findIndex((x) => x.ts === aberto));
  const f = lista.length ? feitos.find((x) => x.ts === lista[sel].ts) || null : null;
  const det = useMemo(() => (f ? barrasDoResultado(f) : null), [f]);
  const titulo = <h2 className="sbr-tt" id="sbr-tit-res">Meus <span className="sbr-t2">resultados</span></h2>;

  if (!f || !det) return (
    <section className="sbr-b4 sem-res" id="meus-resultados" aria-labelledby="sbr-tit-res" tabIndex={-1} data-gt-livre="">
      {titulo}
      <p className="sbr-r-vazio">Termine um simulado e veja aqui a sua nota e os acertos por matéria.</p>
    </section>
  );

  // o que ainda falta acertar; com mais de seis, o botão abre as seis mais fáceis (logica/refazer.ts)
  const erradas = faltamRefazer(f, feitos);
  const oQue = det.porConteudo ? 'conteúdo' : 'matéria';
  return (
    <section className="sbr-b4" id="meus-resultados" aria-labelledby="sbr-tit-res" tabIndex={-1} data-gt-livre="">
      {titulo}
      <p className="sbr-r-sub num">
        {lista.length > 1 ? <>Os últimos {lista.length}, do mais novo ao mais antigo.{subiu > 0 && <> A nota subiu <b className="sbr-r-sobe">{subiu} {subiu === 1 ? 'ponto' : 'pontos'}</b> desde o primeiro.</>}</> : 'O seu primeiro resultado.'}
      </p>
      <div className="sbr-r-pilha num" role="radiogroup" aria-label="Seus últimos resultados" onKeyDown={setasDoGrupo}>
        {lista.map((x, k) => (
          <button key={x.ts} type="button" role="radio" className={'sbr-bi' + (x.melhor ? ' melhor' : '')} data-r={x.ts} aria-checked={k === sel} tabIndex={k === sel ? 0 : -1}
            aria-label={`${x.nome}, ${x.tipo}, ${x.pct}% de acertos${x.melhor ? ', a sua melhor nota' : ''}, ${x.dia}`} onClick={() => aoAbrir(x.ts)}>
            <span className="sbr-be"><b>{x.nome}</b><span>{x.tipo}, {x.dia}, <i>em {x.tempo}</i></span></span>
            <span className="sbr-bd"><span className="sbr-bn"><b>{x.pct}</b><small>%</small></span>{x.melhor && <em>a melhor</em>}</span>
          </button>
        ))}
      </div>
      <div className="sbr-r-det" style={{ '--sbr-sel': sel } as CSSProperties}>
        <div className="sbr-r-topo">
          <div className="sbr-r-dc">
            <h3 className="sbr-r-nome">{lista[sel].nome}</h3>
            <p className="sbr-r-certas num"><b>{f.acertos} de {f.total}</b> {f.total === 1 ? 'questão certa' : 'questões certas'}</p>
          </div>
          <div className="sbr-r-acoes">
            {erradas > 0 && (
              <Link className="sbr-tecla lima sbr-r-ir" to={enderecoDeRefazer(f.ts)}>
                {erradas === 1 ? 'Refazer a errada' : erradas > POR_VEZ ? 'Refazer erradas' : `Refazer as ${erradas} erradas`}<span className="sbr-seta" aria-hidden="true"><Icone nome="seta" tam={18} /></span>
              </Link>
            )}
            <Link className="sbr-liso" to={enderecoDaCorrecao(f.ts)}>Ver correção</Link>
          </div>
        </div>
        {det.fracas.length > 0 && (
          <p className="sbr-r-frase">
            {det.fracas.length > 1
              ? <>{det.porConteudo ? 'Seus conteúdos mais fracos' : 'Suas matérias mais fracas'}: <b>{det.fracas[0].nome}</b> e <b>{det.fracas[1].nome}</b>.</>
              : <>{det.porConteudo ? 'Seu conteúdo mais fraco' : 'Sua matéria mais fraca'}: <b>{det.fracas[0].nome}</b>.</>}
          </p>
        )}
        {det.barras.length > 0 && (
          <ul className={'sbr-r-barras' + (det.fracas.length ? '' : ' sem-frase')} aria-label={`Acertos por ${oQue}`}>
            {det.barras.map((b) => (
              <li key={b.chave} className={(b.m ? `m-${b.m}` : 'neutra') + (b.fraca ? ' fraca' : '')}>
                <span className="sbr-r-m">{b.nome}</span>
                <span className="sbr-r-v num">{b.certas} de {b.total}</span>
                <span className="sbr-r-trilho" aria-hidden="true"><i style={{ width: `${Math.max(3, Math.round((b.certas / b.total) * 100))}%` }} /></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
