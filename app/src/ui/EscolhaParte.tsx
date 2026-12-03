import { PARTES_ENEM, type ParteEnem } from '../logica/simulados';
import { plural } from './comum';

/**
 * "Qual parte?" do simulado do ENEM (proposta 3, aprovada pelo dono em 02/12/2026): 1º dia, 2º dia ou a prova inteira,
 * com o número real de questões de cada parte no banco e o tempo oficial. Mesmo desenho das opções de Correção.
 */
export function EscolhaParte({ partes, valor, muda }: { partes: { pt: ParteEnem; n: number }[]; valor: ParteEnem; muda: (pt: ParteEnem) => void }) {
  return (
    <fieldset className="sc-grupo sc-parte">
      <legend>Qual parte?</legend>
      {partes.map(({ pt, n }) => {
        const p = PARTES_ENEM[pt];
        return (
          <label key={pt} className={'opcao' + (valor === pt ? ' sel' : '')}>
            <input type="radio" name="parte" checked={valor === pt} onChange={() => muda(pt)} />
            <span><span className="sc-p-dia">{p.dia}</span><b>{p.nome}</b><small className="num">{plural(n, 'questão', 'questões')} · {p.tempo}</small></span>
          </label>
        );
      })}
    </fieldset>
  );
}
