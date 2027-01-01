/**
 * Em quais dias da semana o aluno estuda (proposta `meta-dias-de-estudo`; dono, 03/12/2026): sete botões de ligar e desligar, no
 * cadastro e no painel do perfil. O nome vem com três letras, como nas barras da Meta da semana: com uma só, S, T, Q, Q, S, S, D se repetem.
 * Um dia fica sempre ligado: o último não desliga.
 */
const CURTO = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const LONGO = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo'];

export function DiasEstudo({ dias, aoMudar, rotulo }: { dias: readonly number[]; aoMudar: (d: number[]) => void; /** id do texto que dá nome ao grupo */ rotulo: string }) {
  const muda = (i: number) => {
    const d = dias.includes(i) ? dias.filter((x) => x !== i) : [...dias, i].sort();
    if (d.length) aoMudar(d);
  };
  return (
    <div className="dias-est" role="group" aria-labelledby={rotulo}>
      {CURTO.map((t, i) => {
        const on = dias.includes(i), so = on && dias.length === 1;
        return <button key={t} type="button" aria-pressed={on} aria-label={LONGO[i]} aria-disabled={so || undefined} title={so ? 'Pelo menos um dia fica ligado' : undefined} onClick={() => muda(i)}>{t}</button>;
      })}
    </div>
  );
}
