import { textoFolha } from '../../logica/folha';
import { abasDaLicao, useGanchos, useLivro } from './comum';
import { Titulo, Caderno, IcSeta, kf, T, useMesa } from './folha/Caderno';

const LETRAS = 'ABCD';
/** As quatro alternativas numa linha só, lado a lado (dono, 22/12/2026). A comprida demais para um quarto da folha (fração conta
 *  pela parte mais larga) deixa a pergunta em duas colunas. */
const largura = (a: string) => a.replace(/\\sqrt\{([^{}]*)\}/g, '√$1').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, x: string, y: string) => (x.length > y.length ? x : y)).replace(/[${}]/g, '').length;
const numaLinha = (alts: string[]) => alts.length === 4 && alts.every((a) => largura(a) <= 11);
/** Dois valores por alternativa ("2π/3 e 4π/3") enchem o quarto da folha: a pergunta toda usa a conta um pouco menor. */
const cheia = (alts: string[]) => alts.some((a) => largura(a) > 6);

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
    const porque = (certo: boolean, marcada: number) => (
      <>
        <b className={kf(certo ? 'c-certo' : 'c-errado')}>{certo ? 'Certo.' : `Não é a ${LETRAS[marcada]}. É a ${LETRAS[x.certa]}.`}</b> <T t={x.porque} />
        {!certo && <> <button className="fo-lk" type="button" disabled={!resp || ok} onClick={() => Lv.ir('s' + (ip + 1))}>Reler a parada {ip + 1}</button></>}
      </>
    );
    return (
      <section className="fo-perg" key={i}>
        <div className="fo-ex fo-alts" role="group" aria-label={`Pergunta ${i + 1}`}>
          <T tag="div" c="q" t={x.p} />
          <div className={kf('grade', numaLinha(x.alts) && 'linha', numaLinha(x.alts) && cheia(x.alts) && 'cheia')}>
            {x.alts.map((a, j) => (
              <button key={j} type="button" className={kf(resp && (j === x.certa ? 'e-certa' : j === r ? 'e-errada' : 'e-outra'))} disabled={resp} onClick={() => responde(i, j)}>
                <i>{LETRAS[j]}</i><T c="conta" t={a} mao />{resp && j === x.certa && <span className="sr"> (resposta certa)</span>}{resp && j === r && !ok && <span className="sr"> (sua resposta)</span>}
              </button>
            ))}
          </div>
        </div>
        {/* o texto mais comprido (o de quem erra) guarda o lugar, sem aparecer nem ser lido: nada sobe nem desce ao responder */}
        <div className="fo-lugar">
          <p className="fo-pq fo-espera" aria-hidden="true">{porque(false, 0)}</p>
          {resp && <p className="fo-pq">{porque(ok, r)}</p>}
        </div>
      </section>
    );
  };
  const esq = <><Titulo t="Confira o que aprendeu" />{Q.slice(0, meio).map((_, i) => pergunta(i))}</>;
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
