/**
 * "Ver em texto", embaixo do print (varredura de 22/12/2026). O texto vem da camada de texto do PDF da prova: serve para
 * ler e copiar, mas chega com a quebra de linha do caderno, o número da questão, sobras da página ("ENEM2024ENEM2024…")
 * e, quando há fração ou símbolo desenhado, com pedaço faltando. Os dados não mudam; muda o que aparece:
 * - o número some fora do simulado da prova inteira, como no print (dono, 07/12/2026);
 * - quebra no meio da frase vira espaço; palavra partida volta a ser uma só. Na dúvida (norte-americano, chamá-la) fica como na prova;
 * - texto que perdeu fração, símbolo ou letra da figura não é oferecido (princípio 3): fica só o print, que está completo.
 */
const LETRA = 'a-zà-öø-ÿ';
/** o hífen é da palavra, não da quebra: verbo + pronome e compostos comuns nas provas */
const PRONOME = /^(se|me|te|lhes?|l[oa]s?|n?os|vos|n?as?|que|graduação|chave|american[oa]s?|brasileir[oa]s?|estar|sucedid[oa]s?|direita|esquerda|oeste|leste|feira|obra|prima|corpo|água)$/;
const PREFIXO = /^(.|de|da|do|e|em|a|o|pós|pré|pró|bem|mal|norte|sul|centro|nor|su|afro|anti|recém|latino|ibero|luso|anglo|franco|greco|judaico|ex|vice|meia|meio|mato|grã|grão|auto|micro|inter|super|pan|co|re|não|sócio|social|econômico|político|histórico|primeir[oa]|segund[oa]|terç[ao]|quart[ao]|quinta|sexta|guarda|porta|beija|cana|matéria|matérias|cidades|palavra|água|obra|alto|baixo|ácido)$/;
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
      && !PRONOME.test(resto[1]) && !PREFIXO.test(partida[1].toLowerCase())) { out = out.slice(0, -1) + b; continue; }
    // letra da alternativa sozinha na linha: "(A)" e, embaixo, o texto dela
    if (/^\(?[A-Ea-e]\s?[).]( \()?$/.test(a) && b && !/^\(?[A-Ea-e]\s?[).]/.test(b)) { out += ' ' + b; ls[i] = b === '(' ? a + ' (' : b; continue; }
    // linha justificada que o PDF entregou uma palavra por vez
    const solta = !verso && new RegExp(`^[${LETRA}]+,?$`, 'i').test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b);
    const segue = solta || a.length >= minimo && new RegExp(`[${LETRA},]$`).test(a) && new RegExp(`^[${LETRA}]`).test(b) && !/^[a-e]\s?[).]/.test(b) && !ENDERECO.test(a);
    out += (segue ? ' ' : '\n') + b;
  }
  return out;
}

/** O texto do PDF perdeu alguma coisa que só o print mostra (fração, símbolo, letra de figura ou de alternativa)? */
export function textoIncompleto(bruto: string, materia?: string): boolean {
  if (/[\ue000-\uf8ff\ufffd]/.test(bruto)) return true;                       // símbolo sem equivalente em texto
  const ls = bruto.split('\n').map((x) => x.trim()).filter(Boolean);
  if (ls.slice(1).some((x) => /^[.,;:](\s|$)/.test(x))) return true;          // a frase continua depois de uma fração que sumiu
  if (!/^(mat|fis|qui)$/.test(materia || '')) return false;
  // contas: linha só com número ou sinal é numerador, denominador, expoente ou rótulo de figura fora do lugar
  return ls.slice(1).some((x) => !/^\(?[A-Ea-e]\s?[).]?$/.test(x) && (/^[-–−+]?[\d.,]+$/.test(x) || x.length <= 2 || /^[^A-Za-zÀ-ÿ]{1,6}$/.test(x)));
}
