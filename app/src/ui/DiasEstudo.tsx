/**
 * Em quais dias da semana o aluno estuda (`meta-dias-de-estudo`; dono, 03/12/2026, aprovado em 01/01/2027): sete botões de ligar e desligar, no
 * cadastro e no painel do perfil. O nome vem com três letras, como nas barras da Meta da semana: com uma só, S, T, Q, Q, S, S, D se repetem.
 * Um dia fica sempre ligado: o último não desliga, e quem tenta recebe a frase ULTIMO_DIA (quem usa o componente mostra em `aoRecusar`).
 */
const CURTO = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const LONGO = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo'];

export const ULTIMO_DIA = 'Ligue outro dia antes de desligar este.';

export function DiasEstudo({ dias, aoMudar, aoRecusar, rotulo }: { dias: readonly number[]; aoMudar: (d: number[]) => void; /** tentou desligar o último */ aoRecusar: () => void; /** id do texto que dá nome ao grupo */ rotulo: string }) {
  const muda = (i: number) => {
    const d = dias.includes(i) ? dias.filter((x) => x !== i) : [...dias, i].sort();
    if (d.length) aoMudar(d); else aoRecusar();
  };
  return (
    <div className="dias-est" role="group" aria-labelledby={rotulo}>
      {CURTO.map((t, i) => {
        const on = dias.includes(i), so = on && dias.length === 1;
        return <button key={t} type="button" aria-pressed={on} aria-label={LONGO[i]} aria-disabled={so || undefined} title={so ? ULTIMO_DIA : undefined} onClick={() => muda(i)}>{t}</button>;
      })}
    </div>
  );
}
