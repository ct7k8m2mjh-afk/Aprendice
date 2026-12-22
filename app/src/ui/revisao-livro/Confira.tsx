import { textoFolha } from '../../logica/folha';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { Caderno, IcSeta, kf, T, useMesa } from './folha/Caderno';

const LETRAS = 'ABCD';

/**
 * CONFIRA: as perguntas da lição numa página dupla só, no mesmo desenho do exemplo. A resposta e o porquê aparecem embaixo de
 * cada pergunta, no lugar já reservado para eles (nada muda de posição), com a parada a reler. A a D respondem a primeira
 * pergunta aberta; ← volta à última parada; → abre a Folha de véspera (Enter também, com tudo respondido).
 */
export function Confira() {
  const Lv = useLivro(), M = useMesa(), { licao, vista: { quiz } } = Lv, Q = licao.confira, B = licao.blocos;
  const vez = quiz.findIndex((x) => x == null), feito = vez < 0, meio = Math.ceil(Q.length / 2);
  const responde = (i: number, j: number): boolean => {
    const x = Q[i];
    if (!x || quiz[i] != null || j < 0 || j >= x.alts.length) return false;
    Lv.responde(i, j);
    Lv.fala((j === x.certa ? 'Certo. ' : `Não é a ${LETRAS[j]}. É a ${LETRAS[x.certa]}. `) + textoFolha(x.porque));
    return true;
  };
  useGanchos({
    avanca: (d) => { if (d < 0) Lv.ir('s' + B.length); else Lv.ir('vespera'); return true; }, enter: () => { if (feito) Lv.ir('vespera'); },
    tecla: (e) => { const j = 'abcd'.indexOf(e.key.toLowerCase()); return e.key.length === 1 && j >= 0 && !feito ? responde(vez, j) : false; },
  }, Lv.ganchos);
  const pergunta = (i: number) => {
    const x = Q[i], r = quiz[i], resp = r != null, ok = r === x.certa, ip = B.findIndex((b) => b.id === x.bloco);
    return (
      <section className="fo-perg" key={i}>
        <div className="fo-ex fo-alts" role="group" aria-label={`Pergunta ${i + 1}`}>
          <T tag="div" c="q" t={x.p} />
          <div className="fo-grade">
            {x.alts.map((a, j) => (
              <button key={j} type="button" className={kf(resp && (j === x.certa ? 'e-certa' : j === r ? 'e-errada' : 'e-outra'))} disabled={resp} onClick={() => responde(i, j)}>
                <i>{LETRAS[j]}</i><T c="conta" t={a} mao />{resp && j === x.certa && <span className="sr"> (resposta certa)</span>}{resp && j === r && !ok && <span className="sr"> (sua resposta)</span>}
              </button>
            ))}
          </div>
        </div>
        {/* antes da resposta, o mesmo texto guarda o lugar, sem aparecer nem ser lido */}
        <p className={kf('pq', !resp && 'espera')} aria-hidden={!resp || undefined}>
          <b className={kf(ok ? 'c-certo' : 'c-errado')}>{ok ? 'Certo.' : `Não é a ${LETRAS[r ?? 0]}. É a ${LETRAS[x.certa]}.`}</b> <T t={x.porque} />{!ok && <> <button className="fo-lk" type="button" disabled={!resp} onClick={() => Lv.ir('s' + (ip + 1))}>Reler a parada {ip + 1}</button></>}
        </p>
      </section>
    );
  };
  const esq = <><h1><span>Confira o que aprendeu</span></h1>{Q.slice(0, meio).map((_, i) => pergunta(i))}</>;
  const dir = (
    <>
      {Q.slice(meio).map((_, i) => pergunta(meio + i))}
      <div className="fo-pe">
        <button className="fo-bt-ir" type="button" onClick={() => Lv.ir('vespera')}>Folha de véspera<IcSeta /></button>
        {feito && <button className="fo-bt-2" type="button" onClick={Lv.refaz}>Refazer as perguntas</button>}
      </div>
    </>
  );
  return <Caderno M={M} area={Lv.area} rotuloAbas="Paradas do capítulo" abas={abasDaLicao(Lv, 'confira')} troca="confira" esq={esq} dir={dir} />;
}
