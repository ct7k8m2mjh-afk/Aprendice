import type { Letra } from '../dados/tipos';
import { folhaDoErro, type FolhaDoErro } from '../logica/segundaChance';
import { Icone } from './Icone';
import '../estilo/segunda-chance.css';

/** A conta como o aluno a teria escrito, com a caneta em volta de onde o engano começa. Só o traço aparece: nem mão, nem caneta. */
function Folha({ f }: { f: FolhaDoErro }) {
  const [a, b] = f.circula;
  return (
    <div className="sc-folha" role="img" aria-label={`Números na ordem do quadro: ${f.numeros.join(', ')}. ${f.numeros.slice(a, b + 1).join(' e ')} estão circulados. Conta: ${f.cima}, sobre ${f.baixo}, igual a ${f.da}, riscado.`}>
      <div className="sc-nums">
        {f.numeros.slice(0, a).map((n, i) => <span key={i}>{n}</span>)}
        <span className="sc-circ">
          {f.numeros.slice(a, b + 1).map((n, i) => <span key={i}>{n}</span>)}
          <svg viewBox="0 0 66 42" preserveAspectRatio="none" aria-hidden><path pathLength={1} d="M20 7C36 1 61 4 63 20C64 35 41 40 22 38C5 36 0 26 4 16C8 7 26 2 44 5" /></svg>
        </span>
        {f.numeros.slice(b + 1).map((n, i) => <span key={i}>{n}</span>)}
      </div>
      <div className="sc-conta">
        <span className="sc-fr"><i>{f.cima}</i><i>{f.baixo}</i></span><span>=</span>
        <span className="sc-da">{f.da}<svg viewBox="0 0 44 34" preserveAspectRatio="none" aria-hidden><path pathLength={1} d="M3 25C14 19 27 13 41 8" /></svg></span>
      </div>
    </div>
  );
}

/** A parada entre o primeiro erro e a correção: o que aconteceu, onde costuma estar o engano (quando há folha) e a dica. Nunca a resposta. */
export function SegundaChance({ id, letra, dica }: { id: string; letra: Letra; dica: string }) {
  const f = folhaDoErro(id, letra);
  return (
    <section className={'sc' + (f ? ' com-folha' : '')} aria-live="polite">
      <h2 className="sc-tit">Não é a {letra}. Tente mais uma vez.</h2>
      {f && <><p className="sc-rot">Quem marca {letra} costuma fazer assim</p><Folha f={f} /></>}
      <p className="sc-dica"><Icone nome="lampada" tam={20} /><span>{dica}</span></p>
    </section>
  );
}
