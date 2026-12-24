import type { LinhaSimulado } from '../../logica/mapaProvas';

/**
 * "Seus simulados" (pedido do Aaron, 24/12/2026): os simulados que o aluno começou (Continuar retoma de onde parou) e os
 * que já entregou (Ver resultado). Sem nenhum, o cartão mostra o camaleão espiando, o balão e dois ingressos vazios,
 * que são a forma que os resultados terão logo abaixo.
 */
export function SeusSimulados({ linhas, aberto, aoContinuar, aoVerResultado }: {
  linhas: LinhaSimulado[];
  /** o resultado aberto em "Meus resultados" (ts), para marcar a linha dele */
  aberto: number | null;
  aoContinuar: (andamento: string) => void;
  aoVerResultado: (ts: number) => void;
}) {
  return (
    <section className={'sbr-b3' + (linhas.length ? '' : ' novo')} aria-labelledby="sbr-tit-seus">
      <h2 className="sbr-tt" id="sbr-tit-seus">Seus <span className="sbr-t2">simulados</span></h2>
      {linhas.length ? (
        <ul className="sbr-hist">
          {linhas.map((h) => (
            <li key={h.chave}>
              <div className="sbr-htxt"><b>{h.nome}</b><span className="num">{h.situacao}</span></div>
              {h.acao === 'continuar'
                ? <button type="button" className="sbr-tecla lima" aria-label={`Continuar: ${h.nome}`} onClick={() => aoContinuar(h.andamento!)}>Continuar</button>
                : <button type="button" className="sbr-liso" aria-pressed={h.ts === aberto} aria-label={`Ver resultado: ${h.nome}, ${h.situacao}`} onClick={() => aoVerResultado(h.ts!)}>Ver resultado</button>}
            </li>
          ))}
        </ul>
      ) : (
        <div className="sbr-cena">
          <p className="sbr-fala"><b>Aqui aparecem os seus simulados.</b> <span>Comece um e continue de onde parou.</span></p>
          <span className="sbr-bil a" aria-hidden="true" />
          <span className="sbr-bil b" aria-hidden="true" />
          <img className="sbr-espia" src={import.meta.env.BASE_URL + 'simulados/espia2.webp'} alt="" width={460} height={662} decoding="async" />
        </div>
      )}
    </section>
  );
}
