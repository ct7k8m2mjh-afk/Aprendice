/**
 * "Ver em texto", embaixo do print (varredura de 22/12/2026). O texto vem da camada de texto do PDF da prova: serve para
 * ler e copiar, mas chega com a quebra de linha do caderno, o número da questão, sobras da página ("ENEM2024ENEM2024…")
 * e, quando há fração ou símbolo desenhado, com pedaço faltando. Os dados não mudam; muda o que aparece:
 * - o número some fora do simulado da prova inteira, como no print (dono, 07/12/2026);
 * - quebra no meio da frase vira espaço; palavra partida volta a ser uma só. Na dúvida (norte-americano, chamá-la) fica como na prova;
 * - texto que perdeu fração, potência, símbolo ou letra da figura: `textoIncompleto` já reconhece, mas ninguém usa ainda. Tirar
 *   o botão dessas questões muda a tela e espera a resposta do dono (proposta "ver-em-texto-certo", 22/12/2026).
 */
const LETRA = 'a-zà-öø-ÿ';
/** o hífen é da palavra, não da quebra: verbo + pronome e compostos comuns nas provas (medido nos 26 mil textos do banco) */
const PRONOME = /^(se|me|lhes?|l[oa]s?|que|graduação|chave|american[oa]s?|brasileir[oa]s?|estar|sucedid[oa]s?|direita|esquerda|oeste|leste|feira|prima)$/;
const PREFIXO = /^(.|pós|pré|bem|mal|norte|sul|centro|afro|anti|recém|latino|ibero|luso|anglo|franco|greco|judaico|vice|meia|meio|mato|grã|grão|micro|não|sócio|social|econômico|político|histórico|primeir[oa]|segund[oa]|terç[ao]|quart[ao]|quinta|sexta|guarda|porta|beija|cana|matérias?|cidades|palavra|água|obra|alto|baixo|ácido)$/;
const EX = /^(presidente|ministr|governador|prefeit|alun|marido|mulher|colônia|escrav|combatente|diretor|jogador|funcionári)/;
const ENDERECO = /https?:|www\.|\.(com|org|gov|net|html?)\b/i;

export function textoDoPrint(bruto: string, { numero, comNumero = false, materia }: { numero?: string | number; comNumero?: boolean; materia?: string } = {}): string {
  let t = bruto.replace(/\r/g, '').replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  t = t.replace(/^.*?([A-Z]{3,}\s?\d{4})(?:\s?\1){2,}.*$/gm, '').trim();   // marca d'água da página
  t = t.replace(/(?:^\d{1,3}\n+){3,}/gm, '')                                      // numeração das linhas do texto, na margem
    .replace(/(^|[^-\wà-ÿ])([a-zà-ÿ]*f[il]) (?=[a-zà-ÿ]{2})/gi, (m, a: string, b: string) => (/^wifi$/i.test(b) ? m : a + b))   // "confi ssão"
    .replace(/(?<!\bm)([aiu]çã) o(?![a-zà-ÿ])/g, '$1o');                           // "consolidaçã o"
  if (!comNumero) {
    t = t.replace(/^quest[ãa]o\s*(?:n[º°o]\.?)?\s*0*\d{1,3}\s*[.:)–-]?$\n?/gim, '');
    const n = Number(String(numero ?? '').match(/\d+/)?.[0]) || 0;
    if (n) t = t.replace(new RegExp(`^(?:quest[ãa]o\\s*(?:n[º°o]\\.?)?\\s*)?0*${n}\\s*(?:[.)–:-](?=\\s|["“(A-ZÀ-Ú])|(?=\\n))\\s*`, 'im'), (m, onde: number) => (onde < 200 ? '' : m));
    t = t.replace(/^quest[ãa]o\s*(?:n[º°o]\.?)?\s*0*\d{1,3}\s*[.:)–-]?\s+/i, '').replace(/^\d{1,3}\s?(?:[.)–-]\s+(?=["“(A-ZÀ-Ú])|\n)/, '').trim();
  }
  const verso = materia === 'por' || materia === 'ing', minimo = verso ? 60 : 30;
  const ls = t.split('\n');
  let out = ls[0] || '';
  for (let i = 1; i < ls.length; i++) {
    const a = ls[i - 1], b = ls[i];
    const partida = a.match(new RegExp(`(?:^|[^${LETRA}])([${LETRA}]+)-$`, 'i')), resto = b.match(new RegExp(`^([${LETRA}]+)`));
    if (partida && resto && materia !== 'ing' && !ENDERECO.test(a) && !ENDERECO.test(b)
      && !PRONOME.test(resto[1]) && !PREFIXO.test(partida[1].toLowerCase()) && !(/^ex$/i.test(partida[1]) && EX.test(resto[1]))) { out = out.slice(0, -1) + b; continue; }
    // letra da alternativa sozinha na linha: "(A)" e, embaixo, o texto dela
    if (/^\(?[A-Ea-e]\s?[).]( \()?$/.test(a) && b && !/^\(?[A-Ea-e]\s?[).]/.test(b)) { out += ' ' + b; ls[i] = b === '(' ? a + ' (' : b; continue; }
    // linha justificada que o PDF entregou uma palavra por vez
    const solta = !verso && new RegExp(`^[${LETRA}]+,?$`, 'i').test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b);
    const segue = solta || a.length >= minimo && new RegExp(`[${LETRA},]$`).test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b) && !ENDERECO.test(a);
    out += (segue ? ' ' : '\n') + b;
  }
  return out;
}

/** O texto do PDF perdeu alguma coisa que só o print mostra (fração, potência, índice, símbolo, letra de figura)? */
export function textoIncompleto(bruto: string, materia?: string): boolean {
  if (/[\ue000-\uf8ff\ufffd]/.test(bruto)) return true;                       // símbolo sem equivalente em texto
  const ls = bruto.split('\n').map((x) => x.trim()).filter(Boolean);
  if (ls.slice(1).some((x) => /^[.,;:](\s|$)/.test(x))) return true;          // a frase continua depois de uma fração que sumiu
  if (/[×x·.]\s?10\s?[-–−]?\s?\d/.test(bruto)) return true;                      // potência que desceu para a linha: "2 × 10–24", "10 · 1010"
  if (!/^(mat|fis|qui)$/.test(materia || '')) return false;
  // expoente e índice viram número comum ("10 m2", "x2", "1010 moléculas", "E0"): só passa a questão sem nenhum
  if (/[=√∫∑]|[A-Za-zÀ-ÿ)\]]\d|\b10\d{2}\s+(?:mol|íon|átom|elétron|part)|\b10[-–−]\d/.test(bruto.replace(/\b(?:https?:|www\.)\S+/g, ''))) return true;
  // contas: linha só com número ou sinal é numerador, denominador, expoente ou rótulo de figura fora do lugar
  return ls.slice(1).some((x) => !/^\(?[A-Ea-e]\s?[).]?$/.test(x) && (/^[-–−+]?[\d.,]+$/.test(x) || x.length <= 2 || /^[^A-Za-zÀ-ÿ]{1,6}$/.test(x)));
}
