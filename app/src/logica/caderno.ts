/**
 * "No caderno" da teoria, linha em frase (letra do texto, Familjen): decisão d09 do dono (02/12/2026) — "fazer linhas
 * menores, visando que a letra é menor, e dar espaço a outros pontos quando introduz outras informações na mesma
 * explicação". A frase é separada nos pontos que ela junta; cada ponto começa numa linha nova, com um respiro antes.
 *
 * Onde começa um ponto novo (fora de parênteses e colchetes):
 * - depois de ";";
 * - depois de ":" quando o que vem antes já é uma frase (3 palavras ou mais), não um rótulo curto ("inversa:", "Na mitose:"),
 *   e o que vem depois não é só um valor ("N e P: 3; C e Si: 4" fica junto; varredura de 22/12/2026);
 * - antes de "→" ou "⇒" que trazem a consequência (o trecho antes tem 4 palavras ou mais; "A → B" curto e uma cadeia
 *   "ribossomo → retículo → Golgi" ficam juntos).
 * O texto não muda: só onde a linha quebra.
 */
const palavras = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

export function pontosDaFrase(linha: string): string[] {
  const out: string[] = [];
  let ini = 0, prof = 0;
  // numa lista de "nome: valor", ou todos os valores vão para a linha de baixo ou nenhum: "quantitativa (anos 1950): modelos;"
  // numa linha só e "crítica (anos 1970):" partido em duas pareciam coisas diferentes (22/12/2026)
  const lista = linha.split(/;\s/).map((x) => x.split(/:\s/)).filter((x) => x.length === 2 && palavras(x[0]) >= 3);
  const valorCurto = lista.length > 1 && lista.some((x) => palavras(x[1]) < 3);
  const corta = (fim: number, prox: number) => {
    const a = linha.slice(ini, fim).trim();
    if (a) out.push(a);
    ini = prox;
  };
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '(' || c === '[') prof++;
    else if ((c === ')' || c === ']') && prof > 0) prof--;
    if (prof) continue;
    const resto = linha.slice(i + 1);
    const antes = linha.slice(ini, i);
    if (c === ';' && /^\s/.test(resto) && palavras(resto) >= 2) corta(i + 1, i + 1);
    else if (c === ':' && !valorCurto && /^\s/.test(resto) && palavras(antes) >= 3 && palavras(resto) >= 3 && palavras(resto.split(';')[0]) >= 3) corta(i + 1, i + 1);
    else if ((c === '→' || c === '⇒') && /\s$/.test(antes) && palavras(antes) >= 4 && palavras(resto) >= 1 && !/[→⇒]/.test(linha.slice(ini, i) + resto)) corta(i, i);
  }
  corta(linha.length, linha.length);
  return out.length ? out : [linha];
}
